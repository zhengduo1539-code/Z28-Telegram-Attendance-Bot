import { Router, type Request, type Response } from "express";
import { MongoClient, ObjectId, type Collection, type Db, type Document } from "mongodb";
import { createHash, createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import page from "./storyverse/index.html";
import designSystem from "./storyverse/design-system.css";
import appStyles from "./storyverse/app.css";
import redesignStyles from "./storyverse/redesign.css";

const htmlPage = page.replace("<!-- STORYVERSE_DESIGN_SYSTEM -->", "<style data-storyverse-design-system>\n" + designSystem + "\n</style>\n<style data-storyverse-app-styles>\n" + appStyles + "\n</style>\n<style data-storyverse-redesign>\n" + redesignStyles + "\n</style>");

const GENRES = ["Romance","Fantasy","Science Fiction","Mystery","Thriller","Young Adult","Adventure","Historical Fiction","Horror","Drama","Poetry","Fanfiction","Non-fiction"];
const COOKIE = "storyverse_session";
const TTL = 14 * 24 * 60 * 60;
let client: MongoClient | undefined;
let dbPromise: Promise<Db> | undefined;
let indexesPromise: Promise<void> | undefined;

const getDb = async (): Promise<Db> => {
  const uri = process.env["MONGODB_URI"]?.trim();
  if (!uri) throw new Error("StoryVerse database is not configured.");
  if (!client) client = new MongoClient(uri, { appName: "storyverse-platform", serverSelectionTimeoutMS: 10000, maxPoolSize: 10 });
  if (!dbPromise) dbPromise = client.connect().then(() => client!.db()).catch((error: unknown) => { dbPromise = undefined; throw error; });
  return dbPromise;
};
export const closeStoryVerseDatabase = async (): Promise<void> => {
  if (!client) return;
  await client.close().catch(() => undefined);
  client = undefined; dbPromise = undefined; indexesPromise = undefined;
};
const ensureIndexes = async (db: Db): Promise<void> => {
  if (!indexesPromise) indexesPromise = Promise.all([
    db.collection("storyverse_users").createIndex({ emailLower: 1 }, { unique: true, name: "sv_users_email_unique" }),
    db.collection("storyverse_users").createIndex({ usernameLower: 1 }, { unique: true, name: "sv_users_username_unique" }),
    db.collection("storyverse_users").createIndex({ ownerSlot: 1 }, { unique: true, partialFilterExpression: { ownerSlot: { $exists: true } }, name: "sv_single_owner_slot" }),
    db.collection("storyverse_stories").createIndex({ status: 1, publishedAt: -1 }, { name: "sv_story_discovery" }),
    db.collection("storyverse_stories").createIndex({ authorId: 1, updatedAt: -1 }, { name: "sv_story_author" }),
    db.collection("storyverse_chapters").createIndex({ storyId: 1, order: 1 }, { unique: true, name: "sv_chapter_order_unique" }),
    db.collection("storyverse_library").createIndex({ userId: 1, storyId: 1 }, { unique: true, name: "sv_library_unique" }),
    db.collection("storyverse_likes").createIndex({ userId: 1, storyId: 1 }, { unique: true, name: "sv_like_unique" }),
    db.collection("storyverse_follows").createIndex({ followerId: 1, authorId: 1 }, { unique: true, name: "sv_follow_unique" }),
    db.collection("storyverse_comments").createIndex({ chapterId: 1, createdAt: 1 }, { name: "sv_comments_chapter" }),
    db.collection("storyverse_reports").createIndex({ status: 1, createdAt: -1 }, { name: "sv_reports_queue" }),
    db.collection("storyverse_notifications").createIndex({ userId: 1, createdAt: -1 }, { name: "sv_notifications_user_recent" }),
    db.collection("storyverse_notifications").createIndex({ userId: 1, readAt: 1, createdAt: -1 }, { name: "sv_notifications_user_unread" }),
    db.collection("storyverse_reading_progress").createIndex({ userId: 1, storyId: 1 }, { unique: true, name: "sv_reading_progress_unique" }),
    db.collection("storyverse_reading_progress").createIndex({ userId: 1, lastReadAt: -1 }, { name: "sv_reading_progress_recent" }),
    db.collection("storyverse_bookmarks").createIndex({ userId: 1, chapterId: 1 }, { unique: true, name: "sv_bookmark_unique" }),
    db.collection("storyverse_bookmarks").createIndex({ userId: 1, createdAt: -1 }, { name: "sv_bookmarks_recent" }),
    db.collection("storyverse_reading_lists").createIndex({ userId: 1, nameLower: 1 }, { unique: true, name: "sv_reading_list_name_unique" }),
    db.collection("storyverse_reading_lists").createIndex({ userId: 1, updatedAt: -1 }, { name: "sv_reading_lists_recent" }),
    db.collection("storyverse_password_resets").createIndex({ tokenHash: 1 }, { unique: true, name: "sv_password_reset_token_unique" }),
    db.collection("storyverse_password_resets").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "sv_password_reset_expiry" }),
    db.collection("storyverse_password_resets").createIndex({ userId: 1, createdAt: -1 }, { name: "sv_password_reset_user_recent" }),
    db.collection("storyverse_chapter_revisions").createIndex({ chapterId: 1, createdAt: -1 }, { name: "sv_chapter_revisions_recent" }),
  ]).then(() => undefined).catch((error: unknown) => { indexesPromise = undefined; throw error; });
  await indexesPromise;
};
const dbStore = async () => {
  const db = await getDb(); await ensureIndexes(db);
  return {
    users: db.collection<Document & { _id: string }>("storyverse_users"), stories: db.collection("storyverse_stories"),
    chapters: db.collection("storyverse_chapters"), library: db.collection("storyverse_library"),
    likes: db.collection("storyverse_likes"), follows: db.collection("storyverse_follows"),
    comments: db.collection("storyverse_comments"), reports: db.collection("storyverse_reports"),
    notifications: db.collection("storyverse_notifications"), readingProgress: db.collection("storyverse_reading_progress"),
    bookmarks: db.collection("storyverse_bookmarks"), readingLists: db.collection("storyverse_reading_lists"),
    passwordResets: db.collection("storyverse_password_resets"),
    chapterRevisions: db.collection("storyverse_chapter_revisions"),
  };
};
const createNotifications = async (
  notifications: Collection<Document>,
  recipientIds: string[],
  input: { type: string; title: string; message: string; actorId: string; actorName: string; storyId?: string; chapterId?: string },
): Promise<void> => {
  const recipients = [...new Set(recipientIds)].filter((id) => id && id !== input.actorId);
  if (!recipients.length) return;
  const createdAt = new Date();
  try {
    await notifications.insertMany(recipients.map((userId) => ({
      userId, ...input, readAt: null, createdAt,
    })));
  } catch {
    // Notification delivery must not turn a successfully saved reader action into an API failure.
    console.warn("[StoryVerse] Notification fan-out failed.");
  }
};
const secret = () => process.env["STORYVERSE_SESSION_SECRET"]?.trim() || "";
const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");
const equal = (left: string, right: string) => {
  const a = Buffer.from(left); const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
};
const sessionToken = (id: string, version = 0) => {
  const data = Buffer.from(JSON.stringify({ sub: id, exp: Math.floor(Date.now() / 1000) + TTL, nonce: randomBytes(12).toString("hex"), ver: version })).toString("base64url");
  return data + "." + sign(data);
};
const sessionIdentity = (req: Request): { id: string; version: number } | undefined => {
  if (secret().length < 32) return undefined;
  const cookie = (req.headers.cookie || "").split(";").map((x) => x.trim()).find((x) => x.startsWith(COOKIE + "="));
  if (!cookie) return undefined;
  try {
    const parts = decodeURIComponent(cookie.slice(COOKIE.length + 1)).split(".");
    if (parts.length !== 2 || !equal(parts[1] || "", sign(parts[0] || ""))) return undefined;
    const payload = JSON.parse(Buffer.from(parts[0] || "", "base64url").toString("utf8")) as { sub: string; exp: number; ver?: number };
    if (!payload.sub || payload.exp <= Math.floor(Date.now() / 1000)) return undefined;
    return { id: payload.sub, version: Number.isSafeInteger(payload.ver) && Number(payload.ver) >= 0 ? Number(payload.ver) : 0 };
  } catch { return undefined; }
};
const setCookie = (req: Request, res: Response, id: string, version = 0) => {
  const secure = req.secure || process.env["NODE_ENV"] === "production";
  res.setHeader("Set-Cookie", COOKIE + "=" + encodeURIComponent(sessionToken(id, version)) + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + TTL + (secure ? "; Secure" : ""));
};
const clearCookie = (req: Request, res: Response) => {
  const secure = req.secure || process.env["NODE_ENV"] === "production";
  res.setHeader("Set-Cookie", COOKIE + "=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0" + (secure ? "; Secure" : ""));
};
const userFor = async (req: Request): Promise<Document | undefined> => {
  const identity = sessionIdentity(req); if (!identity) return undefined;
  const { users } = await dbStore();
  const user = await users.findOne({ _id: identity.id });
  if (!user || Number(user["sessionVersion"] || 0) !== identity.version) return undefined;
  return user;
};
const requireUser = async (req: Request, res: Response) => {
  const user = await userFor(req); if (!user) res.status(401).json({ error: "Sign in to continue." }); return user;
};
const requireAdmin = async (req: Request, res: Response) => {
  const user = await requireUser(req, res);
  if (!user) return undefined;
  if (user["role"] !== "admin" || !user["ownerSetupVerifiedAt"]) { res.status(403).json({ error: "Verified StoryVerse owner access is required." }); return undefined; }
  return user;
};
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
const emailValid = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const passwordValid = (value: string) => value.length >= 12 && value.length <= 128;
const tokenHash = (value: string) => createHash("sha256").update(value).digest("hex");
const emailDeliveryConfigured = () => Boolean(process.env["RESEND_API_KEY"]?.trim() && process.env["STORYVERSE_EMAIL_FROM"]?.trim());
const emailHtml = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] || c);
const sendStoryVerseEmail = async (input: { to: string; subject: string; html: string; text: string; idempotencyKey: string }): Promise<void> => {
  const apiKey = process.env["RESEND_API_KEY"]?.trim() || "";
  const from = process.env["STORYVERSE_EMAIL_FROM"]?.trim() || "";
  if (!apiKey || !from) throw new Error("StoryVerse email delivery is not configured.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json",
      "User-Agent": "StoryVerse/1.0",
      "Idempotency-Key": input.idempotencyKey.slice(0, 256),
    },
    body: JSON.stringify({ from, to: [input.to], subject: input.subject, html: input.html, text: input.text }),
  });
  if (!response.ok) {
    console.warn("[StoryVerse] Transactional email provider returned HTTP " + response.status + ".");
    throw new Error("StoryVerse email delivery failed.");
  }
};
const storyVersePublicUrl = () => {
  const configured = process.env["STORYVERSE_PUBLIC_URL"]?.trim() || "https://z28-telegram-attendance-bot-pcs8.onrender.com/storyverse/";
  const url = new URL(configured);
  if (url.protocol !== "https:") throw new Error("StoryVerse public URL must use HTTPS.");
  url.pathname = url.pathname.replace(/\/+$/, "") + "/sign-in";
  return url;
};
const validId = (id: string) => ObjectId.isValid(id) && new ObjectId(id).toHexString() === id.toLowerCase();
const slug = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "story";
const safeRegex = (value: string) => value.split("").map((c) => "\\^$.*+?()[]{}|".includes(c) ? "\\" + c : c).join("");
const dto = (story: Document) => ({
  id: String(story["_id"]), authorId: String(story["authorId"]), authorName: String(story["authorName"] || "Unknown author"),
  title: String(story["title"] || ""), summary: String(story["summary"] || ""), genre: String(story["genre"] || "General"),
  tags: Array.isArray(story["tags"]) ? story["tags"] : [], coverUrl: String(story["coverUrl"] || ""),
  status: String(story["status"] || "draft"), views: Number(story["views"] || 0), likes: Number(story["likes"] || 0),
  chapterCount: Number(story["chapterCount"] || 0),
  publishedAt: story["publishedAt"] ? new Date(story["publishedAt"]).toISOString() : null,
  updatedAt: new Date(story["updatedAt"] || Date.now()).toISOString(),
});
const buckets = new Map<string, { count: number; reset: number }>();
const limited = (req: Request, res: Response, name: string, limit: number, ms: number) => {
  const now = Date.now(); const key = name + ":" + (req.ip || req.socket.remoteAddress || "unknown"); const item = buckets.get(key);
  if (!item || item.reset <= now) { buckets.set(key, { count: 1, reset: now + ms }); return true; }
  if (item.count >= limit) { res.setHeader("Retry-After", String(Math.ceil((item.reset - now) / 1000))); res.status(429).json({ error: "Too many attempts. Please try again later." }); return false; }
  item.count += 1; return true;
};
const sameOrigin = (req: Request, res: Response) => {
  if (req.header("sec-fetch-site") === "cross-site") { res.status(403).json({ error: "Cross-site request blocked." }); return false; }
  const origin = req.header("origin");
  if (origin) { try { if (new URL(origin).host !== req.get("host")) { res.status(403).json({ error: "Request origin could not be verified." }); return false; } } catch { res.status(403).json({ error: "Request origin could not be verified." }); return false; } }
  return true;
};

