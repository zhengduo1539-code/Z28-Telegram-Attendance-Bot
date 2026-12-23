export type TelegramScrmReadiness = {
  databaseConfigured: boolean;
  apiIdConfigured: boolean;
  apiHashConfigured: boolean;
  sessionEncryptionKeyConfigured: boolean;
  clientEngineReady: false;
  canConnectAccounts: false;
  missingConfiguration: string[];
};

const isValidApiId = (value: string | undefined): boolean =>
  Boolean(value && /^\d{1,12}$/.test(value.trim()) && Number(value) > 0);

const isValidApiHash = (value: string | undefined): boolean =>
  Boolean(value && /^[a-f0-9]{32}$/i.test(value.trim()));

const isValidSessionKey = (value: string | undefined): boolean => {
  if (!value?.trim()) return false;
  try {
    return Buffer.from(value.trim(), "base64").length === 32;
  } catch {
    return false;
  }
};

export const getTelegramScrmReadiness = (): TelegramScrmReadiness => {
  const databaseConfigured = Boolean(process.env["MONGODB_URI"]?.trim());
  const apiIdConfigured = isValidApiId(process.env["TELEGRAM_SCRM_API_ID"]);
  const apiHashConfigured = isValidApiHash(process.env["TELEGRAM_SCRM_API_HASH"]);
  const sessionEncryptionKeyConfigured = isValidSessionKey(
    process.env["TELEGRAM_SCRM_SESSION_KEY"],
  );

  const missingConfiguration: string[] = [];
  if (!databaseConfigured) missingConfiguration.push("MONGODB_URI");
  if (!apiIdConfigured) missingConfiguration.push("TELEGRAM_SCRM_API_ID");
  if (!apiHashConfigured) missingConfiguration.push("TELEGRAM_SCRM_API_HASH");
  if (!sessionEncryptionKeyConfigured) {
    missingConfiguration.push("TELEGRAM_SCRM_SESSION_KEY");
  }

  return {
    databaseConfigured,
    apiIdConfigured,
    apiHashConfigured,
    sessionEncryptionKeyConfigured,
    clientEngineReady: false,
    canConnectAccounts: false,
    missingConfiguration,
  };
};
