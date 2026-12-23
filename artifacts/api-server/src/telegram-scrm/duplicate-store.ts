import type { Collection } from "mongodb";
import { getScrmCollection } from "./db";
import { TELEGRAM_SCRM_WORKSPACE_ID } from "./account-store";

export type TelegramScrmContactObservation = {
  connectedAccountTelegramId: string;
  contactTelegramUserId: string;
};

export type TelegramScrmDuplicateResult = {
  contactTelegramUserId: string;
  isDuplicate: boolean;
  seenOnAccountCount: number;
  observationCount: number;
  firstSeenAt: string;
  lastSeenAt: string;
};

type ContactIdentityDocument = {
  _id: string;
  workspaceId: string;
  contactTelegramUserId: string;
  seenOnAccountTelegramIds: string[];
  firstSeenAt: Date;
  lastSeenAt: Date;
  updatedAt: Date;
  observationCount: number;
  isDuplicate: boolean;
  duplicateDetectedAt?: Date;
};

const CONTACT_IDENTITIES_COLLECTION = "telegram_scrm_contact_identities";
let collectionPromise: Promise<Collection<ContactIdentityDocument>> | undefined;

const contactCollection = async (): Promise<Collection<ContactIdentityDocument>> => {
  if (!collectionPromise) {
    collectionPromise = getScrmCollection<ContactIdentityDocument>(
      CONTACT_IDENTITIES_COLLECTION,
    ).then(async (collection) => {
      await collection.createIndex(
        { workspaceId: 1, contactTelegramUserId: 1 },
        { unique: true, name: "telegram_scrm_contact_identity_unique" },
      );
      await collection.createIndex(
        { workspaceId: 1, isDuplicate: 1, lastSeenAt: -1 },
        { name: "telegram_scrm_workspace_duplicates" },
      );
      return collection;
    }).catch((error: unknown) => {
      collectionPromise = undefined;
      throw error;
    });
  }
  return collectionPromise;
};

const validId = (value: string): boolean =>
  /^\d{1,20}$/.test(value) && value !== "0";

export const recordTelegramScrmContactObservation = async (
  input: TelegramScrmContactObservation,
): Promise<TelegramScrmDuplicateResult> => {
  const accountId = input.connectedAccountTelegramId.trim();
  const contactId = input.contactTelegramUserId.trim();
  if (!validId(accountId) || !validId(contactId)) {
    throw new Error("Telegram SCRM contact observation contains an invalid Telegram user ID.");
  }

  const collection = await contactCollection();
  const now = new Date();
  const workspaceId = TELEGRAM_SCRM_WORKSPACE_ID;
  const documentId = workspaceId + ":" + contactId;

  const identity = await collection.findOneAndUpdate(
    { _id: documentId },
    {
      $setOnInsert: {
        _id: documentId,
        workspaceId,
        contactTelegramUserId: contactId,
        seenOnAccountTelegramIds: [],
        firstSeenAt: now,
        observationCount: 0,
        isDuplicate: false,
      },
      $set: { lastSeenAt: now, updatedAt: now },
      $addToSet: { seenOnAccountTelegramIds: accountId },
      $inc: { observationCount: 1 },
    },
    { upsert: true, returnDocument: "after" },
  );

  if (!identity) throw new Error("Telegram SCRM could not persist the contact observation.");

  const isDuplicate = identity.seenOnAccountTelegramIds.length > 1;
  if (identity.isDuplicate !== isDuplicate) {
    await collection.updateOne(
      { _id: documentId },
      {
        $set: {
          isDuplicate,
          ...(isDuplicate
            ? { duplicateDetectedAt: identity.duplicateDetectedAt ?? now }
            : {}),
        },
      },
    );
  }

  return {
    contactTelegramUserId: contactId,
    isDuplicate,
    seenOnAccountCount: identity.seenOnAccountTelegramIds.length,
    observationCount: identity.observationCount,
    firstSeenAt: identity.firstSeenAt.toISOString(),
    lastSeenAt: now.toISOString(),
  };
};

export const getTelegramScrmDuplicateMap = async (
  contactIds: string[],
): Promise<Map<string, { isDuplicate: boolean; seenOnAccountCount: number }>> => {
  const uniqueIds = [...new Set(contactIds.filter(validId))];
  const result = new Map<string, { isDuplicate: boolean; seenOnAccountCount: number }>();
  if (!uniqueIds.length) return result;

  const collection = await contactCollection();
  const rows = await collection.find({
    workspaceId: TELEGRAM_SCRM_WORKSPACE_ID,
    contactTelegramUserId: { $in: uniqueIds },
  }).toArray();

  for (const row of rows) {
    result.set(row.contactTelegramUserId, {
      isDuplicate: row.isDuplicate,
      seenOnAccountCount: row.seenOnAccountTelegramIds.length,
    });
  }
  return result;
};

export const listTelegramScrmDuplicates = async (limit = 100) => {
  const collection = await contactCollection();
  const rows = await collection.find({
    workspaceId: TELEGRAM_SCRM_WORKSPACE_ID,
    isDuplicate: true,
  }).sort({ lastSeenAt: -1 }).limit(Math.min(Math.max(limit, 1), 200)).toArray();

  return rows.map((row) => ({
    contactTelegramUserId: row.contactTelegramUserId,
    seenOnAccountCount: row.seenOnAccountTelegramIds.length,
    observationCount: row.observationCount,
    firstSeenAt: row.firstSeenAt.toISOString(),
    lastSeenAt: row.lastSeenAt.toISOString(),
  }));
};

export const resetTelegramScrmDuplicateStore = (): void => {
  collectionPromise = undefined;
};
