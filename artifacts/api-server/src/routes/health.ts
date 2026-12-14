import { Router, type IRouter } from "express";
import { getBotStatus } from "../bot";

const router: IRouter = Router();
const MAX_POLL_STALENESS_MS = 90_000;
const STARTUP_GRACE_MS = 90_000;

router.get("/healthz", (_req, res) => {
  const bot = getBotStatus();
  const now = Date.now();
  const lastPollAt = bot.lastPollAt ? Date.parse(bot.lastPollAt) : Number.NaN;
  const startedAt = bot.startedAt ? Date.parse(bot.startedAt) : Number.NaN;
  const pollingFresh =
    Number.isFinite(lastPollAt) &&
    now - lastPollAt >= 0 &&
    now - lastPollAt <= MAX_POLL_STALENESS_MS;
  const startupAgeMs = now - startedAt;
  const startupGrace =
    Number.isFinite(startedAt) &&
    startupAgeMs >= 0 &&
    startupAgeMs <= STARTUP_GRACE_MS;
  const healthy = bot.enabled && bot.running && (pollingFresh || startupGrace);

  res.setHeader("Cache-Control", "no-store");
  res.status(healthy ? 200 : 503).json({
    status: healthy ? (pollingFresh ? "ok" : "starting") : "unhealthy",
    bot: {
      enabled: bot.enabled,
      running: bot.running,
      startedAt: bot.startedAt || null,
      lastPollAt: bot.lastPollAt || null,
      pollingFresh,
      startupGrace,
      lastUpdateAt: bot.lastUpdateAt || null,
      lastError: bot.lastError || null,
    },
  });
});

export default router;
