import { randomUUID } from "node:crypto";
import { TelegramClient } from "teleproto";
import { NewMessage, type NewMessageEvent } from "teleproto/events";
import { StringSession } from "teleproto/sessions";
import { Logger as TelegramLogger } from "teleproto/extensions";
import type { Logger } from "pino";
import { getTelegramScrmConfig } from "./config";
import {
  decryptTelegramScrmSession,
  deleteStoredTelegramScrmAccount,
  getStoredTelegramScrmAccount,
  listTelegramScrmAccounts,
  saveTelegramScrmAccount,
  setTelegramScrmAccountStatus,
  TELEGRAM_SCRM_WORKSPACE_ID,
} from "./account-store";
import { recordTelegramScrmContactObservation, getTelegramScrmDuplicateMap } from "./duplicate-store";

const LOGIN_ATTEMPT_TTL_MS = 5 * 60 * 1000;
const LOGIN_RESULT_RETENTION_MS = 2 * 60 * 1000;
const MAX_DIALOGS = 100;
const MAX_MESSAGE_HISTORY = 50;

type LoginChallengeType = "code" | "password" | "email_address" | "email_code";
type LoginState =
  | "starting"
  | "awaiting_code"
  | "awaiting_password"
  | "awaiting_email_address"
  | "awaiting_email_code"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

type LoginChallenge = {
  type: LoginChallengeType;
  delivery?: string;
  length?: number;
  hint?: string;
  emailPattern?: string;
  requestedAt: string;
};

type PendingLogin = {
  id: string;
  phoneNumber: string;
  client: TelegramClient;
  state: LoginState;
  challenge?: LoginChallenge;
  resolveInput?: (value: string) => void;
  rejectInput?: (error: Error) => void;
  lastError?: string;
  account?: Awaited<ReturnType<typeof saveTelegramScrmAccount>>;
  timer?: ReturnType<typeof setTimeout>;
  cleanupTimer?: ReturnType<typeof setTimeout>;
};

type ConnectedAccount = {
  client: TelegramClient;
  telegramUserId: string;
};

let logger: Logger | undefined;
let initialized = false;
const connectedClients = new Map<string, ConnectedAccount>();
const profilePhotoCache = new Map<string, { buffer: Buffer; expiresAt: number }>();
const pendingLogins = new Map<string, PendingLogin>();

const safeAuthError = (error: unknown): string => {
  const code =
    typeof error === "object" && error !== null && "errorMessage" in error
      ? String((error as { errorMessage?: unknown }).errorMessage || "")
      : "";
  switch (code) {
    case "PHONE_CODE_INVALID":
      return "The Telegram login code is incorrect. Please try again.";
    case "PHONE_CODE_EXPIRED":
      return "The Telegram login code has expired. Start again to request a new code.";
    case "PASSWORD_HASH_INVALID":
      return "The Telegram two-step verification password is incorrect. Please try again.";
    case "PHONE_NUMBER_INVALID":
      return "Telegram did not accept that phone number.";
    case "PHONE_NUMBER_BANNED":
      return "Telegram does not allow login with that phone number.";
    case "API_ID_INVALID":
    case "API_ID_PUBLISHED_FLOOD":
      return "Telegram rejected the configured API credentials.";
    default:
      return "Telegram could not complete authorization. Review the account and try again.";
  }
};

const isRetryableAuthError = (error: unknown): boolean => {
  const code =
    typeof error === "object" && error !== null && "errorMessage" in error
      ? String((error as { errorMessage?: unknown }).errorMessage || "")
      : "";
  return [
    "PHONE_CODE_INVALID",
    "PASSWORD_HASH_INVALID",
    "EMAIL_VERIFY_INVALID",
    "EMAIL_CODE_INVALID",
  ].includes(code);
};

const validateTelegramUserId = (value: string): boolean =>
  /^\d{1,20}$/.test(value) && value !== "0";

