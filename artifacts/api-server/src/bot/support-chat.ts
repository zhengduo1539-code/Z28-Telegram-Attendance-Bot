import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { MongoClient, ObjectId, type ClientSession, type Collection, type Db, type Filter } from "mongodb";
import { Router, type Request, type Response } from "express";
import { getAdminApiContext } from "./admin-runtime";
type SupportStatus = "open" | "closed";
type SupportAdminRole = "owner" | "admin" | "agent";
type SupportAdminAccount = {
  _id: ObjectId;
  adminId: number;
  username: string;
  usernameNormalized: string;
  email?: string;
  emailNormalized?: string;
  staffType?: "admin" | "agent";
  displayName: string;
  passwordHash: string;
  role: SupportAdminRole;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastAssignedAt?: Date;
};
type SupportAdminUser = {
  id: number;
  username: string;
  first_name: string;
  role: SupportAdminRole;
  accountId: string;
};
type SupportConversation = {
  _id: ObjectId;
  visitorTokenHash: string;
  customerId?: ObjectId;
  customerIdentityChanged?: boolean;
  previousCustomerName?: string;
  previousCustomerUsername?: string;
  customerName: string;
  customerUsername?: string;
  customerLanguage?: string;
  customerEmail?: string;
  status: SupportStatus;
  lastMessagePreview: string;
  lastMessageAt: Date;
  createdAt: Date;
  updatedAt: Date;
  firstMessageAt?: Date | null;
  expiresAt?: Date;
  draftExpiresAt?: Date;
  unreadForAdmin: number;
  unreadForCustomer: number;
  assignedAdminId?: number | null;
  assignedAdminName?: string | null;
  priority?: "low" | "medium" | "high";
  labels?: string[];
  followUpAt?: Date;
  followUpNote?: string;
};
type SupportCustomer = {
  _id: ObjectId;
  customerKeyHash: string;
  customerName: string;
  customerUsername: string;
  identityHistory: Array<{
    name: string;
    username: string;
    changedAt: Date;
  }>;
  identityKeyLinked?: boolean;
  assignedAdminId?: number | null;
  assignedAdminName?: string | null;
  createdAt: Date;
  updatedAt: Date;
  lastSeenAt: Date;
};
type SupportPresence = {
  sessionKey: string;
  presenceType?: "customer";
  conversationId?: ObjectId;
  lastSeenAt: Date;
  expiresAt: Date;
};
type SupportActivity = {
  _id: ObjectId;
  adminId: number;
  adminName: string;
  action: string;
  conversationId?: ObjectId;
  customerName?: string;
  details?: string;
  createdAt: Date;
  expiresAt: Date;
};
type SupportMessage = {
  _id: ObjectId;
  conversationId: ObjectId;
  senderType: "customer" | "admin";
  senderName: string;
  body: string;
  createdAt: Date;
  seenAt?: Date;
  expiresAt: Date;
  clientMessageId?: string;
};

type SupportTeamMessage = {
  _id: ObjectId;
  agentId: number;
  threadId: string;
  senderId: number;
  senderRole: SupportAdminRole;
  senderName: string;
  body: string;
  createdAt: Date;
  readByOwner: boolean;
  readByAgent: boolean;
  clientMessageId?: string;
};

type SupportTeamPresence = {
  _id: ObjectId;
  adminId: number;
  role: SupportAdminRole;
  lastSeenAt: Date;
  expiresAt: Date;
  typingThreadId?: string;
  typingUntil?: Date;
};

type SupportPasswordResetRequest = {
  _id: ObjectId;
  accountId: ObjectId;
  username: string;
  usernameNormalized: string;
  displayName: string;
  status: "pending" | "approved" | "dismissed" | "expired";
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  resolvedAt?: Date;
  resolvedBy?: number;
};

const CONVERSATIONS = "cm_support_conversations";
const CUSTOMERS = "cm_support_customers";
const MESSAGES = "cm_support_messages";
const PRESENCE = "cm_support_presence";
const ACTIVITIES = "cm_support_admin_activity";
const ADMIN_ACCOUNTS = "cm_support_admin_accounts";
const TEAM_MESSAGES = "cm_support_team_messages";
const TEAM_PRESENCE = "cm_support_team_presence";
const PASSWORD_RESET_REQUESTS = "cm_support_password_reset_requests";
const PASSWORD_RESET_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const TEAM_ONLINE_TTL_MS = 45 * 1000;
const TEAM_TYPING_TTL_MS = 7 * 1000;
const SUPPORT_ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const PRESENCE_TTL_MS = 45 * 1000;
const SUPPORT_TTL_MS = 24 * 60 * 60 * 1000;
const ACTIVITY_TTL_MS = 90 * 24 * 60 * 60 * 1000;
const visitorHeader = "x-support-visitor-token";
const customerKeyHeader = "x-support-customer-key";
const CUSTOMER_KEY_PATTERN = /^[a-f0-9]{64}$/i;
let mongoClient: MongoClient | undefined;
let mongoUri = "";
let databasePromise: Promise<Db> | undefined;
let indexesPromise: Promise<void> | undefined;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(req: Request, res: Response, key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucketKey = key + ":" + (req.ip || req.socket.remoteAddress || "unknown");
  const current = rateBuckets.get(bucketKey);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) {
    res.setHeader("Retry-After", String(Math.max(1, Math.ceil((current.resetAt - now) / 1000))));
    res.status(429).json({ error: "Too many requests. Please try again shortly." });
    return false;
  }
  current.count += 1;
  if (rateBuckets.size > 5000) {
    for (const [bucket, value] of rateBuckets) {
      if (value.resetAt <= now) rateBuckets.delete(bucket);
    }
  }
  return true;
}

async function migrateLegacySupportExpiry(
  conversations: Collection<SupportConversation>,
  messages: Collection<SupportMessage>,
  activities: Collection<SupportActivity>,
): Promise<void> {
  // Older conversations already contain a customer message, so keep their original
  // retention window anchored to the original conversation creation time.
  await conversations.updateMany(
    { expiresAt: { $exists: false }, draftExpiresAt: { $exists: false }, createdAt: { $type: "date" } },
    [{ $set: { firstMessageAt: { $ifNull: ["$firstMessageAt", "$createdAt"] }, expiresAt: { $add: ["$createdAt", SUPPORT_TTL_MS] } } }],
  );
  await conversations.updateMany(
    { firstMessageAt: { $exists: false }, expiresAt: { $type: "date" } },
    [{ $set: { firstMessageAt: "$createdAt" } }],
  );

  const cursor = messages.aggregate<{ _id: ObjectId; expiresAt: Date }>([
    { $match: { expiresAt: { $exists: false } } },
    { $lookup: { from: CONVERSATIONS, localField: "conversationId", foreignField: "_id", as: "supportConversation" } },
    { $set: { expiryBase: { $ifNull: [{ $arrayElemAt: ["$supportConversation.createdAt", 0] }, "$createdAt"] } } },
    { $project: { _id: 1, expiresAt: { $add: ["$expiryBase", SUPPORT_TTL_MS] } } },
  ]);
  let pending: Array<{
    updateOne: {
      filter: { _id: ObjectId; expiresAt: { $exists: false } };
      update: { $set: { expiresAt: Date } };
    };
  }> = [];
  for await (const item of cursor) {
    pending.push({ updateOne: { filter: { _id: item._id, expiresAt: { $exists: false } }, update: { $set: { expiresAt: item.expiresAt } } } });
    if (pending.length >= 500) {
      await messages.bulkWrite(pending, { ordered: false });
      pending = [];
    }
  }
  if (pending.length) await messages.bulkWrite(pending, { ordered: false });

  // Keep legacy activity entries, but give them the same 90-day expiry as new entries.
  await activities.updateMany(
    { expiresAt: { $exists: false }, createdAt: { $type: "date" } },
    [{ $set: { expiresAt: { $add: ["$createdAt", ACTIVITY_TTL_MS] } } }],
  );
}


async function ensureSupportSchemaValidation(db: Db): Promise<void> {
  const schemas: Array<{ name: string; schema: Record<string, unknown> }> = [
    {
      name: CONVERSATIONS,
      schema: {
        bsonType: "object",
        required: ["visitorTokenHash", "customerName", "status", "lastMessagePreview", "lastMessageAt", "createdAt", "updatedAt", "unreadForAdmin", "unreadForCustomer"],
        properties: {
          visitorTokenHash: { bsonType: "string", minLength: 1 },
          customerId: { bsonType: "objectId" },
          customerIdentityChanged: { bsonType: "bool" },
          previousCustomerName: { bsonType: "string", maxLength: 80 },
          previousCustomerUsername: { bsonType: "string", maxLength: 80 },
          customerName: { bsonType: "string", minLength: 1, maxLength: 80 },
          customerUsername: { bsonType: "string", maxLength: 80 },
          customerLanguage: { bsonType: "string", maxLength: 8 },
          customerEmail: { bsonType: "string", maxLength: 254 },
          status: { enum: ["open", "closed"] },
          lastMessagePreview: { bsonType: "string", maxLength: 160 },
          lastMessageAt: { bsonType: "date" },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
          firstMessageAt: { bsonType: ["date", "null"] },
          expiresAt: { bsonType: "date" },
          draftExpiresAt: { bsonType: "date" },
          unreadForAdmin: { bsonType: ["int", "long", "double"], minimum: 0 },
          unreadForCustomer: { bsonType: ["int", "long", "double"], minimum: 0 },
          assignedAdminId: { bsonType: ["int", "long", "double", "null"] },
          assignedAdminName: { bsonType: ["string", "null"], maxLength: 100 },
          priority: { enum: ["low", "medium", "high"] },
          labels: { bsonType: "array", maxItems: 8, items: { bsonType: "string", maxLength: 30 } },
          followUpAt: { bsonType: "date" },
          followUpNote: { bsonType: "string", maxLength: 200 },
        },
      },
    },
    {
      name: CUSTOMERS,
      schema: {
        bsonType: "object",
        required: ["customerKeyHash", "customerName", "customerUsername", "identityHistory", "createdAt", "updatedAt", "lastSeenAt"],
        properties: {
          customerKeyHash: { bsonType: "string", pattern: "^[a-f0-9]{64}$" },
          customerName: { bsonType: "string", minLength: 1, maxLength: 80 },
          customerUsername: { bsonType: "string", maxLength: 80 },
          identityHistory: {
            bsonType: "array",
            maxItems: 20,
            items: {
              bsonType: "object",
              required: ["name", "username", "changedAt"],
              properties: {
                name: { bsonType: "string", maxLength: 80 },
                username: { bsonType: "string", maxLength: 80 },
                changedAt: { bsonType: "date" },
              },
            },
          },
          identityKeyLinked: { bsonType: "bool" },
          assignedAdminId: { bsonType: ["int", "long", "double", "null"] },
          assignedAdminName: { bsonType: ["string", "null"], maxLength: 100 },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
          lastSeenAt: { bsonType: "date" },
        },
      },
    },
    {
      name: MESSAGES,
      schema: {
        bsonType: "object",
        required: ["conversationId", "senderType", "senderName", "body", "createdAt", "expiresAt"],
        properties: {
          conversationId: { bsonType: "objectId" },
          senderType: { enum: ["customer", "admin"] },
          senderName: { bsonType: "string", maxLength: 100 },
          body: { bsonType: "string", minLength: 1, maxLength: 3000 },
          createdAt: { bsonType: "date" },
          seenAt: { bsonType: "date" },
          expiresAt: { bsonType: "date" },
          clientMessageId: { bsonType: "string", minLength: 32, maxLength: 64, pattern: "^[a-f0-9]{32,64}$" },
        },
      },
    },
    {
      name: PRESENCE,
      schema: {
        bsonType: "object",
        required: ["sessionKey", "lastSeenAt", "expiresAt"],
        properties: {
          sessionKey: { bsonType: "string", minLength: 1 },
          presenceType: { enum: ["customer"] },
          conversationId: { bsonType: "objectId" },
          lastSeenAt: { bsonType: "date" },
          expiresAt: { bsonType: "date" },
        },
      },
    },
    {
      name: ACTIVITIES,
      schema: {
        bsonType: "object",
        required: ["adminId", "adminName", "action", "createdAt", "expiresAt"],
        properties: {
          adminId: { bsonType: ["int", "long", "double"], minimum: 0 },
          adminName: { bsonType: "string", minLength: 1, maxLength: 100 },
          action: { bsonType: "string", minLength: 1, maxLength: 100 },
          conversationId: { bsonType: "objectId" },
          customerName: { bsonType: "string", maxLength: 80 },
          details: { bsonType: "string", maxLength: 300 },
          createdAt: { bsonType: "date" },
          expiresAt: { bsonType: "date" },
        },
      },
    },
    {
      name: TEAM_PRESENCE,
      schema: {
        bsonType: "object",
        required: ["adminId", "role", "lastSeenAt", "expiresAt"],
        properties: {
          adminId: { bsonType: ["int", "long", "double"], minimum: 1 },
          role: { enum: ["owner", "admin", "agent"] },
          lastSeenAt: { bsonType: "date" },
          expiresAt: { bsonType: "date" },
          typingThreadId: { bsonType: "string", maxLength: 32 },
          typingUntil: { bsonType: "date" },
        },
      },
    },
    {
      name: ADMIN_ACCOUNTS,
      schema: {
        bsonType: "object",
        required: ["adminId", "username", "usernameNormalized", "displayName", "passwordHash", "role", "active", "createdAt", "updatedAt"],
        properties: {
          adminId: { bsonType: ["int", "long", "double"], minimum: 1 },
          username: { bsonType: "string", minLength: 3, maxLength: 32 },
          usernameNormalized: { bsonType: "string", minLength: 3, maxLength: 32 },
          email: { bsonType: "string", minLength: 3, maxLength: 254 },
          emailNormalized: { bsonType: "string", minLength: 3, maxLength: 254 },
          staffType: { enum: ["admin", "agent"] },
          displayName: { bsonType: "string", minLength: 1, maxLength: 80 },
          passwordHash: { bsonType: "string", minLength: 40, maxLength: 256 },
          role: { enum: ["owner", "admin"] },
          active: { bsonType: "bool" },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
          lastAssignedAt: { bsonType: "date" },
        },
      },
    },
    {
      name: PASSWORD_RESET_REQUESTS,
      schema: {
        bsonType: "object",
        required: ["accountId", "username", "usernameNormalized", "displayName", "status", "createdAt", "updatedAt", "expiresAt"],
        properties: {
          accountId: { bsonType: "objectId" },
          username: { bsonType: "string", minLength: 3, maxLength: 32 },
          usernameNormalized: { bsonType: "string", minLength: 3, maxLength: 32 },
          displayName: { bsonType: "string", minLength: 1, maxLength: 80 },
          status: { enum: ["pending", "approved", "dismissed", "expired"] },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
          expiresAt: { bsonType: "date" },
          resolvedAt: { bsonType: "date" },
          resolvedBy: { bsonType: ["int", "long", "double"], minimum: 1 },
        },
      },
    },
  ];

  for (const item of schemas) {
    const validator = { $jsonSchema: item.schema };
    try {
      const exists = await db.listCollections({ name: item.name }, { nameOnly: true }).hasNext();
      if (!exists) {
        await db.createCollection(item.name, {
          validator,
          validationLevel: "moderate",
          validationAction: "error",
        });
      } else {
        await db.command({
          collMod: item.name,
          validator,
          validationLevel: "moderate",
          validationAction: "error",
        });
      }
    } catch (error: unknown) {
      // A restricted database role may not have collMod privileges. Keep the API online
      // and make the incomplete hardening visible in deployment logs for follow-up.
      console.warn("[CM Support] Schema validation could not be applied to " + item.name + ":", error);
    }
  }
}

