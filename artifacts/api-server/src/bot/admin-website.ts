import { Router, type Request, type Response } from "express";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { isConfiguredAdmin, createAdminSession, getAdminSession } from "./admin-auth";
import { getAdminApiContext } from "./admin-runtime";
import { assembleMiniApp } from "./mini-app/assemble";
import adminIndex from "./mini-app/admin/index.html";
import adminCss from "./mini-app/admin/style.css";
import adminJs from "./mini-app/admin/app.js";

const COOKIE_NAME = "__Host-z28_admin_session";
const CODE_TTL_MS = 60_000;
const REQUEST_WINDOW_MS = 10 * 60_000;
const MAX_REQUESTS_PER_WINDOW = 3;
const MAX_CODE_ATTEMPTS = 5;
const SESSION_TTL_SECONDS = 30 * 60;

type Challenge = { userId: number; codeHash: string; expiresAt: number; attempts: number; user: { id: number; first_name: string } };
type RateEntry = { requests: number[]; blockedUntil: number; nextAllowedAt: number };
const challenges = new Map<number, Challenge>();
const rates = new Map<string, RateEntry>();

const digestCode = (userId: number, code: string, secret: string) =>
  createHash("sha256").update(userId + ":" + code + ":" + secret).digest();

const safeEqual = (left: Buffer, right: Buffer) =>
  left.length === right.length && timingSafeEqual(left, right);

const parseCookie = (request: Request, name: string): string => {
  const raw = request.headers.cookie || "";
  for (const part of raw.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    if (part.slice(0, index).trim() === name) {
      try { return decodeURIComponent(part.slice(index + 1).trim()); } catch { return ""; }
    }
  }
  return "";
};

const setSessionCookie = (res: Response, token: string) => {
  res.setHeader("Set-Cookie", COOKIE_NAME + "=" + encodeURIComponent(token) + "; Path=/; Max-Age=" + SESSION_TTL_SECONDS + "; HttpOnly; Secure; SameSite=Strict");
};

const clearSessionCookie = (res: Response) => {
  res.setHeader("Set-Cookie", COOKIE_NAME + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict");
};

const originAllowed = (req: Request): boolean => {
  const origin = req.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host === req.get("host"); } catch { return false; }
};

