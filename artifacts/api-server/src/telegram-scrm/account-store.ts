import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  type CipherGCM,
} from "node:crypto";
import type { Collection } from "mongodb";
import { getScrmCollection } from "./db";
import type { TelegramScrmConfig } from "./config";

export const TELEGRAM_SCRM_WORKSPACE_ID = "primary";
export const TELEGRAM_SCRM_ACCOUNTS_COLLECTION = "telegram_scrm_accounts";

type EncryptedSession = {
  version: 1;
  algorithm: "aes-256-gcm";
  iv: string;
  tag: string;
  ciphertext: string;
};

export type StoredTelegramScrmAccount = {
  _id: string;
  workspaceId: string;
  telegramUserId: string;
  displayName: string;
  username?: string;
  phoneNumberMasked?: string;
  status: "connected" | "reauth_required";
  encryptedSession: EncryptedSession;
  createdAt: Date;
  updatedAt: Date;
  lastConnectedAt: Date;
};

export type TelegramScrmAccountSummary = {
  telegramUserId: string;
  displayName: string;
  username?: string;
  phoneNumberMasked?: string;
  status: "connected" | "reauth_required";
  createdAt: string;
  updatedAt: string;
  lastConnectedAt: string;
};

let accountCollectionPromise: Promise<Collection<StoredTelegramScrmAccount>> | undefined;

const accountCollection = async (): Promise<Collection<StoredTelegramScrmAccount>> => {
  if (!accountCollectionPromise) {
    accountCollectionPromise = getScrmCollection<StoredTelegramScrmAccount>(
      TELEGRAM_SCRM_ACCOUNTS_COLLECTION,
    ).then(async (collection) => {
      await collection.createIndex(
        { workspaceId: 1, telegramUserId: 1 },
        { unique: true, name: "telegram_scrm_workspace_account_unique" },
      );
      await collection.createIndex(
        { workspaceId: 1, status: 1, lastConnectedAt: -1 },
        { name: "telegram_scrm_workspace_account_status" },
      );
      return collection;
    }).catch((error: unknown) => {
      accountCollectionPromise = undefined;
      throw error;
    });
  }
  return accountCollectionPromise;
};

const associatedData = (workspaceId: string, userId: string): Buffer =>
  Buffer.from("z28-telegram-scrm:v1:" + workspaceId + ":" + userId, "utf8");

const encryptSession = (
  session: string,
  workspaceId: string,
  userId: string,
  key: Buffer,
): EncryptedSession => {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv) as CipherGCM;
  cipher.setAAD(associatedData(workspaceId, userId));
  const ciphertext = Buffer.concat([
    cipher.update(session, "utf8"),
    cipher.final(),
  ]);
  return {
    version: 1,
    algorithm: "aes-256-gcm",
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    ciphertext: ciphertext.toString("base64"),
  };
};

export const decryptTelegramScrmSession = (
  account: StoredTelegramScrmAccount,
  key: Buffer,
): string => {
  const encrypted = account.encryptedSession;
  if (
    encrypted.version !== 1 ||
    encrypted.algorithm !== "aes-256-gcm"
  ) {
    throw new Error("Stored Telegram session uses an unsupported encryption format.");
  }
  const decipher = createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(encrypted.iv, "base64"),
  );
  decipher.setAAD(associatedData(account.workspaceId, account.telegramUserId));
  decipher.setAuthTag(Buffer.from(encrypted.tag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(encrypted.ciphertext, "base64")),
    decipher.final(),
  ]).toString("utf8");
};

const toSummary = (account: StoredTelegramScrmAccount): TelegramScrmAccountSummary => ({
  telegramUserId: account.telegramUserId,
  displayName: account.displayName,
  ...(account.username ? { username: account.username } : {}),
  ...(account.phoneNumberMasked ? { phoneNumberMasked: account.phoneNumberMasked } : {}),
  status: account.status,
  createdAt: account.createdAt.toISOString(),
  updatedAt: account.updatedAt.toISOString(),
  lastConnectedAt: account.lastConnectedAt.toISOString(),
});

export const maskPhoneNumber = (phoneNumber: string): string => {
  const digits = phoneNumber.replace(/\D/g, "");
  if (digits.length < 5) return "••••";
  return "+" + digits.slice(0, Math.max(1, digits.length - 4)) + "••••";
};

export const saveTelegramScrmAccount = async (
  config: TelegramScrmConfig,
  input: {
    telegramUserId: string;
    displayName: string;
    username?: string;
    phoneNumber: string;
    session: string;
  },
): Promise<TelegramScrmAccountSummary> => {
  const telegramUserId = input.telegramUserId.trim();
  if (!/^\d{1,20}$/.test(telegramUserId) || telegramUserId === "0") {
    throw new Error("Telegram returned an invalid account ID.");
  }
  if (!input.session || input.session.length < 40) {
    throw new Error("Telegram did not return a valid account session.");
  }

  const collection = await accountCollection();
  const now = new Date();
  const workspaceId = TELEGRAM_SCRM_WORKSPACE_ID;
  const encryptedSession = encryptSession(
    input.session,
    workspaceId,
    telegramUserId,
    config.sessionEncryptionKey,
  );

  await collection.updateOne(
    { workspaceId, telegramUserId },
    {
      $setOnInsert: {
        _id: workspaceId + ":" + telegramUserId,
        workspaceId,
        telegramUserId,
        createdAt: now,
      },
      $set: {
        displayName: input.displayName.slice(0, 160),
        ...(input.username ? { username: input.username.slice(0, 64) } : { username: undefined }),
        phoneNumberMasked: maskPhoneNumber(input.phoneNumber),
        status: "connected",
        encryptedSession,
        updatedAt: now,
        lastConnectedAt: now,
      },
    },
    { upsert: true },
  );

  const saved = await collection.findOne({ workspaceId, telegramUserId });
  if (!saved) throw new Error("Telegram account could not be saved.");
  return toSummary(saved);
};

export const listTelegramScrmAccounts = async (): Promise<TelegramScrmAccountSummary[]> => {
  const collection = await accountCollection();
  const rows = await collection.find({ workspaceId: TELEGRAM_SCRM_WORKSPACE_ID })
    .sort({ lastConnectedAt: -1 })
    .limit(100)
    .toArray();
  return rows.map(toSummary);
};

export const getStoredTelegramScrmAccount = async (
  telegramUserId: string,
): Promise<StoredTelegramScrmAccount | null> => {
  const collection = await accountCollection();
  return collection.findOne({
    workspaceId: TELEGRAM_SCRM_WORKSPACE_ID,
    telegramUserId,
  });
};

export const setTelegramScrmAccountStatus = async (
  telegramUserId: string,
  status: "connected" | "reauth_required",
): Promise<void> => {
  const collection = await accountCollection();
  await collection.updateOne(
    {
      workspaceId: TELEGRAM_SCRM_WORKSPACE_ID,
      telegramUserId,
    },
    { $set: { status, updatedAt: new Date() } },
  );
};

export const deleteStoredTelegramScrmAccount = async (
  telegramUserId: string,
): Promise<void> => {
  const collection = await accountCollection();
  await collection.deleteOne({
    workspaceId: TELEGRAM_SCRM_WORKSPACE_ID,
    telegramUserId,
  });
};

export const resetTelegramScrmAccountStore = (): void => {
  accountCollectionPromise = undefined;
};