async function getCollections(): Promise<{ conversations: Collection<SupportConversation>; customers: Collection<SupportCustomer>; messages: Collection<SupportMessage>; presence: Collection<SupportPresence>; activities: Collection<SupportActivity>; adminAccounts: Collection<SupportAdminAccount>; teamMessages: Collection<SupportTeamMessage>; teamPresence: Collection<SupportTeamPresence>; passwordResetRequests: Collection<SupportPasswordResetRequest> }> {
  const context = getAdminApiContext();
  const uri = context?.config.mongodbUri;
  if (!uri) throw new Error("Customer Support is not configured because MONGODB_URI is unavailable.");
  if (!mongoClient || mongoUri !== uri) {
    if (mongoClient) await mongoClient.close().catch(() => undefined);
    mongoClient = new MongoClient(uri, {
      appName: "cm-mall-customer-support",
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    mongoUri = uri;
    databasePromise = undefined;
    indexesPromise = undefined;
  }
  if (!databasePromise) {
    databasePromise = mongoClient.connect().then(() => mongoClient!.db()).catch((error: unknown) => {
      databasePromise = undefined;
      throw error;
    });
  }
  const db = await databasePromise;
  const conversations = db.collection<SupportConversation>(CONVERSATIONS);
  const customers = db.collection<SupportCustomer>(CUSTOMERS);
  const messages = db.collection<SupportMessage>(MESSAGES);
  const presence = db.collection<SupportPresence>(PRESENCE);
  const activities = db.collection<SupportActivity>(ACTIVITIES);
  const adminAccounts = db.collection<SupportAdminAccount>(ADMIN_ACCOUNTS);
  const teamMessages = db.collection<SupportTeamMessage>(TEAM_MESSAGES);
  const teamPresence = db.collection<SupportTeamPresence>(TEAM_PRESENCE);
  const passwordResetRequests = db.collection<SupportPasswordResetRequest>(PASSWORD_RESET_REQUESTS);
  if (!indexesPromise) {
    indexesPromise = (async () => {
      await migrateLegacySupportExpiry(conversations, messages, activities);
      await ensureSupportSchemaValidation(db);
      await Promise.all([
        customers.createIndex({ customerKeyHash: 1 }, { name: "cm_support_customer_key_unique", unique: true }),
        conversations.createIndex({ customerId: 1, updatedAt: -1 }, { name: "cm_support_customer_conversations" }),
        conversations.createIndex({ status: 1, updatedAt: -1 }, { name: "cm_support_status_updated" }),
        conversations.createIndex({ assignedAdminId: 1, status: 1, updatedAt: -1 }, { name: "cm_support_assigned_admin_status_updated" }),
        conversations.createIndex({ priority: 1, updatedAt: -1 }, { name: "cm_support_priority_updated" }),
        conversations.createIndex({ followUpAt: 1 }, { name: "cm_support_follow_up_at" }),
        conversations.createIndex({ expiresAt: 1 }, { name: "cm_support_conversation_expiry", expireAfterSeconds: 0 }),
        conversations.createIndex({ draftExpiresAt: 1 }, { name: "cm_support_draft_expiry", expireAfterSeconds: 0 }),
        messages.createIndex({ conversationId: 1, createdAt: 1 }, { name: "cm_support_conversation_created" }),
        messages.createIndex(
          { conversationId: 1, senderType: 1, clientMessageId: 1 },
          { name: "cm_support_message_idempotency", unique: true, partialFilterExpression: { clientMessageId: { $type: "string" } } },
        ),
        messages.createIndex({ expiresAt: 1 }, { name: "cm_support_message_expiry", expireAfterSeconds: 0 }),
        presence.createIndex({ sessionKey: 1 }, { name: "cm_support_presence_session", unique: true }),
        presence.createIndex({ expiresAt: 1 }, { name: "cm_support_presence_expiry", expireAfterSeconds: 0 }),
        presence.createIndex({ presenceType: 1, conversationId: 1, expiresAt: 1 }, { name: "cm_support_presence_conversation_active" }),
        activities.createIndex({ createdAt: -1 }, { name: "cm_support_activity_created" }),
        activities.createIndex({ expiresAt: 1 }, { name: "cm_support_activity_expiry", expireAfterSeconds: 0 }),
        adminAccounts.createIndex({ usernameNormalized: 1 }, { name: "cm_support_admin_username_unique", unique: true }),
        adminAccounts.createIndex({ emailNormalized: 1 }, { name: "cm_support_admin_email_unique", unique: true, partialFilterExpression: { emailNormalized: { $type: "string" } } }),
        adminAccounts.createIndex({ adminId: 1 }, { name: "cm_support_admin_id_unique", unique: true }),
        adminAccounts.createIndex({ role: 1, active: 1, lastAssignedAt: 1, createdAt: 1 }, { name: "cm_support_admin_round_robin" }),
        teamMessages.createIndex({ threadId: 1, createdAt: 1 }, { name: "cm_support_team_thread_created" }),
        teamMessages.createIndex(
          { threadId: 1, senderId: 1, clientMessageId: 1 },
          { name: "cm_support_team_message_idempotency", unique: true, partialFilterExpression: { clientMessageId: { $type: "string" } } },
        ),
        teamMessages.createIndex({ agentId: 1, readByOwner: 1, readByAgent: 1 }, { name: "cm_support_team_unread" }),
        teamPresence.createIndex({ adminId: 1 }, { name: "cm_support_team_presence_admin_unique", unique: true }),
        teamPresence.createIndex({ expiresAt: 1 }, { name: "cm_support_team_presence_expiry", expireAfterSeconds: 0 }),
        passwordResetRequests.createIndex(
          { accountId: 1, status: 1 },
          { name: "cm_support_password_reset_pending_unique", unique: true, partialFilterExpression: { status: "pending" } },
        ),
        passwordResetRequests.createIndex({ status: 1, createdAt: 1 }, { name: "cm_support_password_reset_status_created" }),
        passwordResetRequests.createIndex({ expiresAt: 1 }, { name: "cm_support_password_reset_expiry", expireAfterSeconds: 0 }),
      ]);
    })().catch((error: unknown) => {
      indexesPromise = undefined;
      throw error;
    });
  }
  await indexesPromise;
  return { conversations, customers, messages, presence, activities, adminAccounts, teamMessages, teamPresence, passwordResetRequests };
}

async function withSupportTransaction<T>(operation: (session: ClientSession) => Promise<T>): Promise<T> {
  const client = mongoClient;
  if (!client) throw new Error("Customer Support database is not connected.");
  const session = client.startSession();
  try {
    const result = await session.withTransaction(() => operation(session));
    if (result === undefined) throw new Error("Customer Support transaction returned no result.");
    return result;
  } finally {
    await session.endSession();
  }
}

function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

function safeHashMatches(expectedHex: string, suppliedToken: string): boolean {
  const expected = Buffer.from(expectedHex, "hex");
  const actual = Buffer.from(hashToken(suppliedToken), "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function validId(value: unknown): ObjectId | undefined {
  return typeof value === "string" && ObjectId.isValid(value) ? new ObjectId(value) : undefined;
}

async function ensureLegacyConversationCustomerId(
  customers: Collection<SupportCustomer>,
  conversations: Collection<SupportConversation>,
  conversation: SupportConversation,
): Promise<void> {
  if (conversation.customerId) return;
  const now = new Date();
  // A deterministic, conversation-scoped placeholder avoids losing the ID
  // until the customer's updated widget supplies its persistent browser key.
  const customerKeyHash = hashToken("cm-support-legacy:" + conversation._id.toHexString());
  await customers.updateOne(
    { customerKeyHash },
    {
      $setOnInsert: {
        _id: new ObjectId(),
        customerKeyHash,
        customerName: conversation.customerName,
        customerUsername: conversation.customerUsername || "",
        identityHistory: [],
        identityKeyLinked: false,
        createdAt: now,
        updatedAt: now,
        lastSeenAt: now,
      },
    },
    { upsert: true },
  );
  const profile = await customers.findOne({ customerKeyHash });
  if (!profile) return;
  await conversations.updateOne(
    { _id: conversation._id, customerId: { $exists: false } },
    { $set: { customerId: profile._id } },
  );
  conversation.customerId = profile._id;
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function parseClientMessageId(value: unknown): string | undefined | null {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !/^[a-f0-9]{32,64}$/i.test(value)) return null;
  return value.toLowerCase();
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error &&
    (error as { code?: unknown }).code === 11000;
}

function normalizeAdminUsername(value: unknown): string {
  return cleanText(value, 32).toLowerCase();
}

function validAdminUsername(value: string): boolean {
  return /^[a-z0-9][a-z0-9._-]{2,31}$/.test(value);
}

function normalizeAdminEmail(value: unknown): string {
  return cleanText(value, 254).toLowerCase();
}

function validAdminEmail(value: string): boolean {
  return !value || (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254);
}

function hashAdminPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return "scrypt$" + salt.toString("hex") + "$" + hash.toString("hex");
}

function verifyAdminPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt" || !/^[a-f0-9]{32}$/i.test(parts[1]) || !/^[a-f0-9]{128}$/i.test(parts[2])) return false;
  const expected = Buffer.from(parts[2], "hex");
  const actual = scryptSync(password, Buffer.from(parts[1], "hex"), 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function createSupportAdminSession(account: SupportAdminAccount, secret: string): string {
  const payload = Buffer.from(JSON.stringify({
    v: 1,
    uid: account.adminId,
    aid: account._id.toHexString(),
    ver: account.updatedAt.getTime(),
    exp: Date.now() + SUPPORT_ADMIN_SESSION_TTL_MS,
    nonce: randomBytes(12).toString("base64url"),
  }), "utf8").toString("base64url");
  const signature = createHmac("sha256", secret).update("CM Mall Support Account:" + payload).digest("hex");
  return payload + "." + signature;
}

function readSupportAdminSession(token: string, secret: string): { id: number; accountId: string; version: number } | undefined {
  const separator = token.lastIndexOf(".");
  if (separator <= 0 || separator >= token.length - 1) return undefined;
  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!/^[a-f0-9]{64}$/i.test(signature)) return undefined;
  const expected = createHmac("sha256", secret).update("CM Mall Support Account:" + payload).digest();
  const supplied = Buffer.from(signature, "hex");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return undefined;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      v?: unknown; uid?: unknown; aid?: unknown; ver?: unknown; exp?: unknown;
    };
    if (decoded.v !== 1 || typeof decoded.uid !== "number" || !Number.isSafeInteger(decoded.uid) ||
        typeof decoded.aid !== "string" || !ObjectId.isValid(decoded.aid) ||
        typeof decoded.ver !== "number" || !Number.isFinite(decoded.ver) ||
        typeof decoded.exp !== "number" || decoded.exp <= Date.now()) return undefined;
    return { id: decoded.uid, accountId: decoded.aid, version: decoded.ver };
  } catch {
    return undefined;
  }
}

