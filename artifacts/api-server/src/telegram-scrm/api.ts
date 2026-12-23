import { Router, type Request, type Response, type NextFunction } from "express";
import { getTelegramScrmReadiness } from "./config";
import {
  cancelTelegramScrmLogin,
  getTelegramScrmDialogs,
  getTelegramScrmLoginStatus,
  getTelegramScrmMessageHistory,
  getTelegramScrmProfilePhoto,
  isTelegramScrmRuntimeInitialized,
  listTelegramScrmAccounts,
  revokeAndRemoveTelegramScrmAccount,
  sendTelegramScrmMessage,
  startTelegramScrmLogin,
  submitTelegramScrmLoginInput,
} from "./service";
import { listTelegramScrmDuplicates } from "./duplicate-store";
import {
  clearTelegramScrmCookie,
  isTelegramScrmAuthenticated,
  issueTelegramScrmCookie,
  requireTelegramScrmSameOrigin,
  requireTelegramScrmSession,
  verifyTelegramScrmPassword,
} from "./security";

export const telegramScrmApiRouter = Router();

type RateBucket = { count: number; resetAt: number };
const rateBuckets = new Map<string, RateBucket>();

const rateLimit = (
  req: Request,
  res: Response,
  bucketName: string,
  limit: number,
  windowMs: number,
): boolean => {
  const now = Date.now();
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const key = bucketName + ":" + ip;
  const current = rateBuckets.get(key);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) {
    res.setHeader("Retry-After", String(Math.max(1, Math.ceil((current.resetAt - now) / 1000))));
    res.status(429).json({ error: "Too many attempts. Please try again later." });
    return false;
  }
  current.count += 1;
  if (rateBuckets.size > 5000) {
    for (const [keyName, bucket] of rateBuckets) {
      if (bucket.resetAt <= now) rateBuckets.delete(keyName);
    }
  }
  return true;
};

const safeError = (error: unknown): string => {
  if (!(error instanceof Error)) return "The request could not be completed.";
  const knownPrefixes = [
    "Enter a phone number",
    "Invalid Telegram",
    "Telegram SCRM",
    "Telegram account",
    "This Telegram account",
    "Message must",
    "Sign in to the Contact Desk",
  ];
  if (knownPrefixes.some((prefix) => error.message.startsWith(prefix))) {
    return error.message.slice(0, 220);
  }
  if (error.message.includes("Telegram did not confirm session revocation")) {
    return error.message;
  }
  return "The request could not be completed. Check the connection and try again.";
};

const sameOriginForUnsafeMethods = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    next();
    return;
  }
  requireTelegramScrmSameOrigin(req, res, next);
};

telegramScrmApiRouter.use(sameOriginForUnsafeMethods);

telegramScrmApiRouter.get("/status", (_req, res) => {
  const readiness = getTelegramScrmReadiness();
  const runtimeInitialized = isTelegramScrmRuntimeInitialized();
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    service: "z28-contact-desk",
    phase: readiness.canConnectAccounts ? "account-ready" : "setup-required",
    ...readiness,
    runtimeInitialized,
  });
});

telegramScrmApiRouter.get("/auth/session", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ authenticated: isTelegramScrmAuthenticated(req) });
});

telegramScrmApiRouter.post("/auth/login", (req, res) => {
  if (!rateLimit(req, res, "password-login", 5, 15 * 60 * 1000)) return;
  if (!verifyTelegramScrmPassword(req.body?.password)) {
    res.status(401).json({ error: "The Contact Desk password is incorrect or not configured." });
    return;
  }
  try {
    issueTelegramScrmCookie(res);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ authenticated: true });
  } catch {
    res.status(503).json({ error: "Contact Desk authentication is not configured." });
  }
});

telegramScrmApiRouter.post("/auth/logout", (_req, res) => {
  clearTelegramScrmCookie(res);
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ authenticated: false });
});

telegramScrmApiRouter.use(requireTelegramScrmSession);

telegramScrmApiRouter.get("/accounts", async (_req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ accounts: await listTelegramScrmAccounts() });
  } catch {
    res.status(503).json({ error: "Telegram account storage is currently unavailable." });
  }
});