export const storyVerseUiRouter = Router();
storyVerseUiRouter.get(["/", "", "/sign-in", "/create-account"], (_req, res) => { res.setHeader("Cache-Control", "no-store"); res.type("html").send(htmlPage); });

export const storyVerseApiRouter = Router();
storyVerseApiRouter.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (!sameOrigin(req, res)) return;
  next();
});
storyVerseApiRouter.get("/status", (_req, res) => res.json({
  service: "storyverse", databaseConfigured: Boolean(process.env["MONGODB_URI"]?.trim()),
  sessionConfigured: secret().length >= 32, emailDeliveryConfigured: emailDeliveryConfigured(), genres: GENRES,
}));

storyVerseApiRouter.post("/auth/register", async (req, res): Promise<Response | void> => {
  if (!limited(req, res, "register", 5, 3600000)) return;
  if (secret().length < 32) return res.status(503).json({ error: "StoryVerse sign-in is not configured yet." });
  const username = clean(req.body?.username, 24); const email = clean(req.body?.email, 254).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const displayName = clean(req.body?.displayName, 60) || username;
  if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) return res.status(400).json({ error: "Username must be 3–24 characters using letters, numbers or underscores." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (!passwordValid(password)) return res.status(400).json({ error: "Password must be 12–128 characters." });
  const { users } = await dbStore(); const salt = randomBytes(16).toString("hex"); const passwordHash = scryptSync(password, salt, 64).toString("hex"); const id = randomUUID();
  const adminEmail = process.env["STORYVERSE_ADMIN_EMAIL"]?.trim().toLowerCase();
  try {
    await users.insertOne({ _id: id, username, usernameLower: username.toLowerCase(), displayName, email, emailLower: email, bio: "", avatarUrl: "", passwordSalt: salt, passwordHash, sessionVersion: 0, role: "reader", createdAt: new Date() });
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000) return res.status(409).json({ error: "That email or username is already registered." });
    throw error;
  }
  setCookie(req, res, id, 0); res.setHeader("Cache-Control", "no-store"); res.status(201).json({ user: { id, username, displayName, email, bio: "", avatarUrl: "", role: "reader", canClaimOwner: Boolean(adminEmail && adminEmail === email) } });
});
storyVerseApiRouter.post("/auth/login", async (req, res): Promise<Response | void> => {
  if (!limited(req, res, "login", 8, 900000)) return;
  if (secret().length < 32) return res.status(503).json({ error: "StoryVerse sign-in is not configured yet." });
  const email = clean(req.body?.email, 254).toLowerCase(); const password = typeof req.body?.password === "string" ? req.body.password : "";
  const { users } = await dbStore(); const user = await users.findOne({ emailLower: email });
  if (!user || !user["passwordSalt"] || !user["passwordHash"]) return res.status(401).json({ error: "Email or password is incorrect." });
  const attempted = scryptSync(password, String(user["passwordSalt"]), 64).toString("hex");
  if (!equal(attempted, String(user["passwordHash"]))) return res.status(401).json({ error: "Email or password is incorrect." });
  const adminEmail = process.env["STORYVERSE_ADMIN_EMAIL"]?.trim().toLowerCase();
  const verifiedOwner = user["role"] === "admin" && Boolean(user["ownerSetupVerifiedAt"]);
  setCookie(req, res, String(user["_id"]), Number(user["sessionVersion"] || 0)); res.setHeader("Cache-Control", "no-store");
  res.json({ user: { id: String(user["_id"]), username: user["username"], displayName: user["displayName"], email: user["email"], bio: user["bio"] || "", avatarUrl: user["avatarUrl"] || "", role: verifiedOwner ? "admin" : "reader", canClaimOwner: Boolean(adminEmail && adminEmail === email && !verifiedOwner) } });
});
storyVerseApiRouter.post("/auth/forgot-password", async (req, res): Promise<Response | void> => {
  if (!limited(req, res, "forgot-password", 5, 3600000)) return;
  const email = clean(req.body?.email, 254).toLowerCase();
  if (!emailValid(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (!emailDeliveryConfigured()) return res.status(503).json({ error: "Password recovery is not available yet. StoryVerse email delivery has not been configured." });
  if (!limited(req, res, "forgot-password-email:" + email, 3, 3600000)) return;
  const { users, passwordResets } = await dbStore();
  const user = await users.findOne({ emailLower: email });
  if (user) {
    const token = randomBytes(32).toString("base64url");
    const digest = tokenHash(token);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 15 * 60 * 1000);
    await passwordResets.updateMany({ userId: String(user["_id"]), usedAt: { $exists: false } }, { $set: { usedAt: now, replacedAt: now } });
    await passwordResets.insertOne({ _id: randomUUID(), userId: String(user["_id"]), tokenHash: digest, createdAt: now, expiresAt });
    const url = storyVersePublicUrl();
    url.hash = new URLSearchParams({ resetToken: token }).toString();
    const actionUrl = url.toString();
    const displayName = emailHtml(String(user["displayName"] || user["username"] || "reader"));
    const html = '<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:28px;border:1px solid #e9e6de;border-radius:16px;color:#27251f"><h1 style="color:#5c4bd8">Reset your StoryVerse password</h1><p>Hello ' + displayName + ',</p><p>We received a request to reset your StoryVerse password. This link expires in 15 minutes and can only be used once.</p><p style="margin:28px 0"><a href="' + actionUrl + '" style="background:#5c4bd8;color:white;text-decoration:none;padding:13px 20px;border-radius:24px;display:inline-block">Choose a new password</a></p><p>If you did not request this, you can safely ignore this email. Your password will not change.</p><p style="font-size:12px;color:#77756d">For your security, never share this link with anyone.</p></div>';
    const text = "Hello " + String(user["displayName"] || user["username"] || "reader") + ",\n\nUse this one-time StoryVerse password reset link within 15 minutes:\n" + actionUrl + "\n\nIf you did not request this, ignore this email.";
    try {
      await sendStoryVerseEmail({ to: email, subject: "Reset your StoryVerse password", html, text, idempotencyKey: "storyverse-password-reset-" + digest });
    } catch {
      await passwordResets.deleteOne({ tokenHash: digest });
      return res.status(503).json({ error: "The recovery email could not be sent. Please try again later." });
    }
  }
  res.setHeader("Cache-Control", "no-store");
  return res.status(202).json({ message: "If an account with that email exists, a password reset link has been sent." });
});
storyVerseApiRouter.post("/auth/reset-password", async (req, res): Promise<Response | void> => {
  if (!limited(req, res, "reset-password", 8, 900000)) return;
  const token = clean(req.body?.token, 128);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return res.status(400).json({ error: "This password reset link is invalid or expired. Request a new one." });
  if (!passwordValid(password)) return res.status(400).json({ error: "Password must be 12–128 characters." });
  const { users, passwordResets } = await dbStore();
  const now = new Date();
  const reset = await passwordResets.findOne({ tokenHash: tokenHash(token), expiresAt: { $gt: now }, usedAt: { $exists: false } });
  if (!reset) return res.status(400).json({ error: "This password reset link is invalid or expired. Request a new one." });
  const consumed = await passwordResets.updateOne({ _id: reset["_id"], usedAt: { $exists: false }, expiresAt: { $gt: now } }, { $set: { usedAt: now } });
  if (!consumed.matchedCount) return res.status(400).json({ error: "This password reset link has already been used. Request a new one." });
  const salt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(password, salt, 64).toString("hex");
  const updated = await users.updateOne({ _id: reset["userId"] }, {
    $set: { passwordSalt: salt, passwordHash, passwordChangedAt: now },
    $inc: { sessionVersion: 1 },
  });
  if (!updated.matchedCount) return res.status(400).json({ error: "This account is no longer available." });
  await passwordResets.updateMany({ userId: reset["userId"], usedAt: { $exists: false } }, { $set: { usedAt: now, revokedAt: now } });
  res.setHeader("Cache-Control", "no-store");
  return res.json({ ok: true, message: "Your password has been changed. Sign in with your new password." });
});
storyVerseApiRouter.post("/auth/change-password", async (req, res): Promise<Response | void> => {
  if (!limited(req, res, "change-password", 5, 900000)) return;
  const user = await requireUser(req, res); if (!user) return;
  const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
  const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
  if (!currentPassword || !user["passwordSalt"] || !user["passwordHash"]) return res.status(400).json({ error: "Enter your current password." });
  const attempted = scryptSync(currentPassword, String(user["passwordSalt"]), 64).toString("hex");
  if (!equal(attempted, String(user["passwordHash"]))) return res.status(401).json({ error: "Your current password is incorrect." });
  if (!passwordValid(newPassword)) return res.status(400).json({ error: "New password must be 12–128 characters." });
  if (equal(attempted, scryptSync(newPassword, String(user["passwordSalt"]), 64).toString("hex"))) return res.status(400).json({ error: "Choose a password you have not used for this account." });
  const version = Number(user["sessionVersion"] || 0) + 1;
  const now = new Date();
  const { users } = await dbStore();
  const salt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(newPassword, salt, 64).toString("hex");
  await users.updateOne({ _id: user["_id"] }, { $set: { passwordSalt: salt, passwordHash, sessionVersion: version, passwordChangedAt: now } });
  setCookie(req, res, String(user["_id"]), version);
  res.setHeader("Cache-Control", "no-store");
  return res.json({ ok: true, message: "Password updated. Other active sign-ins have been invalidated." });
});
storyVerseApiRouter.post("/auth/logout-all", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { users } = await dbStore();
  await users.updateOne({ _id: user["_id"] }, { $inc: { sessionVersion: 1 }, $set: { sessionsRevokedAt: new Date() } });
  clearCookie(req, res);
  res.setHeader("Cache-Control", "no-store");
  return res.json({ ok: true });
});
storyVerseApiRouter.post("/auth/claim-owner", async (req, res): Promise<Response | void> => {
  if (!limited(req, res, "owner-claim", 5, 3600000)) return;
  const user = await requireUser(req, res); if (!user) return;
  const adminEmail = process.env["STORYVERSE_ADMIN_EMAIL"]?.trim().toLowerCase();
  const setupToken = process.env["STORYVERSE_ADMIN_SETUP_TOKEN"]?.trim() || "";
  const suppliedToken = typeof req.body?.setupToken === "string" ? req.body.setupToken : "";
  if (!adminEmail || !setupToken || setupToken.length < 32) return res.status(503).json({ error: "Owner activation is not configured." });
  if (String(user["emailLower"] || "").toLowerCase() !== adminEmail || !equal(suppliedToken, setupToken)) return res.status(403).json({ error: "Owner email or activation code is incorrect." });
  const { users } = await dbStore();
  const existingOwner = await users.findOne({ ownerSlot: "storyverse-owner" });
  if (existingOwner && String(existingOwner["_id"]) !== String(user["_id"])) return res.status(409).json({ error: "A verified StoryVerse owner is already assigned." });
  if (user["role"] === "admin" && user["ownerSetupVerifiedAt"]) return res.status(409).json({ error: "Owner access is already activated." });
  const activatedAt = new Date();
  try {
    const activation = await users.updateOne(
      { _id: user["_id"], ownerSlot: { $exists: false } },
      { $set: { role: "admin", ownerSlot: "storyverse-owner", ownerSetupVerifiedAt: activatedAt } },
    );
    if (!activation.matchedCount) return res.status(409).json({ error: "Owner access is already activated." });
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000) {
      return res.status(409).json({ error: "A verified StoryVerse owner is already assigned." });
    }
    throw error;
  }
  res.json({ user: { id: String(user["_id"]), username: user["username"], displayName: user["displayName"], email: user["email"], bio: user["bio"] || "", avatarUrl: user["avatarUrl"] || "", role: "admin", canClaimOwner: false } });
});
storyVerseApiRouter.post("/auth/logout", (req, res) => { clearCookie(req, res); res.setHeader("Cache-Control", "no-store"); res.json({ ok: true }); });
storyVerseApiRouter.get("/auth/me", async (req, res): Promise<Response | void> => {
  const user = await userFor(req); res.setHeader("Cache-Control", "no-store");
  const adminEmail = process.env["STORYVERSE_ADMIN_EMAIL"]?.trim().toLowerCase();
  const verifiedOwner = Boolean(user && user["role"] === "admin" && user["ownerSetupVerifiedAt"]);
  res.json({ user: user ? { id: String(user["_id"]), username: user["username"], displayName: user["displayName"], email: user["email"], bio: user["bio"] || "", avatarUrl: user["avatarUrl"] || "", role: verifiedOwner ? "admin" : "reader", canClaimOwner: Boolean(adminEmail && user["emailLower"] === adminEmail && !verifiedOwner) } : null });
});
storyVerseApiRouter.patch("/me/profile", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const displayName = clean(req.body?.displayName, 60);
  const bio = clean(req.body?.bio, 500);
  const avatarUrl = clean(req.body?.avatarUrl, 500);
  if (displayName.length < 2) return res.status(400).json({ error: "Display name must contain at least 2 characters." });
  if (avatarUrl && !/^https:\/\/[^ ]+$/i.test(avatarUrl)) return res.status(400).json({ error: "Profile image must use an HTTPS URL." });
  const { users } = await dbStore();
  await users.updateOne({ _id: user["_id"] }, { $set: { displayName, bio, avatarUrl, updatedAt: new Date() } });
  res.json({ user: { id: String(user["_id"]), username: user["username"], displayName, email: user["email"], bio, avatarUrl, role: user["role"] } });
});
storyVerseApiRouter.get("/genres", (_req, res) => res.json({ genres: GENRES }));
storyVerseApiRouter.get("/me/reading-progress", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { readingProgress, stories, chapters } = await dbStore();
  const userId = String(user["_id"]);
  const rows = await readingProgress.find({ userId }).sort({ lastReadAt: -1 }).limit(20).toArray();
  const items = await Promise.all(rows.map(async (entry) => {
    const storyId = String(entry["storyId"] || "");
    const chapterId = String(entry["chapterId"] || "");
    if (!validId(storyId) || !validId(chapterId)) {
      await readingProgress.deleteOne({ _id: entry["_id"], userId });
      return null;
    }
    const [story, chapter] = await Promise.all([
      stories.findOne({ _id: new ObjectId(storyId), status: "published" }),
      chapters.findOne({ _id: new ObjectId(chapterId), storyId, status: "published" }),
    ]);
    if (!story || !chapter) {
      await readingProgress.deleteOne({ _id: entry["_id"], userId });
      return null;
    }
    const chapterCount = await chapters.countDocuments({ storyId, status: "published" });
    const order = Math.max(1, Number(chapter["order"] || 1));
    const progressPercent = chapterCount ? Math.min(100, Math.round((order / chapterCount) * 100)) : 0;
    return {
      story: dto({ ...story, chapterCount }),
      chapter: { id: chapterId, title: String(chapter["title"] || "Untitled chapter"), order },
      progressPercent,
      scrollPercent: Math.max(0, Math.min(100, Math.round(Number(entry["scrollPercent"] || 0)))),
      lastReadAt: new Date(entry["lastReadAt"] || entry["updatedAt"] || Date.now()).toISOString(),
    };
  }));
  res.setHeader("Cache-Control", "no-store");
  res.json({ progress: items.filter(Boolean) });
});
storyVerseApiRouter.post("/me/reading-progress", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const rawStoryId = clean(req.body?.storyId, 40);
  const rawChapterId = clean(req.body?.chapterId, 40);
  const rawScrollPercent = req.body?.scrollPercent;
  const scrollPercent = rawScrollPercent === undefined ? 0 : Number(rawScrollPercent);
  if (!Number.isFinite(scrollPercent) || scrollPercent < 0 || scrollPercent > 100) return res.status(400).json({ error: "Reading position must be between 0 and 100." });
  if (!validId(rawStoryId) || !validId(rawChapterId)) return res.status(400).json({ error: "A valid story and chapter are required." });
  const storyId = new ObjectId(rawStoryId).toHexString();
  const chapterId = new ObjectId(rawChapterId).toHexString();
  const { stories, chapters, readingProgress } = await dbStore();
  const [story, chapter] = await Promise.all([
    stories.findOne({ _id: new ObjectId(storyId), status: "published" }),
    chapters.findOne({ _id: new ObjectId(chapterId), storyId, status: "published" }),
  ]);
  if (!story || !chapter) return res.status(404).json({ error: "Published story or chapter not found." });
  const now = new Date();
  const filter = { userId: String(user["_id"]), storyId };
  const update = { $set: { chapterId, chapterOrder: Number(chapter["order"] || 1), scrollPercent: Math.round(scrollPercent), lastReadAt: now, updatedAt: now }, $setOnInsert: { createdAt: now } };
  try {
    await readingProgress.updateOne(filter, update, { upsert: true });
  } catch (error: unknown) {
    // A near-simultaneous chapter navigation can race on the unique user/story key.
    if (typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000) {
      await readingProgress.updateOne(filter, { $set: update.$set });
    } else {
      throw error;
    }
  }
  res.setHeader("Cache-Control", "no-store");
  res.json({ saved: true, storyId, chapterId, chapterOrder: Number(chapter["order"] || 1), scrollPercent: Math.round(scrollPercent), lastReadAt: now.toISOString() });
});
storyVerseApiRouter.delete("/me/reading-progress/:storyId", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const rawStoryId = String(req.params.storyId || "");
  if (!validId(rawStoryId)) return res.status(404).json({ error: "Reading history item not found." });
  const storyId = new ObjectId(rawStoryId).toHexString();
  const { readingProgress } = await dbStore();
  await readingProgress.deleteOne({ userId: String(user["_id"]), storyId });
  res.json({ removed: true });
});


