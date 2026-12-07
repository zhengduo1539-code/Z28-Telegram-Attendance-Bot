import { Router, type IRouter } from "express";
import { getBotStatus } from "../bot";

const router: IRouter = Router();
const MAX_POLL_STALENESS_MS = 90_000;

router.get("/healthz", (_req, res) => {
  const bot = getBotStatus();
  const lastPollAt = bot.lastPollAt ? Date.parse(bot.lastPollAt) : Number.NaN;
  const pollingFresh =
    Number.isFinite(lastPollAt) &&
    Date.now() - lastPollAt <= MAX_POLL_STALENESS_MS;
  const healthy = bot.enabled && bot.running && pollingFresh;

  res.setHeader("Cache-Control", "no-store");
  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "unhealthy",
    bot: {
      enabled: bot.enabled,
      running: bot.running,
      lastPollAt: bot.lastPollAt || null,
      pollingFresh,
      lastUpdateAt: bot.lastUpdateAt || null,
      lastError: bot.lastError || null,
    },
  });
});

export default router;