const waitForInput = (
  attempt: PendingLogin,
  type: LoginChallengeType,
  extra: Omit<LoginChallenge, "type" | "requestedAt"> = {},
): Promise<string> =>
  new Promise<string>((resolve, reject) => {
    if (attempt.resolveInput || attempt.rejectInput) {
      reject(new Error("A Telegram authorization input is already pending."));
      return;
    }
    attempt.challenge = {
      type,
      requestedAt: new Date().toISOString(),
      ...extra,
    };
    attempt.state =
      type === "code" ? "awaiting_code" :
      type === "password" ? "awaiting_password" :
      type === "email_address" ? "awaiting_email_address" :
      "awaiting_email_code";
    attempt.lastError = undefined;
    attempt.resolveInput = resolve;
    attempt.rejectInput = reject;
  });

const addIncomingMessageHandler = (
  client: TelegramClient,
  connectedAccountTelegramId: string,
): void => {
  client.addEventHandler(async (event: NewMessageEvent) => {
    try {
      if (!event.isPrivate || event.message.out || !event.message.senderId) return;
      const contactTelegramUserId = event.message.senderId.toString();
      if (
        !validateTelegramUserId(contactTelegramUserId) ||
        contactTelegramUserId === connectedAccountTelegramId
      ) {
        return;
      }
      await recordTelegramScrmContactObservation({
        connectedAccountTelegramId,
        contactTelegramUserId,
      });
    } catch (error: unknown) {
      logger?.warn(
        { err: error, connectedAccountTelegramId },
        "Telegram SCRM could not update the contact duplicate index",
      );
    }
  }, new NewMessage({ incoming: true }));
};

const registerConnectedClient = (
  client: TelegramClient,
  telegramUserId: string,
): void => {
  const previous = connectedClients.get(telegramUserId);
  if (previous && previous.client !== client) {
    void previous.client.disconnect().catch(() => undefined);
  }
  connectedClients.set(telegramUserId, { client, telegramUserId });
  addIncomingMessageHandler(client, telegramUserId);
};

const disconnectQuietly = async (client: TelegramClient): Promise<void> => {
  try {
    await client.disconnect();
  } catch (error: unknown) {
    logger?.warn({ err: error }, "Telegram SCRM client disconnect was not clean");
  }
};

const waitForLoginCompletion = async (attempt: PendingLogin): Promise<void> => {
  const config = getTelegramScrmConfig();
  if (!config) throw new Error("Telegram SCRM is not fully configured.");

  try {
    await attempt.client.start({
      phoneNumber: attempt.phoneNumber,
      phoneCode: async (isCodeViaApp, info) => waitForInput(
        attempt,
        "code",
        {
          delivery: info?.type || (isCodeViaApp ? "app" : "other"),
          ...(info?.length ? { length: info.length } : {}),
        },
      ),
      password: async (hint) => waitForInput(
        attempt,
        "password",
        hint ? { hint: hint.slice(0, 120) } : {},
      ),
      emailAddress: async () => waitForInput(attempt, "email_address"),
      emailVerification: async (options) => waitForInput(
        attempt,
        "email_code",
        {
          ...(options.emailPattern ? { emailPattern: options.emailPattern.slice(0, 80) } : {}),
          ...(options.codeLength ? { length: options.codeLength } : {}),
        },
      ),
      onError: async (error) => {
        attempt.lastError = safeAuthError(error);
        return !isRetryableAuthError(error);
      },
    });

    const me = await attempt.client.getMe();
    const telegramUserId = me.id.toString();
    if (!validateTelegramUserId(telegramUserId)) {
      throw new Error("Telegram returned an invalid account ID.");
    }

    const session = attempt.client.session.save();
    const displayName = [me.firstName, me.lastName].filter(Boolean).join(" ").trim() ||
      me.username ||
      "Telegram account";

    const account = await saveTelegramScrmAccount(config, {
      telegramUserId,
      displayName,
      ...(me.username ? { username: me.username } : {}),
      phoneNumber: attempt.phoneNumber,
      session,
    });

    registerConnectedClient(attempt.client, telegramUserId);
    attempt.account = account;
    attempt.state = "completed";
    attempt.challenge = undefined;
    attempt.resolveInput = undefined;
    attempt.rejectInput = undefined;
    clearTimeout(attempt.timer);
    attempt.cleanupTimer = setTimeout(() => {
      pendingLogins.delete(attempt.id);
    }, LOGIN_RESULT_RETENTION_MS);
    attempt.cleanupTimer.unref();
    logger?.info({ telegramUserId }, "Telegram SCRM account connected");
  } catch (error: unknown) {
    attempt.state = "failed";
    attempt.challenge = undefined;
    attempt.resolveInput = undefined;
    attempt.rejectInput = undefined;
    attempt.lastError = safeAuthError(error);
    clearTimeout(attempt.timer);
    await disconnectQuietly(attempt.client);
    attempt.cleanupTimer = setTimeout(() => {
      pendingLogins.delete(attempt.id);
    }, LOGIN_RESULT_RETENTION_MS);
    attempt.cleanupTimer.unref();
    logger?.warn({ errorCode: safeAuthError(error) }, "Telegram SCRM account authorization failed");
  }
};

