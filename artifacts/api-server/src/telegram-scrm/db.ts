import { MongoClient, type Collection } from "mongodb";

let client: MongoClient | undefined;
let connectionPromise: Promise<MongoClient> | undefined;
let activeUri = "";

const getClient = async (): Promise<MongoClient> => {
  const uri = process.env["MONGODB_URI"]?.trim();
  if (!uri) throw new Error("Telegram SCRM database is not configured.");

  if (client && activeUri !== uri) {
    throw new Error("Telegram SCRM database URI changed while the service was running.");
  }

  if (!connectionPromise) {
    activeUri = uri;
    const nextClient = new MongoClient(uri, {
      appName: "z28-telegram-scrm",
      serverSelectionTimeoutMS: 10_000,
      connectTimeoutMS: 10_000,
      maxPoolSize: 8,
    });
    client = nextClient;
    connectionPromise = nextClient.connect().then(() => nextClient).catch((error: unknown) => {
      if (client === nextClient) {
        client = undefined;
        activeUri = "";
      }
      connectionPromise = undefined;
      throw error;
    });
  }

  return connectionPromise;
};

export const getScrmCollection = async <T extends object = Record<string, unknown>>(
  name: string,
): Promise<Collection<T>> => {
  const connected = await getClient();
  return connected.db().collection<T>(name);
};

export const closeScrmDatabase = async (): Promise<void> => {
  const current = client;
  client = undefined;
  connectionPromise = undefined;
  activeUri = "";
  if (current) await current.close();
};
