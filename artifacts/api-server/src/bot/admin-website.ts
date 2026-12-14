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
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Z28 Admin — Sign in</title>
<style>
:root{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#202a36;background:#f7f8fa;font-synthesis:none}
*{box-sizing:border-box}
body{position:relative;margin:0;min-height:100vh;overflow-x:hidden;background:#000;color:#202a36}
#z28-login-visual{position:fixed;inset:64px 0 0;z-index:0;overflow:hidden;pointer-events:none;isolation:isolate}
.z28-visual-orbit{position:absolute;left:clamp(-155px,4vw,65px);top:50%;width:clamp(380px,54vw,760px);aspect-ratio:1;border:1px solid rgba(255,255,255,.13);border-radius:50%;transform:translateY(-50%);animation:z28-orbit-spin 42s linear infinite}
.z28-visual-orbit:before,.z28-visual-orbit:after{position:absolute;content:"";border:1px solid rgba(255,255,255,.09);border-radius:50%}
.z28-visual-orbit:before{inset:9%}
.z28-visual-orbit:after{inset:22%;border-color:rgba(255,255,255,.12);border-style:dashed}
.z28-visual-orbit-core{position:absolute;inset:35%;border:1px solid rgba(255,255,255,.12);border-radius:50%;box-shadow:0 0 80px rgba(255,255,255,.045),inset 0 0 55px rgba(255,255,255,.035);animation:z28-core-pulse 5s ease-in-out infinite}
.z28-visual-word{position:absolute;left:clamp(-75px,2vw,35px);top:50%;transform:translateY(-54%);font-size:clamp(190px,30vw,440px);line-height:.82;font-weight:900;letter-spacing:-.105em;white-space:nowrap;color:rgba(255,255,255,.045);-webkit-text-stroke:1.3px rgba(255,255,255,.34);text-shadow:0 0 48px rgba(255,255,255,.12);animation:z28-word-breathe 7s ease-in-out infinite}
.z28-visual-word:after{position:absolute;inset:0;content:"Z28";color:transparent;-webkit-text-stroke:1px transparent;background:linear-gradient(110deg,transparent 24%,rgba(255,255,255,.48) 48%,transparent 67%);background-size:220% 100%;background-clip:text;-webkit-background-clip:text;animation:z28-word-sheen 6s ease-in-out infinite}
.z28-visual-caption{position:absolute;left:clamp(22px,7vw,110px);bottom:clamp(28px,8vh,76px);color:rgba(255,255,255,.42);font-size:9px;font-weight:650;letter-spacing:.28em;text-transform:uppercase}
.z28-visual-caption:before{display:inline-block;width:25px;height:1px;margin:0 10px 3px 0;background:rgba(255,255,255,.45);content:""}
.z28-visual-index{position:absolute;right:clamp(20px,5vw,70px);bottom:clamp(25px,7vh,65px);color:rgba(255,255,255,.22);font-size:11px;font-weight:650;letter-spacing:.18em}
.z28-visual-index strong{display:block;margin-top:5px;color:rgba(255,255,255,.62);font-size:22px;letter-spacing:-.04em}
@keyframes z28-orbit-spin{to{transform:translateY(-50%) rotate(360deg)}}
@keyframes z28-core-pulse{0%,100%{transform:scale(.94);opacity:.55}50%{transform:scale(1.06);opacity:1}}
@keyframes z28-word-breathe{0%,100%{opacity:.72;filter:drop-shadow(0 0 0 rgba(255,255,255,0))}50%{opacity:1;filter:drop-shadow(0 0 24px rgba(255,255,255,.13))}}
@keyframes z28-word-sheen{0%,18%{background-position:120% 0}62%,100%{background-position:-120% 0}}

body:before{position:fixed;inset:0;z-index:0;pointer-events:none;content:"";background-image:radial-gradient(ellipse at 50% 42%,rgba(255,255,255,.075),transparent 44%),linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:100% 100%,56px 56px,56px 56px;background-position:center,0 0,0 0;animation:login-grid-drift 28s linear infinite}
body:after{position:fixed;inset:-100% 0 auto;z-index:0;height:1px;pointer-events:none;content:"";background:linear-gradient(90deg,transparent,rgba(255,255,255,.16),transparent);box-shadow:0 0 18px rgba(255,255,255,.12);animation:login-scanline 9s linear infinite}
@keyframes login-grid-drift{from{background-position:center,0 0,0 0}to{background-position:center,56px 56px,56px 56px}}
@keyframes login-scanline{from{transform:translateY(0)}to{transform:translateY(200vh)}}
header.topbar,main{position:relative;z-index:1}

#intro{position:fixed;inset:0;z-index:5;display:grid;place-items:center;overflow:hidden;background:#000;color:#fff;opacity:1;transition:opacity .48s ease,visibility .48s ease}
#intro.hide{opacity:0;visibility:hidden;pointer-events:none}
.intro-inner{position:relative;width:min(360px,calc(100% - 40px));padding:26px 20px;text-align:center;animation:intro-enter .7s cubic-bezier(.2,.75,.25,1) both}
.intro-kicker{margin-bottom:25px;color:#777;font-size:9px;font-weight:650;letter-spacing:.2em;text-transform:uppercase}
.intro-mark-wrap{position:relative;display:grid;place-items:center;width:82px;height:82px;margin:0 auto 25px}
.intro-orbit{position:absolute;inset:0;border:1px solid #292929;border-top-color:#f5f5f5;border-right-color:#777;border-radius:50%;animation:intro-spin 1.5s linear infinite}
.intro-orbit:after{position:absolute;top:8px;right:9px;width:4px;height:4px;border-radius:50%;background:#fff;content:"";box-shadow:0 0 9px #fff}
.intro-mark{display:grid;place-items:center;width:54px;height:54px;border:1px solid #333;border-radius:13px;background:#080808;color:#fff;font-size:18px;font-weight:800;letter-spacing:-.8px;box-shadow:0 0 28px rgba(255,255,255,.035);animation:intro-mark-pulse 2s ease-in-out infinite}
.intro-title{color:#fff;font-size:21px;font-weight:650;letter-spacing:-.55px;animation:intro-rise .55s .12s both}
.intro-copy{margin-top:9px;color:#999;font-size:12px;line-height:1.65;animation:intro-rise .55s .2s both}
.intro-loader{position:relative;width:190px;height:2px;margin:27px auto 0;overflow:hidden;border-radius:2px;background:#252525}
.intro-loader:after{position:absolute;inset:0 auto 0 0;width:38%;background:linear-gradient(90deg,transparent,#fff 45%,#aaa 70%,transparent);content:"";animation:intro-scan 1.25s cubic-bezier(.4,0,.2,1) infinite}
.intro-status{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:15px;color:#6f6f6f;font-size:9px;font-weight:600;letter-spacing:.12em;text-transform:uppercase}
.intro-status-dot{width:5px;height:5px;border-radius:50%;background:#ddd;animation:intro-blink 1s ease-in-out infinite}
@keyframes intro-spin{to{transform:rotate(360deg)}}
@keyframes intro-scan{from{transform:translateX(-110%)}to{transform:translateX(530%)}}
@keyframes intro-blink{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes intro-mark-pulse{0%,100%{box-shadow:0 0 18px rgba(255,255,255,.025)}50%{box-shadow:0 0 30px rgba(255,255,255,.1)}}
@keyframes intro-enter{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes intro-rise{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.intro-inner,.intro-title,.intro-copy,.intro-orbit,.intro-mark,.intro-status-dot,.intro-loader:after{animation:none!important}.intro-loader:after{width:100%;transform:none!important}}
.topbar{height:64px;display:flex;align-items:center;padding:0 clamp(20px,5vw,72px);border-bottom:1px solid #242424;background:#000}.brand{display:flex;align-items:center;gap:11px;color:#fff;text-decoration:none}.brand-mark{display:grid;place-items:center;width:32px;height:32px;border:1px solid #444;border-radius:8px;background:#111;color:#fff;font-size:11px;font-weight:800}.brand strong{font-size:14px;font-weight:650;letter-spacing:-.2px}.top-right{margin-left:auto;color:#929292;font-size:12px}
main{display:grid;place-items:center;min-height:calc(100vh - 64px);padding:36px 18px 70px}.login-card{width:min(100%,420px);padding:32px;background:#fff;border:1px solid #e5e9ee;border-radius:12px;box-shadow:0 8px 28px rgba(25,39,52,.045)}
.kicker{color:#697786;font-size:11px;font-weight:650;letter-spacing:.02em}.login-card h1{margin:10px 0 8px;color:#202a36;font-size:25px;font-weight:650;letter-spacing:-.8px}.lead{margin:0 0 27px;color:#697786;font-size:13px;line-height:1.65}
.field-label{display:block;margin-bottom:8px;color:#34404d;font-size:12px;font-weight:600}.field{display:block;width:100%;height:44px;padding:0 12px;border:1px solid #d9dfe6;border-radius:7px;background:#fff;color:#202a36;font:inherit;font-size:13px;outline:none}.field::placeholder{color:#a0aab5}.field:focus{border-color:#687b91;box-shadow:0 0 0 3px rgba(83,105,130,.1)}
.primary{width:100%;height:44px;margin-top:16px;border:1px solid #202a36;border-radius:7px;background:#202a36;color:#fff;font-size:13px;font-weight:600;cursor:pointer}.primary:hover{background:#344252}.primary:disabled{opacity:.55;cursor:wait}
.hint{margin-top:11px;color:#7c8793;font-size:11px;line-height:1.55}.status{display:none;margin-top:15px;padding:11px 12px;border:1px solid #e1e5e9;border-radius:7px;background:#f7f8fa;color:#465363;font-size:12px;line-height:1.5}.status.show{display:block}.status.error{border-color:#f0caca;background:#fff7f7;color:#a43b3b}.status.info{border-color:#d9e2ec;background:#f5f8fb;color:#3f566e}
.timer{margin-top:15px;text-align:center;color:#697786;font-size:12px}.timer strong{color:#202a36;font-variant-numeric:tabular-nums}.request{display:none;margin-left:5px;padding:0;border:0;background:none;color:#344f70;font:inherit;text-decoration:underline;cursor:pointer}.request.show{display:inline}.code-input{text-align:center;letter-spacing:9px;font-size:20px;font-variant-numeric:tabular-nums}
.foot{margin-top:23px;padding-top:17px;border-top:1px solid #edf0f3;color:#8a949f;font-size:10px;text-align:center}
@media(prefers-reduced-motion:reduce){body:before,body:after{animation:none!important}body:before{background-position:center,0 0,0 0}}
@media(prefers-reduced-motion:reduce){.z28-visual-orbit,.z28-visual-orbit-core,.z28-visual-word,.z28-visual-word:after{animation:none!important}}
@media(max-width:760px){#z28-login-visual{inset:58px 0 0}.z28-visual-orbit{left:50%;top:42%;width:clamp(330px,100vw,560px);transform:translate(-50%,-50%)}.z28-visual-word{left:50%;top:40%;transform:translate(-50%,-50%);font-size:clamp(190px,52vw,330px)}.z28-visual-caption{left:20px;bottom:20px}.z28-visual-index{right:20px;bottom:18px}}
@media(max-width:480px){.topbar{height:58px;padding:0 17px}.top-right{font-size:11px}main{min-height:calc(100vh - 58px);padding:24px 14px 45px}.login-card{padding:25px 21px}.login-card h1{font-size:23px}}
</style></head><body>
<div id="z28-login-visual" aria-hidden="true"><div class="z28-visual-orbit"><div class="z28-visual-orbit-core"></div></div><div class="z28-visual-word">Z28</div><div class="z28-visual-caption">Z28 Attendance System</div><div class="z28-visual-index">SYSTEM ID<strong>28 / 28</strong></div></div>
<div id="intro" role="status" aria-live="polite"><div class="intro-inner"><div class="intro-kicker">Z28 / Admin Console</div><div class="intro-mark-wrap"><div class="intro-orbit" aria-hidden="true"></div><div class="intro-mark">Z28</div></div><div class="intro-title">Preparing your workspace</div><div class="intro-copy">Securing your connection and loading the dashboard</div><div class="intro-loader" aria-hidden="true"></div><div class="intro-status"><span class="intro-status-dot" aria-hidden="true"></span><span>Initializing secure session</span></div></div></div>
<header class="topbar"><div class="brand"><div class="brand-mark">Z28</div><strong>Admin Console</strong></div><div class="top-right">Secure access</div></header>
<main><section class="login-card" aria-labelledby="heading"><div class="kicker">Z28 ADMINISTRATION</div><h1 id="heading">Sign in to your account</h1><p class="lead" id="lead">Enter your Telegram ID to receive a one-time verification code in your private chat with the Z28 bot.</p>
<form id="id-form"><label class="field-label" for="telegram-id">Telegram ID</label><input class="field" id="telegram-id" inputmode="numeric" autocomplete="off" placeholder="Your Telegram ID" required pattern="[0-9]{1,20}"><button class="primary" id="id-submit" type="submit">Continue</button></form>
<form id="code-form" hidden><label class="field-label" for="temporary-code">Verification code</label><input class="field code-input" id="temporary-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6-digit code" required pattern="[0-9]{6}"><button class="primary" id="code-submit" type="submit">Verify and sign in</button></form>
<div class="status" id="status" role="status" aria-live="polite"></div><div class="timer" id="timer" hidden></div><div class="foot">Access is restricted to authorized administrators.</div></section></main>
<script>
(function(){
 const intro=document.getElementById("intro");setTimeout(()=>intro.classList.add("hide"),1600);
 const idForm=document.getElementById("id-form"),codeForm=document.getElementById("code-form"),idInput=document.getElementById("telegram-id"),codeInput=document.getElementById("temporary-code"),status=document.getElementById("status"),timer=document.getElementById("timer"),heading=document.getElementById("heading"),lead=document.getElementById("lead"),idSubmit=document.getElementById("id-submit"),codeSubmit=document.getElementById("code-submit");
 let currentId="",remaining=0,tick=null;
 function message(text,type){status.textContent=text;status.className="status show "+type}
 function countdown(seconds){remaining=seconds;timer.hidden=false;const render=()=>{timer.innerHTML=remaining>0?'Code expires in <strong>00:'+String(remaining).padStart(2,"0")+'</strong>':'Code expired. <button class="request show" id="request-again" type="button">Request a new code</button>';};render();clearInterval(tick);tick=setInterval(()=>{remaining=Math.max(0,remaining-1);render();if(!remaining){clearInterval(tick);const btn=document.getElementById("request-again");if(btn)btn.addEventListener("click",requestCode);}},1000);}
 async function post(path,body){const response=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},credentials:"same-origin",body:JSON.stringify(body)});const data=await response.json().catch(()=>({}));if(!response.ok){const e=new Error(data.error||"Request failed.");e.retryAfter=Number(data.retryAfter)||0;throw e;}return data;}
 async function requestCode(){idSubmit.disabled=true;const id=currentId||idInput.value.trim();try{const data=await post("/api/admin/website-login/request",{telegramId:id});currentId=id;idForm.hidden=true;codeForm.hidden=false;heading.textContent="Check your Telegram";lead.textContent="A one-time code was sent to the private chat for Telegram ID "+id+". Enter it below to continue.";message(data.message||"Verification code sent.","info");codeInput.focus();countdown(60);}catch(e){message(e.message+(e.retryAfter?" Please wait "+e.retryAfter+" seconds.":""),"error");if(e.retryAfter)countdown(e.retryAfter);}finally{idSubmit.disabled=false;}}
 idForm.addEventListener("submit",async e=>{e.preventDefault();currentId=idInput.value.trim();if(!/^[0-9]{1,20}$/.test(currentId)){message("Enter a valid Telegram ID.","error");return;}await requestCode();});
 codeInput.addEventListener("input",()=>{codeInput.value=codeInput.value.replace(/\D/g,"").slice(0,6);});
 codeForm.addEventListener("submit",async e=>{e.preventDefault();codeSubmit.disabled=true;try{await post("/api/admin/website-login/verify",{telegramId:currentId,code:codeInput.value});message("Verification successful. Opening the dashboard…","info");window.location.replace("/admin-website");}catch(err){message(err.message+(err.retryAfter?" Please wait "+err.retryAfter+" seconds.":""),"error");if(err.retryAfter)countdown(err.retryAfter);codeInput.select();}finally{codeSubmit.disabled=false;}});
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
html.z28-website-mode{color-scheme:light;--line:#e5e9ee;--ink:#202a36;--muted:#718090;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
html.z28-website-mode body{margin:0!important;padding:24px clamp(14px,3vw,42px) 40px!important;background:#f7f8fa!important;color:var(--ink)!important}
html.z28-website-mode body:before,html.z28-website-mode body:after{display:none!important}
html.z28-website-mode #app{width:min(1480px,100%)!important;max-width:1480px!important;margin:auto!important}
html.z28-website-mode .top{display:none!important}
html.z28-website-mode #notice{max-width:1480px;margin:0 auto 14px}
html.z28-website-mode #admin-shell{display:grid!important;grid-template-columns:224px minmax(0,1fr)!important;gap:22px!important;align-items:start!important;max-width:1480px;margin:auto!important}
html.z28-website-mode .admin-sidebar{position:sticky!important;top:22px!important;display:flex!important;flex-direction:column!important;height:calc(100vh - 44px)!important;min-height:560px!important;padding:18px 13px 14px!important;border:1px solid var(--line)!important;border-radius:10px!important;background:#fff!important;box-shadow:0 2px 8px #17233108!important}
html.z28-website-mode .admin-brand{display:flex!important;align-items:center!important;gap:10px!important;padding:2px 5px 18px!important;margin:0 0 18px!important;border-bottom:1px solid #edf0f3!important}
html.z28-website-mode .admin-brand-mark{width:34px!important;height:34px!important;display:grid!important;place-items:center!important;border-radius:8px!important;background:#202a36!important;color:#fff!important;font-size:11px!important;font-weight:800!important;box-shadow:none!important}
html.z28-website-mode .admin-brand-title{color:#202a36!important;font-size:13px!important;font-weight:680!important}
html.z28-website-mode .admin-brand-sub{margin-top:3px!important;color:#87919c!important;font-size:9px!important;letter-spacing:.04em!important}
html.z28-website-mode .admin-nav{display:flex!important;flex-direction:column!important;gap:3px!important}
html.z28-website-mode .admin-folder-strip{display:none!important}
html.z28-website-mode .admin-nav-label{margin:0 9px 10px!important}
html.z28-website-mode .website-page-mark{width:7px!important;height:7px!important;flex:0 0 7px!important;border:1px solid #9aa5b1!important;border-radius:2px!important;background:#fff!important}
html.z28-website-mode .website-page-link.active .website-page-mark{border-color:#344454!important;background:#344454!important}
html.z28-website-mode .admin-section{display:none!important}
html.z28-website-mode .admin-section.admin-folder-visible{display:block!important}

html.z28-website-mode .admin-nav-label{margin:0 9px 8px!important;color:#8a949f!important;font-size:9px!important;font-weight:700!important;letter-spacing:.08em!important;text-transform:uppercase}
html.z28-website-mode .admin-nav-item{display:flex!important;align-items:center!important;gap:10px!important;width:100%!important;min-height:39px!important;padding:0 10px!important;border:1px solid transparent!important;border-radius:7px!important;background:transparent!important;color:#596675!important;text-align:left!important;font-size:11px!important;font-weight:550!important;cursor:pointer!important;transition:background .15s,color .15s!important}
html.z28-website-mode .admin-nav-item:hover{background:#f4f6f8!important;color:#202a36!important}
html.z28-website-mode .admin-nav-item.active{border-color:#e5e9ee!important;background:#f1f4f7!important;color:#202a36!important;box-shadow:none!important;font-weight:650!important}
html.z28-website-mode .admin-nav-icon{display:grid!important;place-items:center!important;width:18px!important;height:18px!important}
html.z28-website-mode .admin-nav-icon svg{width:16px!important;height:16px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.7!important;stroke-linecap:round!important;stroke-linejoin:round!important}
html.z28-website-mode .admin-sidebar-footer{margin-top:auto!important;padding:14px 7px 2px!important;border-top:1px solid #edf0f3!important}
html.z28-website-mode .admin-secure-line{display:flex!important;align-items:center!important;gap:8px!important;color:#536171!important;font-size:10px!important;font-weight:600!important}
html.z28-website-mode .admin-secure-dot{width:7px!important;height:7px!important;border-radius:50%!important;background:#249b69!important;box-shadow:none!important}
html.z28-website-mode .admin-role-caption{margin:7px 0 0 15px!important;color:#8a949f!important;font-size:9px!important;line-height:1.5!important}
html.z28-website-mode .admin-main{min-width:0!important}
html.z28-website-mode .admin-folder-strip{display:flex!important;gap:3px!important;padding:4px!important;margin:0 0 16px!important;overflow-x:auto!important;border:1px solid var(--line)!important;border-radius:8px!important;background:#fff!important}
html.z28-website-mode .admin-folder-tab{flex:0 0 auto!important;min-height:33px!important;padding:0 13px!important;border:1px solid transparent!important;border-radius:6px!important;background:transparent!important;color:#687584!important;font-size:10px!important;font-weight:550!important;white-space:nowrap!important;cursor:pointer!important}
html.z28-website-mode .admin-folder-tab:hover{background:#f5f6f8!important;color:#202a36!important}
html.z28-website-mode .admin-folder-tab.active{border-color:#e5e9ee!important;background:#f1f4f7!important;color:#202a36!important}
html.z28-website-mode .admin-header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:16px!important;min-height:88px!important;padding:18px 21px!important;margin:0 0 16px!important;border:1px solid var(--line)!important;border-radius:9px!important;background:#fff!important;box-shadow:0 2px 8px #17233108!important}
html.z28-website-mode .admin-eyebrow{margin-bottom:6px!important;color:#7b8794!important;font-size:9px!important;font-weight:650!important;letter-spacing:.06em!important;text-transform:uppercase}
html.z28-website-mode .admin-heading{margin:0!important;color:#202a36!important;font-size:clamp(21px,2vw,27px)!important;font-weight:650!important;letter-spacing:-.045em!important;line-height:1.2!important}
html.z28-website-mode .admin-heading-sub{margin-top:6px!important;color:#788492!important;font-size:11px!important;line-height:1.5!important}
html.z28-website-mode .admin-header-actions{display:flex!important;align-items:center!important;gap:9px!important}
html.z28-website-mode .admin-session{display:flex!important;align-items:center!important;gap:9px!important;padding:5px 9px 5px 5px!important;border:1px solid var(--line)!important;border-radius:7px!important;background:#fff!important}
html.z28-website-mode .admin-avatar{display:grid!important;place-items:center!important;width:30px!important;height:30px!important;border-radius:6px!important;background:#edf1f5!important;color:#34404d!important;font-size:11px!important;font-weight:700!important}
html.z28-website-mode .admin-session-name{color:#303b48!important;font-size:10px!important;font-weight:650!important}
html.z28-website-mode .admin-session-role{margin-top:2px!important;color:#87919c!important;font-size:9px!important}
html.z28-website-mode .admin-notification-button,html.z28-website-mode .admin-refresh,html.z28-website-mode .z28-website-logout{display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;min-width:36px!important;height:36px!important;padding:0 9px!important;border:1px solid var(--line)!important;border-radius:7px!important;background:#fff!important;color:#536171!important;font-size:10px!important;font-weight:550!important;cursor:pointer!important}
html.z28-website-mode .admin-notification-button:hover,html.z28-website-mode .admin-refresh:hover,html.z28-website-mode .z28-website-logout:hover{background:#f5f6f8!important;color:#202a36!important}
html.z28-website-mode .admin-notification-button svg,html.z28-website-mode .admin-refresh svg,html.z28-website-mode .z28-website-logout svg{width:15px!important;height:15px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.7!important}
html.z28-website-mode .admin-notification-panel{border:1px solid var(--line)!important;border-radius:8px!important;background:#fff!important;box-shadow:0 8px 28px #17233118!important}
html.z28-website-mode .admin-section{margin:0 0 16px!important}
html.z28-website-mode .admin-kpis{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:12px!important;margin:0 0 16px!important}
html.z28-website-mode .admin-kpi,html.z28-website-mode .admin-panel{min-width:0!important;padding:16px!important;border:1px solid var(--line)!important;border-radius:8px!important;background:#fff!important;box-shadow:0 2px 8px #17233108!important}
html.z28-website-mode .admin-kpi{min-height:120px!important}
html.z28-website-mode .admin-kpi:after{display:none!important}
html.z28-website-mode .admin-kpi-icon{display:grid!important;place-items:center!important;width:30px!important;height:30px!important;margin-bottom:12px!important;border:1px solid #e7ebef!important;border-radius:7px!important;background:#f5f7f9!important;color:#566575!important}
html.z28-website-mode .admin-kpi-icon svg{width:16px!important;height:16px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.7!important}
html.z28-website-mode .admin-kpi-label{color:#778391!important;font-size:10px!important;font-weight:550!important}
html.z28-website-mode .admin-kpi-value{margin-top:6px!important;color:#202a36!important;font-size:25px!important;font-weight:650!important;letter-spacing:-.04em!important;font-variant-numeric:tabular-nums}
html.z28-website-mode .admin-kpi-note{margin-top:4px!important;color:#89939e!important;font-size:9px!important;line-height:1.45!important}
html.z28-website-mode .admin-panel{margin:0 0 14px!important}
html.z28-website-mode .admin-panel-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:14px!important;margin-bottom:14px!important}
html.z28-website-mode .admin-panel-title{margin:0!important;color:#283442!important;font-size:13px!important;font-weight:650!important}
html.z28-website-mode .admin-panel-sub{margin-top:4px!important;color:#87919c!important;font-size:10px!important;line-height:1.5!important}
html.z28-website-mode input,html.z28-website-mode select,html.z28-website-mode textarea{min-height:38px!important;border:1px solid #dce2e8!important;border-radius:6px!important;background:#fff!important;color:#26313d!important;font:inherit!important;font-size:11px!important}
html.z28-website-mode input:focus,html.z28-website-mode select:focus,html.z28-website-mode textarea:focus{border-color:#788da4!important;box-shadow:0 0 0 3px #788da41a!important;outline:none!important}
html.z28-website-mode input::placeholder,html.z28-website-mode textarea::placeholder{color:#a0aab5!important}
html.z28-website-mode button{font-family:inherit!important;transition:background .15s,border-color .15s!important}
html.z28-website-mode button:focus-visible{outline:2px solid #73879b!important;outline-offset:2px!important}
html.z28-website-mode .admin-save,html.z28-website-mode button.save,html.z28-website-mode button.refresh{min-height:36px!important;padding:0 13px!important;border:1px solid #202a36!important;border-radius:6px!important;background:#202a36!important;color:#fff!important;font-size:10px!important;font-weight:600!important;cursor:pointer!important}
html.z28-website-mode .admin-save:hover,html.z28-website-mode button.save:hover{background:#3a4755!important}
html.z28-website-mode table{width:100%!important;border-collapse:separate!important;border-spacing:0!important}
html.z28-website-mode th{padding:10px 11px!important;border-bottom:1px solid #e8ecf0!important;background:#f8f9fa!important;color:#778391!important;font-size:9px!important;font-weight:650!important;text-align:left!important}
html.z28-website-mode td{padding:11px!important;border-bottom:1px solid #edf0f3!important;color:#485563!important;font-size:10px!important}
html.z28-website-mode tr:hover td{background:#fafbfc!important}
html.z28-website-mode .notice{border-radius:7px!important}
html.z28-website-mode #splash{background:#f7f8fa!important}
@media(max-width:1100px){html.z28-website-mode #admin-shell{grid-template-columns:200px minmax(0,1fr)!important;gap:14px!important}html.z28-website-mode .admin-kpis{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:800px){html.z28-website-mode body{padding:12px!important}html.z28-website-mode #admin-shell{grid-template-columns:1fr!important;gap:12px!important}html.z28-website-mode .admin-sidebar{position:relative!important;top:auto!important;height:auto!important;min-height:0!important;padding:12px!important}html.z28-website-mode .admin-brand{padding:2px 4px 12px!important;margin-bottom:12px!important}html.z28-website-mode .admin-nav{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important}html.z28-website-mode .admin-nav-label{grid-column:1/-1!important;margin:0 5px 4px!important}html.z28-website-mode .admin-nav-item{min-height:38px!important;padding:0 8px!important;font-size:10px!important}html.z28-website-mode .admin-sidebar-footer{margin-top:12px!important;padding-top:10px!important}html.z28-website-mode .admin-header{padding:15px!important}}
@media(max-width:540px){html.z28-website-mode body{padding:8px!important}html.z28-website-mode .admin-nav{grid-template-columns:repeat(2,minmax(0,1fr))!important}html.z28-website-mode .admin-header{align-items:flex-start!important;flex-direction:column!important;gap:12px!important;padding:14px!important}html.z28-website-mode .admin-header-actions{width:100%!important;justify-content:flex-end!important;flex-wrap:wrap!important}html.z28-website-mode .admin-session{margin-right:auto!important}html.z28-website-mode .admin-kpis{gap:8px!important}html.z28-website-mode .admin-kpi{min-height:112px!important;padding:12px!important}html.z28-website-mode .admin-kpi-value{font-size:22px!important}html.z28-website-mode .admin-folder-tab{padding:0 10px!important;font-size:10px!important}html.z28-website-mode .admin-panel{padding:12px!important;overflow-x:auto!important}}
`;
  const dashboardHtml = assembleMiniApp(adminIndex, adminCss, bootstrap + websiteJs);
  const withLogout = dashboardHtml.replace('<div class="admin-session">', '<button class="z28-website-logout" id="z28-website-logout" type="button" aria-label="Sign out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg><span>Sign out</span></button><div class="admin-session">');
  const withLogoutHandler = withLogout.replace("</body>", '<script>(function(){var button=document.getElementById("z28-website-logout");if(!button)return;button.addEventListener("click",async function(){button.disabled=true;try{await fetch("/api/admin/website-login/logout",{method:"POST",credentials:"same-origin",headers:{"Accept":"application/json"}});}finally{window.location.replace("/admin-website");}});})();</script></body>');
  const websiteNavigation = `<script>
(function(){
  var nav=document.querySelector(".admin-nav");
  var folderStrip=document.querySelector(".admin-folder-strip");
  var heading=document.querySelector(".admin-heading");
  var subtitle=document.querySelector(".admin-heading-sub");
  if(!nav||!folderStrip)return;
  var pages=[
    {id:"overview",label:"Overview",folder:"dashboard",sections:["admin-overview","admin-health"],title:"Overview",description:"A live summary of your Z28 attendance system."},
    {id:"users",label:"Users",folder:"management",sections:["admin-users-management"],title:"User management",description:"Search users and review their attendance activity."},
    {id:"groups",label:"Groups",folder:"management",sections:["admin-groups-management"],title:"Group management",description:"Review managed groups, connections and group health."},
    {id:"analytics",label:"Analytics",folder:"analytics",sections:["admin-analytics"],title:"Analytics",description:"Explore attendance trends and export reports."},
    {id:"duration",label:"Activity limits",folder:"configuration",sections:["admin-duration"],title:"Activity limits",description:"Set global duration rules for each activity."},
    {id:"counts",label:"Daily limits",folder:"configuration",sections:["admin-counts"],title:"Daily usage limits",description:"Control how often activities can be used each day."},
    {id:"automation",label:"Automation",folder:"configuration",sections:["admin-automation"],title:"Automation",description:"Configure automatic overdue reminders."},
    {id:"broadcast",label:"Broadcast",folder:"operations",sections:["admin-broadcast"],title:"Broadcast center",description:"Send announcements or direct messages to users."},
    {id:"backup",label:"Data backup",folder:"operations",sections:["admin-backup"],title:"Data backup",description:"Download a backup of stored attendance data."},
    {id:"maintenance",label:"Maintenance",folder:"operations",sections:["admin-maintenance"],title:"Maintenance",description:"Manage administrative log retention."},
    {id:"audit",label:"Audit log",folder:"security",sections:["admin-audit"],title:"Audit log",description:"Review administrative changes and activity."}
  ];
  nav.innerHTML='<div class="admin-nav-label">Workspace</div>'+pages.map(function(page){return '<button class="admin-nav-item website-page-link" type="button" data-website-page="'+page.id+'"><span class="website-page-mark" aria-hidden="true"></span><span>'+page.label+'</span></button>';}).join("");
  function showPage(id){
    var page=pages.find(function(item){return item.id===id;})||pages[0];
    var folderButton=folderStrip.querySelector('[data-admin-folder="'+page.folder+'"]');
    if(folderButton)folderButton.click();
    document.querySelectorAll("#admin-shell .admin-section").forEach(function(section){
      section.classList.toggle("admin-folder-visible",page.sections.indexOf(section.id)!==-1);
    });
    nav.querySelectorAll("[data-website-page]").forEach(function(button){
      var active=button.getAttribute("data-website-page")===page.id;
      button.classList.toggle("active",active);
      button.setAttribute("aria-current",active?"page":"false");
    });
    if(heading)heading.textContent=page.title;
    if(subtitle)subtitle.textContent=page.description;
    try{history.replaceState(null,"","#"+page.id);}catch(_){}
  }
  nav.addEventListener("click",function(event){
    var button=event.target.closest("[data-website-page]");
    if(button)showPage(button.getAttribute("data-website-page"));
  });
  folderStrip.hidden=true;
  folderStrip.style.display="none";
  var requested=(location.hash||"").slice(1);
  showPage(pages.some(function(page){return page.id===requested;})?requested:"overview");
})();
</script>`;
  const withWebsiteNavigation = withLogoutHandler.replace("</body>", websiteNavigation + "</body>");
  return withWebsiteNavigation.replace("</head>", "<style id=\"z28-website-theme\">" + websiteTheme + "</style></head>");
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