export const initializeTelegramScrm = async (baseLogger: Logger): Promise<void> => {
  logger = baseLogger;
  initialized = true;
  const config = getTelegramScrmConfig();
  if (!config) {
    logger.info("Telegram SCRM account runtime is disabled until its private environment settings are configured");
    return;
  }

  const accounts = await listTelegramScrmAccounts();
  for (const summary of accounts) {
    const record = await getStoredTelegramScrmAccount(summary.telegramUserId);
    if (!record) continue;
    let client: TelegramClient | undefined;
    try {
      const session = decryptTelegramScrmSession(record, config.sessionEncryptionKey);
      client = createTelegramClient(new StringSession(session), config.apiId, config.apiHash);
      await client.start();
      const me = await client.getMe();
      const actualId = me.id.toString();
      if (actualId !== record.telegramUserId) {
        throw new Error("Stored Telegram session account identity did not match.");
      }
      registerConnectedClient(client, actualId);
      await setTelegramScrmAccountStatus(actualId, "connected");
      logger.info({ telegramUserId: actualId }, "Telegram SCRM account session restored");
    } catch (error: unknown) {
      if (client) await disconnectQuietly(client);
      await setTelegramScrmAccountStatus(summary.telegramUserId, "reauth_required");
      logger.warn(
        { telegramUserId: summary.telegramUserId, errorCode: safeAuthError(error) },
        "Telegram SCRM account requires re-authorization",
      );
    }
  }
};

export const isTelegramScrmRuntimeInitialized = (): boolean => initialized;

export const startTelegramScrmLogin = async (phoneNumberValue: string) => {
  const phoneNumber = phoneNumberValue.trim();
  if (!/^\+[1-9]\d{6,14}$/.test(phoneNumber)) {
    throw new Error("Enter a phone number in international format, for example +123456789.");
  }
  const config = getTelegramScrmConfig();
  if (!config) throw new Error("Telegram SCRM setup is incomplete.");

  const client = createTelegramClient(new StringSession(""), config.apiId, config.apiHash);
  const id = randomUUID();
  const attempt: PendingLogin = {
    id,
    phoneNumber,
    client,
    state: "starting",
  };
  pendingLogins.set(id, attempt);
  attempt.timer = setTimeout(() => {
    attempt.rejectInput?.(new Error("Telegram authorization attempt expired."));
    attempt.state = "failed";
    attempt.lastError = "The login attempt expired. Start again to request a new code.";
    void disconnectQuietly(client);
    pendingLogins.delete(id);
  }, LOGIN_ATTEMPT_TTL_MS);
  attempt.timer.unref();

  void waitForLoginCompletion(attempt);
  return { attemptId: id, state: attempt.state };
};