function serializeAdminAccount(account: SupportAdminAccount) {
  return {
    id: account.adminId,
    username: account.username,
    email: account.email || null,
    displayName: account.displayName,
    role: account.role === "owner" ? "owner" : "agent",
    active: account.active,
    createdAt: account.createdAt.toISOString(),
  };
}

function hasConversationAccess(conversation: SupportConversation, user: SupportAdminUser): boolean {
  return user.role !== "agent" || conversation.assignedAdminId === user.id;
}

function requirePermission(user: SupportAdminUser, allowed: SupportAdminRole[], res: Response): boolean {
  if (allowed.includes(user.role)) return true;
  res.status(403).json({ error: "Access denied: your " + user.role + " role does not have permission to perform this action." });
  return false;
}

function conversationScope(user: SupportAdminUser): Partial<SupportConversation> {
  return user.role === "agent" ? { assignedAdminId: user.id } : {};
}

async function requireSupportAdmin(req: Request, res: Response) {
  const context = getAdminApiContext();
  if (!context?.config.token || !context.config.mongodbUri) {
    res.status(503).json({ error: "Customer Support is temporarily unavailable." });
    return undefined;
  }
  const sessionToken = req.header("x-admin-session")?.trim() || "";
  const session = sessionToken ? readSupportAdminSession(sessionToken, context.config.token) : undefined;
  if (!session) {
    res.status(401).json({ error: "Your session has expired. Please sign in again." });
    return undefined;
  }
  const { adminAccounts } = await getCollections();
  const account = await adminAccounts.findOne({
    _id: new ObjectId(session.accountId),
    adminId: session.id,
    active: true,
  });
  if (!account || account.updatedAt.getTime() !== session.version) {
    res.status(401).json({ error: "Your workspace account changed. Please sign in again." });
    return undefined;
  }
  const user: SupportAdminUser = {
    id: account.adminId,
    username: account.username,
    first_name: account.displayName,
    role: account.role === "owner" ? "owner" : "agent",
    accountId: account._id.toHexString(),
  };
  res.setHeader("x-admin-session-renewed", createSupportAdminSession(account, context.config.token));
  res.setHeader("Access-Control-Expose-Headers", "x-admin-session-renewed");
  return { context, user, account };
}

function serializeMessage(message: SupportMessage) {
  return {
    id: message._id.toHexString(),
    senderType: message.senderType,
    senderName: message.senderName,
    body: message.body,
    createdAt: message.createdAt.toISOString(),
    seenAt: message.seenAt ? message.seenAt.toISOString() : null,
  };
}

function serializeConversation(conversation: SupportConversation) {
  return {
    id: conversation._id.toHexString(),
    customerId: conversation.customerId ? "CM-" + conversation.customerId.toHexString().toUpperCase() : null,
    customerIdentityChanged: conversation.customerIdentityChanged === true,
    previousCustomerName: conversation.previousCustomerName || null,
    previousCustomerUsername: conversation.previousCustomerUsername || null,
    customerName: conversation.customerName,
    customerUsername: conversation.customerUsername || null,
    customerLanguage: conversation.customerLanguage || "en",
    customerEmail: conversation.customerEmail || null,
    status: conversation.status,
    lastMessagePreview: conversation.lastMessagePreview,
    lastMessageAt: conversation.lastMessageAt.toISOString(),
    createdAt: conversation.createdAt.toISOString(),
    updatedAt: conversation.updatedAt.toISOString(),
    firstMessageAt: conversation.firstMessageAt ? conversation.firstMessageAt.toISOString() : null,
    unreadForAdmin: conversation.unreadForAdmin,
    unreadForCustomer: conversation.unreadForCustomer,
    assignedAdminId: conversation.assignedAdminId ?? null,
    assignedAdminName: conversation.assignedAdminName || null,
    priority: conversation.priority || "medium",
    labels: Array.isArray(conversation.labels) ? conversation.labels : [],
    followUpAt: conversation.followUpAt ? conversation.followUpAt.toISOString() : null,
    followUpNote: conversation.followUpNote || null,
    expiresAt: (conversation.expiresAt || conversation.draftExpiresAt)?.toISOString() || null,
  };
}

function isConversationExpired(conversation: SupportConversation): boolean {
  const now = Date.now();
  if (conversation.expiresAt) return conversation.expiresAt.getTime() <= now;
  return !!conversation.draftExpiresAt && conversation.draftExpiresAt.getTime() <= now;
}

async function getVisitorConversation(req: Request, res: Response) {
  const id = validId(req.params.id);
  const token = req.header(visitorHeader)?.trim() || "";
  if (!id || token.length < 32) {
    res.status(401).json({ error: "This chat session is invalid. Please start a new chat." });
    return undefined;
  }
  const { conversations, customers, messages } = await getCollections();
  const conversation = await conversations.findOne({ _id: id });
  if (!conversation || !safeHashMatches(conversation.visitorTokenHash, token)) {
    res.status(403).json({ error: "You do not have access to this conversation." });
    return undefined;
  }
  if (isConversationExpired(conversation)) {
    await messages.deleteMany({ conversationId: id });
    await conversations.deleteOne({ _id: id });
    res.status(410).json({ error: "This chat session has expired. Please start a new chat." });
    return undefined;
  }
  // Link the browser key to this customer. A legacy placeholder ID is
  // promoted in place so the customer keeps the same visible ID after refresh.
  const suppliedCustomerKey = req.header(customerKeyHeader)?.trim() || "";
  if (CUSTOMER_KEY_PATTERN.test(suppliedCustomerKey)) {
    const customerKeyHash = hashToken(suppliedCustomerKey.toLowerCase());
    let profile = await customers.findOne({ customerKeyHash });
    if (!profile && conversation.customerId) {
      const legacyProfile = await customers.findOne({
        _id: conversation.customerId,
        identityKeyLinked: false,
      });
      if (legacyProfile) {
        try {
          await customers.updateOne(
            { _id: legacyProfile._id, identityKeyLinked: false },
            {
              $set: {
                customerKeyHash,
                identityKeyLinked: true,
                updatedAt: new Date(),
                lastSeenAt: new Date(),
              },
            },
          );
          profile = await customers.findOne({ _id: legacyProfile._id });
        } catch (error: unknown) {
          if (!(typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === 11000)) throw error;
          profile = await customers.findOne({ customerKeyHash });
        }
      }
    }
    if (!profile) {
      const now = new Date();
      const candidate: SupportCustomer = {
        _id: new ObjectId(),
        customerKeyHash,
        customerName: conversation.customerName,
        customerUsername: conversation.customerUsername || "",
        identityHistory: [],
        identityKeyLinked: true,
        createdAt: now,
        updatedAt: now,
        lastSeenAt: now,
      };
      try {
        await customers.insertOne(candidate);
        profile = candidate;
      } catch (error: unknown) {
        if (!(typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === 11000)) throw error;
        profile = await customers.findOne({ customerKeyHash });
      }
    }
    if (profile && !profile._id.equals(conversation.customerId || new ObjectId())) {
      await conversations.updateOne({ _id: id }, { $set: { customerId: profile._id } });
      conversation.customerId = profile._id;
    } else if (profile) {
      conversation.customerId = profile._id;
    }
  } else {
    await ensureLegacyConversationCustomerId(customers, conversations, conversation);
  }
  return { conversations, customers, messages, conversation };
}

export const supportChatRouter = Router();

supportChatRouter.post("/password-reset-requests", async (req, res) => {
  if (!rateLimit(req, res, "password-reset-ip", 10, 15 * 60 * 1000)) return;
  const username = normalizeAdminUsername(req.body?.username);
  if (!rateLimit(req, res, "password-reset-user:" + (username || "invalid"), 3, 15 * 60 * 1000)) return;

  const context = getAdminApiContext();
  if (!context?.config.token || !context.config.mongodbUri) {
    res.status(503).json({ error: "Customer Service is temporarily unavailable. Please try again later." });
    return;
  }

  if (validAdminUsername(username)) {
    const { adminAccounts, passwordResetRequests } = await getCollections();
    const account = await adminAccounts.findOne({
      usernameNormalized: username,
      role: "admin",
      staffType: "agent",
      active: true,
    });
    if (account) {
      const now = new Date();
      await passwordResetRequests.updateMany(
        { accountId: account._id, status: "pending", expiresAt: { $lte: now } },
        { $set: { status: "expired", updatedAt: now } },
      );
      const pending = await passwordResetRequests.findOne({
        accountId: account._id,
        status: "pending",
        expiresAt: { $gt: now },
      });
      if (!pending) {
        const resetRequest: SupportPasswordResetRequest = {
          _id: new ObjectId(),
          accountId: account._id,
          username: account.username,
          usernameNormalized: account.usernameNormalized,
          displayName: account.displayName,
          status: "pending",
          createdAt: now,
          updatedAt: now,
          expiresAt: new Date(now.getTime() + PASSWORD_RESET_TTL_MS),
        };
        try {
          await passwordResetRequests.insertOne(resetRequest);
        } catch (error: unknown) {
          if (!isDuplicateKeyError(error)) throw error;
        }
      }
    }
  }

  res.setHeader("Cache-Control", "no-store");
  res.status(202).json({
    ok: true,
    message: "If an active Agent account matches that username, a password reset request has been sent to the Owner.",
  });
});

