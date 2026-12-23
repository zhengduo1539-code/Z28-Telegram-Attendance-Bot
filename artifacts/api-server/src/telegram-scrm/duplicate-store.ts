import { MongoClient, type Collection } from "mongodb";

export type TelegramScrmContactObservation = {
  workspaceOwnerTelegramId: string;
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
  workspaceOwnerTelegramId: string;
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
const TELEGRAM_USER_ID_PATTERN = /^\d{1,20}$/;

let mongoClient: MongoClient | undefined;
let databasePromise: Promise<Collection<ContactIdentityDocument>> | undefined;
let indexPromise: Promise<void> | undefined;

const isTelegramUserId = (value: string): boolean =>
  TELEGRAM_USER_ID_PATTERN.test(value) && value !== "0";

const getContactCollection = async (
  mongoUri: string,
): Promise<Collection<ContactIdentityDocument>> => {
  if (!mongoClient) {
    mongoClient = new MongoClient(mongoUri, {
      appName: "z28-telegram-scrm",
      serverSelectionTimeoutMS: 10_000,
      connectTimeoutMS: 10_000,
      maxPoolSize: 5,
    });
  }

  if (!databasePromise) {
    databasePromise = (async () => {
      await mongoClient!.connect();
      const collection = mongoClient!.db().collection<ContactIdentityDocument>(
        CONTACT_IDENTITIES_COLLECTION,
      );
      if (!indexPromise) {
        indexPromise = collection
          .createIndex(
            { workspaceOwnerTelegramId: 1, isDuplicate: 1, lastSeenAt: -1 },
            { name: "telegram_scrm_workspace_duplicates" },
          )
          .then(() => undefined)
          .catch((error: unknown) => {
            indexPromise = undefined;
            throw error;
          });
      }
      await indexPromise;
      return collection;
    })().catch((error: unknown) => {
      databasePromise = undefined;
      throw error;
    });
  }

  return databasePromise;
};

const contactDocumentId = (workspaceOwnerId: string, contactUserId: string) =>
  workspaceOwnerId + ":" + contactUserId;

/**
 * Records a contact sighting without storing message bodies, OTPs, or login
 * credentials. A contact is a duplicate only after it is observed through
 * more than one connected account in the same workspace.
 *
 * This function is deliberately not exposed as a public HTTP endpoint. The
 * authenticated Telegram client adapter must call it after it is implemented.
 */
export const recordTelegramScrmContactObservation = async (
  mongoUri: string,
  input: TelegramScrmContactObservation,
): Promise<TelegramScrmDuplicateResult> => {
  const workspaceOwnerId = input.workspaceOwnerTelegramId.trim();
  const connectedAccountId = input.connectedAccountTelegramId.trim();
  const contactUserId = input.contactTelegramUserId.trim();

  if (
    !isTelegramUserId(workspaceOwnerId) ||
    !isTelegramUserId(connectedAccountId) ||
    !isTelegramUserId(contactUserId)
  ) {
    throw new Error("Telegram SCRM contact observation contains an invalid Telegram user ID.");
  }

  const collection = await getContactCollection(mongoUri);
  const now = new Date();
  const documentId = contactDocumentId(workspaceOwnerId, contactUserId);

  const identity = await collection.findOneAndUpdate(
    { _id: documentId },
    {
      $setOnInsert: {
        _id: documentId,
        workspaceOwnerTelegramId: workspaceOwnerId,
        contactTelegramUserId: contactUserId,
        seenOnAccountTelegramIds: [],
        firstSeenAt: now,
        observationCount: 0,
        isDuplicate: false,
      },
      $set: {
        lastSeenAt: now,
        updatedAt: now,
      },
      $addToSet: {
        seenOnAccountTelegramIds: connectedAccountId,
      },
      $inc: {
        observationCount: 1,
      },
    },
    { upsert: true, returnDocument: "after" },
  );

  if (!identity) {
    throw new Error("Telegram SCRM could not persist the contact observation.");
  }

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
    contactTelegramUserId: identity.contactTelegramUserId,
    isDuplicate,
    seenOnAccountCount: identity.seenOnAccountTelegramIds.length,
    observationCount: identity.observationCount,
    firstSeenAt: identity.firstSeenAt.toISOString(),
    lastSeenAt: identity.lastSeenAt.toISOString(),
  };
};

export const closeTelegramScrmStore = async (): Promise<void> => {
  if (!mongoClient) return;
  const client = mongoClient;
  mongoClient = undefined;
  databasePromise = undefined;
  indexPromise = undefined;
  await client.close();
};

export const TELEGRAM_SCRM_COLLECTIONS = {
  contactIdentities: CONTACT_IDENTITIES_COLLECTION,
} as const;