export const getTelegramScrmLoginStatus = (attemptId: string) => {
  const attempt = pendingLogins.get(attemptId);
  if (!attempt) return undefined;
  return {
    attemptId: attempt.id,
    state: attempt.state,
    ...(attempt.challenge ? { challenge: attempt.challenge } : {}),
    ...(attempt.lastError ? { error: attempt.lastError } : {}),
    ...(attempt.account ? { account: attempt.account } : {}),
  };
};

export const submitTelegramScrmLoginInput = (
  attemptId: string,
  value: string,
): boolean => {
  const attempt = pendingLogins.get(attemptId);
  if (!attempt || !attempt.challenge || !attempt.resolveInput) return false;
  if (typeof value !== "string" || !value.trim() || value.length > 512) return false;

  const resolve = attempt.resolveInput;
  attempt.resolveInput = undefined;
  attempt.rejectInput = undefined;
  attempt.challenge = undefined;
  attempt.state = "processing";
  resolve(value.trim());
  return true;
};

export const cancelTelegramScrmLogin = async (attemptId: string): Promise<boolean> => {
  const attempt = pendingLogins.get(attemptId);
  if (!attempt) return false;
  clearTimeout(attempt.timer);
  clearTimeout(attempt.cleanupTimer);
  attempt.rejectInput?.(new Error("Telegram login was cancelled."));
  attempt.state = "cancelled";
  pendingLogins.delete(attemptId);
  await disconnectQuietly(attempt.client);
  return true;
};

const getConnectedClient = (telegramUserId: string): TelegramClient => {
  const account = connectedClients.get(telegramUserId);
  if (!account) throw new Error("This Telegram account is not connected. Re-authorize it first.");
  return account.client;
};

const createTelegramClient = (
  session: StringSession,
  apiId: number,
  apiHash: string,
): TelegramClient => {
  // Disable the upstream logger so authorization values and session details
  // cannot leak into process logs. Sanitized lifecycle logs use the app logger.
  const quietLogger = new TelegramLogger("none" as never);
  return new TelegramClient(session, apiId, apiHash, { baseLogger: quietLogger });
};

const displayInitials = (value: string): string =>
  value.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("") || "TG";

export const getTelegramScrmDialogs = async (telegramUserId: string) => {
  const client = getConnectedClient(telegramUserId);
  const dialogs = await client.getDialogs({ limit: MAX_DIALOGS });
  const userDialogs = dialogs.filter((dialog) => dialog.isUser && dialog.entity);
  const ids = userDialogs.map((dialog) => String((dialog.entity as unknown as { id?: { toString(): string } }).id || dialog.id));
  const duplicateMap = await getTelegramScrmDuplicateMap(ids);

  return userDialogs.map((dialog, index) => {
    const entity = dialog.entity as unknown as {
      id?: { toString(): string };
      firstName?: string;
      lastName?: string;
      username?: string;
    };
    const contactTelegramUserId = entity.id?.toString() || ids[index];
    const displayName = dialog.title || [entity.firstName, entity.lastName].filter(Boolean).join(" ") || "Telegram user";
    const duplicate = duplicateMap.get(contactTelegramUserId);
    const preview = dialog.message?.message || (dialog.message?.media ? "Media message" : "");
    return {
      telegramUserId: contactTelegramUserId,
      displayName,
      initials: displayInitials(displayName),
      ...(entity.username ? { username: entity.username } : {}),
      unreadCount: Number(dialog.unreadCount || 0),
      lastMessagePreview: String(preview).slice(0, 240),
      lastMessageAt: dialog.date ? new Date(Number(dialog.date) * 1000).toISOString() : null,
      isDuplicate: duplicate?.isDuplicate || false,
      seenOnAccountCount: duplicate?.seenOnAccountCount || 1,
    };
  });
};