telegramScrmApiRouter.post("/accounts/login", async (req, res) => {
  if (!rateLimit(req, res, "telegram-account-login", 5, 15 * 60 * 1000)) return;
  const phoneNumber = req.body?.phoneNumber;
  if (typeof phoneNumber !== "string") {
    res.status(400).json({ error: "A phone number in international format is required." });
    return;
  }
  const readiness = getTelegramScrmReadiness();
  if (!readiness.canConnectAccounts || !isTelegramScrmRuntimeInitialized()) {
    res.status(503).json({
      error: "Telegram account connection is not ready. Complete the private Render configuration first.",
      missingConfiguration: readiness.missingConfiguration,
    });
    return;
  }
  try {
    const result = await startTelegramScrmLogin(phoneNumber);
    res.setHeader("Cache-Control", "no-store");
    res.status(202).json(result);
  } catch (error: unknown) {
    res.status(400).json({ error: safeError(error) });
  }
});

telegramScrmApiRouter.get("/accounts/login/:attemptId", (req, res) => {
  const attemptId = String(req.params["attemptId"] || "");
  const status = getTelegramScrmLoginStatus(attemptId);
  if (!status) {
    res.status(404).json({ error: "The login attempt was not found or has expired." });
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(status);
});

telegramScrmApiRouter.post("/accounts/login/:attemptId/submit", (req, res) => {
  const attemptId = String(req.params["attemptId"] || "");
  const value = req.body?.value;
  if (typeof value !== "string" || !value.trim() || value.length > 512) {
    res.status(400).json({ error: "Enter the verification value requested by Telegram." });
    return;
  }
  if (!submitTelegramScrmLoginInput(attemptId, value)) {
    res.status(409).json({ error: "There is no active verification prompt for this login attempt." });
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  res.status(202).json({ accepted: true });
});

telegramScrmApiRouter.delete("/accounts/login/:attemptId", async (req, res) => {
  const attemptId = String(req.params["attemptId"] || "");
  const cancelled = await cancelTelegramScrmLogin(attemptId);
  res.status(cancelled ? 200 : 404).json({ cancelled });
});

telegramScrmApiRouter.delete("/accounts/:accountId", async (req, res) => {
  const telegramUserId = String(req.params["accountId"] || "");
  try {
    await revokeAndRemoveTelegramScrmAccount(telegramUserId);
    res.status(200).json({ removed: true });
  } catch (error: unknown) {
    res.status(400).json({ error: safeError(error) });
  }
});

telegramScrmApiRouter.get("/accounts/:accountId/dialogs", async (req, res) => {
  const accountId = String(req.params["accountId"] || "");
  try {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ dialogs: await getTelegramScrmDialogs(accountId) });
  } catch (error: unknown) {
    res.status(503).json({ error: safeError(error) });
  }
});

telegramScrmApiRouter.get(
  "/accounts/:accountId/dialogs/:peerId/messages",
  async (req, res) => {
    const accountId = String(req.params["accountId"] || "");
    const peerId = String(req.params["peerId"] || "");
    try {
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({
        messages: await getTelegramScrmMessageHistory(accountId, peerId),
      });
    } catch (error: unknown) {
      res.status(400).json({ error: safeError(error) });
    }
  },
);

telegramScrmApiRouter.post(
  "/accounts/:accountId/dialogs/:peerId/messages",
  async (req, res) => {
    const accountId = String(req.params["accountId"] || "");
    const peerId = String(req.params["peerId"] || "");
    const message = req.body?.message;
    if (typeof message !== "string") {
      res.status(400).json({ error: "A text message is required." });
      return;
    }
    try {
      const result = await sendTelegramScrmMessage(accountId, peerId, message);
      res.status(201).json(result);
    } catch (error: unknown) {
      res.status(400).json({ error: safeError(error) });
    }
  },
);

telegramScrmApiRouter.get(
  "/accounts/:accountId/users/:peerId/photo",
  async (req, res) => {
    const accountId = String(req.params["accountId"] || "");
    const peerId = String(req.params["peerId"] || "");
    try {
      const photo = await getTelegramScrmProfilePhoto(accountId, peerId);
      if (!photo) {
        res.status(404).end();
        return;
      }
      res.setHeader("Cache-Control", "private, max-age=300");
      res.type("image/jpeg").status(200).send(photo);
    } catch {
      res.status(404).end();
    }
  },
);

telegramScrmApiRouter.get("/duplicates", async (_req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ duplicates: await listTelegramScrmDuplicates(200) });
  } catch {
    res.status(503).json({ error: "Duplicate contact data is currently unavailable." });
  }
});
