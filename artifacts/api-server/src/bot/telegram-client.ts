import type {
  InlineKeyboardMarkup,
  ReplyKeyboardMarkup,
  TelegramUpdate,
} from "./types";

type TelegramResponse<T> = {
  ok: boolean;
  result?: T;
  description?: string;
  parameters?: { retry_after?: number };
};

type RequestPriority = "high" | "normal" | "low";

type TelegramApiMethodMetrics = { requests: number; successes: number; failures: number; retries: number; rateLimits: number; totalLatencyMs: number; };

export type TelegramApiMetrics = {
  since: string; requests: number; successes: number; failures: number; retries: number; rateLimits: number;
  rejectedQueue: number; cacheHits: number; cacheMisses: number; dedupeHits: number;
  queueDepth: number; peakQueueDepth: number; averageLatencyMs: number;
  methods: Record<string, TelegramApiMethodMetrics>;
};

type QueuedRequest<T> = {
  method: string;
  payload: Record<string, unknown>;
  priority: RequestPriority;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason?: unknown) => void;
};

const API_MIN_INTERVAL_MS = 40;
const MAX_QUEUE_SIZE = 500;
const MAX_RETRIES = 3;
const RETRY_BASE_MS = 500;
const RETRY_MAX_MS = 30_000;
const CHAT_CACHE_TTL_MS = 30_000;
const MEMBER_COUNT_CACHE_TTL_MS = 15_000;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const isRetryableStatus = (status: number) => status === 408 || status === 425 || status === 429 || status >= 500;
const retryDelay = (attempt: number) => Math.min(RETRY_BASE_MS * 2 ** attempt, RETRY_MAX_MS);

export class TelegramClient {
  private readonly baseUrl: string;
  private queue: Array<QueuedRequest<unknown>> = [];
  private processing = false;
  private closed = false;
  private readonly activeControllers = new Set<AbortController>();
  private lastRequestAt = 0;
  private readonly responseCache = new Map<string, { expiresAt: number; value: unknown }>();
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private readonly metricsStartedAt = Date.now();
  private metricsRequests = 0;
  private metricsSuccesses = 0;
  private metricsFailures = 0;
  private metricsRetries = 0;
  private metricsRateLimits = 0;
  private metricsRejectedQueue = 0;
  private metricsCacheHits = 0;
  private metricsCacheMisses = 0;
  private metricsDedupeHits = 0;
  private metricsPeakQueueDepth = 0;
  private metricsTotalLatencyMs = 0;
  private readonly methodMetrics = new Map<string, TelegramApiMethodMetrics>();

  constructor(
    private readonly token: string,
    private readonly requestTimeoutMs: number,
  ) {
    this.baseUrl = `https://api.telegram.org/bot${token}`;
  }

  async call<T>(
    method: string,
    payload: Record<string, unknown> = {},
    priority: RequestPriority = "normal",
  ): Promise<T> {
    if (this.closed) {
      throw new Error("Telegram API client is closed.");
    }

    // Long polling must not occupy the outbound queue.
    if (method === "getUpdates") return this.performCall<T>(method, payload);

    if (this.queue.length >= MAX_QUEUE_SIZE) {
      this.metricsRejectedQueue += 1;
      throw new Error(`Telegram API request queue is full; rejected ${method}`);
    }

    return new Promise<T>((resolve, reject) => {
      this.queue.push({
        method,
        payload,
        priority,
        resolve: resolve as (value: unknown) => void,
        reject,
      });
      this.queue.sort((a, b) => ({ high: 0, normal: 1, low: 2 }[a.priority] - { high: 0, normal: 1, low: 2 }[b.priority]));
      this.metricsPeakQueueDepth = Math.max(this.metricsPeakQueueDepth, this.queue.length);
      void this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.processing) return;
    this.processing = true;
    try {
      while (this.queue.length) {
        if (this.closed) break;

        const request = this.queue.shift()!;
        const waitMs = Math.max(0, API_MIN_INTERVAL_MS - (Date.now() - this.lastRequestAt));
        if (waitMs) await sleep(waitMs);
        if (this.closed) {
          request.reject(new Error("Telegram API client is closed."));
          continue;
        }
        try {
          request.resolve(await this.performCall(request.method, request.payload));
        } catch (error) {
          request.reject(error);
        }
      }
    } finally {
      this.processing = false;
      if (this.queue.length) void this.processQueue();
    }
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;

    const error = new Error("Telegram API client is closed.");
    for (const request of this.queue.splice(0)) {
      request.reject(error);
    }

    for (const controller of this.activeControllers) {
      controller.abort();
    }
    this.activeControllers.clear();
  }

  private cacheKey(method: string, payload: Record<string, unknown>): string {
    return method + ":" + JSON.stringify(payload, Object.keys(payload).sort());
  }

  private getCached<T>(key: string): T | undefined {
    const entry = this.responseCache.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.responseCache.delete(key);
      return undefined;
    }
    return entry.value as T;
  }

