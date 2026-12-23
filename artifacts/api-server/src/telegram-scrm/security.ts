import {
  createHmac,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";
import type { Request, Response, NextFunction } from "express";

const COOKIE_NAME = "z28_scrm_session";
const SESSION_TTL_SECONDS = 12 * 60 * 60;

const cookieSecret = (): string | undefined => {
  const value = process.env["TELEGRAM_SCRM_COOKIE_SECRET"] || "";
  return value.length >= 32 ? value : undefined;
};

const accessPassword = (): string | undefined => {
  const value = process.env["TELEGRAM_SCRM_ACCESS_PASSWORD"] || "";
  return value.length >= 16 ? value : undefined;
};

type SessionPayload = {
  sub: "owner";
  iat: number;
  exp: number;
  jti: string;
};

const sign = (payload: string, secret: string): string =>
  createHmac("sha256", secret).update(payload).digest("base64url");

const parseCookies = (header: string | undefined): Map<string, string> => {
  const result = new Map<string, string>();
  for (const segment of (header || "").split(";")) {
    const index = segment.indexOf("=");
    if (index <= 0) continue;
    const name = segment.slice(0, index).trim();
    const value = segment.slice(index + 1).trim();
    if (name) result.set(name, value);
  }
  return result;
};

export const isTelegramScrmAuthenticated = (req: Request): boolean => {
  const secret = cookieSecret();
  if (!secret) return false;
  const token = parseCookies(req.headers.cookie).get(COOKIE_NAME);
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const expected = Buffer.from(sign(parts[0], secret));
  const provided = Buffer.from(parts[1]);
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) return false;

  try {
    const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8")) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    return payload.sub === "owner" &&
      Number.isInteger(payload.exp) &&
      payload.exp > now &&
      Number.isInteger(payload.iat) &&
      payload.iat <= now + 60 &&
      typeof payload.jti === "string" &&
      payload.jti.length >= 20;
  } catch {
    return false;
  }
};

export const issueTelegramScrmCookie = (res: Response): void => {
  const secret = cookieSecret();
  if (!secret) throw new Error("Contact Desk cookie signing is not configured.");
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: "owner",
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    jti: randomUUID(),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const token = encoded + "." + sign(encoded, secret);
  const secure = process.env["NODE_ENV"] === "production" || Boolean(process.env["RENDER"]);
  res.setHeader(
    "Set-Cookie",
    COOKIE_NAME + "=" + token +
      "; Path=/api/telegram-scrm; HttpOnly; SameSite=Strict; Max-Age=" +
      SESSION_TTL_SECONDS + (secure ? "; Secure" : ""),
  );
};

export const clearTelegramScrmCookie = (res: Response): void => {
  const secure = process.env["NODE_ENV"] === "production" || Boolean(process.env["RENDER"]);
  res.setHeader(
    "Set-Cookie",
    COOKIE_NAME + "=; Path=/api/telegram-scrm; HttpOnly; SameSite=Strict; Max-Age=0" +
      (secure ? "; Secure" : ""),
  );
};

export const isSameOriginRequest = (req: Request): boolean => {
  const origin = req.get("origin");
  const host = req.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
};

export const requireTelegramScrmSession = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (!isTelegramScrmAuthenticated(req)) {
    res.status(401).json({ error: "Sign in to the Contact Desk to continue." });
    return;
  }
  next();
};

export const requireTelegramScrmSameOrigin = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (!isSameOriginRequest(req)) {
    res.status(403).json({ error: "This request origin is not allowed." });
    return;
  }
  next();
};

export const verifyTelegramScrmPassword = (providedPassword: unknown): boolean => {
  const expectedPassword = accessPassword();
  if (!expectedPassword || typeof providedPassword !== "string") return false;
  const provided = Buffer.from(providedPassword, "utf8");
  const expected = Buffer.from(expectedPassword, "utf8");
  if (provided.length !== expected.length || provided.length === 0) return false;
  return timingSafeEqual(provided, expected);
};