supportChatRouter.post("/admin/login", async (req, res) => {
  if (!rateLimit(req, res, "admin-login", 8, 15 * 60 * 1000)) return;
  const context = getAdminApiContext();
  if (!context?.config.token || !context.config.mongodbUri) {
    res.status(503).json({ error: "Customer Support is temporarily unavailable." });
    return;
  }
  const { adminAccounts, conversations, customers } = await getCollections();
  const username = normalizeAdminUsername(req.body?.username);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  let account = username
    ? await adminAccounts.findOne({ usernameNormalized: username, active: true })
    : null;

  // Create the initial Owner account only after the submitted bootstrap
  // credentials have been verified. Failed login attempts must not mutate data.
  if (!(await adminAccounts.findOne({ role: "owner" }))) {
    const bootstrapPassword = process.env.CM_MALL_SUPPORT_ADMIN_PASSWORD || "";
    if (bootstrapPassword.length < 6) {
      res.status(503).json({ error: "Owner account setup is unavailable. Check the existing support admin password setting in Render." });
      return;
    }
    const configuredUsername = normalizeAdminUsername(process.env.CM_MALL_SUPPORT_OWNER_USERNAME || "owner");
    const ownerUsername = validAdminUsername(configuredUsername) ? configuredUsername : "owner";
    const expected = createHash("sha256").update(bootstrapPassword, "utf8").digest();
    const supplied = createHash("sha256").update(password, "utf8").digest();
    if (username !== ownerUsername || !password || !timingSafeEqual(expected, supplied)) {
      res.status(401).json({ error: "Incorrect username or password." });
      return;
    }

    const objectId = new ObjectId();
    const configuredId = context.config.botOwnerId;
    const adminId = configuredId && Number.isSafeInteger(configuredId) && configuredId > 0
      ? configuredId
      : Number.parseInt(objectId.toHexString().slice(0, 12), 16);
    const now = new Date();
    account = {
      _id: objectId,
      adminId,
      username: ownerUsername,
      usernameNormalized: ownerUsername,
      displayName: "Owner",
      passwordHash: hashAdminPassword(bootstrapPassword),
      role: "owner",
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    await adminAccounts.insertOne(account);
    // Existing customers and conversations remain accessible to the Owner after migration.
    await conversations.updateMany({}, { $set: { assignedAdminId: account.adminId, assignedAdminName: account.displayName } });
    await customers.updateMany({}, { $set: { assignedAdminId: account.adminId, assignedAdminName: account.displayName } });
  } else if (!account || !verifyAdminPassword(password, account.passwordHash)) {
    res.status(401).json({ error: "Incorrect username or password." });
    return;
  }

  if (!account) {
    res.status(401).json({ error: "Incorrect username or password." });
    return;
  }
  const session = createSupportAdminSession(account, context.config.token);
  res.setHeader("Cache-Control", "no-store");
  res.json({
    session,
    expiresInSeconds: Math.floor(SUPPORT_ADMIN_SESSION_TTL_MS / 1000),
    user: { username: account.username, displayName: account.displayName, role: account.role === "owner" ? "owner" : (account.staffType || "admin") },
  });
});

supportChatRouter.get("/admin/me", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  res.setHeader("Cache-Control", "no-store");
  res.json({ user: { username: auth.account.username, displayName: auth.account.displayName, role: auth.user.role } });
});

supportChatRouter.get("/admin/team-chat/threads", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const { adminAccounts, teamMessages, teamPresence } = await getCollections();
  const now = new Date();
  const ownerAccount = auth.user.role === "owner"
    ? auth.account
    : await adminAccounts.findOne({ role: "owner", active: true });

  if (!ownerAccount) {
    res.status(503).json({ error: "The workspace Owner account is unavailable." });
    return;
  }

  const activePresence = await teamPresence.find({ expiresAt: { $gt: now } }).toArray();
  const presenceByAdmin = new Map<number, SupportTeamPresence>();
  for (const entry of activePresence) presenceByAdmin.set(entry.adminId, entry);

  let threads: Array<Record<string, unknown>>;
  if (auth.user.role === "owner") {
    // Owner can see one private thread per active staff account. No employee can
    // read another employee's thread through the corresponding messages endpoint.
    const staffAccounts = await adminAccounts.find({ role: "admin", active: true })
      .sort({ staffType: 1, createdAt: 1, adminId: 1 }).toArray();

    threads = await Promise.all(staffAccounts.map(async (staff) => {
      const threadId = String(staff.adminId);
      const [latest, unread] = await Promise.all([
        teamMessages.find({
          threadId,
          senderId: { $in: [ownerAccount.adminId, staff.adminId] },
        }).sort({ createdAt: -1 }).limit(1).next(),
        teamMessages.countDocuments({
          threadId,
          senderId: staff.adminId,
          senderRole: { $in: ["admin", "agent"] },
          readByOwner: false,
        }),
      ]);
      const staffPresence = presenceByAdmin.get(staff.adminId);
      const staffTyping = !!(
        staffPresence?.typingThreadId === threadId &&
        staffPresence.typingUntil &&
        staffPresence.typingUntil.getTime() > now.getTime()
      );
      return {
        agentId: staff.adminId,
        displayName: staff.displayName,
        username: staff.username,
        roleLabel: "Agent",
        active: staff.active,
        latestMessage: latest?.body || "",
        latestAt: latest?.createdAt.toISOString() || null,
        unread,
        peerOnline: !!staffPresence,
        peerTyping: staffTyping,
      };
    }));
  } else {
    // Admin and Agent accounts receive exactly one destination: their own Owner
    // conversation. The requested thread ID is never accepted from these roles.
    const staffAccount = auth.account;
    const threadId = String(staffAccount.adminId);
    const ownerPresence = presenceByAdmin.get(ownerAccount.adminId);
    const [latest, unread] = await Promise.all([
      teamMessages.find({
        threadId,
        senderId: { $in: [ownerAccount.adminId, staffAccount.adminId] },
      }).sort({ createdAt: -1 }).limit(1).next(),
      teamMessages.countDocuments({
        threadId,
        senderId: ownerAccount.adminId,
        senderRole: "owner",
        readByAgent: false,
      }),
    ]);
    const ownerTyping = !!(
      ownerPresence?.typingThreadId === threadId &&
      ownerPresence.typingUntil &&
      ownerPresence.typingUntil.getTime() > now.getTime()
    );
    threads = [{
      agentId: staffAccount.adminId,
      displayName: ownerAccount.displayName || "Owner",
      username: ownerAccount.username,
      roleLabel: "Owner",
      active: true,
      latestMessage: latest?.body || "",
      latestAt: latest?.createdAt.toISOString() || null,
      unread,
      peerOnline: !!ownerPresence,
      peerTyping: ownerTyping,
    }];
  }

  res.setHeader("Cache-Control", "no-store");
  res.json({ threads });
});

supportChatRouter.post("/admin/team-chat/presence", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (typeof req.body?.online !== "boolean") {
    res.status(400).json({ error: "Provide a valid online status." });
    return;
  }
  const { teamPresence } = await getCollections();
  const now = new Date();
  const online = req.body.online;
  await teamPresence.updateOne(
    { adminId: auth.user.id },
    {
      $set: {
        adminId: auth.user.id,
        role: auth.user.role,
        lastSeenAt: now,
        expiresAt: new Date(now.getTime() + (online ? TEAM_ONLINE_TTL_MS : 0)),
      },
      ...(!online ? { $unset: { typingThreadId: "", typingUntil: "" } } : {}),
    },
    { upsert: true },
  );
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, online, expiresInSeconds: online ? TEAM_ONLINE_TTL_MS / 1000 : 0 });
});

supportChatRouter.post("/admin/team-chat/typing", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const requestedId = Number(req.body?.agentId);
  const staffId = auth.user.role === "owner" ? requestedId : auth.user.id;
  const isTyping = req.body?.isTyping;
  if (!Number.isSafeInteger(staffId) || staffId <= 0 || typeof isTyping !== "boolean") {
    res.status(400).json({ error: "Provide a valid private conversation and typing state." });
    return;
  }

  const { adminAccounts, teamPresence } = await getCollections();
  const staffAccount = auth.user.role === "owner"
    ? await adminAccounts.findOne({ adminId: staffId, role: "admin", active: true })
    : auth.account;
  const ownerAccount = auth.user.role === "owner"
    ? auth.account
    : await adminAccounts.findOne({ role: "owner", active: true });
  if (!staffAccount || !ownerAccount) {
    res.status(404).json({ error: "The private Owner conversation is unavailable." });
    return;
  }

  const now = new Date();
  await teamPresence.updateOne(
    { adminId: auth.user.id },
    {
      $set: {
        adminId: auth.user.id,
        role: auth.user.role,
        lastSeenAt: now,
        expiresAt: new Date(now.getTime() + TEAM_ONLINE_TTL_MS),
        ...(isTyping ? { typingThreadId: String(staffAccount.adminId), typingUntil: new Date(now.getTime() + TEAM_TYPING_TTL_MS) } : {}),
      },
      ...(!isTyping ? { $unset: { typingThreadId: "", typingUntil: "" } } : {}),
    },
    { upsert: true },
  );
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, typing: isTyping, expiresInSeconds: isTyping ? TEAM_TYPING_TTL_MS / 1000 : 0 });
});

supportChatRouter.get("/admin/team-chat/messages", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const requestedId = Number(req.query.agentId);
  const staffId = auth.user.role === "owner" ? requestedId : auth.user.id;
  if (!Number.isSafeInteger(staffId) || staffId <= 0) {
    res.status(400).json({ error: "Choose a valid private conversation." });
    return;
  }

  const { adminAccounts, teamMessages, teamPresence } = await getCollections();
  const staffAccount = auth.user.role === "owner"
    ? await adminAccounts.findOne({ adminId: staffId, role: "admin", active: true })
    : auth.account;
  const ownerAccount = auth.user.role === "owner"
    ? auth.account
    : await adminAccounts.findOne({ role: "owner", active: true });
  if (!staffAccount || !ownerAccount) {
    res.status(404).json({ error: "The private Owner conversation was not found." });
    return;
  }

  const threadId = String(staffAccount.adminId);
  // Filter by both participants, not only threadId. This also prevents legacy
  // messages from an earlier shared Admin-to-Agent workflow leaking into DMs.
  const participantFilter = {
    threadId,
    senderId: { $in: [ownerAccount.adminId, staffAccount.adminId] },
  };
  const items = await teamMessages.find(participantFilter).sort({ createdAt: 1 }).limit(300).toArray();

  if (auth.user.role === "owner") {
    await teamMessages.updateMany({
      threadId,
      senderId: staffAccount.adminId,
      senderRole: { $in: ["admin", "agent"] },
      readByOwner: false,
    }, { $set: { readByOwner: true } });
  } else {
    await teamMessages.updateMany({
      threadId,
      senderId: ownerAccount.adminId,
      senderRole: "owner",
      readByAgent: false,
    }, { $set: { readByAgent: true } });
  }

  const peerId = auth.user.role === "owner" ? staffAccount.adminId : ownerAccount.adminId;
  const peerPresence = await teamPresence.findOne({ adminId: peerId, expiresAt: { $gt: new Date() } });
  const now = new Date();
  const peerTyping = !!(
    peerPresence?.typingThreadId === threadId &&
    peerPresence.typingUntil &&
    peerPresence.typingUntil.getTime() > now.getTime()
  );

  res.setHeader("Cache-Control", "no-store");
  res.json({
    agent: {
      id: staffAccount.adminId,
      displayName: staffAccount.displayName,
      username: staffAccount.username,
      role: "agent",
    },
    peerStatus: {
      online: !!peerPresence,
      typing: peerTyping,
      lastSeenAt: peerPresence?.lastSeenAt.toISOString() || null,
    },
    messages: items.map((item) => ({
      id: item._id.toHexString(),
      senderId: item.senderId,
      senderRole: item.senderRole,
      senderName: item.senderName,
      body: item.body,
      createdAt: item.createdAt.toISOString(),
      isMine: item.senderId === auth.user.id,
      seenByRecipient: item.senderId === auth.user.id
        ? (auth.user.role === "owner" ? item.readByAgent : item.readByOwner)
        : null,
    })),
  });
});

