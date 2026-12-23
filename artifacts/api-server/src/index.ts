import app from "./app";
import { MongoClient } from "mongodb";
import { logger } from "./lib/logger";
import { startTelegramBot } from "./bot";
import { initializeTelegramScrm, stopTelegramScrm } from "./telegram-scrm/client-manager";
import { closeScrmDatabase } from "./telegram-scrm/db";


const purgeSupportCustomerDataOnce = async (): Promise<void> => {
  if (process.env["CM_SUPPORT_PURGE_CUSTOMER_DATA_ONCE"] !== "true") return;

  const uri = process.env["MONGODB_URI"]?.trim();
  if (!uri) throw new Error("CM Support data purge requested, but MONGODB_URI is unavailable.");

  const client = new MongoClient(uri, {
    appName: "cm-mall-support-data-purge",
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });
  const markerId = "customer-support-customer-data-purge-v1";
  const activityFilter = {
    $or: [
      { conversationId: { $exists: true } },
      { customerName: { $exists: true } },
    ],
  };

  try {
    await client.connect();
    const db = client.db();
    const markers = db.collection("cm_support_maintenance_markers");
    const completed = await markers.findOne({ _id: markerId });
    if (completed) {
      logger.info(
        { database: db.databaseName, markerId },
        "CM Support customer-data purge already completed; no records changed",
      );
      return;
    }

    const existing = new Set(
      (await db.listCollections({}, { nameOnly: true }).toArray()).map((item) => item.name),
    );
    const requiredCollections = [
      "cm_support_conversations",
      "cm_support_messages",
      "cm_support_customers",
    ];
    const missingCollections = requiredCollections.filter((name) => !existing.has(name));
    if (missingCollections.length > 0) {
      throw new Error(
        "CM Support data purge safety check failed; required collections are missing: " +
          missingCollections.join(", "),
      );
    }

    const conversations = db.collection("cm_support_conversations");
    const messages = db.collection("cm_support_messages");
    const customers = db.collection("cm_support_customers");
    const presence = existing.has("cm_support_presence")
      ? db.collection("cm_support_presence")
      : undefined;
    const activities = existing.has("cm_support_admin_activity")
      ? db.collection("cm_support_admin_activity")
      : undefined;

    const before = {
      conversations: await conversations.countDocuments({}),
      messages: await messages.countDocuments({}),
      customers: await customers.countDocuments({}),
      presence: presence ? await presence.countDocuments({}) : 0,
      customerActivities: activities ? await activities.countDocuments(activityFilter) : 0,
    };

    const deleted = {
      messages: (await messages.deleteMany({})).deletedCount,
      conversations: (await conversations.deleteMany({})).deletedCount,
      customers: (await customers.deleteMany({})).deletedCount,
      presence: presence ? (await presence.deleteMany({})).deletedCount : 0,
      customerActivities: activities
        ? (await activities.deleteMany(activityFilter)).deletedCount
        : 0,
    };

    const remaining = {
      conversations: await conversations.countDocuments({}),
      messages: await messages.countDocuments({}),
      customers: await customers.countDocuments({}),
      presence: presence ? await presence.countDocuments({}) : 0,
      customerActivities: activities ? await activities.countDocuments(activityFilter) : 0,
    };
    if (Object.values(remaining).some((count) => count !== 0)) {
      throw new Error("CM Support data purge verification failed; matching customer records remain.");
    }

    await markers.insertOne({
      _id: markerId,
      completedAt: new Date(),
      database: db.databaseName,
      before,
      deleted,
      remaining,
    });
    logger.info(
      { database: db.databaseName, before, deleted, remaining, markerId },
      "CM Support customer conversations, messages and linked customer records purged and verified",
    );
  } finally {
    await client.close().catch((error: unknown) => {
      logger.warn({ err: error }, "CM Support data purge MongoDB connection did not close cleanly");
    });
  }
};

await purgeSupportCustomerDataOnce();

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const server = app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});

let shuttingDown = false;
let telegramRuntime: Awaited<ReturnType<typeof startTelegramBot>> | undefined;
let telegramScrmStartup: Promise<void> | undefined;

const shutdown = (signal: NodeJS.Signals) => {
  if (shuttingDown) return;
  shuttingDown = true;

  logger.info({ signal }, "Shutdown signal received; stopping Z28 runtime");

  const forceExitTimer = setTimeout(() => {
    logger.error(
      { signal },
      "Graceful shutdown exceeded 25 seconds; forcing process exit",
    );
    process.exit(0);
  }, 25_000);
  forceExitTimer.unref();

  const stopRuntime = async () => {
    try {
      await telegramRuntime?.stop();
      await telegramScrmStartup;
      await stopTelegramScrm();
      await closeScrmDatabase();
    } catch (error: unknown) {
      logger.error({ err: error }, "Failed to stop Telegram runtime cleanly");
    }
  };

  server.close((error) => {
    if (error) {
      logger.error({ err: error }, "HTTP server failed to close cleanly");
    } else {
      logger.info("HTTP server closed; draining Z28 runtime");
    }

    void stopRuntime().finally(() => {
      clearTimeout(forceExitTimer);
      logger.info("Z28 runtime shutdown complete");
      process.exit(0);
    });
  });
};

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));

telegramScrmStartup = initializeTelegramScrm(logger).catch((error: unknown) => {
  logger.error({ err: error }, "Telegram SCRM runtime failed to initialize");
});

void startTelegramBot(logger)
  .then((runtime) => {
    telegramRuntime = runtime;

    if (shuttingDown) {
      void runtime?.stop();
    }
  })
  .catch((error: unknown) => {
    logger.error({ err: error }, "Telegram bot failed to start");
  });
