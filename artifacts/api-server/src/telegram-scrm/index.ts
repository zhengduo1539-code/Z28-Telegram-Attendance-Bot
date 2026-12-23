import { Router, type Request, type Response } from "express";
import pageHtml from "./assets/index.html";
import pageCss from "./assets/styles.css";
import pageJs from "./assets/app.js";
import pageIcon from "./assets/favicon.svg";
import { getTelegramScrmReadiness } from "./config";
import { telegramScrmApiRouter } from "./api";

export { telegramScrmApiRouter };

export const telegramScrmUiRouter = Router();
telegramScrmUiRouter.get(["/", ""], (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store");
  res.type("html").status(200).send(pageHtml);
});

telegramScrmUiRouter.get("/assets/styles.css", (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store");
  res.type("text/css").status(200).send(pageCss);
});

telegramScrmUiRouter.get("/assets/app.js", (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store");
  res.type("application/javascript").status(200).send(pageJs);
});

telegramScrmUiRouter.get("/assets/favicon.svg", (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.type("image/svg+xml").status(200).send(pageIcon);
});

telegramScrmApiRouter.get("/status", (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    service: "z28-contact-desk",
    phase: "foundation",
    ...getTelegramScrmReadiness(),
  });
});