supportChatRouter.post("/admin/team-chat/messages", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const body = cleanText(req.body?.message, 3000);
  const requestedId = Number(req.body?.agentId);
  const staffId = auth.user.role === "owner" ? requestedId : auth.user.id;
  const clientMessageId = parseClientMessageId(req.body?.clientMessageId);
  if (!body || body.length > 3000 || !Number.isSafeInteger(staffId) || staffId <= 0 || clientMessageId === null) {
    res.status(400).json({ error: "Enter a message and provide a valid private message request ID." });
    return;
  }

  const { adminAccounts, teamMessages, teamPresence } = await getCollections();
  const staffAccount = auth.user.role === "owner"
    ? await adminAccounts.findOne({ adminId: staffId, role: "admin", active: true })
    : auth.account;
  const ownerAccount = auth.user.role === "owner"
    ? auth.account
    : await adminAccounts.findOne({ role: "owner", active: true });
  if (!staffAccount || !ownerAccount) {
    res.status(404).json({ error: "The private Owner conversation was not found." });
    return;
  }

  const threadId = String(staffAccount.adminId);
  const serializeTeamMessage = (message: SupportTeamMessage) => ({
    id: message._id.toHexString(),
    senderId: message.senderId,
    senderRole: message.senderRole,
    senderName: message.senderName,
    body: message.body,
    createdAt: message.createdAt.toISOString(),
    isMine: message.senderId === auth.user.id,
    seenByRecipient: message.senderRole === "owner" ? message.readByAgent : message.readByOwner,
  });

  if (clientMessageId) {
    const existing = await teamMessages.findOne({ threadId, senderId: auth.user.id, clientMessageId });
    if (existing) {
      if (existing.body !== body) {
        res.status(409).json({ error: "This message request ID was already used for different text. Send it again as a new message." });
        return;
      }
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({ message: serializeTeamMessage(existing), duplicate: true });
      return;
    }
  }

  const now = new Date();
  const message: SupportTeamMessage = {
    _id: new ObjectId(),
    agentId: staffAccount.adminId,
    threadId,
    senderId: auth.user.id,
    senderRole: auth.user.role,
    senderName: auth.user.first_name,
    body,
    createdAt: now,
    // Messages from staff are unread by Owner; Owner messages are unread by staff.
    readByOwner: auth.user.role === "owner",
    readByAgent: auth.user.role !== "owner",
    ...(clientMessageId ? { clientMessageId } : {}),
  };
  try {
    await teamMessages.insertOne(message);
  } catch (error: unknown) {
    if (!clientMessageId || !isDuplicateKeyError(error)) throw error;
    const existing = await teamMessages.findOne({ threadId, senderId: auth.user.id, clientMessageId });
    if (!existing) throw error;
    if (existing.body !== body) {
      res.status(409).json({ error: "This message request ID was already used for different text. Send it again as a new message." });
      return;
    }
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ message: serializeTeamMessage(existing), duplicate: true });
    return;
  }

  // Presence is intentionally best-effort; a presence outage must not turn a
  // successfully stored message into a failed response that prompts a retry.
  try {
    await teamPresence.updateOne(
      { adminId: auth.user.id },
      { $set: { adminId: auth.user.id, role: auth.user.role, lastSeenAt: now, expiresAt: new Date(now.getTime() + TEAM_ONLINE_TTL_MS) } },
      { upsert: true },
    );
  } catch (error: unknown) {
    console.warn("[CM Support] Team presence refresh after message send failed:", error);
  }
  res.setHeader("Cache-Control", "no-store");
  res.status(201).json({ message: serializeTeamMessage(message), duplicate: false });
});

supportChatRouter.post("/conversations", async (req, res) => {
  if (!rateLimit(req, res, "create", 8, 10 * 60 * 1000)) return;
  const customerName = cleanText(req.body?.name, 80);
  const customerUsername = cleanText(req.body?.username, 80);
  const requestedLanguage = cleanText(req.body?.language, 8).toLowerCase();
  const customerLanguage = ["en", "es", "fr", "am", "om", "ar"].includes(requestedLanguage) ? requestedLanguage : "en";
  // Email remains accepted only for older website versions; the current customer
  // interface no longer asks for or sends an email address.
  const customerEmail = cleanText(req.body?.email, 254);
  const body = cleanText(req.body?.message, 2000);
  if (!customerName) {
    res.status(400).json({ error: "Please enter your full name." });
    return;
  }
  if (!customerUsername) {
    res.status(400).json({ error: "Please enter your platform account username." });
    return;
  }
  if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    res.status(400).json({ error: "Please enter a valid email address." });
    return;
  }
  const { conversations, customers, messages, adminAccounts } = await getCollections();
  const now = new Date();
  const suppliedCustomerKey = req.header(customerKeyHeader)?.trim() || "";
  const customerKey = CUSTOMER_KEY_PATTERN.test(suppliedCustomerKey)
    ? suppliedCustomerKey.toLowerCase()
    : randomBytes(32).toString("hex");
  const customerKeyHash = hashToken(customerKey);
  let customerProfile = await customers.findOne({ customerKeyHash });
  if (!customerProfile) {
    const candidate: SupportCustomer = {
      _id: new ObjectId(),
      customerKeyHash,
      customerName,
      customerUsername,
      identityHistory: [],
      identityKeyLinked: true,
      createdAt: now,
      updatedAt: now,
      lastSeenAt: now,
    };
    try {
      await customers.insertOne(candidate);
      customerProfile = candidate;
    } catch (error: unknown) {
      if (!(typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === 11000)) throw error;
      customerProfile = await customers.findOne({ customerKeyHash });
    }
  }
  if (!customerProfile) throw new Error("Unable to create or retrieve the customer profile.");
  const normalizeIdentityName = (value: string) => value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  const normalizeIdentityUsername = (value: string) => value.trim().replace(/^@+/, "").toLocaleLowerCase();
  const previousCustomerName = normalizeIdentityName(customerProfile.customerName) !== normalizeIdentityName(customerName)
    ? customerProfile.customerName
    : undefined;
  const previousCustomerUsername = normalizeIdentityUsername(customerProfile.customerUsername) !== normalizeIdentityUsername(customerUsername)
    ? customerProfile.customerUsername
    : undefined;
  const customerIdentityChanged = !!(previousCustomerName || previousCustomerUsername);
  if (customerIdentityChanged) {
    await customers.updateOne(
      { _id: customerProfile._id },
      {
        $set: { customerName, customerUsername, updatedAt: now, lastSeenAt: now },
        $push: {
          identityHistory: {
            $each: [{
              name: customerProfile.customerName,
              username: customerProfile.customerUsername,
              changedAt: now,
            }],
            $slice: -20,
          },
        },
      },
    );
  } else {
    await customers.updateOne(
      { _id: customerProfile._id },
      { $set: { customerName, customerUsername, updatedAt: now, lastSeenAt: now } },
    );
  }
  const expiresAt = body ? new Date(now.getTime() + SUPPORT_TTL_MS) : undefined;
  const draftExpiresAt = body ? undefined : new Date(now.getTime() + SUPPORT_TTL_MS);
  const visitorToken = randomBytes(32).toString("base64url");
  const conversationId = new ObjectId();
  let assignedAccount: SupportAdminAccount | null = null;
  let assignedFreshly = false;
  if (typeof customerProfile.assignedAdminId === "number") {
    assignedAccount = await adminAccounts.findOne({ adminId: customerProfile.assignedAdminId, active: true });
  }
  if (!assignedAccount) {
    const activeAdmins = await adminAccounts.find({ role: "admin", active: true }).sort({ lastAssignedAt: 1, createdAt: 1 }).limit(1).toArray();
    assignedAccount = activeAdmins[0] || await adminAccounts.findOne({ role: "owner", active: true });
    if (assignedAccount) {
      assignedFreshly = true;
      await customers.updateOne({ _id: customerProfile._id }, {
        $set: { assignedAdminId: assignedAccount.adminId, assignedAdminName: assignedAccount.displayName, updatedAt: now },
      });
      customerProfile.assignedAdminId = assignedAccount.adminId;
      customerProfile.assignedAdminName = assignedAccount.displayName;
    }
  }
  const conversation: SupportConversation = {
    _id: conversationId,
    ...(assignedAccount ? { assignedAdminId: assignedAccount.adminId, assignedAdminName: assignedAccount.displayName } : {}),
    visitorTokenHash: hashToken(visitorToken),
    customerId: customerProfile._id,
    customerIdentityChanged,
    ...(previousCustomerName ? { previousCustomerName } : {}),
    ...(previousCustomerUsername ? { previousCustomerUsername } : {}),
    customerName,
    customerUsername,
    customerLanguage,
    ...(customerEmail ? { customerEmail } : {}),
    status: "open",
    lastMessagePreview: body ? body.slice(0, 160) : "Waiting for the customer's first message",
    lastMessageAt: now,
    createdAt: now,
    updatedAt: now,
    firstMessageAt: body ? now : null,
    ...(expiresAt ? { expiresAt } : { draftExpiresAt }),
    unreadForAdmin: body ? 1 : 0,
    unreadForCustomer: 0,
  };
  await conversations.insertOne(conversation);
  if (assignedFreshly && assignedAccount && assignedAccount.role !== "owner") {
    await adminAccounts.updateOne({ _id: assignedAccount._id }, { $set: { lastAssignedAt: now } });
  }
  const createdMessages: SupportMessage[] = [];
  if (body && expiresAt) {
    const message: SupportMessage = {
      _id: new ObjectId(),
      conversationId,
      senderType: "customer",
      senderName: customerName,
      body,
      createdAt: now,
      expiresAt,
    };
    await messages.insertOne(message);
    createdMessages.push(message);
  }
  res.setHeader("Cache-Control", "no-store");
  res.status(201).json({
    conversationId: conversationId.toHexString(),
    visitorToken,
    customerKey,
    conversation: serializeConversation(conversation),
    messages: createdMessages.map(serializeMessage),
  });
});

supportChatRouter.post("/conversations/:id/presence", async (req, res) => {
  if (!rateLimit(req, res, "customer-presence", 600, 60 * 1000)) return;
  const visitor = await getVisitorConversation(req, res);
  if (!visitor) return;
  const token = req.header(visitorHeader)?.trim() || "";
  const sessionKey = "customer:" + hashToken(token);
  const { presence } = await getCollections();
  const now = new Date();
  await presence.updateOne(
    { sessionKey },
    {
      $set: {
        sessionKey,
        presenceType: "customer",
        conversationId: visitor.conversation._id,
        lastSeenAt: now,
        expiresAt: new Date(now.getTime() + PRESENCE_TTL_MS),
      },
    },
    { upsert: true },
  );
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, online: true, expiresInSeconds: PRESENCE_TTL_MS / 1000 });
});

supportChatRouter.get("/conversations/:id/unread", async (req, res) => {
  const visitor = await getVisitorConversation(req, res);
  if (!visitor) return;
  res.setHeader("Cache-Control", "no-store");
  res.json({ unreadCount: Math.max(0, visitor.conversation.unreadForCustomer || 0) });
});

supportChatRouter.get("/conversations/:id/messages", async (req, res) => {
  const visitor = await getVisitorConversation(req, res);
  if (!visitor) return;
  const { conversation, conversations } = visitor;
  const { messages } = await getCollections();
  const items = await messages.find({ conversationId: conversation._id }).sort({ createdAt: 1 }).limit(200).toArray();
  const unseenAdminMessageIds = items
    .filter((item) => item.senderType === "admin" && !item.seenAt)
    .map((item) => item._id);
  if (unseenAdminMessageIds.length) {
    const seenAt = new Date();
    await messages.updateMany(
      { conversationId: conversation._id, _id: { $in: unseenAdminMessageIds } },
      { $set: { seenAt } },
    );
    for (const item of items) {
      if (unseenAdminMessageIds.some((messageId) => messageId.equals(item._id))) {
        item.seenAt = seenAt;
      }
    }
  }
  await conversations.updateOne({ _id: conversation._id }, { $set: { unreadForCustomer: 0 } });
  res.setHeader("Cache-Control", "no-store");
  res.json({ conversation: serializeConversation(conversation), messages: items.map(serializeMessage) });
});