storyVerseApiRouter.get("/me/bookmarks", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { bookmarks, stories, chapters } = await dbStore();
  const userId = String(user["_id"]);
  const rows = await bookmarks.find({ userId }).sort({ createdAt: -1 }).limit(50).toArray();
  const storyIds = [...new Set(rows.map((row) => String(row["storyId"] || "")).filter(validId))];
  const chapterIds = [...new Set(rows.map((row) => String(row["chapterId"] || "")).filter(validId))];
  const [storyRows, chapterRows] = await Promise.all([
    storyIds.length ? stories.find({ _id: { $in: storyIds.map((id) => new ObjectId(id)) }, status: "published" }).toArray() : [],
    chapterIds.length ? chapters.find({ _id: { $in: chapterIds.map((id) => new ObjectId(id)) }, status: "published" }).toArray() : [],
  ]);
  const storyMap = new Map(storyRows.map((item) => [String(item["_id"]), item]));
  const chapterMap = new Map(chapterRows.map((item) => [String(item["_id"]), item]));
  const staleIds: unknown[] = [];
  const items = rows.flatMap((row) => {
    const storyId = String(row["storyId"] || "");
    const chapterId = String(row["chapterId"] || "");
    const story = storyMap.get(storyId);
    const chapter = chapterMap.get(chapterId);
    if (!validId(storyId) || !validId(chapterId) || !story || !chapter || String(chapter["storyId"]) !== storyId) {
      staleIds.push(row["_id"]);
      return [];
    }
    return [{
      id: String(row["_id"]), story: dto(story),
      chapter: { id: chapterId, title: String(chapter["title"] || "Untitled chapter"), order: Number(chapter["order"] || 1) },
      createdAt: new Date(row["createdAt"] || Date.now()).toISOString(),
    }];
  });
  if (staleIds.length) await bookmarks.deleteMany({ userId, _id: { $in: staleIds } });
  res.setHeader("Cache-Control", "no-store");
  res.json({ bookmarks: items });
});
storyVerseApiRouter.get("/me/bookmarks/check/:chapterId", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const chapterId = String(req.params.chapterId || "");
  if (!validId(chapterId)) return res.status(400).json({ error: "A valid chapter is required." });
  const { bookmarks } = await dbStore();
  const saved = Boolean(await bookmarks.findOne({ userId: String(user["_id"]), chapterId: new ObjectId(chapterId).toHexString() }));
  res.json({ saved });
});
storyVerseApiRouter.post("/chapters/:chapterId/bookmark", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const chapterId = String(req.params.chapterId || "");
  if (!validId(chapterId)) return res.status(400).json({ error: "A valid chapter is required." });
  const { chapters, stories, bookmarks } = await dbStore();
  const normalizedId = new ObjectId(chapterId).toHexString();
  const chapter = await chapters.findOne({ _id: new ObjectId(normalizedId), status: "published" });
  if (!chapter) return res.status(404).json({ error: "Published chapter not found." });
  const storyId = String(chapter["storyId"] || "");
  const story = validId(storyId) ? await stories.findOne({ _id: new ObjectId(storyId), status: "published" }) : null;
  if (!story) return res.status(404).json({ error: "Published story not found." });
  const userId = String(user["_id"]);
  try { await bookmarks.insertOne({ userId, storyId, chapterId: normalizedId, createdAt: new Date() }); }
  catch (error: unknown) {
    if (!(typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000)) throw error;
  }
  res.status(200).json({ saved: true, chapterId: normalizedId });
});
storyVerseApiRouter.delete("/chapters/:chapterId/bookmark", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const chapterId = String(req.params.chapterId || "");
  if (!validId(chapterId)) return res.status(400).json({ error: "A valid chapter is required." });
  const { bookmarks } = await dbStore();
  await bookmarks.deleteOne({ userId: String(user["_id"]), chapterId: new ObjectId(chapterId).toHexString() });
  res.json({ removed: true });
});
storyVerseApiRouter.get("/me/reading-lists", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { readingLists, stories } = await dbStore();
  const userId = String(user["_id"]);
  const rows = await readingLists.find({ userId }).sort({ updatedAt: -1 }).limit(50).toArray();
  const allIds = [...new Set(rows.flatMap((row) => Array.isArray(row["storyIds"]) ? row["storyIds"].map(String).filter(validId) : []))];
  const storyRows = allIds.length ? await stories.find({ _id: { $in: allIds.map((id) => new ObjectId(id)) }, status: "published" }).toArray() : [];
  const storyMap = new Map(storyRows.map((item) => [String(item["_id"]), item]));
  const lists = await Promise.all(rows.map(async (row) => {
    const storedIds = Array.isArray(row["storyIds"]) ? row["storyIds"].map(String).filter(validId) : [];
    const storyIds = storedIds.filter((id) => storyMap.has(id));
    if (storyIds.length !== storedIds.length) await readingLists.updateOne({ _id: row["_id"], userId }, { $set: { storyIds, updatedAt: new Date() } });
    const listStories = storyIds.map((id) => storyMap.get(id)).filter((story): story is Document => Boolean(story)).map(dto);
    return { id: String(row["_id"]), name: String(row["name"] || "Untitled list"), storyCount: listStories.length, stories: listStories };
  }));
  res.setHeader("Cache-Control", "no-store");
  res.json({ lists });
});
storyVerseApiRouter.post("/me/reading-lists", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const name = clean(req.body?.name, 40);
  if (name.length < 2) return res.status(400).json({ error: "List name must contain at least 2 characters." });
  const { readingLists } = await dbStore();
  const now = new Date();
  try {
    const result = await readingLists.insertOne({ userId: String(user["_id"]), name, nameLower: name.toLowerCase(), storyIds: [], createdAt: now, updatedAt: now });
    res.status(201).json({ list: { id: result.insertedId.toHexString(), name, storyCount: 0 } });
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000) {
      return res.status(409).json({ error: "A reading list with that name already exists." });
    }
    throw error;
  }
});
storyVerseApiRouter.patch("/me/reading-lists/:listId", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const listId = String(req.params.listId || "");
  const name = clean(req.body?.name, 40);
  if (!validId(listId)) return res.status(404).json({ error: "Reading list not found." });
  if (name.length < 2) return res.status(400).json({ error: "List name must contain at least 2 characters." });
  const { readingLists } = await dbStore();
  const userId = String(user["_id"]);
  const list = await readingLists.findOne({ _id: new ObjectId(listId), userId });
  if (!list) return res.status(404).json({ error: "Reading list not found." });
  const duplicate = await readingLists.findOne({ userId, nameLower: name.toLowerCase(), _id: { $ne: list["_id"] } });
  if (duplicate) return res.status(409).json({ error: "A reading list with that name already exists." });
  await readingLists.updateOne({ _id: list["_id"], userId }, { $set: { name, nameLower: name.toLowerCase(), updatedAt: new Date() } });
  res.json({ list: { id: listId, name, storyCount: Array.isArray(list["storyIds"]) ? list["storyIds"].length : 0 } });
});
storyVerseApiRouter.post("/me/reading-lists/:listId/stories", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const listId = String(req.params.listId || "");
  const storyId = clean(req.body?.storyId, 40);
  if (!validId(listId) || !validId(storyId)) return res.status(400).json({ error: "A valid reading list and story are required." });
  const { readingLists, stories } = await dbStore();
  const [list, story] = await Promise.all([
    readingLists.findOne({ _id: new ObjectId(listId), userId: String(user["_id"]) }),
    stories.findOne({ _id: new ObjectId(storyId), status: "published" }),
  ]);
  if (!list) return res.status(404).json({ error: "Reading list not found." });
  if (!story) return res.status(404).json({ error: "Published story not found." });
  await readingLists.updateOne({ _id: list["_id"], userId: String(user["_id"]) }, { $addToSet: { storyIds: new ObjectId(storyId).toHexString() }, $set: { updatedAt: new Date() } });
  res.json({ saved: true, listId, storyId });
});
storyVerseApiRouter.delete("/me/reading-lists/:listId/stories/:storyId", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const listId = String(req.params.listId || "");
  const storyId = String(req.params.storyId || "");
  if (!validId(listId) || !validId(storyId)) return res.status(400).json({ error: "A valid reading list and story are required." });
  const { readingLists } = await dbStore();
  const result = await readingLists.updateOne(
    { _id: new ObjectId(listId), userId: String(user["_id"]) },
    { $pull: { storyIds: new ObjectId(storyId).toHexString() }, $set: { updatedAt: new Date() } },
  );
  if (!result.matchedCount) return res.status(404).json({ error: "Reading list not found." });
  res.json({ removed: true });
});
storyVerseApiRouter.delete("/me/reading-lists/:listId", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const listId = String(req.params.listId || "");
  if (!validId(listId)) return res.status(404).json({ error: "Reading list not found." });
  const { readingLists } = await dbStore();
  const result = await readingLists.deleteOne({ _id: new ObjectId(listId), userId: String(user["_id"]) });
  if (!result.deletedCount) return res.status(404).json({ error: "Reading list not found." });
  res.json({ removed: true });
});
storyVerseApiRouter.get("/me/notifications/count", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { notifications } = await dbStore(); const userId = String(user["_id"]);
  const unreadCount = await notifications.countDocuments({ userId, readAt: null });
  res.setHeader("Cache-Control", "no-store");
  res.json({ unreadCount });
});
storyVerseApiRouter.get("/me/notifications", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { notifications } = await dbStore(); const userId = String(user["_id"]);
  const [rows, unreadCount] = await Promise.all([
    notifications.find({ userId }).sort({ createdAt: -1 }).limit(40).toArray(),
    notifications.countDocuments({ userId, readAt: null }),
  ]);
  res.setHeader("Cache-Control", "no-store");
  res.json({ unreadCount, notifications: rows.map((item) => ({
    id: String(item["_id"]), type: String(item["type"]), title: String(item["title"]),
    message: String(item["message"]), actorId: String(item["actorId"] || ""), actorName: String(item["actorName"] || ""),
    storyId: String(item["storyId"] || ""), chapterId: String(item["chapterId"] || ""),
    readAt: item["readAt"] ? new Date(item["readAt"]).toISOString() : null,
    createdAt: new Date(item["createdAt"]).toISOString(),
  })) });
});
storyVerseApiRouter.patch("/me/notifications/:notificationId/read", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.notificationId || ""); if (!validId(id)) return res.status(404).json({ error: "Notification not found." });
  const { notifications } = await dbStore();
  const result = await notifications.updateOne({ _id: new ObjectId(id), userId: String(user["_id"]), readAt: null }, { $set: { readAt: new Date() } });
  res.json({ marked: result.matchedCount > 0 });
});
storyVerseApiRouter.post("/me/notifications/read-all", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { notifications } = await dbStore();
  const result = await notifications.updateMany({ userId: String(user["_id"]), readAt: null }, { $set: { readAt: new Date() } });
  res.json({ markedCount: result.modifiedCount });
});