  private setCached<T>(key: string, value: T, ttlMs: number): void {
    this.responseCache.set(key, { expiresAt: Date.now() + ttlMs, value });
  }

  private callCached<T>(
    method: string,
    payload: Record<string, unknown>,
    ttlMs: number,
    priority: RequestPriority,
  ): Promise<T> {
    const key = this.cacheKey(method, payload);
    const cached = this.getCached<T>(key);
    if (cached !== undefined) {
      this.metricsCacheHits += 1;
      return Promise.resolve(cached);
    }
    this.metricsCacheMisses += 1;

    const existing = this.inFlight.get(key);
    if (existing) {
      this.metricsDedupeHits += 1;
      return existing as Promise<T>;
    }

    const request = this.call<T>(method, payload, priority).then((value) => {
      this.setCached(key, value, ttlMs);
      this.inFlight.delete(key);
      return value;
    }).catch((error) => {
      this.inFlight.delete(key);
      throw error;
    });

    this.inFlight.set(key, request);
    return request;
  }

  private async performCall<T>(method: string, payload: Record<string, unknown>): Promise<T> {
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await this.performSingleCall<T>(method, payload);
      } catch (error: unknown) {
        const retryAfterMs = error instanceof TelegramRateLimitError ? error.retryAfterMs : undefined;
        if (error instanceof TelegramRateLimitError) this.metricsRateLimits += 1;
        const retryable = error instanceof TelegramRateLimitError || error instanceof TelegramRetryableError;
        if (!retryable || attempt >= MAX_RETRIES) throw error;
        this.metricsRetries += 1;
        await sleep(retryAfterMs ?? retryDelay(attempt));
      }
    }
  }

  private async performSingleCall<T>(method: string, payload: Record<string, unknown>): Promise<T> {
    const startedAt = Date.now();
    this.metricsRequests += 1;
    const methodMetric = this.methodMetrics.get(method) || { requests: 0, successes: 0, failures: 0, retries: 0, rateLimits: 0, totalLatencyMs: 0 };
    methodMetric.requests += 1;
    this.methodMetrics.set(method, methodMetric);
    const controller = new AbortController();
    this.activeControllers.add(controller);
    const timeout = setTimeout(() => controller.abort(), this.requestTimeoutMs);
    try {
      this.lastRequestAt = Date.now();
      const response = await fetch(`${this.baseUrl}/${method}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const rawBody = await response.text();
      let body: TelegramResponse<T>;
      try {
        body = JSON.parse(rawBody) as TelegramResponse<T>;
      } catch {
        if (isRetryableStatus(response.status)) {
          throw new TelegramRetryableError(`Telegram API ${method} returned invalid JSON (HTTP ${response.status})`);
        }
        throw new Error(`Telegram API ${method} returned invalid JSON (HTTP ${response.status})`);
      }
      if (!response.ok || !body.ok) {
        const description = body.description || "request failed";
        const message = `Telegram API ${method} failed: ${description}`;
        if (response.status === 429 || body.parameters?.retry_after !== undefined) {
          const seconds = body.parameters?.retry_after;
          throw new TelegramRateLimitError(message, Math.min(
            Number.isFinite(seconds) && seconds !== undefined ? Math.max(0, seconds * 1000) : retryDelay(0),
            RETRY_MAX_MS,
          ));
        }
        if (isRetryableStatus(response.status)) throw new TelegramRetryableError(message);
        throw new Error(message);
      }
      const result = body.result as T;
      this.metricsSuccesses += 1;
      methodMetric.successes += 1;
      return result;
    } catch (error: unknown) {
      if (error instanceof TelegramRateLimitError || error instanceof TelegramRetryableError) throw error;
      if (error instanceof Error && error.name === "AbortError") {
        if (this.closed) {
          throw new Error(`Telegram API ${method} aborted because the client is closing.`);
        }
        throw new TelegramRetryableError(`Telegram API ${method} timed out after ${this.requestTimeoutMs}ms`);
      }
      if (error instanceof TypeError) {
        throw new TelegramRetryableError(`Telegram API ${method} network request failed: ${error.message}`);
      }
      this.metricsFailures += 1;
      methodMetric.failures += 1;
      throw error;
    } finally {
      this.activeControllers.delete(controller);
      const latencyMs = Date.now() - startedAt;
      this.metricsTotalLatencyMs += latencyMs;
      methodMetric.totalLatencyMs += latencyMs;
      clearTimeout(timeout);
    }
  }

  getApiMetrics(): TelegramApiMetrics {
    const methods: Record<string, TelegramApiMethodMetrics> = {};
    for (const [method, metric] of this.methodMetrics.entries()) methods[method] = { ...metric };
    return {
      since: new Date(this.metricsStartedAt).toISOString(),
      requests: this.metricsRequests, successes: this.metricsSuccesses, failures: this.metricsFailures,
      retries: this.metricsRetries, rateLimits: this.metricsRateLimits, rejectedQueue: this.metricsRejectedQueue,
      cacheHits: this.metricsCacheHits, cacheMisses: this.metricsCacheMisses, dedupeHits: this.metricsDedupeHits,
      queueDepth: this.queue.length, peakQueueDepth: this.metricsPeakQueueDepth,
      averageLatencyMs: this.metricsRequests ? Math.round((this.metricsTotalLatencyMs / this.metricsRequests) * 10) / 10 : 0,
      methods,
    };
  }

  private botUsername?: string;

  async getBotUsername(): Promise<string | undefined> {
    if (this.botUsername) return this.botUsername;
    try {
      const me = await this.call<{ username?: string }>("getMe", {}, "high");
      this.botUsername = me.username;
      return this.botUsername;
    } catch {
      return undefined;
    }
  }

  getChat(chatId: number | string) {
    return this.callCached<{
      id: number;
      type: string;
      title?: string;
      username?: string;
    }>("getChat", { chat_id: chatId }, CHAT_CACHE_TTL_MS, "low");
  }

  getChatMember(chatId: number, userId: number) {
    return this.call<{ status: string }>("getChatMember", {
      chat_id: chatId,
      user_id: userId,
    }, "high");
  }

  getChatMemberCount(chatId: number) {
    return this.callCached<number>(
      "getChatMemberCount",
      { chat_id: chatId },
      MEMBER_COUNT_CACHE_TTL_MS,
      "low",
    );
  }

  getUpdates(offset: number | undefined, timeoutSeconds: number) {
    return this.call<TelegramUpdate[]>("getUpdates", {
      ...(offset === undefined ? {} : { offset }),
      timeout: timeoutSeconds,
      allowed_updates: ["message", "callback_query", "my_chat_member"],
    });
  }

  async sendMessage(
    chatId: number,
    text: string,
    replyMarkup?: InlineKeyboardMarkup | ReplyKeyboardMarkup,
    replyToMessageId?: number,
  ) {
    const payload: Record<string, unknown> = {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
      ...(replyToMessageId
        ? {
            reply_parameters: {
              message_id: replyToMessageId,
              allow_sending_without_reply: true,
            },
          }
        : {}),
    };

    try {
      return await this.call("sendMessage", payload, "normal");
    } catch (error: unknown) {
      const hasCustomEmojiTag = /<tg-emoji\b/i.test(text);
      const description = error instanceof Error ? error.message : String(error);
      const customEmojiRejected =
        /custom emoji|emoji entities|tg-emoji|unsupported start tag/i.test(description);
      if (!hasCustomEmojiTag || !customEmojiRejected) throw error;

      // Preserve delivery if Telegram rejects custom emoji tags for this Bot or chat.
      // The fallback retains the alternative glyph but cannot animate it.
      const fallbackText = text.replace(
        /<tg-emoji\s+emoji-id="\d+">([\s\S]*?)<\/tg-emoji>/g,
        "$1",
      );
      if (fallbackText === text) throw error;
      return this.call("sendMessage", { ...payload, text: fallbackText }, "normal");
    }
  }

  answerCallbackQuery(callbackQueryId: string) {
    return this.call("answerCallbackQuery", {
      callback_query_id: callbackQueryId,
    }, "high");
  }

  setChatMenuButton(
    chatId?: number,
    menuButton?: {
      type: "default" | "commands" | "web_app";
      text?: string;
      web_app?: { url: string };
    },
  ) {
    return this.call("setChatMenuButton", {
      ...(chatId !== undefined ? { chat_id: chatId } : {}),
      ...(menuButton ? { menu_button: menuButton } : {}),
    });
  }

  deleteWebhook() {
    return this.call("deleteWebhook", { drop_pending_updates: false });
  }

  setMyCommands(
    commands: Array<{ command: string; description: string }> = [
      { command: "start", description: "开始 / Start" },
      { command: "work", description: "上班 / Start work" },
      { command: "back", description: "回座 / Return to seat" },
      { command: "eat", description: "吃饭 / Meal break" },
      { command: "wc", description: "上厕所 / Toilet" },
      { command: "smoke", description: "抽烟 / Smoke break" },
      { command: "wcd", description: "WCD" },
      { command: "offwork", description: "下班 / End work" },
      { command: "help", description: "帮助 / Help" },
      { command: "lang", description: "语言 / Language" },
    ],
    scope?:
      | { type: "default" }
      | { type: "chat"; chat_id: number | string }
      | { type: "chat_member"; chat_id: number | string; user_id: number },
  ) {
    return this.call("setMyCommands", {
      commands,
      ...(scope ? { scope } : {}),
    });
  }
}


class TelegramRateLimitError extends Error {
  constructor(message: string, readonly retryAfterMs: number) {
    super(message);
    this.name = "TelegramRateLimitError";
  }
}

class TelegramRetryableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TelegramRetryableError";
  }
}
