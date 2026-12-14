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
  const bootstrap = "document.documentElement.classList.add('z28-website-mode');window.__z28WebsiteMode=true;window.__z28WebsiteUser=" + safeUser + ";window.Telegram={WebApp:{initData:'website-cookie-session',initDataUnsafe:{user:window.__z28WebsiteUser},ready:function(){},setHeaderColor:function(){},BackButton:{show:function(){},hide:function(){},onClick:function(){}}}};";
  let websiteJs = adminJs
    .replace('if (!tg || !tg.initData) {', 'if (!tg || (!tg.initData && !window.__z28WebsiteMode)) {')
    .replace('var initData = tg.initData;', 'var initData = tg.initData || "";')
    .replace('async function createAdminSession() {', 'async function createAdminSession() {\n        if (window.__z28WebsiteMode) { adminSessionToken = ""; void loadAdminNotifications(); return { expiresInSeconds: 1800 }; }')
    .replace('async function initializeMode() {\n        if (userPageMode) {', 'async function initializeMode() {\n        if (window.__z28WebsiteMode) {\n          setPanelVisibility("admin");\n          document.body.classList.remove("user-verification-page", "admin-verification-page", "user-dashboard-page");\n          title.textContent = "Administration";\n          try { await load(); startAdminDashboardRefresh(); } catch (error) { showNotice(error && error.message ? error.message : "Unable to load the Admin Dashboard.", "error"); }\n          hideSplash();\n          return;\n        }\n        if (userPageMode) {');
  if (websiteJs === adminJs || !websiteJs.includes("window.__z28WebsiteMode")) throw new Error("Failed to create the website dashboard bootstrap.");
  const websiteTheme = `
html.z28-website-mode{color-scheme:dark;--bg:#080d16;--panel:#111d2c;--panel2:#152438;--line:rgba(148,174,205,.15);--text:#edf4fc;--muted:#8da2bb;--accent:#42d6c5;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
html.z28-website-mode *,html.z28-website-mode *:before,html.z28-website-mode *:after{box-sizing:border-box}
html.z28-website-mode body{margin:0!important;min-height:100vh!important;padding:24px clamp(14px,2.5vw,42px) 40px!important;background:radial-gradient(ellipse at 8% 0,rgba(66,214,197,.10),transparent 34%),radial-gradient(ellipse at 90% 0,rgba(123,140,255,.10),transparent 32%),var(--bg)!important;color:var(--text)!important}
html.z28-website-mode body:before,html.z28-website-mode body:after{display:none!important}
html.z28-website-mode #app{width:min(1680px,100%)!important;max-width:1680px!important;margin:auto!important}
html.z28-website-mode .top{display:none!important}
html.z28-website-mode #notice{max-width:1680px;margin:0 auto 14px}
html.z28-website-mode #admin-shell{display:grid!important;grid-template-columns:258px minmax(0,1fr)!important;gap:24px!important;align-items:start!important;max-width:1680px;margin:auto!important}
html.z28-website-mode .admin-sidebar{position:sticky!important;top:22px!important;display:flex!important;flex-direction:column!important;height:calc(100vh - 44px)!important;min-height:620px!important;padding:22px 16px 16px!important;border:1px solid var(--line)!important;border-radius:22px!important;background:linear-gradient(165deg,#142235,#0c1725)!important;box-shadow:0 24px 80px #0005!important}
html.z28-website-mode .admin-brand{display:flex!important;align-items:center!important;gap:13px!important;padding:4px 5px 22px!important;margin:0 0 23px!important;border-bottom:1px solid var(--line)!important}
html.z28-website-mode .admin-brand-mark{width:46px!important;height:46px!important;display:grid!important;place-items:center!important;border-radius:14px!important;background:linear-gradient(145deg,#5ce4d4,#168d91)!important;color:#061719!important;font-weight:900!important;box-shadow:0 10px 30px #42d6c533!important}
html.z28-website-mode .admin-brand-title{color:#f3f7fd!important;font-size:15px!important;font-weight:760!important}
html.z28-website-mode .admin-brand-sub{margin-top:4px!important;color:#8298b2!important;font-size:9px!important;letter-spacing:.13em!important;text-transform:uppercase}
html.z28-website-mode .admin-nav{display:flex!important;flex-direction:column!important;gap:5px!important}
html.z28-website-mode .admin-nav-label{margin:0 10px 9px!important;color:#647b97!important;font-size:9px!important;font-weight:800!important;letter-spacing:.18em!important;text-transform:uppercase}
html.z28-website-mode .admin-nav-item{display:flex!important;align-items:center!important;gap:12px!important;width:100%!important;min-height:46px!important;padding:0 12px!important;border:1px solid transparent!important;border-radius:12px!important;background:transparent!important;color:#9aadc4!important;text-align:left!important;font-size:12px!important;font-weight:650!important;cursor:pointer!important;transition:all .18s ease!important}
html.z28-website-mode .admin-nav-item:hover{background:#42d6c50d!important;color:#eafffc!important;transform:translateX(2px)}
html.z28-website-mode .admin-nav-item.active{border-color:#42d6c52b!important;background:linear-gradient(100deg,#42d6c526,#42d6c508)!important;color:#79e8da!important;box-shadow:inset 3px 0 #42d6c5!important}
html.z28-website-mode .admin-nav-icon{display:grid!important;place-items:center!important;width:20px!important;height:20px!important}
html.z28-website-mode .admin-nav-icon svg{width:18px!important;height:18px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.7!important;stroke-linecap:round!important;stroke-linejoin:round!important}
html.z28-website-mode .admin-sidebar-footer{margin-top:auto!important;padding:18px 7px 2px!important;border-top:1px solid var(--line)!important}
html.z28-website-mode .admin-secure-line{display:flex!important;align-items:center!important;gap:9px!important;color:#a5b7ca!important;font-size:11px!important;font-weight:650!important}
html.z28-website-mode .admin-secure-dot{width:7px!important;height:7px!important;border-radius:50%!important;background:#42d6c5!important;box-shadow:0 0 13px #42d6c5bb!important}
html.z28-website-mode .admin-role-caption{margin:9px 0 0 16px!important;color:#70859f!important;font-size:10px!important;line-height:1.55!important}
html.z28-website-mode .admin-main{min-width:0!important}
html.z28-website-mode .admin-folder-strip{display:flex!important;gap:4px!important;padding:5px!important;margin:0 0 18px!important;overflow-x:auto!important;border:1px solid var(--line)!important;border-radius:14px!important;background:#0d1724!important}
html.z28-website-mode .admin-folder-tab{flex:0 0 auto!important;min-height:37px!important;padding:0 15px!important;border:1px solid transparent!important;border-radius:9px!important;background:transparent!important;color:#8fa3bb!important;font-size:11px!important;font-weight:650!important;white-space:nowrap!important;cursor:pointer!important}
html.z28-website-mode .admin-folder-tab:hover{background:#ffffff08!important;color:#e6f5f4!important}
html.z28-website-mode .admin-folder-tab.active{border-color:#42d6c529!important;background:#42d6c51c!important;color:#70e2d4!important}
html.z28-website-mode .admin-header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:20px!important;min-height:116px!important;padding:23px 26px!important;margin:0 0 18px!important;border:1px solid var(--line)!important;border-radius:19px!important;background:linear-gradient(112deg,#142335f7,#0d1827f2)!important;box-shadow:0 15px 48px #0003!important}
html.z28-website-mode .admin-eyebrow{margin-bottom:8px!important;color:#59d9ca!important;font-size:9px!important;font-weight:800!important;letter-spacing:.19em!important;text-transform:uppercase}
html.z28-website-mode .admin-heading{margin:0!important;color:#f1f6fc!important;font-size:clamp(24px,2.3vw,32px)!important;font-weight:780!important;letter-spacing:-.055em!important;line-height:1.1!important}
html.z28-website-mode .admin-heading-sub{margin-top:8px!important;color:#91a5bd!important;font-size:12px!important;line-height:1.55!important}
html.z28-website-mode .admin-header-actions{display:flex!important;align-items:center!important;gap:12px!important}
html.z28-website-mode .admin-session{display:flex!important;align-items:center!important;gap:11px!important;padding:7px 12px 7px 7px!important;border:1px solid var(--line)!important;border-radius:13px!important;background:#070e1855!important}
html.z28-website-mode .admin-avatar{display:grid!important;place-items:center!important;width:36px!important;height:36px!important;border-radius:11px!important;background:linear-gradient(145deg,#526b88,#263a54)!important;color:white!important;font-size:12px!important;font-weight:800!important}
html.z28-website-mode .admin-session-name{color:#edf4fc!important;font-size:11px!important;font-weight:720!important}
html.z28-website-mode .admin-session-role{margin-top:3px!important;color:#8196b0!important;font-size:9px!important}
html.z28-website-mode .admin-notification-button,html.z28-website-mode .admin-refresh,html.z28-website-mode .z28-website-logout{display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;min-width:40px!important;height:40px!important;padding:0 11px!important;border:1px solid var(--line)!important;border-radius:12px!important;background:#070e1855!important;color:#a9bbcf!important;font-size:10px!important;font-weight:650!important;cursor:pointer!important}
html.z28-website-mode .admin-notification-button:hover,html.z28-website-mode .admin-refresh:hover,html.z28-website-mode .z28-website-logout:hover{border-color:#42d6c54d!important;background:#42d6c512!important;color:#76e4d7!important}
html.z28-website-mode .admin-notification-button svg,html.z28-website-mode .admin-refresh svg,html.z28-website-mode .z28-website-logout svg{width:17px!important;height:17px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.7!important;stroke-linecap:round!important;stroke-linejoin:round!important}
html.z28-website-mode .admin-notification-panel{border:1px solid var(--line)!important;border-radius:16px!important;background:#111d2c!important;box-shadow:0 24px 70px #0007!important}
html.z28-website-mode .admin-section{margin:0 0 18px!important}
html.z28-website-mode .admin-kpis{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:14px!important;margin:0 0 18px!important}
html.z28-website-mode .admin-kpi,html.z28-website-mode .admin-panel{min-width:0!important;padding:19px!important;border:1px solid var(--line)!important;border-radius:16px!important;background:linear-gradient(155deg,#132031,#0d1724)!important;box-shadow:0 12px 36px #0002!important}
html.z28-website-mode .admin-kpi{position:relative!important;overflow:hidden!important;min-height:142px!important}
html.z28-website-mode .admin-kpi:after{content:"";position:absolute;right:-28px;top:-38px;width:105px;height:105px;border-radius:50%;background:#42d6c50e;pointer-events:none}
html.z28-website-mode .admin-kpi-icon{display:grid!important;place-items:center!important;width:35px!important;height:35px!important;margin-bottom:15px!important;border:1px solid #42d6c529!important;border-radius:11px!important;background:#42d6c512!important;color:#63ddcf!important}
html.z28-website-mode .admin-kpi-icon svg{width:18px!important;height:18px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.7!important}
html.z28-website-mode .admin-kpi-label{color:#91a5bd!important;font-size:10px!important;font-weight:650!important}
html.z28-website-mode .admin-kpi-value{margin-top:7px!important;color:#f2f7fc!important;font-size:29px!important;font-weight:780!important;letter-spacing:-.05em!important;font-variant-numeric:tabular-nums}
html.z28-website-mode .admin-kpi-note{margin-top:5px!important;color:#71869f!important;font-size:9px!important;line-height:1.45!important}
html.z28-website-mode .admin-panel{margin:0 0 16px!important}
html.z28-website-mode .admin-panel-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:16px!important;margin-bottom:17px!important}
html.z28-website-mode .admin-panel-title{margin:0!important;color:#eaf2fc!important;font-size:14px!important;font-weight:730!important}
html.z28-website-mode .admin-panel-sub{margin-top:5px!important;color:#8297b0!important;font-size:10px!important;line-height:1.5!important}
html.z28-website-mode input,html.z28-website-mode select,html.z28-website-mode textarea{min-height:40px!important;border:1px solid #8ba4c233!important;border-radius:9px!important;background:#0a1420!important;color:#eaf2fc!important;font:inherit!important;font-size:11px!important}
html.z28-website-mode input:focus,html.z28-website-mode select:focus,html.z28-website-mode textarea:focus{border-color:#42d6c5!important;box-shadow:0 0 0 3px #42d6c51a!important;outline:none!important}
html.z28-website-mode input::placeholder,html.z28-website-mode textarea::placeholder{color:#61758e!important}
html.z28-website-mode button{font-family:inherit!important;transition:background .18s,border-color .18s,transform .18s,box-shadow .18s}
html.z28-website-mode button:focus-visible{outline:2px solid #42d6c5cc!important;outline-offset:2px!important}
html.z28-website-mode .admin-save,html.z28-website-mode button.save,html.z28-website-mode button.refresh{min-height:39px!important;padding:0 15px!important;border:1px solid #42d6c540!important;border-radius:10px!important;background:linear-gradient(110deg,#43d6c5,#248f99)!important;color:#041a1b!important;font-size:10px!important;font-weight:780!important;box-shadow:0 7px 20px #2cbe2422!important;cursor:pointer!important}
html.z28-website-mode .admin-save:hover,html.z28-website-mode button.save:hover{filter:brightness(1.08)!important;transform:translateY(-1px)}
html.z28-website-mode table{width:100%!important;border-collapse:separate!important;border-spacing:0!important}
html.z28-website-mode th{padding:11px 12px!important;border-bottom:1px solid var(--line)!important;background:#ffffff06!important;color:#8297b0!important;font-size:9px!important;font-weight:750!important;letter-spacing:.08em!important;text-transform:uppercase!important;text-align:left!important}
html.z28-website-mode td{padding:12px!important;border-bottom:1px solid #97b0cf17!important;color:#c4d0df!important;font-size:10px!important}
html.z28-website-mode tr:hover td{background:#ffffff05!important}
html.z28-website-mode .notice{border-radius:12px!important}
html.z28-website-mode #splash{background:#080d16!important}
@media(max-width:1180px){html.z28-website-mode #admin-shell{grid-template-columns:220px minmax(0,1fr)!important;gap:16px!important}html.z28-website-mode .admin-kpis{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:860px){html.z28-website-mode body{padding:14px!important}html.z28-website-mode #admin-shell{grid-template-columns:1fr!important;gap:14px!important}html.z28-website-mode .admin-sidebar{position:relative!important;top:auto!important;height:auto!important;min-height:0!important;padding:14px!important}html.z28-website-mode .admin-brand{padding:2px 4px 13px!important;margin-bottom:12px!important}html.z28-website-mode .admin-nav{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important}html.z28-website-mode .admin-nav-label{grid-column:1/-1!important;margin:0 5px 4px!important}html.z28-website-mode .admin-nav-item{min-height:42px!important;padding:0 9px!important;font-size:10px!important}html.z28-website-mode .admin-sidebar-footer{margin-top:12px!important;padding-top:11px!important}html.z28-website-mode .admin-header{padding:18px!important}}
@media(max-width:560px){html.z28-website-mode body{padding:9px!important}html.z28-website-mode .admin-nav{grid-template-columns:repeat(2,minmax(0,1fr))!important}html.z28-website-mode .admin-header{align-items:flex-start!important;flex-direction:column!important;gap:14px!important;padding:16px!important}html.z28-website-mode .admin-header-actions{width:100%!important;justify-content:flex-end!important;flex-wrap:wrap!important}html.z28-website-mode .admin-session{margin-right:auto!important}html.z28-website-mode .admin-kpis{gap:9px!important}html.z28-website-mode .admin-kpi{min-height:125px!important;padding:14px!important}html.z28-website-mode .admin-kpi-value{font-size:24px!important}html.z28-website-mode .admin-folder-tab{padding:0 11px!important;font-size:10px!important}html.z28-website-mode .admin-panel{padding:14px!important;overflow-x:auto!important}}
`;
  const dashboardHtml
  const dashboardHtml = assembleMiniApp(adminIndex, adminCss, bootstrap + websiteJs);
  const withLogout = dashboardHtml.replace('<div class="admin-session">', '<button class="z28-website-logout" id="z28-website-logout" type="button" aria-label="Sign out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg><span>Sign out</span></button><div class="admin-session">');
  const withLogoutHandler = withLogout.replace("</body>", '<script>(function(){var button=document.getElementById("z28-website-logout");if(!button)return;button.addEventListener("click",async function(){button.disabled=true;try{await fetch("/api/admin/website-login/logout",{method:"POST",credentials:"same-origin",headers:{"Accept":"application/json"}});}finally{window.location.replace("/admin-website");}});})();</script></body>');
  return withLogoutHandler.replace("</head>", "<style id=\"z28-website-theme\">" + websiteTheme + "</style></head>");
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
