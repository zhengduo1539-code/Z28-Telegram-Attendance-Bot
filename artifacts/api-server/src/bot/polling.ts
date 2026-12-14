import type { Logger } from "pino";
import type { BotConfig } from "./config";
import { ADMIN_MENU_COMMANDS, CommandHandler, DEFAULT_MENU_COMMANDS } from "./command-handler";
import { setBotStatus } from "./runtime";
import { getLocale } from "./locales";
import { TelegramClient } from "./telegram-client";

const MAX_RETRY_DELAY_MS = 30_000;

export class TelegramPollingBot {
  private stopped = false;
  private offset?: number;
  private consecutiveErrors = 0;

  constructor(
    private readonly config: BotConfig,
    private readonly logger: Logger,
    private readonly handler: CommandHandler,
    private readonly telegram: TelegramClient,
  ) {}

  private async optionalSetup(method: string, operation: () => Promise<unknown>) {
    try {
      await operation();
    } catch (error: unknown) {
      this.logger.warn(
        { err: error, telegramMethod: method },
        "Optional Telegram startup configuration failed; continuing to polling",
      );
    }
  }

  async start() {
    // Keep optional commands/menu setup from blocking the attendance polling loop.
    await this.optionalSetup("deleteWebhook", () => this.telegram.deleteWebhook());
    await this.optionalSetup("setMyCommands", () => this.telegram.setMyCommands(DEFAULT_MENU_COMMANDS));

    const defaultMiniAppUrl = this.config.userMiniAppUrl || this.config.adminMiniAppUrl;
    if (defaultMiniAppUrl) {
      await this.optionalSetup("setChatMenuButton", () =>
        this.telegram.setChatMenuButton(undefined, {
          type: "web_app",
          text: getLocale("en").telegramUi.userMenuButton,
          web_app: { url: defaultMiniAppUrl },
        }),
      );
      this.logger.info(
        { miniAppUrl: defaultMiniAppUrl },
        "Telegram user Mini App menu button configured as the default for private chats",
      );
    } else {
      this.logger.warn(
        "Telegram Mini App menu button was not configured because no Mini App URL is available",
      );
    }

    const adminIds = new Set<number>([
      ...(this.config.botOwnerId ? [this.config.botOwnerId] : []),
      ...this.config.adminIds,
    ]);
    await Promise.allSettled(
      [...adminIds].flatMap((userId) => {
        const operations: Promise<unknown>[] = [
          this.telegram.setMyCommands(ADMIN_MENU_COMMANDS, {
            type: "chat",
            chat_id: userId,
          }),
        ];

        if (this.config.adminMiniAppUrl) {
          operations.push(
            this.telegram.setChatMenuButton(userId, {
              type: "web_app",
              text: getLocale("en").telegramUi.adminMenuButton,
              web_app: { url: this.config.adminMiniAppUrl },
            }),
          );
        }
        return operations;
      }),
    );

    setBotStatus({
      enabled: true,
      running: true,
      startedAt: new Date().toISOString(),
      lastError: undefined,
      lastPollAt: undefined,
    });
    this.logger.info("Telegram polling started");
    void this.superviseLoop();
  }

  stop() {
    this.stopped = true;
    setBotStatus({ running: false });
  }

  private async superviseLoop() {
    let retryDelayMs = 1_000;
    while (!this.stopped) {
      try {
        await this.loop();
        if (this.stopped) return;
        throw new Error("Telegram polling loop exited unexpectedly.");
      } catch (error: unknown) {
        if (this.stopped) return;
        const message = error instanceof Error ? error.message : String(error);
        setBotStatus({ running: false, lastError: message });
        this.logger.error(
          { err: error, retryDelayMs },
          "Telegram polling loop crashed; restarting",
        );
        await new Promise<void>((resolve) => setTimeout(resolve, retryDelayMs));
        if (this.stopped) return;
        setBotStatus({ running: true });
        retryDelayMs = Math.min(retryDelayMs * 2, MAX_RETRY_DELAY_MS);
      }
    }
  }

  private async loop() {
    while (!this.stopped) {
      try {
        const updates = await this.telegram.getUpdates(this.offset, 25);
        this.consecutiveErrors = 0;
        setBotStatus({
          lastError: undefined,
          lastPollAt: new Date().toISOString(),
          running: true,
        });
        for (const update of updates) {
          try {
            await this.handler.handleUpdate(update);
            setBotStatus({ lastUpdateAt: new Date().toISOString() });
          } catch (error: unknown) {
            const message = error instanceof Error ? error.message : String(error);
            setBotStatus({ lastError: message });
            this.logger.error(
              { err: error, updateId: update.update_id },
              "Telegram update handling failed; continuing polling",
            );
          } finally {
            this.offset = update.update_id + 1;
          }
        }
      } catch (error: unknown) {
        if (this.stopped) break;
        const message = error instanceof Error ? error.message : String(error);
        this.consecutiveErrors += 1;
        const retryDelayMs = Math.min(
          this.config.pollIntervalMs * 2 ** Math.min(this.consecutiveErrors - 1, 5),
          MAX_RETRY_DELAY_MS,
        );
        setBotStatus({ lastError: message, running: true });
        this.logger.error(
          { err: error, retryDelayMs, telegramMethod: "getUpdates" },
          "Telegram polling failed; retrying",
        );
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
      }
    }
  }
}