storyVerseApiRouter.get("/stories", async (req, res): Promise<Response | void> => {
  const { stories } = await dbStore(); const filter: Document = { status: "published" };
  const genre = clean(req.query.genre, 60); const q = clean(req.query.q, 80);
  if (genre && genre !== "All") filter["genre"] = genre;
  if (q) { const regex = new RegExp(safeRegex(q), "i"); filter["$or"] = [{ title: regex }, { summary: regex }, { authorName: regex }, { tags: regex }]; }
  const sortMode = clean(req.query.sort, 20);
  const sort: Record<string, 1 | -1> = sortMode === "popular" ? { likes: -1, views: -1, publishedAt: -1 } : sortMode === "updated" ? { updatedAt: -1, publishedAt: -1 } : { publishedAt: -1 };
  const rows = await stories.find(filter).sort(sort).limit(40).toArray(); res.setHeader("Cache-Control", "no-store"); res.json({ stories: rows.map(dto) });
});
storyVerseApiRouter.get("/recommendations", async (req, res): Promise<Response | void> => {
  const user = await userFor(req);
  const { stories, library, likes, follows, readingProgress } = await dbStore();
  const excluded = new Set<string>();
  const selected = new Map<string, Document>();
  let preferredGenres: string[] = [];
  let followedAuthorIds: string[] = [];
  if (user) {
    const userId = String(user["_id"]);
    const [savedRows, likedRows, progressRows, followRows] = await Promise.all([
      library.find({ userId }).sort({ createdAt: -1 }).limit(40).toArray(),
      likes.find({ userId }).sort({ createdAt: -1 }).limit(40).toArray(),
      readingProgress.find({ userId }).sort({ lastReadAt: -1 }).limit(40).toArray(),
      follows.find({ followerId: userId }).sort({ createdAt: -1 }).limit(100).toArray(),
    ]);
    const progressIds = progressRows.map((row) => String(row["storyId"] || "")).filter(validId);
    const savedIds = savedRows.map((row) => String(row["storyId"] || "")).filter(validId);
    const likedIds = likedRows.map((row) => String(row["storyId"] || "")).filter(validId);
    const seedIds = [...new Set([...progressIds, ...savedIds, ...likedIds])];
    seedIds.forEach((id) => excluded.add(id));
    followedAuthorIds = [...new Set(followRows.map((row) => String(row["authorId"] || "")).filter(Boolean))];
    if (seedIds.length) {
      const seeds = await stories.find({ _id: { $in: seedIds.map((id) => new ObjectId(id)) }, status: "published" }).toArray();
      const scores = new Map<string, number>();
      for (const seed of seeds) {
        const genreName = String(seed["genre"] || "");
        if (genreName) {
          const storyId = String(seed["_id"]);
          const weight = progressIds.includes(storyId) ? 3 : savedIds.includes(storyId) ? 2 : 1;
          scores.set(genreName, (scores.get(genreName) || 0) + weight);
        }
      }
      preferredGenres = [...scores.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name);
    }
    if (followedAuthorIds.length) {
      const followedStories = await stories.find({
        status: "published", authorId: { $in: followedAuthorIds },
        _id: { $nin: [...excluded].filter(validId).map((id) => new ObjectId(id)) },
      }).sort({ updatedAt: -1, publishedAt: -1 }).limit(12).toArray();
      for (const story of followedStories) selected.set(String(story["_id"]), story);
    }
  }
  const remaining = 12 - selected.size;
  if (remaining > 0) {
    const omitIds = [...new Set([...excluded, ...selected.keys()])].filter(validId).map((id) => new ObjectId(id));
    const filter: Document = { status: "published" };
    if (preferredGenres.length) filter["genre"] = { $in: preferredGenres };
    if (omitIds.length) filter["_id"] = { $nin: omitIds };
    const genreRows = await stories.find(filter).sort({ likes: -1, views: -1, publishedAt: -1 }).limit(remaining).toArray();
    for (const story of genreRows) selected.set(String(story["_id"]), story);
  }
  if (selected.size < 12) {
    const omitIds = [...new Set([...excluded, ...selected.keys()])].filter(validId).map((id) => new ObjectId(id));
    const communityRows = await stories.find({ status: "published", ...(omitIds.length ? { _id: { $nin: omitIds } } : {}) })
      .sort({ likes: -1, views: -1, publishedAt: -1 }).limit(12 - selected.size).toArray();
    for (const story of communityRows) selected.set(String(story["_id"]), story);
  }
  const basis = followedAuthorIds.length ? "followed_authors" : preferredGenres.length ? "reading_interests" : "community_popularity";
  res.setHeader("Cache-Control", "no-store");
  res.json({ stories: [...selected.values()].slice(0, 12).map(dto), basis });
});
storyVerseApiRouter.get("/stories/:storyId", async (req, res): Promise<Response | void> => {
  const id = String(req.params.storyId || ""); if (!validId(id)) return res.status(404).json({ error: "Story not found." });
  const { stories, chapters } = await dbStore(); const story = await stories.findOne({ _id: new ObjectId(id) });
  if (!story) return res.status(404).json({ error: "Story not found." });
  if (story["status"] !== "published") { const user = await userFor(req); if (!user || String(user["_id"]) !== String(story["authorId"])) return res.status(404).json({ error: "Story not found." }); }
  if (story["status"] === "published") await stories.updateOne({ _id: story["_id"] }, { $inc: { views: 1 } });
  const chapterCount = await chapters.countDocuments({ storyId: id, status: "published" });
  res.json({ story: dto({ ...story, chapterCount, views: Number(story["views"] || 0) + (story["status"] === "published" ? 1 : 0) }) });
});
storyVerseApiRouter.get("/stories/:storyId/chapters", async (req, res): Promise<Response | void> => {
  const id = String(req.params.storyId || ""); if (!validId(id)) return res.status(404).json({ error: "Story not found." });
  const { stories, chapters } = await dbStore(); const story = await stories.findOne({ _id: new ObjectId(id) }); if (!story) return res.status(404).json({ error: "Story not found." });
  const user = await userFor(req); const owner = Boolean(user && String(user["_id"]) === String(story["authorId"]));
  if (story["status"] !== "published" && !owner) return res.status(404).json({ error: "Story not found." });
  const filter: Document = { storyId: id }; if (!owner) filter["status"] = "published";
  const rows = await chapters.find(filter).sort({ order: 1 }).toArray();
  res.json({ chapters: rows.map((item) => ({ id: String(item["_id"]), title: item["title"], order: item["order"], wordCount: item["wordCount"], status: item["status"], publishedAt: item["publishedAt"] || null })) });
});
storyVerseApiRouter.get("/chapters/:chapterId", async (req, res): Promise<Response | void> => {
  const id = String(req.params.chapterId || ""); if (!validId(id)) return res.status(404).json({ error: "Chapter not found." });
  const { chapters, stories } = await dbStore(); const chapter = await chapters.findOne({ _id: new ObjectId(id) }); if (!chapter) return res.status(404).json({ error: "Chapter not found." });
  const story = await stories.findOne({ _id: new ObjectId(String(chapter["storyId"])) }); if (!story) return res.status(404).json({ error: "Story not found." });
  const user = await userFor(req); const owner = Boolean(user && String(user["_id"]) === String(story["authorId"]));
  if ((story["status"] !== "published" || chapter["status"] !== "published") && !owner) return res.status(404).json({ error: "Chapter not found." });
  res.json({ chapter: { id, storyId: String(chapter["storyId"]), title: chapter["title"], content: chapter["content"], order: chapter["order"], wordCount: chapter["wordCount"] }, story: dto(story) });
});