export const getTelegramScrmProfilePhoto = async (
  accountTelegramUserId: string,
  peerTelegramUserId: string,
): Promise<Buffer | undefined> => {
  if (!validateTelegramUserId(peerTelegramUserId)) return undefined;
  const cacheKey = accountTelegramUserId + ":" + peerTelegramUserId;
  const cached = profilePhotoCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.buffer;
  if (cached) profilePhotoCache.delete(cacheKey);

  const client = getConnectedClient(accountTelegramUserId);
  const photo = await client.downloadProfilePhoto(peerTelegramUserId, { isBig: false });
  if (!Buffer.isBuffer(photo) || photo.length === 0 || photo.length > 512 * 1024) {
    return undefined;
  }

  if (profilePhotoCache.size >= 100) {
    const firstKey = profilePhotoCache.keys().next().value;
    if (firstKey) profilePhotoCache.delete(firstKey);
  }
  profilePhotoCache.set(cacheKey, {
    buffer: photo,
    expiresAt: Date.now() + 5 * 60 * 1000,
  });
  return photo;
};

export const getTelegramScrmMessageHistory = async (
  accountTelegramUserId: string,
  peerTelegramUserId: string,
) => {
  if (!validateTelegramUserId(peerTelegramUserId)) throw new Error("Invalid Telegram user ID.");
  const client = getConnectedClient(accountTelegramUserId);
  const messages = await client.getMessages(peerTelegramUserId, {
    limit: MAX_MESSAGE_HISTORY,
  });
  return [...messages].reverse().map((message) => ({
    id: message.id,
    senderTelegramUserId: message.senderId?.toString() || "",
    outgoing: Boolean(message.out),
    text: message.message || "",
    date: new Date(Number(message.date) * 1000).toISOString(),
  }));
};

export const sendTelegramScrmMessage = async (
  accountTelegramUserId: string,
  peerTelegramUserId: string,
  messageValue: string,
) => {
  if (!validateTelegramUserId(peerTelegramUserId)) throw new Error("Invalid Telegram user ID.");
  const message = messageValue.trim();
  if (!message || message.length > 4096) {
    throw new Error("Message must contain between 1 and 4096 characters.");
  }
  const client = getConnectedClient(accountTelegramUserId);
  const result = await client.sendMessage(peerTelegramUserId, { message });
  return {
    messageId: result.id,
    sentAt: new Date(Number(result.date) * 1000).toISOString(),
  };
};

export const revokeAndRemoveTelegramScrmAccount = async (
  telegramUserId: string,
): Promise<void> => {
  if (!validateTelegramUserId(telegramUserId)) throw new Error("Invalid Telegram account ID.");
  let client = connectedClients.get(telegramUserId)?.client;
  let shouldDisconnect = false;

  if (!client) {
    const config = getTelegramScrmConfig();
    const stored = await getStoredTelegramScrmAccount(telegramUserId);
    if (!config || !stored) throw new Error("Telegram account was not found.");
    const session = decryptTelegramScrmSession(stored, config.sessionEncryptionKey);
    client = createTelegramClient(new StringSession(session), config.apiId, config.apiHash);
    await client.start();
    shouldDisconnect = true;
  }

  const revoked = await client.logOut();
  connectedClients.delete(telegramUserId);
  for (const key of profilePhotoCache.keys()) {
    if (key.startsWith(telegramUserId + ":")) profilePhotoCache.delete(key);
  }
  if (!revoked) {
    await setTelegramScrmAccountStatus(telegramUserId, "reauth_required");
    throw new Error("Telegram did not confirm session revocation. The saved account was retained.");
  }
  if (shouldDisconnect) await disconnectQuietly(client);
  await deleteStoredTelegramScrmAccount(telegramUserId);
};

export const stopTelegramScrm = async (): Promise<void> => {
  for (const attempt of pendingLogins.values()) {
    clearTimeout(attempt.timer);
    clearTimeout(attempt.cleanupTimer);
    attempt.rejectInput?.(new Error("The Contact Desk is shutting down."));
    await disconnectQuietly(attempt.client);
  }
  pendingLogins.clear();

  const clients = [...connectedClients.values()];
  connectedClients.clear();
  profilePhotoCache.clear();
  await Promise.all(clients.map(({ client }) => disconnectQuietly(client)));
  initialized = false;
};