supportChatRouter.post("/conversations/:id/messages", async (req, res) => {
  if (!rateLimit(req, res, "customer-message", 30, 60 * 1000)) return;
  const visitor = await getVisitorConversation(req, res);
  if (!visitor) return;
  const body = cleanText(req.body?.message, 2000);
  const requestedLanguage = cleanText(req.body?.language, 8).toLowerCase();
  const customerLanguage = ["en", "es", "fr", "am", "om", "ar"].includes(requestedLanguage)
    ? requestedLanguage
    : visitor.conversation.customerLanguage || "en";
  const clientMessageId = parseClientMessageId(req.body?.clientMessageId);
  if (!body) {
    res.status(400).json({ error: "Please enter a message." });
    return;
  }
  if (clientMessageId === null) {
    res.status(400).json({ error: "Provide a valid message request ID." });
    return;
  }

  const { conversations, messages } = await getCollections();
  const conversationId = visitor.conversation._id;
  const visitorTokenHash = visitor.conversation.visitorTokenHash;
  let outcome: { kind: "created" | "duplicate"; message: SupportMessage } |
    { kind: "missing" | "closed" | "key-conflict" };
  try {
    outcome = await withSupportTransaction(async (session) => {
      const current = await conversations.findOne({ _id: conversationId, visitorTokenHash }, { session });
      if (!current || isConversationExpired(current)) return { kind: "missing" as const };

      if (clientMessageId) {
        const existing = await messages.findOne(
          { conversationId, senderType: "customer", clientMessageId },
          { session },
        );
        if (existing) {
          return existing.body === body
            ? { kind: "duplicate" as const, message: existing }
            : { kind: "key-conflict" as const };
        }
      }
      if (current.status !== "open") return { kind: "closed" as const };

      const now = new Date();
      const expiresAt = current.expiresAt || new Date(now.getTime() + SUPPORT_TTL_MS);
      const message: SupportMessage = {
        _id: new ObjectId(),
        conversationId,
        senderType: "customer",
        senderName: current.customerName,
        body,
        createdAt: now,
        expiresAt,
        ...(clientMessageId ? { clientMessageId } : {}),
      };
      const updated = await conversations.updateOne(
        { _id: conversationId, visitorTokenHash, status: "open" },
        {
          $set: {
            lastMessagePreview: body.slice(0, 160),
            lastMessageAt: now,
            updatedAt: now,
            firstMessageAt: current.firstMessageAt || now,
            expiresAt,
            customerLanguage,
          },
          $unset: { draftExpiresAt: "" },
          $inc: { unreadForAdmin: 1 },
        },
        { session },
      );
      if (!updated.matchedCount) return { kind: "closed" as const };
      await messages.insertOne(message, { session });
      return { kind: "created" as const, message };
    });
  } catch (error: unknown) {
    if (!clientMessageId || !isDuplicateKeyError(error)) throw error;
    const existing = await messages.findOne({ conversationId, senderType: "customer", clientMessageId });
    if (!existing) throw error;
    outcome = existing.body === body
      ? { kind: "duplicate", message: existing }
      : { kind: "key-conflict" };
  }

  if (outcome.kind === "missing") {
    res.status(404).json({ error: "This chat session is no longer available. Please start a new chat." });
    return;
  }
  if (outcome.kind === "closed") {
    res.status(409).json({ error: "This conversation is closed. Start a new chat to continue." });
    return;
  }
  if (outcome.kind === "key-conflict") {
    res.status(409).json({ error: "This message request ID was already used for different text. Send it again as a new message." });
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  res.status(outcome.kind === "created" ? 201 : 200).json({
    message: serializeMessage(outcome.message),
    duplicate: outcome.kind === "duplicate",
  });
});

supportChatRouter.get("/admin/conversations", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const statusValue = typeof req.query.status === "string" ? req.query.status : "open";
  const status = statusValue === "open" || statusValue === "closed" ? statusValue : undefined;
  const limitValue = Number(req.query.limit);
  const limit = Number.isInteger(limitValue) && limitValue > 0 ? Math.min(limitValue, 100) : 50;
  const { conversations, customers, presence } = await getCollections();
  const now = new Date();
  const filter: Filter<SupportConversation> = {
    ...(status ? { status } : {}),
    ...conversationScope(auth.user),
    $or: [
      { expiresAt: { $gt: now } },
      { expiresAt: { $exists: false }, draftExpiresAt: { $gt: now } },
    ],
  };
  const items = await conversations.find(filter).sort({ updatedAt: -1 }).limit(limit).toArray();
  await Promise.all(items.map((item) => ensureLegacyConversationCustomerId(customers, conversations, item)));
  const activeCustomerPresence = items.length
    ? await presence.find({
        presenceType: "customer",
        conversationId: { $in: items.map((item) => item._id) },
        expiresAt: { $gt: now },
      }).project({ conversationId: 1 }).toArray()
    : [];
  const onlineConversationIds = new Set(
    activeCustomerPresence
      .map((item) => item.conversationId?.toHexString())
      .filter((id): id is string => !!id),
  );

  // Return exact overview totals independently of the paginated inbox list.
  let stats: { all: number; open: number; closed: number; unread: number; online: number } | undefined;
  if (!status) {
    const [allCount, openCount, closedCount, unreadRows, onlineIds] = await Promise.all([
      conversations.countDocuments(filter),
      conversations.countDocuments({ ...filter, status: "open" }),
      conversations.countDocuments({ ...filter, status: "closed" }),
      conversations.aggregate<{ _id: null; unread: number }>([
        { $match: filter },
        { $group: { _id: null, unread: { $sum: { $ifNull: ["$unreadForAdmin", 0] } } } },
      ]).toArray(),
      presence.distinct("conversationId", {
        presenceType: "customer",
        expiresAt: { $gt: now },
      }),
    ]);
    const validOnlineIds = onlineIds.filter((id): id is ObjectId => id instanceof ObjectId);
    const onlineCount = validOnlineIds.length
      ? await conversations.countDocuments({ ...filter, _id: { $in: validOnlineIds } })
      : 0;
    stats = {
      all: allCount,
      open: openCount,
      closed: closedCount,
      unread: unreadRows[0]?.unread || 0,
      online: onlineCount,
    };
  }

  res.setHeader("Cache-Control", "no-store");
  res.json({
    conversations: items.map((item) => ({
      ...serializeConversation(item),
      customerOnline: onlineConversationIds.has(item._id.toHexString()),
    })),
    ...(stats ? { stats } : {}),
  });
});

supportChatRouter.get("/admin/conversations/:id/messages", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const id = validId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid conversation ID." });
    return;
  }
  const { conversations, messages } = await getCollections();
  const conversation = await conversations.findOne({ _id: id });
  if (!conversation || isConversationExpired(conversation)) {
    if (conversation) {
      await messages.deleteMany({ conversationId: id });
      await conversations.deleteOne({ _id: id });
    }
    res.status(404).json({ error: "Conversation not found or expired." });
    return;
  }
  if (!hasConversationAccess(conversation, auth.user)) { res.status(404).json({ error: "Conversation not found." }); return; }
  const items = await messages.find({ conversationId: id }).sort({ createdAt: 1 }).limit(300).toArray();
  if (req.query.markRead === "1") {
    await conversations.updateOne({ _id: id }, { $set: { unreadForAdmin: 0 } });
  }
  res.setHeader("Cache-Control", "no-store");
  res.json({ conversation: serializeConversation(conversation), messages: items.map(serializeMessage) });
});

supportChatRouter.patch("/admin/conversations/:id/read-state", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const id = validId(req.params.id);
  const isRead = req.body?.isRead;
  if (!id || typeof isRead !== "boolean") {
    res.status(400).json({ error: "Invalid conversation read state." });
    return;
  }
  const { conversations, messages } = await getCollections();
  const conversation = await conversations.findOne({ _id: id });
  if (!conversation || isConversationExpired(conversation)) {
    if (conversation) {
      await messages.deleteMany({ conversationId: id });
      await conversations.deleteOne({ _id: id });
    }
    res.status(404).json({ error: "Conversation not found or expired." });
    return;
  }
  if (!hasConversationAccess(conversation, auth.user)) { res.status(404).json({ error: "Conversation not found." }); return; }
  const unreadForAdmin = isRead ? 0 : 1;
  await conversations.updateOne({ _id: id }, { $set: { unreadForAdmin } });
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, isRead, unreadForAdmin });
});

supportChatRouter.post("/admin/conversations/:id/messages", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const id = validId(req.params.id);
  const body = cleanText(req.body?.message, 3000);
  const clientMessageId = parseClientMessageId(req.body?.clientMessageId);
  if (!id || !body || clientMessageId === null) {
    res.status(400).json({ error: "Enter a valid reply and message request ID." });
    return;
  }
  const { conversations, messages, activities } = await getCollections();
  let outcome: { kind: "created" | "duplicate"; message: SupportMessage } |
    { kind: "missing" | "closed" | "not-ready" | "key-conflict" };
  try {
    outcome = await withSupportTransaction(async (session) => {
      const current = await conversations.findOne(
        { _id: id, ...conversationScope(auth.user) },
        { session },
      );
      if (!current || isConversationExpired(current)) return { kind: "missing" as const };

      if (clientMessageId) {
        const existing = await messages.findOne(
          { conversationId: id, senderType: "admin", clientMessageId },
          { session },
        );
        if (existing) {
          return existing.body === body
            ? { kind: "duplicate" as const, message: existing }
            : { kind: "key-conflict" as const };
        }
      }
      if (current.status !== "open") return { kind: "closed" as const };
      if (!current.firstMessageAt || !current.expiresAt) return { kind: "not-ready" as const };

      const now = new Date();
      const message: SupportMessage = {
        _id: new ObjectId(),
        conversationId: id,
        senderType: "admin",
        senderName: auth.user.first_name || "CM Mall Support",
        body,
        createdAt: now,
        expiresAt: current.expiresAt,
        ...(clientMessageId ? { clientMessageId } : {}),
      };
      const updated = await conversations.updateOne(
        {
          _id: id,
          ...conversationScope(auth.user),
          status: "open",
          expiresAt: { $gt: now },
        },
        {
          $set: { lastMessagePreview: body.slice(0, 160), lastMessageAt: now, updatedAt: now },
          $inc: { unreadForCustomer: 1 },
        },
        { session },
      );
      if (!updated.matchedCount) return { kind: "closed" as const };
      await messages.insertOne(message, { session });
      await recordSupportActivity(activities, auth.user, "Sent a reply", id, current.customerName, undefined, session);
      return { kind: "created" as const, message };
    });
  } catch (error: unknown) {
    if (!clientMessageId || !isDuplicateKeyError(error)) throw error;
    const existing = await messages.findOne({ conversationId: id, senderType: "admin", clientMessageId });
    if (!existing) throw error;
    outcome = existing.body === body
      ? { kind: "duplicate", message: existing }
      : { kind: "key-conflict" };
  }

  if (outcome.kind === "missing") {
    res.status(404).json({ error: "Conversation not found or expired." });
    return;
  }
  if (outcome.kind === "closed") {
    res.status(409).json({ error: "Reopen this conversation before replying." });
    return;
  }
  if (outcome.kind === "not-ready") {
    res.status(409).json({ error: "Wait for the customer's first message." });
    return;
  }
  if (outcome.kind === "key-conflict") {
    res.status(409).json({ error: "This message request ID was already used for different text. Send it again as a new message." });
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  res.status(outcome.kind === "created" ? 201 : 200).json({
    message: serializeMessage(outcome.message),
    duplicate: outcome.kind === "duplicate",
  });
});

async function recordSupportActivity(
  activities: Collection<SupportActivity>,
  admin: { id: number; first_name?: string; username?: string },
  action: string,
  conversationId?: ObjectId,
  customerName?: string,
  details?: string,
  session?: ClientSession,
): Promise<void> {
  const createdAt = new Date();
  const activity: SupportActivity = {
    _id: new ObjectId(),
    adminId: admin.id,
    adminName: admin.first_name || (admin.username ? "@" + admin.username : "Administrator"),
    action,
    ...(conversationId ? { conversationId } : {}),
    ...(customerName ? { customerName } : {}),
    ...(details ? { details: details.slice(0, 300) } : {}),
    createdAt,
    expiresAt: new Date(createdAt.getTime() + ACTIVITY_TTL_MS),
  };
  if (session) await activities.insertOne(activity, { session });
  else await activities.insertOne(activity);
}

supportChatRouter.get("/admin/health", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const started = Date.now();
  try {
    const { conversations } = await getCollections();
    await conversations.db.command({ ping: 1 });
    res.setHeader("Cache-Control", "no-store");
    res.json({ status: "healthy", database: "connected", databaseLatencyMs: Date.now() - started, serverTime: new Date().toISOString() });
  } catch {
    res.setHeader("Cache-Control", "no-store");
    res.status(503).json({ status: "degraded", database: "unavailable", serverTime: new Date().toISOString() });
  }
});

supportChatRouter.get("/admin/admins", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const { adminAccounts } = await getCollections();
  const accounts = auth.user.role === "owner"
    ? await adminAccounts.find({ role: "admin", active: true }).sort({ createdAt: 1 }).toArray()
    : auth.user.role === "admin"
      ? await adminAccounts.find({ role: "admin", staffType: "agent", active: true }).sort({ createdAt: 1 }).toArray()
      : [auth.account];
  res.setHeader("Cache-Control", "no-store");
  res.json({ admins: accounts.map((account) => ({
    id: account.adminId,
    name: account.displayName,
    username: account.username,
    role: account.role === "owner" ? "owner" : "agent",
    email: account.email || null,
    active: account.active,
  })) });
});

supportChatRouter.get("/admin/password-reset-requests", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (auth.user.role !== "owner") { res.status(403).json({ error: "Owner access required." }); return; }

  const { passwordResetRequests } = await getCollections();
  const now = new Date();
  await passwordResetRequests.updateMany(
    { status: "pending", expiresAt: { $lte: now } },
    { $set: { status: "expired", updatedAt: now } },
  );
  const requests = await passwordResetRequests.find({
    status: "pending",
    expiresAt: { $gt: now },
  }).sort({ createdAt: 1 }).limit(100).toArray();

  res.setHeader("Cache-Control", "no-store");
  res.json({
    requests: requests.map(item => ({
      id: item._id.toHexString(),
      username: item.username,
      displayName: item.displayName,
      createdAt: item.createdAt.toISOString(),
    })),
  });
});