const loginHtml = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>Z28 Admin Login</title>
<style>
:root{color-scheme:dark;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;background:#07111e;color:#edf4ff}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 50% 5%,#17335a 0,transparent 48%),linear-gradient(145deg,#07111e,#0a1422 60%,#101a2b)}
#intro{position:fixed;inset:0;z-index:5;display:grid;place-items:center;background:#07111e;transition:opacity .55s,visibility .55s}#intro.hide{opacity:0;visibility:hidden}.intro-mark{width:76px;height:76px;border:1px solid #42618c;border-radius:24px;display:grid;place-items:center;font-size:28px;font-weight:800;letter-spacing:-2px;color:#fff;box-shadow:0 0 65px #3279d655;animation:pulse 1.4s infinite alternate}.intro-copy{margin-top:20px;color:#9fb4d1;font-size:11px;letter-spacing:3px;text-align:center}@keyframes pulse{to{box-shadow:0 0 80px #3279d988;transform:translateY(-3px)}}
.login-card{width:min(100%,420px);padding:36px;border:1px solid #263b58;border-radius:24px;background:linear-gradient(160deg,#142238ed,#0d1929f5);box-shadow:0 30px 90px #0008;opacity:0;transform:translateY(12px);animation:enter .6s .5s forwards}@keyframes enter{to{opacity:1;transform:translateY(0)}}.brand{display:flex;align-items:center;gap:13px;margin-bottom:32px}.brand-mark{width:44px;height:44px;border-radius:14px;background:linear-gradient(145deg,#438cff,#1753ad);display:grid;place-items:center;font-weight:850;font-size:18px;box-shadow:0 8px 24px #2876eb44}.brand small{display:block;color:#8096b5;font-size:9px;letter-spacing:2px;margin-top:4px}.brand strong{font-size:17px;letter-spacing:.3px}.eyebrow{color:#6fa8ff;font-size:10px;letter-spacing:2px;font-weight:700}.login-card h1{font-size:26px;margin:10px 0 8px;letter-spacing:-.8px}.lead{margin:0 0 28px;color:#93a6c0;font-size:13px;line-height:1.6}.field-label{display:block;font-size:12px;color:#c8d6e9;margin-bottom:9px}.field{width:100%;height:50px;padding:0 15px;border:1px solid #344b69;border-radius:12px;background:#0a1626;color:#fff;font-size:15px;outline:none;transition:border .2s,box-shadow .2s}.field:focus{border-color:#5594f7;box-shadow:0 0 0 3px #438cff22}.primary{width:100%;height:49px;border:0;border-radius:12px;background:linear-gradient(100deg,#347ff0,#2364cc);color:white;font-size:13px;font-weight:700;letter-spacing:.3px;margin-top:18px;cursor:pointer}.primary:disabled{opacity:.55;cursor:wait}.hint{font-size:11px;color:#7186a3;line-height:1.5;margin-top:12px}.status{display:none;margin-top:16px;padding:12px 13px;border-radius:11px;font-size:12px;line-height:1.5}.status.show{display:block}.status.error{background:#572b354d;border:1px solid #a94b5a;color:#ffb8c1}.status.info{background:#183b6255;border:1px solid #3569a6;color:#b9d7ff}.timer{margin-top:17px;text-align:center;color:#91a6c2;font-size:12px}.timer strong{color:#80b2ff;font-variant-numeric:tabular-nums}.request{display:none;border:0;background:none;color:#82b5ff;text-decoration:underline;cursor:pointer;font:inherit;margin-left:4px}.request.show{display:inline}.foot{margin-top:28px;padding-top:18px;border-top:1px solid #25374f;text-align:center;color:#60748f;font-size:10px;letter-spacing:1px}.code-input{letter-spacing:12px;text-align:center;font-size:22px;font-weight:700;font-variant-numeric:tabular-nums}
@media(max-width:480px){.login-card{padding:28px 22px;border-radius:20px}.login-card h1{font-size:23px}}
</style></head><body>
<div id="intro"><div><div class="intro-mark">Z28</div><div class="intro-copy">INITIALIZING ADMIN WORKSPACE</div></div></div>
<main class="login-card"><div class="brand"><div class="brand-mark">Z28</div><div><strong>Z28 Admin</strong><small>SECURE CONTROL CENTER</small></div></div>
<div class="eyebrow">ADMINISTRATOR ACCESS</div><h1 id="heading">Welcome back.</h1><p class="lead" id="lead">Enter your Telegram ID. We will send a one-time verification code to that account's private chat with the bot.</p>
<form id="id-form"><label class="field-label" for="telegram-id">Telegram ID</label><input class="field" id="telegram-id" inputmode="numeric" autocomplete="off" placeholder="Enter your Telegram ID" required pattern="[0-9]{1,20}"><button class="primary" id="id-submit" type="submit">Confirm</button></form>
<form id="code-form" hidden><label class="field-label" for="temporary-code">6-digit temporary code</label><input class="field code-input" id="temporary-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" required pattern="[0-9]{6}"><button class="primary" id="code-submit" type="submit">Verify &amp; Continue</button></form>
<div class="status" id="status" role="status" aria-live="polite"></div><div class="timer" id="timer" hidden></div>
<div class="foot">Z28 / AUTHORIZED ADMINISTRATORS ONLY</div></main>
<script>
(function(){
 const intro=document.getElementById("intro");setTimeout(()=>intro.classList.add("hide"),1100);
 const idForm=document.getElementById("id-form"),codeForm=document.getElementById("code-form"),idInput=document.getElementById("telegram-id"),codeInput=document.getElementById("temporary-code"),status=document.getElementById("status"),timer=document.getElementById("timer"),heading=document.getElementById("heading"),lead=document.getElementById("lead"),idSubmit=document.getElementById("id-submit"),codeSubmit=document.getElementById("code-submit");
 let currentId="",remaining=0,tick=null;
 function message(text,type){status.textContent=text;status.className="status show "+type}
 function countdown(seconds){remaining=seconds;timer.hidden=false;const render=()=>{timer.innerHTML=remaining>0?'Code expires in <strong>00:'+String(remaining).padStart(2,"0")+'</strong>':'Code expired. <button class="request show" id="request-again" type="button">Request again</button>';};render();clearInterval(tick);tick=setInterval(()=>{remaining=Math.max(0,remaining-1);render();if(!remaining){clearInterval(tick);const btn=document.getElementById("request-again");if(btn)btn.addEventListener("click",requestCode);}},1000);}
 async function post(path,body){const response=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},credentials:"same-origin",body:JSON.stringify(body)});const data=await response.json().catch(()=>({}));if(!response.ok){const e=new Error(data.error||"Request failed.");e.retryAfter=Number(data.retryAfter)||0;throw e;}return data;}
 async function requestCode(){idSubmit.disabled=true;const id=currentId||idInput.value.trim();try{const data=await post("/api/admin/website-login/request",{telegramId:id});currentId=id;idForm.hidden=true;codeForm.hidden=false;heading.textContent="Check your Telegram.";lead.textContent="A temporary code was sent to the private chat belonging to Telegram ID "+id+". Enter it below.";message(data.message||"Verification code sent. It expires in 60 seconds.","info");codeInput.focus();countdown(60);}catch(e){message(e.message+(e.retryAfter?" Please wait "+e.retryAfter+" seconds.":""),"error");if(e.retryAfter)countdown(e.retryAfter);}finally{idSubmit.disabled=false;}}
 idForm.addEventListener("submit",async e=>{e.preventDefault();currentId=idInput.value.trim();if(!/^[0-9]{1,20}$/.test(currentId)){message("Enter a valid Telegram ID.","error");return;}await requestCode();});
 codeInput.addEventListener("input",()=>{codeInput.value=codeInput.value.replace(/\D/g,"").slice(0,6);});
 codeForm.addEventListener("submit",async e=>{e.preventDefault();codeSubmit.disabled=true;try{await post("/api/admin/website-login/verify",{telegramId:currentId,code:codeInput.value});message("Verification successful. Opening Admin Dashboard…","info");window.location.replace("/admin-website");}catch(err){message(err.message+(err.retryAfter?" Please wait "+err.retryAfter+" seconds.":""),"error");if(err.retryAfter)countdown(err.retryAfter);codeInput.select();}finally{codeSubmit.disabled=false;}});
})();
</script></body></html>`;

const buildDashboardHtml = (user: { id: number; first_name: string }) => {
  const safeUser = JSON.stringify(user).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
  const bootstrap = "window.__z28WebsiteMode=true;window.__z28WebsiteUser=" + safeUser + ";window.Telegram={WebApp:{initData:'website-cookie-session',initDataUnsafe:{user:window.__z28WebsiteUser},ready:function(){},setHeaderColor:function(){},BackButton:{show:function(){},hide:function(){},onClick:function(){}}}};";
  let websiteJs = adminJs
    .replace('if (!tg || !tg.initData) {', 'if (!tg || (!tg.initData && !window.__z28WebsiteMode)) {')
    .replace('var initData = tg.initData;', 'var initData = tg.initData || "";')
    .replace('async function createAdminSession() {', 'async function createAdminSession() {\n        if (window.__z28WebsiteMode) { adminSessionToken = ""; void loadAdminNotifications(); return { expiresInSeconds: 1800 }; }')
    .replace('async function initializeMode() {\n        if (userPageMode) {', 'async function initializeMode() {\n        if (window.__z28WebsiteMode) {\n          setPanelVisibility("admin");\n          document.body.classList.remove("user-verification-page", "admin-verification-page", "user-dashboard-page");\n          title.textContent = "Administration";\n          try { await load(); startAdminDashboardRefresh(); } catch (error) { showNotice(error && error.message ? error.message : "Unable to load the Admin Dashboard.", "error"); }\n          hideSplash();\n          return;\n        }\n        if (userPageMode) {');
  if (websiteJs === adminJs || !websiteJs.includes("window.__z28WebsiteMode")) throw new Error("Failed to create the website dashboard bootstrap.");
  return assembleMiniApp(adminIndex, adminCss, bootstrap + websiteJs);
};

export const adminWebsiteRouter = Router();

adminWebsiteRouter.post("/request", async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!originAllowed(req)) { res.status(403).json({ error: "Request origin is not allowed." }); return; }
  const context = getAdminApiContext();
  if (!context?.config.token || !context.telegram) { res.status(503).json({ error: "Admin login is temporarily unavailable." }); return; }
  const rawId = String(req.body?.telegramId ?? "").trim();
  const userId = /^\d{1,20}$/.test(rawId) ? Number(rawId) : NaN;
  if (!Number.isSafeInteger(userId) || userId <= 0 || !isConfiguredAdmin(userId, context.config.botOwnerId, context.config.adminIds)) {
    res.status(403).json({ error: "This Telegram ID is not authorized for Z28 administration." }); return;
  }
  const now = Date.now();
  const key = String(userId) + ":" + String(req.ip || "unknown");
  const entry = rates.get(key) || { requests: [], blockedUntil: 0, nextAllowedAt: 0 };
  if (entry.blockedUntil > now) {
    res.status(429).json({ error: "Too many login requests. Please wait before trying again.", retryAfter: Math.ceil((entry.blockedUntil - now) / 1000) }); return;
  }
  entry.requests = entry.requests.filter((time) => now - time < REQUEST_WINDOW_MS);
  if (entry.requests.length >= MAX_REQUESTS_PER_WINDOW) {
    entry.blockedUntil = now + 60_000;
    rates.set(key, entry);
    res.status(429).json({ error: "Too many login requests detected. Please wait 60 seconds before trying again.", retryAfter: 60 }); return;
  }
  if (entry.nextAllowedAt > now) {
    rates.set(key, entry);
    res.status(429).json({ error: "A verification code was recently requested. Please wait until the countdown finishes.", retryAfter: Math.ceil((entry.nextAllowedAt - now) / 1000) }); return;
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const user = { id: userId, first_name: "Administrator" };
  try {
    await context.telegram.sendMessage(userId, "<b>Z28 Admin Website — Login Verification</b>\n\nYour temporary verification code is:\n\n<code>" + code + "</code>\n\nThis code expires in 60 seconds. Do not share it with anyone.");
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const botStartHint = /chat not found|user not found|peer_id_invalid|bot was blocked/i.test(reason)
      ? " Open the Z28 bot in Telegram and send /start, then request a new code."
      : " Please try again later.";
    res.status(502).json({ error: "The bot could not send a private message to this Telegram account." + botStartHint }); return;
  }
  challenges.set(userId, { userId, codeHash: digestCode(userId, code, context.config.token).toString("hex"), expiresAt: now + CODE_TTL_MS, attempts: 0, user });
  entry.requests.push(now);
  entry.nextAllowedAt = now + CODE_TTL_MS;
  rates.set(key, entry);
  res.status(200).json({ ok: true, expiresInSeconds: 60, message: "Verification code sent to your Telegram private chat." });
});

adminWebsiteRouter.post("/verify", async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!originAllowed(req)) { res.status(403).json({ error: "Request origin is not allowed." }); return; }
  const context = getAdminApiContext();
  if (!context?.config.token) { res.status(503).json({ error: "Admin login is temporarily unavailable." }); return; }
  const rawId = String(req.body?.telegramId ?? "").trim();
  const userId = /^\d{1,20}$/.test(rawId) ? Number(rawId) : NaN;
  const code = String(req.body?.code ?? "").trim();
  if (!Number.isSafeInteger(userId) || userId <= 0 || !/^\d{6}$/.test(code) || !isConfiguredAdmin(userId, context.config.botOwnerId, context.config.adminIds)) {
    res.status(400).json({ error: "The Telegram ID or verification code is invalid." }); return;
  }
  const challenge = challenges.get(userId);
  if (!challenge || challenge.expiresAt <= Date.now()) {
    challenges.delete(userId);
    res.status(410).json({ error: "The verification code has expired. Request a new code." }); return;
  }
  challenge.attempts += 1;
  if (challenge.attempts > MAX_CODE_ATTEMPTS) {
    challenges.delete(userId);
    res.status(429).json({ error: "Too many incorrect code attempts. Request a new code." }); return;
  }
  const received = digestCode(userId, code, context.config.token);
  const expected = Buffer.from(challenge.codeHash, "hex");
  if (!safeEqual(received, expected)) {
    res.status(401).json({ error: "Incorrect verification code. Please try again." }); return;
  }
  challenges.delete(userId);
  const session = createAdminSession(challenge.user, context.config.token);
  setSessionCookie(res, session);
  res.json({ ok: true, expiresInSeconds: SESSION_TTL_SECONDS });
});

adminWebsiteRouter.post("/logout", (req, res) => {
  if (!originAllowed(req)) { res.status(403).json({ error: "Request origin is not allowed." }); return; }
  clearSessionCookie(res);
  res.json({ ok: true });
});

export const adminWebsitePageHandler = (req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  const context = getAdminApiContext();
  const token = parseCookie(req, COOKIE_NAME);
  const user = context?.config.token && token ? getAdminSession(token, context.config.token) : undefined;
  if (!user || !isConfiguredAdmin(user.id, context?.config.botOwnerId, context?.config.adminIds)) {
    if (token) clearSessionCookie(res);
    res.type("html").send(loginHtml);
    return;
  }
  res.type("html").send(buildDashboardHtml({ id: user.id, first_name: user.first_name || "Administrator" }));
};

export const getWebsiteSessionUser = (req: Request) => {
  const context = getAdminApiContext();
  const token = parseCookie(req, COOKIE_NAME);
  const user = context?.config.token && token ? getAdminSession(token, context.config.token) : undefined;
  return user && isConfiguredAdmin(user.id, context?.config.botOwnerId, context?.config.adminIds) ? user : undefined;
};
