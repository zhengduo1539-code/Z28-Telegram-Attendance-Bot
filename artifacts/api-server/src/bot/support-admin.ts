import { Router, type Request, type Response } from "express";
import { assembleMiniApp } from "./mini-app/assemble";
import indexHtml from "./mini-app/support/index.html";
import styleCss from "./mini-app/support/style.css";
import appJs from "./mini-app/support/app.js";

export const supportAdminRouter = Router();

export const supportAdminPageHandler = (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.type("html").send(assembleMiniApp(indexHtml, styleCss, appJs));
};