supportChatRouter.post("/admin/password-reset-requests/:id/approve", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (auth.user.role !== "owner") { res.status(403).json({ error: "Owner access required." }); return; }

  const id = validId(req.params.id);
  const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
  if (!id) { res.status(400).json({ error: "Invalid password reset request." }); return; }
  if (newPassword.length < 6 || newPassword.length > 128) {
    res.status(400).json({ error: "Password must contain at least 6 characters and no more than 128." });
    return;
  }

  const { adminAccounts, passwordResetRequests, activities } = await getCollections();
  const now = new Date();
  const resetRequest = await passwordResetRequests.findOne({
    _id: id,
    status: "pending",
    expiresAt: { $gt: now },
  });
  if (!resetRequest) { res.status(404).json({ error: "This reset request is no longer pending." }); return; }

  const account = await adminAccounts.findOne({
    _id: resetRequest.accountId,
    role: "admin",
    staffType: "agent",
    active: true,
  });
  if (!account) {
    await passwordResetRequests.updateOne(
      { _id: id, status: "pending" },
      { $set: { status: "expired", updatedAt: now } },
    );
    res.status(409).json({ error: "The Agent account is no longer active. No password was changed." });
    return;
  }

  const updatedAt = new Date(Math.max(now.getTime(), account.updatedAt.getTime() + 1));
  const changed = await adminAccounts.updateOne(
    { _id: account._id, active: true, updatedAt: account.updatedAt },
    { $set: { passwordHash: hashAdminPassword(newPassword), updatedAt } },
  );
  if (changed.modifiedCount !== 1) {
    res.status(409).json({ error: "The Agent account changed during this request. Refresh and try again." });
    return;
  }

  await passwordResetRequests.updateOne(
    { _id: id, status: "pending" },
    { $set: { status: "approved", updatedAt: now, resolvedAt: now, resolvedBy: auth.user.id } },
  );
  await recordSupportActivity(activities, auth.user, "Reset Agent password", undefined, undefined, account.username);

  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, message: "Password reset completed. Share the temporary password with the Agent through a separate trusted channel." });
});

supportChatRouter.post("/admin/password-reset-requests/:id/dismiss", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (auth.user.role !== "owner") { res.status(403).json({ error: "Owner access required." }); return; }

  const id = validId(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid password reset request." }); return; }
  const { passwordResetRequests } = await getCollections();
  const now = new Date();
  const result = await passwordResetRequests.updateOne(
    { _id: id, status: "pending", expiresAt: { $gt: now } },
    { $set: { status: "dismissed", updatedAt: now, resolvedAt: now, resolvedBy: auth.user.id } },
  );
  if (result.modifiedCount !== 1) {
    res.status(404).json({ error: "This reset request is no longer pending." });
    return;
  }
  res.json({ ok: true });
});

supportChatRouter.get("/admin/accounts", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (auth.user.role !== "owner") { res.status(403).json({ error: "Owner access required." }); return; }
  const { adminAccounts } = await getCollections();
  const accounts = await adminAccounts.find({}).sort({ role: -1, createdAt: 1 }).toArray();
  res.setHeader("Cache-Control", "no-store");
  res.json({ accounts: accounts.map(serializeAdminAccount) });
});

supportChatRouter.post("/admin/accounts", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (auth.user.role !== "owner") { res.status(403).json({ error: "Owner access required." }); return; }
  const username = normalizeAdminUsername(req.body?.username);
  const email = normalizeAdminEmail(req.body?.email);
  const staffType = req.body?.role === "agent" ? "agent" : "";
  const displayName = cleanText(req.body?.displayName, 80);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!validAdminUsername(username) || !validAdminEmail(email) || !staffType || !displayName || password.length < 6 || password.length > 128) {
    res.status(400).json({ error: "Use a valid username, optional email address, full name, Agent access, and a password of at least 6 characters." });
    return;
  }
  const { adminAccounts, activities } = await getCollections();
  if (await adminAccounts.findOne({ usernameNormalized: username })) {
    res.status(409).json({ error: "That username is already in use." });
    return;
  }
  if (email && await adminAccounts.findOne({ emailNormalized: email })) {
    res.status(409).json({ error: "That email address is already in use." });
    return;
  }
  const objectId = new ObjectId();
  const now = new Date();
  const account: SupportAdminAccount = {
    _id: objectId,
    adminId: Number.parseInt(objectId.toHexString().slice(0, 12), 16),
    username,
    usernameNormalized: username,
    ...(email ? { email, emailNormalized: email } : {}),
    displayName,
    passwordHash: hashAdminPassword(password),
    role: "admin",
    staffType,
    active: true,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await adminAccounts.insertOne(account);
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === 11000) {
      res.status(409).json({ error: "That username is already in use. Choose another username." });
      return;
    }
    throw error;
  }
  await recordSupportActivity(activities, auth.user, "Created Agent account", undefined, undefined, username);
  res.status(201).json({ ok: true, account: serializeAdminAccount(account) });
});

supportChatRouter.patch("/admin/accounts/:id", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (auth.user.role !== "owner") { res.status(403).json({ error: "Owner access required." }); return; }
  const adminId = Number(req.params.id);
  if (!Number.isSafeInteger(adminId) || adminId <= 0) { res.status(400).json({ error: "Invalid administrator ID." }); return; }
  const { adminAccounts, conversations, customers, activities } = await getCollections();
  const account = await adminAccounts.findOne({ adminId, role: "admin" });
  if (!account) { res.status(404).json({ error: "Administrator account not found." }); return; }
  const set: Partial<SupportAdminAccount> = { updatedAt: new Date(Math.max(Date.now(), account.updatedAt.getTime() + 1)) };
  let changed = false;
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "active")) {
    if (typeof req.body.active !== "boolean") { res.status(400).json({ error: "Invalid account status." }); return; }
    set.active = req.body.active;
    changed = true;
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "role")) {
    const role = req.body.role;
    if (role !== "agent") { res.status(400).json({ error: "Only Agent access is available. Owner access is protected." }); return; }
    set.role = "admin";
    set.staffType = role;
    changed = true;
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "email")) {
    const email = normalizeAdminEmail(req.body.email);
    if (!validAdminEmail(email)) { res.status(400).json({ error: "Enter a valid email address." }); return; }
    if (email) {
      const duplicate = await adminAccounts.findOne({ emailNormalized: email, adminId: { $ne: adminId } });
      if (duplicate) { res.status(409).json({ error: "That email address is already in use." }); return; }
      set.email = email;
      set.emailNormalized = email;
    } else {
      await adminAccounts.updateOne({ _id: account._id }, { $unset: { email: "", emailNormalized: "" } });
    }
    changed = true;
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "password")) {
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (password.length < 6 || password.length > 128) { res.status(400).json({ error: "Password must contain at least 6 characters." }); return; }
    set.passwordHash = hashAdminPassword(password);
    changed = true;
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "displayName")) {
    const displayName = cleanText(req.body.displayName, 80);
    if (!displayName) { res.status(400).json({ error: "Enter a display name." }); return; }
    set.displayName = displayName;
    changed = true;
  }
  if (!changed) { res.status(400).json({ error: "Choose an account change to save." }); return; }
  await adminAccounts.updateOne({ _id: account._id }, { $set: set });
  if (set.active === false) {
    const owner = await adminAccounts.findOne({ role: "owner", active: true });
    if (owner) {
      const reassignedAt = new Date();
      await conversations.updateMany({ assignedAdminId: adminId }, { $set: { assignedAdminId: owner.adminId, assignedAdminName: owner.displayName, updatedAt: reassignedAt } });
      await customers.updateMany({ assignedAdminId: adminId }, { $set: { assignedAdminId: owner.adminId, assignedAdminName: owner.displayName, updatedAt: reassignedAt } });
    }
  }
  if (typeof set.displayName === "string") {
    await conversations.updateMany({ assignedAdminId: adminId }, { $set: { assignedAdminName: set.displayName } });
    await customers.updateMany({ assignedAdminId: adminId }, { $set: { assignedAdminName: set.displayName, updatedAt: new Date() } });
  }
  await recordSupportActivity(activities, auth.user, "Updated Agent account", undefined, undefined, account.username);
  const updated = await adminAccounts.findOne({ _id: account._id });
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, account: updated ? serializeAdminAccount(updated) : null });
});

supportChatRouter.get("/admin/activity", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const { activities } = await getCollections();
  const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 50));
  const rows = await activities.find(auth.user.role === "agent" ? { adminId: auth.user.id } : {}).sort({ createdAt: -1 }).limit(limit).toArray();
  res.setHeader("Cache-Control", "no-store");
  res.json({ activities: rows.map((item) => ({ id: item._id.toHexString(), adminName: item.adminName, action: item.action, customerName: item.customerName || null, details: item.details || null, createdAt: item.createdAt.toISOString() })) });
});

supportChatRouter.patch("/admin/conversations/:id/assignment", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (!requirePermission(auth.user, ["owner", "admin"], res)) return;
  const id = validId(req.params.id);
  const assignedAdminId = req.body?.adminId === null ? null : Number(req.body?.adminId);
  if (!id || (assignedAdminId !== null && (!Number.isSafeInteger(assignedAdminId) || assignedAdminId <= 0))) {
    res.status(400).json({ error: "Choose a valid administrator." }); return;
  }
  const { adminAccounts, conversations, activities, customers } = await getCollections();
  if (assignedAdminId !== null) {
    const targetFilter: Filter<SupportAdminAccount> = auth.user.role === "owner"
      ? { adminId: assignedAdminId, role: "admin", active: true }
      : { adminId: assignedAdminId, role: "admin", staffType: "agent", active: true };
    if (!(await adminAccounts.findOne(targetFilter))) { res.status(400).json({ error: "Choose an active Agent account." }); return; }
  }
  const conversation = await conversations.findOne({ _id: id });
  if (!conversation || isConversationExpired(conversation)) { res.status(404).json({ error: "Conversation not found or expired." }); return; }
  const assignedAccount = assignedAdminId === null ? null : await adminAccounts.findOne({ adminId: assignedAdminId, active: true });
  const adminName = assignedAccount?.displayName || null;
  const assignmentUpdate = { assignedAdminId, assignedAdminName: adminName, updatedAt: new Date() };
  if (conversation.customerId) {
    await conversations.updateMany({ customerId: conversation.customerId }, { $set: assignmentUpdate });
    if (assignedAdminId === null) {
      await customers.updateOne({ _id: conversation.customerId }, { $unset: { assignedAdminId: "", assignedAdminName: "" }, $set: { updatedAt: new Date() } });
    } else {
      await customers.updateOne({ _id: conversation.customerId }, { $set: { assignedAdminId, assignedAdminName: adminName, updatedAt: new Date() } });
    }
  } else {
    await conversations.updateOne({ _id: id }, { $set: assignmentUpdate });
  }
  await recordSupportActivity(activities, auth.user, assignedAdminId === null ? "Unassigned conversation" : "Assigned conversation", id, conversation.customerName, adminName || "Unassigned");
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, assignedAdminId, assignedAdminName: adminName });
});


function cleanSupportLabels(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const labels: string[] = [];
  const seen = new Set<string>();
  for (const entry of value) {
    if (typeof entry !== "string") continue;
    const label = entry.trim().replace(/\\s+/g, " ").slice(0, 30);
    const key = label.toLocaleLowerCase();
    if (!label || seen.has(key)) continue;
    seen.add(key);
    labels.push(label);
    if (labels.length >= 8) break;
  }
  return labels;
}