storyVerseApiRouter.post("/stories", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const title = clean(req.body?.title, 120); const summary = clean(req.body?.summary, 1200); const genre = clean(req.body?.genre, 60) || "Romance";
  const coverUrl = clean(req.body?.coverUrl, 500); const tags = Array.isArray(req.body?.tags) ? req.body.tags.map((x: unknown) => clean(x, 24)).filter(Boolean).slice(0, 8) : [];
  if (title.length < 3 || summary.length < 20) return res.status(400).json({ error: "Add a title and a description of at least 20 characters." });
  if (!GENRES.includes(genre as (typeof GENRES)[number])) return res.status(400).json({ error: "Choose a valid genre." });
  if (coverUrl && !/^https:\/\/[^ ]+$/i.test(coverUrl)) return res.status(400).json({ error: "Cover image must use HTTPS." });
  const { stories } = await dbStore(); const now = new Date();
  const result = await stories.insertOne({ authorId: String(user["_id"]), authorName: String(user["displayName"] || user["username"]), title, slug: slug(title), summary, genre, tags, coverUrl, status: "draft", views: 0, likes: 0, chapterCount: 0, createdAt: now, updatedAt: now });
  res.status(201).json({ story: { id: result.insertedId.toHexString(), title, status: "draft" } });
});
storyVerseApiRouter.get("/me/stories", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { stories, chapters } = await dbStore(); const rows = await stories.find({ authorId: String(user["_id"]) }).sort({ updatedAt: -1 }).limit(60).toArray();
  const result = await Promise.all(rows.map(async (row) => dto({ ...row, chapterCount: await chapters.countDocuments({ storyId: String(row["_id"]) }) })));
  res.json({ stories: result });
});

