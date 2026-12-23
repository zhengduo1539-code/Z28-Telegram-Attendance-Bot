export type TelegramScrmConfig = {
  mongoUri: string;
  apiId: number;
  apiHash: string;
  sessionEncryptionKey: Buffer;
  accessPassword: string;
  cookieSecret: string;
};

export type TelegramScrmReadiness = {
  databaseConfigured: boolean;
  apiIdConfigured: boolean;
  apiHashConfigured: boolean;
  sessionEncryptionKeyConfigured: boolean;
  accessPasswordConfigured: boolean;
  cookieSecretConfigured: boolean;
  clientEngineReady: boolean;
  canConnectAccounts: boolean;
  missingConfiguration: string[];
};

const readBase64Key = (value: string | undefined): Buffer | undefined => {
  if (!value?.trim()) return undefined;
  try {
    const decoded = Buffer.from(value.trim(), "base64");
    if (decoded.length !== 32 || decoded.toString("base64") !== value.trim()) {
      return undefined;
    }
    return decoded;
  } catch {
    return undefined;
  }
};

const readApiId = (value: string | undefined): number | undefined => {
  if (!value || !/^\d{1,12}$/.test(value.trim())) return undefined;
  const parsed = Number(value.trim());
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
};

const readApiHash = (value: string | undefined): string | undefined =>
  value && /^[a-f0-9]{32}$/i.test(value.trim()) ? value.trim() : undefined;

export const getTelegramScrmConfig = (): TelegramScrmConfig | undefined => {
  const mongoUri = process.env["MONGODB_URI"]?.trim();
  const apiId = readApiId(process.env["TELEGRAM_SCRM_API_ID"]);
  const apiHash = readApiHash(process.env["TELEGRAM_SCRM_API_HASH"]);
  const sessionEncryptionKey = readBase64Key(
    process.env["TELEGRAM_SCRM_SESSION_KEY"],
  );
  const accessPassword = process.env["TELEGRAM_SCRM_ACCESS_PASSWORD"] || "";
  const cookieSecret = process.env["TELEGRAM_SCRM_COOKIE_SECRET"] || "";

  if (
    !mongoUri ||
    !apiId ||
    !apiHash ||
    !sessionEncryptionKey ||
    accessPassword.length < 16 ||
    cookieSecret.length < 32
  ) {
    return undefined;
  }

  return {
    mongoUri,
    apiId,
    apiHash,
    sessionEncryptionKey,
    accessPassword,
    cookieSecret,
  };
};

export const getTelegramScrmReadiness = (): TelegramScrmReadiness => {
  const mongoUri = Boolean(process.env["MONGODB_URI"]?.trim());
  const apiId = Boolean(readApiId(process.env["TELEGRAM_SCRM_API_ID"]));
  const apiHash = Boolean(readApiHash(process.env["TELEGRAM_SCRM_API_HASH"]));
  const sessionKey = Boolean(
    readBase64Key(process.env["TELEGRAM_SCRM_SESSION_KEY"]),
  );
  const accessPassword = (process.env["TELEGRAM_SCRM_ACCESS_PASSWORD"] || "").length >= 16;
  const cookieSecret = (process.env["TELEGRAM_SCRM_COOKIE_SECRET"] || "").length >= 32;

  const missingConfiguration: string[] = [];
  if (!mongoUri) missingConfiguration.push("MONGODB_URI");
  if (!apiId) missingConfiguration.push("TELEGRAM_SCRM_API_ID");
  if (!apiHash) missingConfiguration.push("TELEGRAM_SCRM_API_HASH");
  if (!sessionKey) missingConfiguration.push("TELEGRAM_SCRM_SESSION_KEY");
  if (!accessPassword) missingConfiguration.push("TELEGRAM_SCRM_ACCESS_PASSWORD");
  if (!cookieSecret) missingConfiguration.push("TELEGRAM_SCRM_COOKIE_SECRET");

  const ready = missingConfiguration.length === 0;
  return {
    databaseConfigured: mongoUri,
    apiIdConfigured: apiId,
    apiHashConfigured: apiHash,
    sessionEncryptionKeyConfigured: sessionKey,
    accessPasswordConfigured: accessPassword,
    cookieSecretConfigured: cookieSecret,
    clientEngineReady: ready,
    canConnectAccounts: ready,
    missingConfiguration,
  };
};
