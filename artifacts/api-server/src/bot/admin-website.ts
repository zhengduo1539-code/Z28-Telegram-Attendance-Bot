import { Router, type Request, type Response } from "express";

/**
 * The former Z28 standalone admin website has been retired.
 * Craigslist Mall now lives in its own Render Static Site so it is
 * independent from the Telegram bot runtime and Mini App.
 */
const CRAIGSLIST_MALL_URL = "https://craigslist-mall.onrender.com";

export const adminWebsiteRouter = Router();

export const adminWebsitePageHandler = (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.redirect(302, CRAIGSLIST_MALL_URL);
};

/**
 * Retained as a compatibility export for any internal module that may
 * import it; there is no longer an admin website session.
 */
export const getWebsiteSessionUser = (_req: Request) => undefined;