storyVerseApiRouter.get("/me/analytics", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { stories, chapters, comments, follows } = await dbStore();
  const authorId = String(user["_id"]);
  const rows = await stories.find({ authorId }).sort({ updatedAt: -1 }).limit(100).toArray();
  const storyIds = rows.map((row) => String(row["_id"]));
  const [chapterRows, followerCount, commentGroups] = await Promise.all([
    storyIds.length ? chapters.find({ storyId: { $in: storyIds } }).project({ storyId: 1, status: 1 }).toArray() : [],
    follows.countDocuments({ authorId }),
    storyIds.length ? comments.aggregate([{ $match: { storyId: { $in: storyIds } } }, { $group: { _id: "$storyId", count: { $sum: 1 } } }]).toArray() : [],
  ]);
  const chapterStats = new Map<string, { total: number; published: number }>();
  for (const chapter of chapterRows) {
    const storyId = String(chapter["storyId"] || "");
    const current = chapterStats.get(storyId) || { total: 0, published: 0 };
    current.total += 1;
    if (chapter["status"] === "published") current.published += 1;
    chapterStats.set(storyId, current);
  }
  const commentCounts = new Map(commentGroups.map((row) => [String(row["_id"]), Number(row["count"] || 0)]));
  const storyMetrics = rows.map((row) => {
    const id = String(row["_id"]);
    const chapterCount = chapterStats.get(id) || { total: 0, published: 0 };
    return {
      id, title: String(row["title"] || "Untitled story"), status: String(row["status"] || "draft"),
      reads: Number(row["views"] || 0), likes: Number(row["likes"] || 0),
      publishedChapters: chapterCount.published, totalChapters: chapterCount.total,
      comments: commentCounts.get(id) || 0,
    };
  });
  res.setHeader("Cache-Control", "no-store");
  res.json({
    totalReads: storyMetrics.reduce((sum, row) => sum + row.reads, 0),
    totalLikes: storyMetrics.reduce((sum, row) => sum + row.likes, 0),
    publishedStories: storyMetrics.filter((row) => row.status === "published").length,
    draftStories: storyMetrics.filter((row) => row.status === "draft").length,
    publishedChapters: storyMetrics.reduce((sum, row) => sum + row.publishedChapters, 0),
    totalComments: storyMetrics.reduce((sum, row) => sum + row.comments, 0),
    followerCount,
    stories: storyMetrics,
    period: "lifetime",
  });
});
storyVerseApiRouter.get("/me/engagement", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { stories, chapters, comments } = await dbStore();
  const authorId = String(user["_id"]);
  const ownedStories = await stories.find({ authorId }).sort({ updatedAt: -1 }).limit(100).toArray();
  const storyIds = ownedStories.map((story) => String(story["_id"]));
  if (!storyIds.length) { res.setHeader("Cache-Control", "no-store"); return res.json({ totalComments: 0, totalReplies: 0, activeThreads: 0, stories: [], recent: [] }); }
  const [rootGroups, replyGroups, activeGroups, recentRows] = await Promise.all([
    comments.aggregate([{ $match: { storyId: { $in: storyIds }, parentCommentId: { $exists: false } } }, { $group: { _id: "$storyId", count: { $sum: 1 } } }]).toArray(),
    comments.aggregate([{ $match: { storyId: { $in: storyIds }, parentCommentId: { $exists: true, $ne: null } } }, { $group: { _id: "$storyId", count: { $sum: 1 } } }]).toArray(),
    comments.aggregate([{ $match: { storyId: { $in: storyIds }, parentCommentId: { $exists: true, $ne: null } } }, { $group: { _id: { storyId: "$storyId", parentCommentId: "$parentCommentId" } } }, { $group: { _id: "$_id.storyId", count: { $sum: 1 } } }]).toArray(),
    comments.find({ storyId: { $in: storyIds } }).sort({ createdAt: -1 }).limit(20).toArray(),
  ]);
  const countMap = (groups: Document[]) => new Map(groups.map((row) => [String(row["_id"]), Number(row["count"] || 0)]));
  const rootCounts = countMap(rootGroups), replyCounts = countMap(replyGroups), threadCounts = countMap(activeGroups);
  const storyById = new Map(ownedStories.map((story) => [String(story["_id"]), String(story["title"] || "Untitled story")]));
  const chapterIds = [...new Set(recentRows.map((row) => String(row["chapterId"] || "")).filter(validId))];
  const chapterRows = chapterIds.length ? await chapters.find({ _id: { $in: chapterIds.map((id) => new ObjectId(id)) } }).project({ title: 1 }).toArray() : [];
  const chapterTitles = new Map(chapterRows.map((chapter) => [String(chapter["_id"]), String(chapter["title"] || "Chapter")]));
  const storyMetrics = ownedStories.map((story) => {
    const id = String(story["_id"]);
    return { id, title: String(story["title"] || "Untitled story"), status: String(story["status"] || "draft"), comments: rootCounts.get(id) || 0, replies: replyCounts.get(id) || 0, activeThreads: threadCounts.get(id) || 0 };
  });
  const recent = recentRows.map((row) => ({
    id: String(row["_id"]), storyId: String(row["storyId"] || ""), storyTitle: storyById.get(String(row["storyId"] || "")) || "Story",
    chapterId: String(row["chapterId"] || ""), chapterTitle: chapterTitles.get(String(row["chapterId"] || "")) || "Chapter",
    displayName: String(row["displayName"] || "Reader"), body: String(row["body"] || ""), isReply: Boolean(row["parentCommentId"]),
    createdAt: row["createdAt"] instanceof Date ? row["createdAt"].toISOString() : new Date(row["createdAt"] || Date.now()).toISOString(),
  }));
  res.setHeader("Cache-Control", "no-store");
  res.json({ totalComments: storyMetrics.reduce((sum, row) => sum + row.comments, 0), totalReplies: storyMetrics.reduce((sum, row) => sum + row.replies, 0), activeThreads: storyMetrics.reduce((sum, row) => sum + row.activeThreads, 0), stories: storyMetrics, recent });
});
storyVerseApiRouter.patch("/stories/:storyId", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.storyId || ""); if (!validId(id)) return res.status(404).json({ error: "Story not found." });
  const { stories } = await dbStore(); const story = await stories.findOne({ _id: new ObjectId(id), authorId: String(user["_id"]) });
  if (!story) return res.status(404).json({ error: "Story not found." });
  const update: Document = { updatedAt: new Date() };
  if (req.body?.title !== undefined) { const value = clean(req.body.title, 120); if (value.length < 3) return res.status(400).json({ error: "Title must contain at least 3 characters." }); update["title"] = value; update["slug"] = slug(value); }
  if (req.body?.summary !== undefined) { const value = clean(req.body.summary, 1200); if (value.length < 20) return res.status(400).json({ error: "Description must contain at least 20 characters." }); update["summary"] = value; }
  if (req.body?.genre !== undefined) { const value = clean(req.body.genre, 60); if (!GENRES.includes(value)) return res.status(400).json({ error: "Choose a valid genre." }); update["genre"] = value; }
  if (req.body?.tags !== undefined) update["tags"] = Array.isArray(req.body.tags) ? req.body.tags.map((x: unknown) => clean(x, 24)).filter(Boolean).slice(0, 8) : [];
  if (req.body?.coverUrl !== undefined) { const value = clean(req.body.coverUrl, 500); if (value && !/^https:\/\/[^ ]+$/i.test(value)) return res.status(400).json({ error: "Cover image must use HTTPS." }); update["coverUrl"] = value; }
  await stories.updateOne({ _id: story["_id"] }, { $set: update }); res.json({ story: dto((await stories.findOne({ _id: story["_id"] })) as Document) });
});
storyVerseApiRouter.post("/stories/:storyId/chapters", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.storyId || ""); if (!validId(id)) return res.status(404).json({ error: "Story not found." });
  const title = clean(req.body?.title, 120); const content = typeof req.body?.content === "string" ? req.body.content.trim().slice(0, 80000) : "";
  if (title.length < 2 || content.length < 50) return res.status(400).json({ error: "A chapter needs a title and at least 50 characters." });
  const { stories, chapters, follows, notifications } = await dbStore(); const story = await stories.findOne({ _id: new ObjectId(id), authorId: String(user["_id"]) });
  if (!story) return res.status(404).json({ error: "Story not found." });
  const order = (await chapters.countDocuments({ storyId: id })) + 1; const now = new Date();
  const result = await chapters.insertOne({ storyId: id, authorId: String(user["_id"]), title, content, order, wordCount: content.split(/\s+/).filter(Boolean).length, status: "draft", createdAt: now, updatedAt: now });
  await stories.updateOne({ _id: story["_id"] }, { $set: { chapterCount: order, updatedAt: now } });
  res.status(201).json({ chapter: { id: result.insertedId.toHexString(), title, order } });
});
storyVerseApiRouter.patch("/chapters/:chapterId", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.chapterId || ""); if (!validId(id)) return res.status(404).json({ error: "Chapter not found." });
  const { chapters, chapterRevisions } = await dbStore(); const chapter = await chapters.findOne({ _id: new ObjectId(id), authorId: String(user["_id"]) });
  if (!chapter) return res.status(404).json({ error: "Chapter not found." });
  const update: Document = { updatedAt: new Date() };
  if (req.body?.title !== undefined) { const value = clean(req.body.title, 120); if (value.length < 2) return res.status(400).json({ error: "Chapter title is too short." }); update["title"] = value; }
  if (req.body?.content !== undefined) { const value = typeof req.body.content === "string" ? req.body.content.trim().slice(0, 80000) : ""; if (value.length < 50) return res.status(400).json({ error: "Chapter text must contain at least 50 characters." }); update["content"] = value; update["wordCount"] = value.split(/\s+/).filter(Boolean).length; }
  const changed = String(update["title"] ?? chapter["title"] ?? "") !== String(chapter["title"] || "") || String(update["content"] ?? chapter["content"] ?? "") !== String(chapter["content"] || "");
  if (changed) {
    await chapterRevisions.insertOne({ chapterId: id, storyId: String(chapter["storyId"]), authorId: String(user["_id"]), title: String(chapter["title"] || ""), content: String(chapter["content"] || ""), wordCount: Number(chapter["wordCount"] || 0), createdAt: new Date() });
    const older = await chapterRevisions.find({ chapterId: id, authorId: String(user["_id"]) }).sort({ createdAt: -1 }).skip(20).project({ _id: 1 }).toArray();
    if (older.length) await chapterRevisions.deleteMany({ _id: { $in: older.map((row) => row["_id"]) }, authorId: String(user["_id"]) });
  }
  await chapters.updateOne({ _id: chapter["_id"], authorId: String(user["_id"]) }, { $set: update });
  res.setHeader("Cache-Control", "no-store"); res.json({ saved: true, revisionCreated: changed });
});
storyVerseApiRouter.get("/chapters/:chapterId/revisions", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.chapterId || ""); if (!validId(id)) return res.status(404).json({ error: "Chapter not found." });
  const { chapters, chapterRevisions } = await dbStore();
  const chapter = await chapters.findOne({ _id: new ObjectId(id), authorId: String(user["_id"]) });
  if (!chapter) return res.status(404).json({ error: "Chapter not found." });
  const rows = await chapterRevisions.find({ chapterId: id, authorId: String(user["_id"]) }).sort({ createdAt: -1 }).limit(20).toArray();
  res.setHeader("Cache-Control", "no-store");
  res.json({ revisions: rows.map((row) => ({ id: String(row["_id"]), title: String(row["title"] || ""), wordCount: Number(row["wordCount"] || 0), createdAt: new Date(row["createdAt"] || Date.now()).toISOString() })) });
});
storyVerseApiRouter.post("/chapters/:chapterId/revisions/:revisionId/restore", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.chapterId || ""), revisionId = String(req.params.revisionId || "");
  if (!validId(id) || !validId(revisionId)) return res.status(404).json({ error: "Revision not found." });
  const { chapters, chapterRevisions } = await dbStore();
  const chapter = await chapters.findOne({ _id: new ObjectId(id), authorId: String(user["_id"]) });
  if (!chapter) return res.status(404).json({ error: "Chapter not found." });
  const revision = await chapterRevisions.findOne({ _id: new ObjectId(revisionId), chapterId: id, authorId: String(user["_id"]) });
  if (!revision) return res.status(404).json({ error: "Revision not found." });
  await chapterRevisions.insertOne({ chapterId: id, storyId: String(chapter["storyId"]), authorId: String(user["_id"]), title: String(chapter["title"] || ""), content: String(chapter["content"] || ""), wordCount: Number(chapter["wordCount"] || 0), createdAt: new Date() });
  await chapters.updateOne({ _id: chapter["_id"], authorId: String(user["_id"]) }, { $set: { title: String(revision["title"] || ""), content: String(revision["content"] || ""), wordCount: Number(revision["wordCount"] || 0), updatedAt: new Date() } });
  res.setHeader("Cache-Control", "no-store"); res.json({ restored: true, title: String(revision["title"] || ""), content: String(revision["content"] || ""), wordCount: Number(revision["wordCount"] || 0) });
});