supportChatRouter.patch("/admin/conversations/:id/metadata", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (!requirePermission(auth.user, ["owner", "admin"], res)) return;
  const id = validId(req.params.id);
  const hasPriority = Object.prototype.hasOwnProperty.call(req.body || {}, "priority");
  const hasLabels = Object.prototype.hasOwnProperty.call(req.body || {}, "labels");
  const priority = req.body?.priority;
  if (!id || (!hasPriority && !hasLabels) || (hasPriority && !["low", "medium", "high"].includes(priority)) || (hasLabels && !Array.isArray(req.body?.labels))) {
    res.status(400).json({ error: "Choose a valid priority and label list." });
    return;
  }
  const { conversations, activities } = await getCollections();
  const conversation = await conversations.findOne({ _id: id });
  if (!conversation || isConversationExpired(conversation)) {
    res.status(404).json({ error: "Conversation not found or expired." });
    return;
  }
  if (!hasConversationAccess(conversation, auth.user)) { res.status(404).json({ error: "Conversation not found." }); return; }
  const set: Partial<SupportConversation> = { updatedAt: new Date() };
  if (hasPriority) set.priority = priority;
  if (hasLabels) set.labels = cleanSupportLabels(req.body.labels);
  await conversations.updateOne({ _id: id }, { $set: set });
  const nextPriority = hasPriority ? priority : (conversation.priority || "medium");
  const nextLabels = hasLabels ? cleanSupportLabels(req.body.labels) : (conversation.labels || []);
  const details = [
    hasPriority ? "Priority: " + nextPriority : "",
    hasLabels ? "Labels: " + (nextLabels.length ? nextLabels.join(", ") : "None") : "",
  ].filter(Boolean).join(" · ");
  await recordSupportActivity(activities, auth.user, "Updated conversation details", id, conversation.customerName, details);
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, priority: nextPriority, labels: nextLabels });
});

supportChatRouter.get("/admin/follow-ups", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const { conversations } = await getCollections();
  const now = new Date();
  const filter: Filter<SupportConversation> = {
    followUpAt: { $type: "date" },
    $or: [
      { expiresAt: { $gt: now } },
      { expiresAt: { $exists: false }, draftExpiresAt: { $gt: now } },
    ],
  };
  const rows = await conversations.find(auth.user.role === "agent" ? { $and: [filter, { assignedAdminId: auth.user.id }] } : filter).sort({ followUpAt: 1 }).limit(200).toArray();
  res.setHeader("Cache-Control", "no-store");
  res.json({
    followUps: rows.map((item) => ({
      id: item._id.toHexString(),
      customerName: item.customerName,
      customerUsername: item.customerUsername || null,
      status: item.status,
      followUpAt: item.followUpAt!.toISOString(),
      followUpNote: item.followUpNote || null,
      expiresAt: (item.expiresAt || item.draftExpiresAt)?.toISOString() || null,
    })),
  });
});

supportChatRouter.patch("/admin/conversations/:id/follow-up", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (!requirePermission(auth.user, ["owner", "admin"], res)) return;
  const id = validId(req.params.id);
  const rawAt = req.body?.followUpAt;
  const hasNote = Object.prototype.hasOwnProperty.call(req.body || {}, "note");
  if (!id || !(rawAt === null || typeof rawAt === "string") || (hasNote && typeof req.body?.note !== "string")) {
    res.status(400).json({ error: "Provide a valid follow-up date and note." });
    return;
  }
  const { conversations, activities } = await getCollections();
  const conversation = await conversations.findOne({ _id: id });
  if (!conversation || isConversationExpired(conversation)) {
    res.status(404).json({ error: "Conversation not found or expired." });
    return;
  }
  if (!hasConversationAccess(conversation, auth.user)) { res.status(404).json({ error: "Conversation not found." }); return; }
  if (rawAt === null) {
    await conversations.updateOne({ _id: id }, { $unset: { followUpAt: "", followUpNote: "" }, $set: { updatedAt: new Date() } });
    await recordSupportActivity(activities, auth.user, "Completed follow-up reminder", id, conversation.customerName);
    res.setHeader("Cache-Control", "no-store");
    res.json({ ok: true, followUpAt: null });
    return;
  }
  const followUpAt = new Date(rawAt);
  const expiry = conversation.expiresAt || conversation.draftExpiresAt;
  if (!Number.isFinite(followUpAt.getTime()) || followUpAt.getTime() <= Date.now() || !expiry || followUpAt.getTime() >= expiry.getTime()) {
    res.status(400).json({ error: "Set a future reminder before this conversation's 24-hour expiry." });
    return;
  }
  const followUpNote = cleanText(req.body?.note, 200);
  await conversations.updateOne({ _id: id }, { $set: { followUpAt, followUpNote, updatedAt: new Date() } });
  await recordSupportActivity(activities, auth.user, "Scheduled follow-up reminder", id, conversation.customerName, followUpAt.toISOString());
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, followUpAt: followUpAt.toISOString(), followUpNote });
});

supportChatRouter.get("/admin/analytics", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const { conversations, messages } = await getCollections();
  const now = new Date();
  const retainedBaseFilter = {
    $or: [
      { expiresAt: { $gt: now } },
      { expiresAt: { $exists: false }, draftExpiresAt: { $gt: now } },
    ],
  };
  const retainedFilter = auth.user.role === "agent" ? { $and: [retainedBaseFilter, { assignedAdminId: auth.user.id }] } : retainedBaseFilter;
  const [total, open, closed, unreadRows, highPriority, unassigned, dueFollowUps, upcomingFollowUps, priorityRows, activeIds] = await Promise.all([
    conversations.countDocuments(retainedFilter),
    conversations.countDocuments({ ...retainedFilter, status: "open" }),
    conversations.countDocuments({ ...retainedFilter, status: "closed" }),
    conversations.aggregate<{ _id: null; unread: number }>([
      { $match: retainedFilter },
      { $group: { _id: null, unread: { $sum: { $ifNull: ["$unreadForAdmin", 0] } } } },
    ]).toArray(),
    conversations.countDocuments({ ...retainedFilter, priority: "high" }),
    conversations.countDocuments({ $and: [retainedFilter, { $or: [{ assignedAdminId: { $exists: false } }, { assignedAdminId: null }] }] }),
    conversations.countDocuments({ ...retainedFilter, followUpAt: { $lte: now } }),
    conversations.countDocuments({ ...retainedFilter, followUpAt: { $gt: now } }),
    conversations.aggregate<{ _id: string; count: number }>([
      { $match: retainedFilter },
      { $group: { _id: { $ifNull: ["$priority", "medium"] }, count: { $sum: 1 } } },
    ]).toArray(),
    conversations.distinct("_id", retainedFilter),
  ]);
  let averageFirstReplyMinutes: number | null = null;
  let firstReplyCount = 0;
  if (activeIds.length) {
    const replyRows = await messages.aggregate<{ averageMs: number; count: number }>([
      { $match: { conversationId: { $in: activeIds } } },
      { $sort: { createdAt: 1 } },
      { $group: { _id: { conversationId: "$conversationId", senderType: "$senderType" }, firstAt: { $first: "$createdAt" } } },
      { $group: {
        _id: "$_id.conversationId",
        firstCustomer: { $max: { $cond: [{ $eq: ["$_id.senderType", "customer"] }, "$firstAt", null] } },
        firstAdmin: { $max: { $cond: [{ $eq: ["$_id.senderType", "admin"] }, "$firstAt", null] } },
      } },
      { $match: { $expr: { $and: [
        { $ne: ["$firstCustomer", null] },
        { $ne: ["$firstAdmin", null] },
        { $gte: ["$firstAdmin", "$firstCustomer"] },
      ] } } },
      { $group: { _id: null, averageMs: { $avg: { $subtract: ["$firstAdmin", "$firstCustomer"] } }, count: { $sum: 1 } } },
    ]).toArray();
    if (replyRows[0]) {
      averageFirstReplyMinutes = Math.round(replyRows[0].averageMs / 60000 * 10) / 10;
      firstReplyCount = replyRows[0].count;
    }
  }
  const byPriority = { low: 0, medium: 0, high: 0 };
  for (const row of priorityRows) {
    if (row._id === "low" || row._id === "medium" || row._id === "high") byPriority[row._id] = row.count;
  }
  res.setHeader("Cache-Control", "no-store");
  res.json({
    window: "Current retained conversations (up to 24 hours)",
    total, open, closed, unread: unreadRows[0]?.unread || 0,
    highPriority, unassigned, dueFollowUps, upcomingFollowUps,
    averageFirstReplyMinutes, firstReplyCount, byPriority,
    generatedAt: now.toISOString(),
  });
});

supportChatRouter.get("/admin/assignments", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (!requirePermission(auth.user, ["owner", "admin"], res)) return;
  const { conversations, adminAccounts } = await getCollections();
  const now = new Date();
  const retainedFilter = {
    $or: [
      { expiresAt: { $gt: now } },
      { expiresAt: { $exists: false }, draftExpiresAt: { $gt: now } },
    ],
  };
  const rows = await conversations.find({ $and: [retainedFilter, { status: "open" }] }).sort({ updatedAt: -1 }).limit(100).toArray();
  const accountRows = auth.user.role === "owner"
    ? await adminAccounts.find({ role: "admin", active: true }).sort({ createdAt: 1 }).toArray()
    : await adminAccounts.find({ role: "admin", staffType: "agent", active: true }).sort({ createdAt: 1 }).toArray();
  const ids = accountRows.map((account) => account.adminId);
  const counts = new Map<number, number>();
  for (const row of rows) {
    if (typeof row.assignedAdminId === "number") counts.set(row.assignedAdminId, (counts.get(row.assignedAdminId) || 0) + 1);
  }
  const admins = ids.map((id) => ({
    id,
    name: accountRows.find((account) => account.adminId === id)?.displayName || "Administrator",
    assignedCount: counts.get(id) || 0,
  }));
  res.setHeader("Cache-Control", "no-store");
  res.json({
    admins,
    unassignedCount: rows.filter((row) => !row.assignedAdminId).length,
    conversations: rows.map((row) => ({
      id: row._id.toHexString(), customerName: row.customerName,
      customerUsername: row.customerUsername || null, status: row.status,
      assignedAdminId: row.assignedAdminId ?? null, assignedAdminName: row.assignedAdminName || null,
      priority: row.priority || "medium", lastMessageAt: row.lastMessageAt.toISOString(),
    })),
  });
});

supportChatRouter.delete("/admin/conversations/:id", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  if (!requirePermission(auth.user, ["owner", "admin"], res)) return;
  const id = validId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid conversation ID." });
    return;
  }
  const { conversations, messages, activities } = await getCollections();
  const conversation = await conversations.findOne({ _id: id });
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found. It may already have expired or been deleted." });
    return;
  }
  if (!hasConversationAccess(conversation, auth.user)) { res.status(404).json({ error: "Conversation not found." }); return; }

  // Close first to stop new customer/admin replies while the records are removed.
  await conversations.updateOne({ _id: id }, { $set: { status: "closed", updatedAt: new Date() } });
  const deletedMessages = await messages.deleteMany({ conversationId: id });
  await recordSupportActivity(activities, auth.user, "Deleted conversation", id, conversation.customerName);
  await conversations.deleteOne({ _id: id });

  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, deletedMessages: deletedMessages.deletedCount || 0 });
});

supportChatRouter.patch("/admin/conversations/:id", async (req, res) => {
  const auth = await requireSupportAdmin(req, res);
  if (!auth) return;
  const id = validId(req.params.id);
  const status = req.body?.status;
  if (!id || (status !== "open" && status !== "closed")) {
    res.status(400).json({ error: "Invalid conversation status." });
    return;
  }
  const { conversations } = await getCollections();
  const now = new Date();
  const existingConversation = await conversations.findOne({ _id: id });
  if (!existingConversation || isConversationExpired(existingConversation) || !hasConversationAccess(existingConversation, auth.user)) {
    res.status(404).json({ error: "Conversation not found." }); return;
  }
  const result = await conversations.updateOne({
    _id: id,
    ...conversationScope(auth.user),
    $or: [
      { expiresAt: { $gt: now } },
      { expiresAt: { $exists: false }, draftExpiresAt: { $gt: now } },
    ],
  }, {
    $set: { status, updatedAt: now },
    ...(status === "closed" ? { $unset: { followUpAt: "", followUpNote: "" } } : {}),
  });
  if (!result.matchedCount) {
    res.status(404).json({ error: "Conversation not found." });
    return;
  }
  if (result.modifiedCount) {
    const { activities } = await getCollections();
    const conversation = await conversations.findOne({ _id: id });
    await recordSupportActivity(activities, auth.user, status === "closed" ? "Closed conversation" : "Reopened conversation", id, conversation?.customerName, status === "closed" && conversation?.followUpAt ? "Cleared the scheduled follow-up reminder" : undefined);
  }
  res.setHeader("Cache-Control", "no-store");
  res.json({ ok: true, status });
});