storyVerseApiRouter.post("/chapters/:chapterId/unpublish", async (req, res): Promise<Response | void> => {
 const user=await requireUser(req,res);if(!user)return;
 const id=String(req.params.chapterId||"");if(!validId(id))return res.status(404).json({error:"Chapter not found."});
 const {chapters,stories}=await dbStore();const chapter=await chapters.findOne({_id:new ObjectId(id),authorId:String(user["_id"])});
 if(!chapter)return res.status(404).json({error:"Chapter not found."});
 if(chapter["status"]!=="published")return res.json({unpublished:false,status:String(chapter["status"]||"draft")});
 const storyId=String(chapter["storyId"]||"");
 const story=validId(storyId)?await stories.findOne({_id:new ObjectId(storyId),authorId:String(user["_id"])}):null;
 if(!story)return res.status(404).json({error:"Parent story not found."});
 const now=new Date();
 await chapters.updateOne({_id:chapter["_id"],authorId:String(user["_id"])},{$set:{status:"draft",updatedAt:now}});
 const publishedCount=await chapters.countDocuments({storyId,status:"published"});
 const storyUpdate:Document={chapterCount:publishedCount,updatedAt:now};
 if(!publishedCount&&story["status"]==="published")storyUpdate["status"]="draft";
 await stories.updateOne({_id:story["_id"],authorId:String(user["_id"])},{$set:storyUpdate});
 res.setHeader("Cache-Control","no-store");
 res.json({unpublished:true,chapterStatus:"draft",publishedChapters:publishedCount,storyStatus:publishedCount?String(story["status"]||"draft"):"draft"});
});

storyVerseApiRouter.post("/chapters/:chapterId/publish", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.chapterId || ""); if (!validId(id)) return res.status(404).json({ error: "Chapter not found." });
  const { chapters, stories, follows, notifications } = await dbStore(); const chapter = await chapters.findOne({ _id: new ObjectId(id), authorId: String(user["_id"]) });
  if (!chapter) return res.status(404).json({ error: "Chapter not found." });
  const wasPublished = chapter["status"] === "published";
  const now = new Date();
  await chapters.updateOne({ _id: chapter["_id"] }, { $set: { status: "published", publishedAt: chapter["publishedAt"] || now, updatedAt: now } });
  const storyId = String(chapter["storyId"]);
  const count = await chapters.countDocuments({ storyId, status: "published" });
  const story = await stories.findOne({ _id: new ObjectId(storyId) });
  await stories.updateOne({ _id: new ObjectId(storyId) }, { $set: { chapterCount: count, updatedAt: now } });
  if (!wasPublished && story && story["status"] === "published") {
    const followerRows = await follows.find({ authorId: String(user["_id"]) }).project({ followerId: 1 }).limit(2000).toArray();
    await createNotifications(notifications, followerRows.map((row) => String(row["followerId"])), {
      type: "new_chapter", title: "A new chapter is available",
      message: String(user["displayName"] || user["username"]) + " published “" + String(chapter["title"]) + "” in “" + String(story["title"]) + "”.",
      actorId: String(user["_id"]), actorName: String(user["displayName"] || user["username"]),
      storyId, chapterId: id,
    });
  }
  res.json({ published: true });
});
storyVerseApiRouter.post("/stories/:storyId/unpublish", async (req, res): Promise<Response | void> => {
 const user=await requireUser(req,res);if(!user)return;
 const id=String(req.params.storyId||"");if(!validId(id))return res.status(404).json({error:"Story not found."});
 const {stories}=await dbStore();const story=await stories.findOne({_id:new ObjectId(id),authorId:String(user["_id"])});
 if(!story)return res.status(404).json({error:"Story not found."});
 if(story["status"]!=="published")return res.json({unpublished:false,status:String(story["status"]||"draft")});
 await stories.updateOne({_id:story["_id"],authorId:String(user["_id"])},{$set:{status:"draft",updatedAt:new Date()}});
 res.setHeader("Cache-Control","no-store");res.json({unpublished:true,status:"draft"});
});

storyVerseApiRouter.post("/stories/:storyId/publish", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.storyId || ""); if (!validId(id)) return res.status(404).json({ error: "Story not found." });
  const { stories, chapters, follows, notifications } = await dbStore(); const story = await stories.findOne({ _id: new ObjectId(id), authorId: String(user["_id"]) });
  if (!story) return res.status(404).json({ error: "Story not found." });
  const count = await chapters.countDocuments({ storyId: id, status: "published" });
  if (!count) return res.status(400).json({ error: "Publish at least one chapter first." });
  const wasPublished = story["status"] === "published";
  const now = new Date();
  await stories.updateOne({ _id: story["_id"] }, { $set: { status: "published", publishedAt: story["publishedAt"] || now, chapterCount: count, updatedAt: now } });
  if (!wasPublished) {
    const followerRows = await follows.find({ authorId: String(user["_id"]) }).project({ followerId: 1 }).limit(2000).toArray();
    await createNotifications(notifications, followerRows.map((row) => String(row["followerId"])), {
      type: "new_story", title: "A new story has been published",
      message: String(user["displayName"] || user["username"]) + " published “" + String(story["title"]) + "”.",
      actorId: String(user["_id"]), actorName: String(user["displayName"] || user["username"]), storyId: id,
    });
  }
  res.json({ published: true });
});

storyVerseApiRouter.get("/me/library", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const { library, stories } = await dbStore(); const saved = await library.find({ userId: String(user["_id"]) }).sort({ createdAt: -1 }).limit(100).toArray();
  const rows = await Promise.all(saved.map((item) => stories.findOne({ _id: new ObjectId(String(item["storyId"])), status: "published" })));
  res.json({ stories: rows.filter(Boolean).map((item) => dto(item as Document)) });
});
storyVerseApiRouter.post("/stories/:storyId/library", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.storyId || ""); if (!validId(id)) return res.status(404).json({ error: "Story not found." });
  const { library, stories } = await dbStore(); const story = await stories.findOne({ _id: new ObjectId(id), status: "published" });
  if (!story) return res.status(404).json({ error: "Story not found." });
  try { await library.insertOne({ userId: String(user["_id"]), storyId: id, createdAt: new Date() }); }
  catch (error: unknown) { if (!(typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000)) throw error; }
  res.json({ saved: true });
});
storyVerseApiRouter.delete("/stories/:storyId/library", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.storyId || ""); if (!validId(id)) return res.status(404).json({ error: "Story not found." });
  const { library } = await dbStore(); await library.deleteOne({ userId: String(user["_id"]), storyId: id }); res.json({ saved: false });
});
storyVerseApiRouter.post("/stories/:storyId/like", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const id = String(req.params.storyId || ""); if (!validId(id)) return res.status(404).json({ error: "Story not found." });
  const { likes, stories, notifications } = await dbStore(); const story = await stories.findOne({ _id: new ObjectId(id), status: "published" });
  if (!story) return res.status(404).json({ error: "Story not found." });
  const userId = String(user["_id"]); const existing = await likes.findOne({ userId, storyId: id });
  if (existing) { await likes.deleteOne({ _id: existing["_id"] }); await stories.updateOne({ _id: story["_id"] }, { $inc: { likes: -1 } }); return res.json({ liked: false }); }
  let created = false;
  try { await likes.insertOne({ userId, storyId: id, createdAt: new Date() }); await stories.updateOne({ _id: story["_id"] }, { $inc: { likes: 1 } }); created = true; }
  catch (error: unknown) { if (!(typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000)) throw error; }
  if (created) {
    const actorName = String(user["displayName"] || user["username"]);
    await createNotifications(notifications, [String(story["authorId"])], {
      type: "story_like", title: "Someone liked your story",
      message: actorName + " liked “" + String(story["title"]) + "”.",
      actorId: userId, actorName, storyId: id,
    });
  }
  res.json({ liked: true });
});
storyVerseApiRouter.get("/me/library/check/:storyId", async (req, res): Promise<Response | void> => {
  const user = await userFor(req); if (!user) return res.json({ saved: false, liked: false });
  const id = String(req.params.storyId || ""); if (!validId(id)) return res.json({ saved: false, liked: false });
  const { library, likes } = await dbStore(); const userId = String(user["_id"]);
  const [saved, liked] = await Promise.all([library.findOne({ userId, storyId: id }), likes.findOne({ userId, storyId: id })]);
  res.json({ saved: Boolean(saved), liked: Boolean(liked) });
});
storyVerseApiRouter.get("/chapters/:chapterId/comments", async (req, res): Promise<Response | void> => {
  const id = String(req.params.chapterId || ""); if (!validId(id)) return res.status(404).json({ error: "Chapter not found." });
  const { chapters, comments } = await dbStore(); const chapter = await chapters.findOne({ _id: new ObjectId(id), status: "published" });
  if (!chapter) return res.status(404).json({ error: "Chapter not found." });
  const sort = clean(req.query.sort, 16) === "oldest" ? 1 : -1;
  const rows = await comments.find({ chapterId: id }).sort({ createdAt: sort }).limit(200).toArray();
  const byId = new Map(rows.map((item) => [String(item["_id"]), {
    id: String(item["_id"]), displayName: String(item["displayName"]), body: String(item["body"]),
    createdAt: new Date(item["createdAt"]).toISOString(), replies: [] as Array<Record<string, unknown>>,
  }]));
  const roots: Array<Record<string, unknown>> = [];
  for (const item of rows) {
    const entry = byId.get(String(item["_id"]))!;
    const parentId = String(item["parentCommentId"] || "");
    const parent = parentId ? byId.get(parentId) : null;
    if (parent && parentId !== String(item["_id"])) (parent["replies"] as Array<Record<string, unknown>>).push(entry);
    else roots.push(entry);
  }
  res.setHeader("Cache-Control", "no-store");
  res.json({ comments: roots.slice(0, 100) });
});
storyVerseApiRouter.post("/chapters/:chapterId/comments", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  if (!limited(req, res, "comment", 20, 3600000)) return;
  const id = String(req.params.chapterId || ""); const body = clean(req.body?.body, 1000);
  const parentCommentId = clean(req.body?.parentCommentId, 64);
  if (!validId(id) || body.length < 2) return res.status(400).json({ error: "Write a comment before posting." });
  if (parentCommentId && !validId(parentCommentId)) return res.status(400).json({ error: "Choose a valid comment to reply to." });
  const { chapters, stories, comments, notifications } = await dbStore(); const chapter = await chapters.findOne({ _id: new ObjectId(id), status: "published" });
  if (!chapter) return res.status(404).json({ error: "Chapter not found." });
  const story = await stories.findOne({ _id: new ObjectId(String(chapter["storyId"])), status: "published" });
  if (!story) return res.status(404).json({ error: "Story not found." });
  let parent: Document | null = null;
  if (parentCommentId) {
    parent = await comments.findOne({ _id: new ObjectId(parentCommentId), chapterId: id, storyId: String(story["_id"]) });
    if (!parent || parent["parentCommentId"]) return res.status(400).json({ error: "Replies can only be added to a top-level comment." });
  }
  const userId = String(user["_id"]);
  const displayName = String(user["displayName"] || user["username"]);
  const createdAt = new Date();
  const inserted = await comments.insertOne({
    chapterId: id, storyId: String(story["_id"]), userId, displayName, body, createdAt,
    ...(parentCommentId ? { parentCommentId } : {}),
  });
  if (parent) {
    const recipients = [...new Set([String(parent["userId"] || ""), String(story["authorId"] || "")])]
      .filter((recipient) => recipient && recipient !== userId);
    await createNotifications(notifications, recipients, {
      type: "comment_reply", title: "New reply to your comment",
      message: displayName + " replied to a comment on “" + String(story["title"]) + "”.",
      actorId: userId, actorName: displayName, storyId: String(story["_id"]), chapterId: id,
    });
  } else {
    await createNotifications(notifications, [String(story["authorId"])], {
      type: "new_comment", title: "New comment on your story",
      message: displayName + " commented on “" + String(story["title"]) + "”.",
      actorId: userId, actorName: displayName, storyId: String(story["_id"]), chapterId: id,
    });
  }
  res.status(201).json({ posted: true, commentId: String(inserted.insertedId) });
});
storyVerseApiRouter.get("/authors/discover", async (req, res): Promise<Response | void> => {
  const viewer = await userFor(req);
  const viewerId = viewer ? String(viewer["_id"]) : "";
  const { users, stories, follows } = await dbStore();
  const filter: Document = viewerId ? { _id: { $ne: viewerId } } : {};
  const candidates = await users.find(filter, { projection: { username: 1, displayName: 1, bio: 1, avatarUrl: 1 } })
    .sort({ createdAt: -1 }).limit(24).toArray();
  const authors = await Promise.all(candidates.map(async (person) => {
    const id = String(person["_id"]);
    const [storyCount, followerCount, followed] = await Promise.all([
      stories.countDocuments({ authorId: id, status: "published" }),
      follows.countDocuments({ authorId: id }),
      viewerId ? follows.findOne({ followerId: viewerId, authorId: id }) : Promise.resolve(null),
    ]);
    return {
      id, username: person["username"], displayName: person["displayName"],
      bio: person["bio"] || "", avatarUrl: person["avatarUrl"] || "",
      storyCount, followerCount, isFollowing: Boolean(followed),
    };
  }));
  res.setHeader("Cache-Control", "no-store");
  res.json({ authors: authors.filter((person) => person.storyCount > 0)
    .sort((a, b) => b.followerCount - a.followerCount || b.storyCount - a.storyCount)
    .slice(0, 8) });
});
storyVerseApiRouter.get("/authors/:authorId/followers", async (req, res): Promise<Response | void> => {
  const id = String(req.params.authorId || "");
  const { users, follows } = await dbStore();
  const author = await users.findOne({ _id: id }, { projection: { _id: 1 } });
  if (!author) return res.status(404).json({ error: "Author not found." });
  const [rows, total] = await Promise.all([
    follows.find({ authorId: id }).sort({ createdAt: -1 }).limit(60).toArray(),
    follows.countDocuments({ authorId: id }),
  ]);
  const ids = rows.map((item) => String(item["followerId"] || "")).filter(Boolean);
  const peopleRows = ids.length ? await users.find({ _id: { $in: ids } }, {
    projection: { username: 1, displayName: 1, bio: 1, avatarUrl: 1 },
  }).toArray() : [];
  const byId = new Map(peopleRows.map((person) => [String(person["_id"]), person]));
  const people = ids.map((personId) => byId.get(personId)).filter(Boolean).map((person) => ({
    id: String(person!["_id"]), username: person!["username"], displayName: person!["displayName"],
    bio: person!["bio"] || "", avatarUrl: person!["avatarUrl"] || "",
  }));
  res.setHeader("Cache-Control", "no-store");
  res.json({ people, total });
});
storyVerseApiRouter.get("/authors/:authorId/following", async (req, res): Promise<Response | void> => {
  const id = String(req.params.authorId || "");
  const { users, follows } = await dbStore();
  const author = await users.findOne({ _id: id }, { projection: { _id: 1 } });
  if (!author) return res.status(404).json({ error: "Author not found." });
  const [rows, total] = await Promise.all([
    follows.find({ followerId: id }).sort({ createdAt: -1 }).limit(60).toArray(),
    follows.countDocuments({ followerId: id }),
  ]);
  const ids = rows.map((item) => String(item["authorId"] || "")).filter(Boolean);
  const peopleRows = ids.length ? await users.find({ _id: { $in: ids } }, {
    projection: { username: 1, displayName: 1, bio: 1, avatarUrl: 1 },
  }).toArray() : [];
  const byId = new Map(peopleRows.map((person) => [String(person["_id"]), person]));
  const people = ids.map((personId) => byId.get(personId)).filter(Boolean).map((person) => ({
    id: String(person!["_id"]), username: person!["username"], displayName: person!["displayName"],
    bio: person!["bio"] || "", avatarUrl: person!["avatarUrl"] || "",
  }));
  res.setHeader("Cache-Control", "no-store");
  res.json({ people, total });
});
storyVerseApiRouter.get("/authors/:authorId", async (req, res): Promise<Response | void> => {
  const id = String(req.params.authorId || ""); const { users, stories, follows } = await dbStore();
  const author = await users.findOne({ _id: id }, { projection: { username: 1, displayName: 1, bio: 1, avatarUrl: 1 } });
  if (!author) return res.status(404).json({ error: "Author not found." });
  const viewer = await userFor(req);
  const viewerId = viewer ? String(viewer["_id"]) : "";
  const [storyCount, followerCount, followingCount, followed] = await Promise.all([
    stories.countDocuments({ authorId: id, status: "published" }),
    follows.countDocuments({ authorId: id }),
    follows.countDocuments({ followerId: id }),
    viewerId && viewerId !== id ? follows.findOne({ followerId: viewerId, authorId: id }) : Promise.resolve(null),
  ]);
  res.setHeader("Cache-Control", "no-store");
  res.json({ author: {
    id, username: author["username"], displayName: author["displayName"],
    bio: author["bio"] || "", avatarUrl: author["avatarUrl"] || "",
    storyCount, followerCount, followingCount, isFollowing: Boolean(followed),
  } });
});
storyVerseApiRouter.get("/authors/:authorId/stories", async (req, res): Promise<Response | void> => {
  const id = String(req.params.authorId || ""); const { stories } = await dbStore();
  const rows = await stories.find({ authorId: id, status: "published" }).sort({ publishedAt: -1 }).limit(40).toArray(); res.json({ stories: rows.map(dto) });
});
storyVerseApiRouter.post("/authors/:authorId/follow", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const authorId = String(req.params.authorId || ""); const followerId = String(user["_id"]);
  if (!authorId || authorId === followerId) return res.status(400).json({ error: "This author cannot be followed." });
  const { users, follows, notifications } = await dbStore(); const author = await users.findOne({ _id: authorId });
  if (!author) return res.status(404).json({ error: "Author not found." });
  const old = await follows.findOne({ followerId, authorId });
  if (old) { await follows.deleteOne({ _id: old["_id"] }); return res.json({ following: false }); }
  let created = false;
  try { await follows.insertOne({ followerId, authorId, createdAt: new Date() }); created = true; }
  catch (error: unknown) { if (!(typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 11000)) throw error; }
  if (created) {
    const actorName = String(user["displayName"] || user["username"]);
    await createNotifications(notifications, [authorId], {
      type: "new_follower", title: "You have a new follower",
      message: actorName + " started following your work.",
      actorId: followerId, actorName,
    });
  }
  res.json({ following: true });
});
storyVerseApiRouter.post("/reports", async (req, res): Promise<Response | void> => {
  const user = await requireUser(req, res); if (!user) return;
  const targetType = clean(req.body?.targetType, 20); const targetId = clean(req.body?.targetId, 40); const reason = clean(req.body?.reason, 80); const details = clean(req.body?.details, 1000);
  if (!["story", "chapter", "comment"].includes(targetType) || !validId(targetId) || reason.length < 3) return res.status(400).json({ error: "Choose content and a report reason." });
  const { reports } = await dbStore(); await reports.insertOne({ targetType, targetId, reason, details, reporterId: String(user["_id"]), status: "open", createdAt: new Date() });
  res.status(201).json({ submitted: true });
});
storyVerseApiRouter.get("/admin/overview", async (req, res): Promise<Response | void> => {
  const admin = await requireAdmin(req, res); if (!admin) return;
  const { users, stories, reports } = await dbStore();
  const [userCount, storyCount, drafts, openReports] = await Promise.all([users.countDocuments({}), stories.countDocuments({}), stories.countDocuments({ status: "draft" }), reports.countDocuments({ status: "open" })]);
  res.json({ userCount, storyCount, drafts, openReports });
});
storyVerseApiRouter.get("/admin/reports", async (req, res): Promise<Response | void> => {
  const admin = await requireAdmin(req, res); if (!admin) return;
  const { reports } = await dbStore(); const rows = await reports.find({ status: "open" }).sort({ createdAt: -1 }).limit(100).toArray();
  res.json({ reports: rows.map((item) => ({ id: String(item["_id"]), targetType: item["targetType"], targetId: item["targetId"], reason: item["reason"], details: item["details"] || "", createdAt: new Date(item["createdAt"]).toISOString() })) });
});
storyVerseApiRouter.patch("/admin/reports/:reportId", async (req, res): Promise<Response | void> => {
  const admin = await requireAdmin(req, res); if (!admin) return;
  const id = String(req.params.reportId || ""); if (!validId(id)) return res.status(404).json({ error: "Report not found." });
  const status = req.body?.status === "dismissed" ? "dismissed" : "resolved"; const { reports } = await dbStore();
  const result = await reports.updateOne({ _id: new ObjectId(id), status: "open" }, { $set: { status, resolvedAt: new Date(), resolvedBy: String(admin["_id"]) } });
  res.status(result.matchedCount ? 200 : 404).json({ resolved: result.matchedCount > 0 });
});
storyVerseApiRouter.delete("/admin/stories/:storyId", async (req, res): Promise<Response | void> => {
  const admin = await requireAdmin(req, res); if (!admin) return;
  const id = String(req.params.storyId || ""); if (!validId(id)) return res.status(404).json({ error: "Story not found." });
  const { stories, chapters, comments, library, likes, readingProgress, bookmarks, readingLists } = await dbStore(); const story = await stories.findOne({ _id: new ObjectId(id) });
  if (!story) return res.status(404).json({ error: "Story not found." });
  await Promise.all([chapters.deleteMany({ storyId: id }), comments.deleteMany({ storyId: id }), library.deleteMany({ storyId: id }), likes.deleteMany({ storyId: id }), readingProgress.deleteMany({ storyId: id }), bookmarks.deleteMany({ storyId: id }), readingLists.updateMany({ storyIds: id }, { $pull: { storyIds: id }, $set: { updatedAt: new Date() } }), stories.deleteOne({ _id: story["_id"] })]);
  res.json({ removed: true });
});
