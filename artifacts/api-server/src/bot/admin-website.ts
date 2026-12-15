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
#z28-login-visual{position:fixed;inset:64px 0 0;z-index:0;overflow:hidden;pointer-events:none;isolation:isolate;background:radial-gradient(ellipse at 50% 48%,rgba(255,255,255,.075) 0%,rgba(22,26,31,.46) 25%,#050607 65%,#000 100%)}
#z28-login-visual:before{position:absolute;content:"";width:min(74vw,900px);aspect-ratio:1;left:50%;top:48%;transform:translate(-50%,-50%);border:1px solid rgba(255,255,255,.055);border-radius:50%;box-shadow:0 0 0 54px rgba(255,255,255,.012),0 0 0 110px rgba(255,255,255,.009),inset 0 0 90px rgba(255,255,255,.018)}
#z28-login-visual:after{position:absolute;inset:0;z-index:3;content:"";pointer-events:none;background:radial-gradient(ellipse at center,transparent 0%,rgba(0,0,0,.12) 48%,rgba(0,0,0,.72) 100%),linear-gradient(90deg,#000 0%,transparent 18%,transparent 82%,#000 100%)}
.z28-center-mark{position:absolute;z-index:1;left:50%;top:49%;display:grid;place-items:center;width:min(58vw,700px);aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none;opacity:.9}
.z28-center-mark:before,.z28-center-mark:after{position:absolute;content:"";border:1px solid rgba(232,239,247,.105);border-radius:50%;pointer-events:none}
.z28-center-mark:before{inset:12%;box-shadow:0 0 0 18px rgba(255,255,255,.009),0 0 55px rgba(225,235,246,.035),inset 0 0 75px rgba(255,255,255,.025)}
.z28-center-mark:after{inset:21%;border-color:rgba(232,239,247,.06);transform:scaleX(1.28) rotate(-18deg);box-shadow:0 0 38px rgba(255,255,255,.025)}
.z28-center-mark span{position:relative;display:block;padding-right:.075em;color:transparent;background:linear-gradient(180deg,rgba(255,255,255,.82) 0%,rgba(197,207,218,.6) 26%,rgba(94,104,116,.48) 51%,rgba(220,228,237,.68) 72%,rgba(113,124,137,.52) 100%);background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:1px rgba(242,247,252,.2);font-size:clamp(190px,28vw,390px);font-weight:950;line-height:.9;letter-spacing:-.095em;filter:drop-shadow(0 1px 0 rgba(255,255,255,.16)) drop-shadow(0 8px 3px rgba(0,0,0,.9)) drop-shadow(0 0 25px rgba(226,236,247,.2));animation:z28-wordmark-glow 5.8s ease-in-out infinite}
@keyframes z28-wordmark-glow{0%,100%{opacity:.68;filter:drop-shadow(0 1px 0 rgba(255,255,255,.12)) drop-shadow(0 8px 3px rgba(0,0,0,.9)) drop-shadow(0 0 18px rgba(226,236,247,.12))}50%{opacity:1;filter:drop-shadow(0 1px 0 rgba(255,255,255,.22)) drop-shadow(0 8px 3px rgba(0,0,0,.9)) drop-shadow(0 0 34px rgba(226,236,247,.28))}}
@media(max-width:760px){.z28-center-mark{top:49%;width:94vw}.z28-center-mark span{font-size:clamp(165px,51vw,300px)}}
@media(prefers-reduced-motion:reduce){.z28-center-mark span{animation:none!important;opacity:.8!important}}

.brand-marquee{position:absolute;left:4%;right:4%;display:flex;align-items:center;height:90px;overflow:visible;opacity:.68;mask-image:linear-gradient(90deg,transparent 0%,#000 12%,#000 88%,transparent 100%);-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 12%,#000 88%,transparent 100%)}
.brand-marquee.lane-top{top:12%}
.brand-marquee.lane-middle{display:none}
.brand-marquee.lane-bottom{top:76%;opacity:.52}
.brand-track{display:flex;flex:0 0 100%;width:100%;height:100%;align-items:center;justify-content:center;animation:none!important;will-change:auto}
.brand-set{display:flex;flex:0 0 50%;width:50%;height:100%;align-items:center;justify-content:space-around;gap:0;padding:0 2%}
.brand-item{position:relative;display:flex;flex:0 0 auto;align-items:center;justify-content:center;gap:0;width:58px;height:58px;padding:0;border:0;border-radius:50%;background:transparent;color:rgba(255,255,255,.72);white-space:nowrap;filter:drop-shadow(0 0 12px rgba(255,255,255,.12));animation:brand-float 8s ease-in-out infinite}
.brand-item:nth-child(2){animation-delay:-2.1s;transform:translateY(13px)}
.brand-item:nth-child(3){animation-delay:-4.3s;transform:translateY(-11px)}
.brand-item:nth-child(4){animation-delay:-1.2s;transform:translateY(9px)}
.brand-item:nth-child(5){animation-delay:-5.1s;transform:translateY(-7px)}
.brand-icon{display:grid;place-items:center;width:30px;height:30px;color:rgba(245,247,250,.8);filter:drop-shadow(0 0 10px rgba(255,255,255,.16))}
.brand-icon svg{display:block;width:26px;height:26px;fill:currentColor}
.brand-name{position:absolute;top:calc(100% + 3px);left:50%;transform:translateX(-50%);font-size:7px;font-weight:650;letter-spacing:.17em;color:rgba(255,255,255,.48);white-space:nowrap}
.lane-bottom .brand-item{animation-duration:10s}
.lane-bottom .brand-item:nth-child(2){animation-delay:-3.2s}
.lane-bottom .brand-item:nth-child(3){animation-delay:-6.1s}
.lane-bottom .brand-item:nth-child(4){animation-delay:-2.4s}
.lane-bottom .brand-item:nth-child(5){animation-delay:-7.4s}
@keyframes brand-float{0%,100%{translate:0 0;opacity:.56;scale:.96}50%{translate:0 -13px;opacity:.96;scale:1.04}}
@media(max-width:760px){#z28-login-visual{inset:58px 0 0}#z28-login-visual:before{width:125vw}.brand-marquee{left:0;right:0;height:82px}.brand-marquee.lane-top{top:13%}.brand-marquee.lane-bottom{top:77%}.brand-set{padding:0 1%}.brand-item{width:44px;height:50px}.brand-icon{width:25px;height:25px}.brand-icon svg{width:22px;height:22px}.brand-name{font-size:6px;letter-spacing:.12em}}
@media(prefers-reduced-motion:reduce){.brand-item{animation:none!important;translate:0 0!important;opacity:.75!important;scale:1!important}}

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

/* Stable centered login layout; keep the Z28 wordmark in its own clear header zone. */
.z28-center-mark{
  position:fixed!important;z-index:1!important;left:50%!important;top:clamp(68px,9vh,88px)!important;
  width:min(28vw,260px)!important;aspect-ratio:2.5!important;opacity:.88!important;
  transform:translateX(-50%)!important;pointer-events:none!important;
}
.z28-center-mark:before{inset:0!important}
.z28-center-mark:after{inset:13%!important}
.z28-center-mark span{
  font-size:clamp(82px,10vw,118px)!important;line-height:1!important;
}
header.topbar{position:relative!important;z-index:3!important}
main{
  position:relative!important;z-index:2!important;display:grid!important;place-items:center!important;
  min-height:calc(100vh - 64px)!important;padding:24px 18px!important;
}
.login-card{position:relative!important;z-index:2!important;width:min(100%,420px)!important}
@media(max-width:760px){
  .z28-center-mark{top:66px!important;width:min(54vw,210px)!important;aspect-ratio:2.35!important}
  .z28-center-mark span{font-size:clamp(78px,25vw,100px)!important}
  main{min-height:calc(100vh - 58px)!important;padding:18px 14px!important}
  .login-card{width:min(100%,420px)!important;padding:26px 22px!important}
}
@media(max-height:650px) and (min-width:761px){
  .z28-center-mark{top:68px!important;width:190px!important}
  .z28-center-mark span{font-size:86px!important}
  main{min-height:calc(100vh - 64px)!important;padding:12px 18px!important}
}
</style></head><body>
<div class="z28-center-mark" aria-hidden="true"><span>Z28</span></div>
<div id="z28-login-visual" aria-hidden="true"><div class="brand-marquee lane-top"><div class="brand-track"><div class="brand-set"><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg></span><span class="brand-name">TELEGRAM</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.263.007c-3.121-.147-5.744 2.109-6.192 5.082-.018.138-.045.272-.067.405-.696 3.703-3.936 6.507-7.827 6.507-1.388 0-2.691-.356-3.825-.979a.2024.2024 0 0 0-.302.178V24H12v-8.999c0-1.656 1.338-3 2.987-3h2.988c3.382 0 6.103-2.817 5.97-6.244-.12-3.084-2.61-5.603-5.682-5.75"/></svg></span><span class="brand-name">RENDER</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></span><span class="brand-name">GITHUB</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.604.065-.037.151-.023.218.017l2.256 1.339c.082.045.197.045.272 0l8.795-5.076c.082-.047.134-.141.134-.238V6.921c0-.099-.053-.192-.137-.242l-8.791-5.072c-.081-.047-.189-.047-.271 0L3.075 6.68c-.085.049-.139.145-.139.241v10.15c0 .097.054.189.139.235l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L2.28 18.675c-.57-.329-.922-.945-.922-1.604V6.921c0-.659.353-1.275.922-1.603l8.795-5.082c.557-.315 1.296-.315 1.848 0l8.794 5.082c.57.329.924.944.924 1.603v10.15c0 .659-.354 1.273-.924 1.604l-8.794 5.078c-.28.163-.599.247-.925.247zm7.101-10.007c0-1.9-1.284-2.406-3.987-2.763-2.731-.361-3.009-.548-3.009-1.187 0-.528.235-1.233 2.258-1.233 1.807 0 2.473.389 2.747 1.607.024.115.129.199.247.199h1.141c.071 0 .138-.031.186-.081.048-.054.074-.123.067-.196-.177-2.098-1.571-3.076-4.388-3.076-2.508 0-4.004 1.058-4.004 2.833 0 1.925 1.488 2.457 3.895 2.695 2.88.282 3.103.703 3.103 1.269 0 .983-.789 1.402-2.642 1.402-2.327 0-2.839-.584-3.011-1.742-.02-.124-.126-.215-.253-.215h-1.137c-.141 0-.254.112-.254.253 0 1.482.806 3.248 4.655 3.248 2.846 0 4.386-1.097 4.386-3.008z"/></svg></span><span class="brand-name">NODE.JS</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z"/></svg></span><span class="brand-name">MONGODB</span></div></div><div class="brand-set"><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg></span><span class="brand-name">TELEGRAM</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.263.007c-3.121-.147-5.744 2.109-6.192 5.082-.018.138-.045.272-.067.405-.696 3.703-3.936 6.507-7.827 6.507-1.388 0-2.691-.356-3.825-.979a.2024.2024 0 0 0-.302.178V24H12v-8.999c0-1.656 1.338-3 2.987-3h2.988c3.382 0 6.103-2.817 5.97-6.244-.12-3.084-2.61-5.603-5.682-5.75"/></svg></span><span class="brand-name">RENDER</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></span><span class="brand-name">GITHUB</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.604.065-.037.151-.023.218.017l2.256 1.339c.082.045.197.045.272 0l8.795-5.076c.082-.047.134-.141.134-.238V6.921c0-.099-.053-.192-.137-.242l-8.791-5.072c-.081-.047-.189-.047-.271 0L3.075 6.68c-.085.049-.139.145-.139.241v10.15c0 .097.054.189.139.235l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L2.28 18.675c-.57-.329-.922-.945-.922-1.604V6.921c0-.659.353-1.275.922-1.603l8.795-5.082c.557-.315 1.296-.315 1.848 0l8.794 5.082c.57.329.924.944.924 1.603v10.15c0 .659-.354 1.273-.924 1.604l-8.794 5.078c-.28.163-.599.247-.925.247zm7.101-10.007c0-1.9-1.284-2.406-3.987-2.763-2.731-.361-3.009-.548-3.009-1.187 0-.528.235-1.233 2.258-1.233 1.807 0 2.473.389 2.747 1.607.024.115.129.199.247.199h1.141c.071 0 .138-.031.186-.081.048-.054.074-.123.067-.196-.177-2.098-1.571-3.076-4.388-3.076-2.508 0-4.004 1.058-4.004 2.833 0 1.925 1.488 2.457 3.895 2.695 2.88.282 3.103.703 3.103 1.269 0 .983-.789 1.402-2.642 1.402-2.327 0-2.839-.584-3.011-1.742-.02-.124-.126-.215-.253-.215h-1.137c-.141 0-.254.112-.254.253 0 1.482.806 3.248 4.655 3.248 2.846 0 4.386-1.097 4.386-3.008z"/></svg></span><span class="brand-name">NODE.JS</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z"/></svg></span><span class="brand-name">MONGODB</span></div></div></div></div><div class="brand-marquee lane-middle"><div class="brand-track"><div class="brand-set"><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg></span><span class="brand-name">TELEGRAM</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.263.007c-3.121-.147-5.744 2.109-6.192 5.082-.018.138-.045.272-.067.405-.696 3.703-3.936 6.507-7.827 6.507-1.388 0-2.691-.356-3.825-.979a.2024.2024 0 0 0-.302.178V24H12v-8.999c0-1.656 1.338-3 2.987-3h2.988c3.382 0 6.103-2.817 5.97-6.244-.12-3.084-2.61-5.603-5.682-5.75"/></svg></span><span class="brand-name">RENDER</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></span><span class="brand-name">GITHUB</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.604.065-.037.151-.023.218.017l2.256 1.339c.082.045.197.045.272 0l8.795-5.076c.082-.047.134-.141.134-.238V6.921c0-.099-.053-.192-.137-.242l-8.791-5.072c-.081-.047-.189-.047-.271 0L3.075 6.68c-.085.049-.139.145-.139.241v10.15c0 .097.054.189.139.235l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L2.28 18.675c-.57-.329-.922-.945-.922-1.604V6.921c0-.659.353-1.275.922-1.603l8.795-5.082c.557-.315 1.296-.315 1.848 0l8.794 5.082c.57.329.924.944.924 1.603v10.15c0 .659-.354 1.273-.924 1.604l-8.794 5.078c-.28.163-.599.247-.925.247zm7.101-10.007c0-1.9-1.284-2.406-3.987-2.763-2.731-.361-3.009-.548-3.009-1.187 0-.528.235-1.233 2.258-1.233 1.807 0 2.473.389 2.747 1.607.024.115.129.199.247.199h1.141c.071 0 .138-.031.186-.081.048-.054.074-.123.067-.196-.177-2.098-1.571-3.076-4.388-3.076-2.508 0-4.004 1.058-4.004 2.833 0 1.925 1.488 2.457 3.895 2.695 2.88.282 3.103.703 3.103 1.269 0 .983-.789 1.402-2.642 1.402-2.327 0-2.839-.584-3.011-1.742-.02-.124-.126-.215-.253-.215h-1.137c-.141 0-.254.112-.254.253 0 1.482.806 3.248 4.655 3.248 2.846 0 4.386-1.097 4.386-3.008z"/></svg></span><span class="brand-name">NODE.JS</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z"/></svg></span><span class="brand-name">MONGODB</span></div></div><div class="brand-set"><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg></span><span class="brand-name">TELEGRAM</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.263.007c-3.121-.147-5.744 2.109-6.192 5.082-.018.138-.045.272-.067.405-.696 3.703-3.936 6.507-7.827 6.507-1.388 0-2.691-.356-3.825-.979a.2024.2024 0 0 0-.302.178V24H12v-8.999c0-1.656 1.338-3 2.987-3h2.988c3.382 0 6.103-2.817 5.97-6.244-.12-3.084-2.61-5.603-5.682-5.75"/></svg></span><span class="brand-name">RENDER</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></span><span class="brand-name">GITHUB</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.604.065-.037.151-.023.218.017l2.256 1.339c.082.045.197.045.272 0l8.795-5.076c.082-.047.134-.141.134-.238V6.921c0-.099-.053-.192-.137-.242l-8.791-5.072c-.081-.047-.189-.047-.271 0L3.075 6.68c-.085.049-.139.145-.139.241v10.15c0 .097.054.189.139.235l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L2.28 18.675c-.57-.329-.922-.945-.922-1.604V6.921c0-.659.353-1.275.922-1.603l8.795-5.082c.557-.315 1.296-.315 1.848 0l8.794 5.082c.57.329.924.944.924 1.603v10.15c0 .659-.354 1.273-.924 1.604l-8.794 5.078c-.28.163-.599.247-.925.247zm7.101-10.007c0-1.9-1.284-2.406-3.987-2.763-2.731-.361-3.009-.548-3.009-1.187 0-.528.235-1.233 2.258-1.233 1.807 0 2.473.389 2.747 1.607.024.115.129.199.247.199h1.141c.071 0 .138-.031.186-.081.048-.054.074-.123.067-.196-.177-2.098-1.571-3.076-4.388-3.076-2.508 0-4.004 1.058-4.004 2.833 0 1.925 1.488 2.457 3.895 2.695 2.88.282 3.103.703 3.103 1.269 0 .983-.789 1.402-2.642 1.402-2.327 0-2.839-.584-3.011-1.742-.02-.124-.126-.215-.253-.215h-1.137c-.141 0-.254.112-.254.253 0 1.482.806 3.248 4.655 3.248 2.846 0 4.386-1.097 4.386-3.008z"/></svg></span><span class="brand-name">NODE.JS</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z"/></svg></span><span class="brand-name">MONGODB</span></div></div></div></div><div class="brand-marquee lane-bottom"><div class="brand-track"><div class="brand-set"><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg></span><span class="brand-name">TELEGRAM</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.263.007c-3.121-.147-5.744 2.109-6.192 5.082-.018.138-.045.272-.067.405-.696 3.703-3.936 6.507-7.827 6.507-1.388 0-2.691-.356-3.825-.979a.2024.2024 0 0 0-.302.178V24H12v-8.999c0-1.656 1.338-3 2.987-3h2.988c3.382 0 6.103-2.817 5.97-6.244-.12-3.084-2.61-5.603-5.682-5.75"/></svg></span><span class="brand-name">RENDER</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></span><span class="brand-name">GITHUB</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.604.065-.037.151-.023.218.017l2.256 1.339c.082.045.197.045.272 0l8.795-5.076c.082-.047.134-.141.134-.238V6.921c0-.099-.053-.192-.137-.242l-8.791-5.072c-.081-.047-.189-.047-.271 0L3.075 6.68c-.085.049-.139.145-.139.241v10.15c0 .097.054.189.139.235l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L2.28 18.675c-.57-.329-.922-.945-.922-1.604V6.921c0-.659.353-1.275.922-1.603l8.795-5.082c.557-.315 1.296-.315 1.848 0l8.794 5.082c.57.329.924.944.924 1.603v10.15c0 .659-.354 1.273-.924 1.604l-8.794 5.078c-.28.163-.599.247-.925.247zm7.101-10.007c0-1.9-1.284-2.406-3.987-2.763-2.731-.361-3.009-.548-3.009-1.187 0-.528.235-1.233 2.258-1.233 1.807 0 2.473.389 2.747 1.607.024.115.129.199.247.199h1.141c.071 0 .138-.031.186-.081.048-.054.074-.123.067-.196-.177-2.098-1.571-3.076-4.388-3.076-2.508 0-4.004 1.058-4.004 2.833 0 1.925 1.488 2.457 3.895 2.695 2.88.282 3.103.703 3.103 1.269 0 .983-.789 1.402-2.642 1.402-2.327 0-2.839-.584-3.011-1.742-.02-.124-.126-.215-.253-.215h-1.137c-.141 0-.254.112-.254.253 0 1.482.806 3.248 4.655 3.248 2.846 0 4.386-1.097 4.386-3.008z"/></svg></span><span class="brand-name">NODE.JS</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z"/></svg></span><span class="brand-name">MONGODB</span></div></div><div class="brand-set"><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg></span><span class="brand-name">TELEGRAM</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.263.007c-3.121-.147-5.744 2.109-6.192 5.082-.018.138-.045.272-.067.405-.696 3.703-3.936 6.507-7.827 6.507-1.388 0-2.691-.356-3.825-.979a.2024.2024 0 0 0-.302.178V24H12v-8.999c0-1.656 1.338-3 2.987-3h2.988c3.382 0 6.103-2.817 5.97-6.244-.12-3.084-2.61-5.603-5.682-5.75"/></svg></span><span class="brand-name">RENDER</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></span><span class="brand-name">GITHUB</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.604.065-.037.151-.023.218.017l2.256 1.339c.082.045.197.045.272 0l8.795-5.076c.082-.047.134-.141.134-.238V6.921c0-.099-.053-.192-.137-.242l-8.791-5.072c-.081-.047-.189-.047-.271 0L3.075 6.68c-.085.049-.139.145-.139.241v10.15c0 .097.054.189.139.235l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L2.28 18.675c-.57-.329-.922-.945-.922-1.604V6.921c0-.659.353-1.275.922-1.603l8.795-5.082c.557-.315 1.296-.315 1.848 0l8.794 5.082c.57.329.924.944.924 1.603v10.15c0 .659-.354 1.273-.924 1.604l-8.794 5.078c-.28.163-.599.247-.925.247zm7.101-10.007c0-1.9-1.284-2.406-3.987-2.763-2.731-.361-3.009-.548-3.009-1.187 0-.528.235-1.233 2.258-1.233 1.807 0 2.473.389 2.747 1.607.024.115.129.199.247.199h1.141c.071 0 .138-.031.186-.081.048-.054.074-.123.067-.196-.177-2.098-1.571-3.076-4.388-3.076-2.508 0-4.004 1.058-4.004 2.833 0 1.925 1.488 2.457 3.895 2.695 2.88.282 3.103.703 3.103 1.269 0 .983-.789 1.402-2.642 1.402-2.327 0-2.839-.584-3.011-1.742-.02-.124-.126-.215-.253-.215h-1.137c-.141 0-.254.112-.254.253 0 1.482.806 3.248 4.655 3.248 2.846 0 4.386-1.097 4.386-3.008z"/></svg></span><span class="brand-name">NODE.JS</span></div><div class="brand-item"><span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z"/></svg></span><span class="brand-name">MONGODB</span></div></div></div></div></div>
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

/* Admin welcome screen: match the approved black and silver login identity. */
html.z28-website-mode #splash{
  background:
    radial-gradient(ellipse at 50% 46%,rgba(218,228,240,.105) 0%,rgba(104,118,135,.045) 26%,transparent 58%),
    radial-gradient(ellipse at 50% 100%,rgba(165,179,195,.055),transparent 48%),
    linear-gradient(145deg,#020304 0%,#090b0e 48%,#010203 100%)!important;
  color:#f2f5f8!important;
}
html.z28-website-mode #splash::before{
  opacity:.30!important;
  background:
    linear-gradient(rgba(210,220,232,.055) 1px,transparent 1px),
    linear-gradient(90deg,rgba(210,220,232,.055) 1px,transparent 1px)!important;
  background-size:38px 38px!important;
}
html.z28-website-mode #splash::after{
  background:radial-gradient(circle,rgba(218,228,240,.12) 0%,rgba(145,158,174,.055) 35%,transparent 72%)!important;
}
html.z28-website-mode #splash .welcome-topbar,
html.z28-website-mode #splash .welcome-footer{border-color:rgba(225,232,240,.14)!important}
html.z28-website-mode #splash .welcome-brand-symbol{
  border-color:rgba(235,241,248,.34)!important;
  background:linear-gradient(145deg,rgba(255,255,255,.20),rgba(120,132,146,.08) 58%,rgba(255,255,255,.035))!important;
  color:#f4f6f9!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.24),0 8px 24px rgba(0,0,0,.42),0 0 24px rgba(220,230,240,.07)!important;
}
html.z28-website-mode #splash .welcome-brand-copy strong,
html.z28-website-mode #splash .welcome-title{color:#f3f5f8!important}
html.z28-website-mode #splash .welcome-brand-copy small,
html.z28-website-mode #splash .welcome-environment,
html.z28-website-mode #splash .welcome-kicker,
html.z28-website-mode #splash .welcome-description{color:#aab4c0!important}
html.z28-website-mode #splash .welcome-environment-dot,
html.z28-website-mode #splash .welcome-loading-state i{
  background:#d9e0e8!important;
  box-shadow:0 0 0 4px rgba(220,230,240,.08),0 0 12px rgba(230,238,246,.35)!important;
}
html.z28-website-mode #splash .welcome-visual-glow{
  background:radial-gradient(circle,rgba(210,221,234,.19) 0%,rgba(135,148,164,.075) 43%,transparent 73%)!important;
}
html.z28-website-mode #splash .welcome-orbit{border-color:rgba(218,228,239,.16)!important}
html.z28-website-mode #splash .welcome-orbit-outer{border-top-color:rgba(245,248,252,.78)!important;border-right-color:rgba(210,220,232,.28)!important}
html.z28-website-mode #splash .welcome-orbit-middle{border-color:rgba(220,229,239,.18)!important}
html.z28-website-mode #splash .welcome-orbit-inner{
  border-color:rgba(231,238,246,.19)!important;
  box-shadow:0 0 36px rgba(220,230,240,.08),inset 0 0 30px rgba(220,230,240,.045)!important;
}
html.z28-website-mode #splash .welcome-orbit-outer i{
  border-color:#f0f3f7!important;background:#aeb8c4!important;
  box-shadow:0 0 15px rgba(235,241,248,.62)!important;
}
html.z28-website-mode #splash .welcome-orbit-middle i{background:#dce3eb!important;box-shadow:0 0 13px rgba(235,241,248,.5)!important}
html.z28-website-mode #splash .welcome-crosshair{background:rgba(215,225,236,.12)!important}
html.z28-website-mode #splash .welcome-core{
  border-color:rgba(237,243,249,.34)!important;
  background:linear-gradient(145deg,rgba(255,255,255,.19),rgba(255,255,255,.035) 42%,rgba(130,143,158,.12)),rgba(8,10,13,.88)!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.24),inset 0 0 44px rgba(220,230,240,.09),0 22px 65px rgba(0,0,0,.52),0 0 70px rgba(220,230,240,.10)!important;
}
html.z28-website-mode #splash .welcome-core::before{border-color:rgba(235,241,248,.13)!important}
html.z28-website-mode #splash .welcome-core-mark{
  color:transparent!important;
  background:linear-gradient(180deg,#fff 0%,#dce3eb 28%,#8e9aa8 54%,#f0f3f7 76%,#9ba7b5 100%)!important;
  background-clip:text!important;-webkit-background-clip:text!important;-webkit-text-fill-color:transparent!important;
  filter:drop-shadow(0 4px 12px rgba(225,235,245,.18))!important;
}
html.z28-website-mode #splash .welcome-core-caption,
html.z28-website-mode #splash .welcome-visual-index,
html.z28-website-mode #splash .welcome-footer-meta{color:#8995a3!important}
html.z28-website-mode #splash .welcome-kicker-index{
  border-color:rgba(226,234,243,.25)!important;background:rgba(215,225,236,.07)!important;color:#e3e9f0!important;
}
html.z28-website-mode #splash .welcome-title span{
  background:linear-gradient(105deg,#fff 4%,#c5ced9 48%,#eef2f6 88%)!important;
  background-clip:text!important;-webkit-background-clip:text!important;-webkit-text-fill-color:transparent!important;
}
html.z28-website-mode #splash .welcome-capabilities{color:#a0abb8!important}
html.z28-website-mode #splash .welcome-capabilities span::before{
  background:#d7dfe8!important;box-shadow:0 0 8px rgba(220,230,240,.30)!important;
}
html.z28-website-mode #splash .welcome-loading-row,
html.z28-website-mode #splash .welcome-loading-state{color:#aab4c0!important}
html.z28-website-mode #splash .welcome-progress{background:rgba(215,225,236,.13)!important}
html.z28-website-mode #splash .welcome-progress span{
  background:linear-gradient(90deg,rgba(210,220,232,.12),#f0f3f7,rgba(210,220,232,.12))!important;
  box-shadow:0 0 12px rgba(230,238,246,.32)!important;
}
@media(prefers-reduced-motion:reduce){
  html.z28-website-mode #splash::before,html.z28-website-mode #splash::after{animation:none!important}
}

@media(max-width:1100px){html.z28-website-mode #admin-shell{grid-template-columns:200px minmax(0,1fr)!important;gap:14px!important}html.z28-website-mode .admin-kpis{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:800px){html.z28-website-mode body{padding:12px!important}html.z28-website-mode #admin-shell{grid-template-columns:1fr!important;gap:12px!important}html.z28-website-mode .admin-sidebar{position:relative!important;top:auto!important;height:auto!important;min-height:0!important;padding:12px!important}html.z28-website-mode .admin-brand{padding:2px 4px 12px!important;margin-bottom:12px!important}html.z28-website-mode .admin-nav{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important}html.z28-website-mode .admin-nav-label{grid-column:1/-1!important;margin:0 5px 4px!important}html.z28-website-mode .admin-nav-item{min-height:38px!important;padding:0 8px!important;font-size:10px!important}html.z28-website-mode .admin-sidebar-footer{margin-top:12px!important;padding-top:10px!important}html.z28-website-mode .admin-header{padding:15px!important}}
@media(max-width:540px){html.z28-website-mode body{padding:8px!important}html.z28-website-mode .admin-nav{grid-template-columns:repeat(2,minmax(0,1fr))!important}html.z28-website-mode .admin-header{align-items:flex-start!important;flex-direction:column!important;gap:12px!important;padding:14px!important}html.z28-website-mode .admin-header-actions{width:100%!important;justify-content:flex-end!important;flex-wrap:wrap!important}html.z28-website-mode .admin-session{margin-right:auto!important}html.z28-website-mode .admin-kpis{gap:8px!important}html.z28-website-mode .admin-kpi{min-height:112px!important;padding:12px!important}html.z28-website-mode .admin-kpi-value{font-size:22px!important}html.z28-website-mode .admin-folder-tab{padding:0 10px!important;font-size:10px!important}html.z28-website-mode .admin-panel{padding:12px!important;overflow-x:auto!important}}
/* Z28 dashboard metallic redesign — dark graphite surfaces and silver hierarchy. */
html.z28-website-mode{color-scheme:dark;--line:rgba(220,229,239,.14);--ink:#edf1f6;--muted:#98a4b2}
html.z28-website-mode body{
 background:
  radial-gradient(ellipse at 72% 0%,rgba(188,202,219,.075),transparent 36%),
  radial-gradient(ellipse at 8% 92%,rgba(138,151,168,.055),transparent 34%),
  linear-gradient(145deg,#050607 0%,#0b0e12 52%,#050607 100%)!important;
 color:#e9edf2!important;
}
html.z28-website-mode body:before{content:""!important;display:block!important;position:fixed!important;inset:0!important;z-index:0!important;pointer-events:none!important;opacity:.18!important;background-image:linear-gradient(rgba(225,233,242,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(225,233,242,.035) 1px,transparent 1px)!important;background-size:42px 42px!important;mask-image:linear-gradient(to bottom,black,transparent 90%)!important}
html.z28-website-mode #app,html.z28-website-mode #admin-shell{position:relative!important;z-index:1!important}
html.z28-website-mode .admin-sidebar,
html.z28-website-mode .admin-header,
html.z28-website-mode .admin-folder-strip,
html.z28-website-mode .admin-kpi,
html.z28-website-mode .admin-panel{
 background:linear-gradient(145deg,rgba(23,27,33,.96),rgba(12,15,19,.97))!important;
 border:1px solid rgba(221,230,240,.15)!important;
 box-shadow:0 14px 38px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.045)!important;
 color:#e7ecf2!important;
 backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important;
}
html.z28-website-mode .admin-sidebar{border-radius:13px!important}
html.z28-website-mode .admin-brand{border-bottom-color:rgba(220,229,239,.13)!important}
html.z28-website-mode .admin-brand-mark{
 border:1px solid rgba(239,244,250,.34)!important;
 background:linear-gradient(145deg,#f1f4f7 0%,#9da8b5 48%,#424b56 100%)!important;
 color:#11151a!important;box-shadow:0 5px 20px rgba(220,230,240,.12)!important;
}
html.z28-website-mode .admin-brand-title{color:#f1f4f8!important}
html.z28-website-mode .admin-brand-sub,
html.z28-website-mode .admin-nav-label,
html.z28-website-mode .admin-role-caption{color:#8793a1!important}
html.z28-website-mode .admin-nav-item{color:#aeb8c4!important;border-radius:8px!important}
html.z28-website-mode .admin-nav-item:hover{background:rgba(220,230,240,.07)!important;color:#fff!important}
html.z28-website-mode .admin-nav-item.active{
 border-color:rgba(226,234,243,.20)!important;
 background:linear-gradient(100deg,rgba(220,230,240,.13),rgba(220,230,240,.045))!important;
 color:#f5f7fa!important;box-shadow:inset 2px 0 0 #d7dfe8!important;
}
html.z28-website-mode .website-page-mark{border-color:#8995a3!important;background:transparent!important}
html.z28-website-mode .website-page-link.active .website-page-mark{border-color:#edf2f7!important;background:#dfe6ee!important;box-shadow:0 0 9px rgba(225,235,245,.35)!important}
html.z28-website-mode .admin-sidebar-footer{border-top-color:rgba(220,229,239,.13)!important}
html.z28-website-mode .admin-secure-line{color:#cbd4de!important}
html.z28-website-mode .admin-secure-dot{background:#c8d4df!important;box-shadow:0 0 10px rgba(220,235,248,.3)!important}
html.z28-website-mode .admin-folder-tab{color:#aab5c1!important;border-radius:7px!important}
html.z28-website-mode .admin-folder-tab:hover{background:rgba(220,230,240,.07)!important;color:#fff!important}
html.z28-website-mode .admin-folder-tab.active{border-color:rgba(226,234,243,.19)!important;background:rgba(220,230,240,.12)!important;color:#f4f6f9!important}
html.z28-website-mode .admin-eyebrow{color:#9aa6b4!important}
html.z28-website-mode .admin-heading{color:#f1f4f8!important}
html.z28-website-mode .admin-heading-sub{color:#9aa6b4!important}
html.z28-website-mode .admin-session{background:rgba(255,255,255,.035)!important;border-color:rgba(220,229,239,.16)!important}
html.z28-website-mode .admin-avatar{background:linear-gradient(145deg,#e8edf2,#8d99a7)!important;color:#171b20!important}
html.z28-website-mode .admin-session-name{color:#edf1f6!important}
html.z28-website-mode .admin-session-role{color:#929eac!important}
html.z28-website-mode .admin-notification-button,
html.z28-website-mode .admin-refresh,
html.z28-website-mode .z28-website-logout{
 background:rgba(255,255,255,.035)!important;border-color:rgba(220,229,239,.18)!important;color:#dce3eb!important;border-radius:8px!important;
}
html.z28-website-mode .admin-notification-button:hover,
html.z28-website-mode .admin-refresh:hover,
html.z28-website-mode .z28-website-logout:hover{background:rgba(220,230,240,.12)!important;color:#fff!important;border-color:rgba(235,242,249,.34)!important}
html.z28-website-mode .admin-notification-panel{background:#11161c!important;border-color:rgba(220,229,239,.18)!important;color:#e9eef4!important}
html.z28-website-mode .admin-kpi,html.z28-website-mode .admin-panel{border-radius:12px!important}
html.z28-website-mode .admin-kpi{position:relative!important;overflow:hidden!important;min-height:132px!important}
html.z28-website-mode .admin-kpi:before{content:""!important;position:absolute!important;inset:0 0 auto!important;height:1px!important;background:linear-gradient(90deg,transparent,rgba(240,245,250,.42),transparent)!important}
html.z28-website-mode .admin-kpi-icon{background:linear-gradient(145deg,rgba(231,238,246,.14),rgba(231,238,246,.035))!important;border-color:rgba(220,230,240,.17)!important;color:#dce4ed!important;border-radius:9px!important}
html.z28-website-mode .admin-kpi-label{color:#9da9b7!important}
html.z28-website-mode .admin-kpi-value{color:#f3f6f9!important;text-shadow:0 2px 14px rgba(220,230,240,.08)!important}
html.z28-website-mode .admin-kpi-note{color:#8996a4!important}
html.z28-website-mode .admin-panel-title{color:#edf1f6!important}
html.z28-website-mode .admin-panel-sub{color:#96a2b0!important}
html.z28-website-mode input,html.z28-website-mode select,html.z28-website-mode textarea{
 background:rgba(3,5,8,.58)!important;border-color:rgba(220,230,240,.19)!important;color:#edf2f7!important;border-radius:8px!important;
}
html.z28-website-mode input:focus,html.z28-website-mode select:focus,html.z28-website-mode textarea:focus{border-color:#b9c5d2!important;box-shadow:0 0 0 3px rgba(210,222,235,.11)!important}
html.z28-website-mode input::placeholder,html.z28-website-mode textarea::placeholder{color:#778493!important}
html.z28-website-mode .admin-save,html.z28-website-mode button.save,html.z28-website-mode button.refresh{
 border:1px solid rgba(245,248,252,.48)!important;border-radius:8px!important;
 background:linear-gradient(180deg,#f0f3f6 0%,#b8c2cd 48%,#7e8996 100%)!important;color:#11161c!important;
 box-shadow:0 6px 18px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.75)!important;
}
html.z28-website-mode .admin-save:hover,html.z28-website-mode button.save:hover{background:linear-gradient(180deg,#fff,#cbd4de)!important}
html.z28-website-mode table{border-color:rgba(220,230,240,.12)!important}
html.z28-website-mode th{background:rgba(230,238,246,.055)!important;border-bottom-color:rgba(220,230,240,.15)!important;color:#9eabb9!important}
html.z28-website-mode td{background:transparent!important;border-bottom-color:rgba(220,230,240,.09)!important;color:#c3ccd6!important}
html.z28-website-mode tr:hover td{background:rgba(220,230,240,.045)!important}
html.z28-website-mode .notice{background:rgba(220,230,240,.08)!important;border:1px solid rgba(220,230,240,.16)!important;color:#e8edf3!important}
html.z28-website-mode #notice{color:#e8edf3!important}
html.z28-website-mode .admin-section{scroll-margin-top:20px!important}
html.z28-website-mode button:focus-visible{outline:2px solid #d9e2eb!important;outline-offset:3px!important}
@media(max-width:800px){
 html.z28-website-mode .admin-sidebar{background:linear-gradient(145deg,rgba(23,27,33,.98),rgba(10,13,17,.98))!important}
 html.z28-website-mode .admin-nav-item.active{box-shadow:inset 2px 0 0 #d7dfe8!important}
}
@media(prefers-reduced-motion:reduce){html.z28-website-mode *{scroll-behavior:auto!important;transition:none!important}}
/* Compact mobile sidebar: remove excess vertical space beneath the Z28 brand. */
@media(max-width:800px){
 html.z28-website-mode #admin-shell{align-content:start!important;row-gap:8px!important}
 html.z28-website-mode .admin-sidebar{
  display:flex!important;flex-direction:column!important;justify-content:flex-start!important;
  align-self:start!important;height:auto!important;min-height:0!important;
  padding:9px 10px!important;gap:0!important;
 }
 html.z28-website-mode .admin-brand{
  flex:0 0 auto!important;margin:0 0 8px!important;padding:0 3px 8px!important;
 }
 html.z28-website-mode .admin-nav{
  flex:0 0 auto!important;align-content:start!important;align-items:stretch!important;
  margin:0!important;padding:0!important;gap:4px!important;
 }
 html.z28-website-mode .admin-nav-label{margin:0 5px 3px!important}
 html.z28-website-mode .admin-sidebar-footer{flex:0 0 auto!important;margin-top:8px!important;padding-top:8px!important}
}
@media(max-width:540px){
 html.z28-website-mode #admin-shell{row-gap:7px!important}
 html.z28-website-mode .admin-sidebar{padding:8px 9px!important}
 html.z28-website-mode .admin-brand{margin-bottom:7px!important;padding-bottom:7px!important}
 html.z28-website-mode .admin-nav{gap:4px!important}
}

/* Animated Z28 command-center hero: decorative identity only, no simulated metrics. */
html.z28-website-mode .z28-command-hero{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:190px;margin:0 0 16px;padding:27px 30px;overflow:hidden;border:1px solid rgba(135,180,220,.25);border-radius:14px;background:linear-gradient(112deg,#0b1725 0%,#10243a 48%,#0a1421 100%);box-shadow:0 18px 42px rgba(0,0,0,.28),inset 0 1px 0 rgba(220,239,255,.08);color:#edf6ff}
html.z28-website-mode .z28-command-grid{position:absolute;inset:0;z-index:-1;opacity:.24;background-image:linear-gradient(rgba(142,190,228,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(142,190,228,.13) 1px,transparent 1px);background-size:28px 28px;mask-image:linear-gradient(90deg,#000,transparent 92%);animation:z28-grid-drift 18s linear infinite}
html.z28-website-mode .z28-command-copy{position:relative;z-index:2;min-width:0}
html.z28-website-mode .z28-command-overline{display:flex;align-items:center;gap:9px;margin-bottom:12px;color:#9fc8e9;font-size:9px;font-weight:750;letter-spacing:.19em}
html.z28-website-mode .z28-command-pulse{width:7px;height:7px;border-radius:50%;background:#83d6ff;box-shadow:0 0 0 4px rgba(112,195,245,.12),0 0 17px #6fc7ff;animation:z28-command-pulse 1.8s ease-in-out infinite}
html.z28-website-mode .z28-command-title{font-size:clamp(22px,2.7vw,34px);font-weight:760;letter-spacing:-.055em;line-height:1.12;color:#f5f9ff}
html.z28-website-mode .z28-command-title span{color:#8fcaff}
html.z28-website-mode .z28-command-description{margin-top:9px;color:#a7b9cb;font-size:11px;line-height:1.6}
html.z28-website-mode .z28-command-tags{display:flex;flex-wrap:wrap;gap:7px;margin-top:16px}
html.z28-website-mode .z28-command-tags span{padding:5px 8px;border:1px solid rgba(157,197,232,.19);border-radius:4px;background:rgba(130,177,220,.07);color:#a9c4dd;font-size:7px;font-weight:700;letter-spacing:.11em}
html.z28-website-mode .z28-command-visual{position:relative;flex:0 0 220px;height:132px;display:flex;align-items:center;justify-content:center;overflow:hidden;border-left:1px solid rgba(153,193,228,.16);background:radial-gradient(ellipse at center,rgba(76,158,220,.16),transparent 68%)}
html.z28-website-mode .z28-command-emblem{position:absolute;right:82px;top:50%;z-index:1;display:grid;place-items:center;width:106px;height:106px;transform:translateY(-50%);border:1px solid rgba(160,208,245,.38);border-radius:50%;background:radial-gradient(circle,rgba(92,165,220,.19),rgba(8,23,38,.18) 68%);box-shadow:0 0 35px rgba(69,158,221,.16),inset 0 0 24px rgba(145,202,242,.1);animation:z28-emblem-glow 4s ease-in-out infinite}
html.z28-website-mode .z28-command-emblem:before,html.z28-website-mode .z28-command-emblem:after{position:absolute;inset:9px;border:1px solid rgba(170,211,241,.24);border-radius:50%;content:""}
html.z28-website-mode .z28-command-emblem:after{inset:-9px;border-style:dashed;border-color:rgba(130,192,235,.26);animation:z28-orbit-spin 24s linear infinite}
html.z28-website-mode .z28-command-emblem span{color:#e9f6ff;font-size:31px;font-weight:900;letter-spacing:-.09em;text-shadow:0 0 22px rgba(124,197,245,.55)}
html.z28-website-mode .z28-command-emblem i{position:absolute;right:7px;top:17px;width:5px;height:5px;border-radius:50%;background:#b8e6ff;box-shadow:0 0 12px #83d4ff}
html.z28-website-mode .z28-command-orbit{position:absolute;right:39px;top:50%;width:185px;height:74px;border:1px solid rgba(123,187,232,.18);border-radius:50%;transform:translateY(-50%) rotate(-24deg);pointer-events:none}
html.z28-website-mode .z28-command-orbit.orbit-b{width:180px;height:62px;transform:translateY(-50%) rotate(37deg);border-color:rgba(123,187,232,.12)}
html.z28-website-mode .z28-command-scan{position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(112,195,245,.09),transparent);transform:translateX(-100%);animation:z28-command-scan 5s ease-in-out infinite}
html.z28-website-mode .z28-command-bars{position:absolute;right:8px;bottom:15px;display:flex;align-items:center;gap:3px;height:25px;opacity:.62}
html.z28-website-mode .z28-command-bars i{display:block;width:3px;height:var(--h,10px);border-radius:3px;background:linear-gradient(180deg,#a8ddff,#438ec7);transform-origin:center;animation:z28-bars 1.25s ease-in-out infinite alternate}
html.z28-website-mode .z28-command-bars i:nth-child(3n){--h:20px;animation-delay:-.4s}html.z28-website-mode .z28-command-bars i:nth-child(3n+1){--h:13px;animation-delay:-.8s}html.z28-website-mode .z28-command-bars i:nth-child(3n+2){--h:8px;animation-delay:-.2s}
html.z28-website-mode .z28-command-visual-label{position:absolute;left:12px;bottom:19px;color:rgba(166,203,233,.48);font-size:6px;letter-spacing:.14em}
@keyframes z28-command-pulse{0%,100%{opacity:.6;box-shadow:0 0 0 3px rgba(112,195,245,.09),0 0 10px #6fc7ff}50%{opacity:1;box-shadow:0 0 0 6px rgba(112,195,245,.04),0 0 19px #6fc7ff}}
@keyframes z28-emblem-glow{0%,100%{filter:brightness(.86);box-shadow:0 0 24px rgba(69,158,221,.12),inset 0 0 20px rgba(145,202,242,.07)}50%{filter:brightness(1.2);box-shadow:0 0 48px rgba(69,158,221,.27),inset 0 0 30px rgba(145,202,242,.16)}}
@keyframes z28-orbit-spin{to{transform:rotate(360deg)}}@keyframes z28-command-scan{0%,15%{transform:translateX(-100%)}65%,100%{transform:translateX(100%)}}@keyframes z28-bars{from{transform:scaleY(.38);opacity:.5}to{transform:scaleY(1);opacity:1}}@keyframes z28-grid-drift{to{background-position:28px 28px}}
@media(max-width:800px){html.z28-website-mode .z28-command-hero{min-height:170px;padding:20px;gap:10px}html.z28-website-mode .z28-command-visual{flex-basis:145px;height:118px}html.z28-website-mode .z28-command-emblem{right:38px;width:86px;height:86px}html.z28-website-mode .z28-command-emblem span{font-size:26px}html.z28-website-mode .z28-command-orbit{right:0;width:145px;height:65px}}
@media(max-width:540px){html.z28-website-mode .z28-command-hero{min-height:158px;padding:17px 15px;gap:2px}html.z28-website-mode .z28-command-overline{font-size:7px;letter-spacing:.13em;margin-bottom:9px}html.z28-website-mode .z28-command-title{font-size:22px}html.z28-website-mode .z28-command-description{max-width:245px;font-size:9px}html.z28-website-mode .z28-command-tags{gap:4px;margin-top:11px}html.z28-website-mode .z28-command-tags span{font-size:6px;padding:4px 5px}html.z28-website-mode .z28-command-visual{flex:0 0 84px;height:104px;border-left:0;opacity:.9}html.z28-website-mode .z28-command-emblem{right:0;width:70px;height:70px}html.z28-website-mode .z28-command-emblem span{font-size:21px}html.z28-website-mode .z28-command-orbit{right:-27px;width:110px;height:50px}html.z28-website-mode .z28-command-bars{display:none}html.z28-website-mode .z28-command-visual-label{display:none}}
@media(prefers-reduced-motion:reduce){html.z28-website-mode .z28-command-hero *,html.z28-website-mode .z28-command-hero:before{animation:none!important;transition:none!important}}

/* Keep the Z28 emblem glow perfectly circular; avoid rectangular filter/compositing edges. */
html.z28-website-mode .z28-command-emblem{
  overflow:visible!important;
  border-radius:50%!important;
  background:radial-gradient(circle at 50% 50%,rgba(92,165,220,.22) 0%,rgba(8,23,38,.16) 58%,transparent 72%)!important;
  box-shadow:none!important;
  filter:none!important;
  isolation:isolate!important;
  animation:none!important;
}
html.z28-website-mode .z28-command-emblem:before{
  border-radius:50%!important;
  background:transparent!important;
  box-shadow:inset 0 0 15px rgba(145,202,242,.09)!important;
}
html.z28-website-mode .z28-command-emblem:after{
  border-radius:50%!important;
  background:transparent!important;
  box-shadow:0 0 14px rgba(89,176,237,.12)!important;
}
html.z28-website-mode .z28-command-emblem span{
  position:relative!important;z-index:2!important;
}
html.z28-website-mode .z28-command-emblem i{
  z-index:3!important;
}
html.z28-website-mode .z28-command-emblem{
  animation:z28-emblem-ring-glow 3.8s ease-in-out infinite!important;
}
@keyframes z28-emblem-ring-glow{
  0%,100%{border-color:rgba(160,208,245,.28)!important}
  50%{border-color:rgba(190,229,255,.82)!important}
}


/* Standalone developer-console visual system. Presentation only; all admin logic remains unchanged. */
html.z28-website-mode{
 color-scheme:dark!important;
 --dev-bg:#080d15;--dev-surface:#101824;--dev-surface-2:#131e2c;
 --dev-line:rgba(148,169,195,.16);--dev-text:#e7edf5;--dev-muted:#8797aa;
 --dev-accent:#69b9ff;--dev-accent-soft:rgba(74,163,238,.12);
}
html.z28-website-mode body{
 background:
  radial-gradient(ellipse at 78% 0%,rgba(36,100,157,.13),transparent 38%),
  linear-gradient(180deg,#0a111b 0%,#080d15 72%)!important;
 color:var(--dev-text)!important;
}
html.z28-website-mode #app{max-width:1600px!important}
html.z28-website-mode #admin-shell{
 grid-template-columns:238px minmax(0,1fr)!important;gap:18px!important;
}
html.z28-website-mode .admin-sidebar,
html.z28-website-mode .admin-header,
html.z28-website-mode .admin-kpi,
html.z28-website-mode .admin-panel{
 background:linear-gradient(155deg,rgba(19,29,43,.97),rgba(12,19,29,.98))!important;
 border:1px solid var(--dev-line)!important;
 box-shadow:0 16px 38px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.025)!important;
 color:var(--dev-text)!important;
}
html.z28-website-mode .admin-sidebar{border-radius:12px!important}
html.z28-website-mode .admin-brand{border-bottom-color:var(--dev-line)!important}
html.z28-website-mode .admin-brand-mark{
 background:linear-gradient(145deg,#b9dfff,#428ecb 58%,#1a466d)!important;
 border:1px solid rgba(165,213,255,.55)!important;color:#07111d!important;
 box-shadow:0 0 22px rgba(68,157,225,.18)!important;
}
html.z28-website-mode .admin-brand-title,
html.z28-website-mode .admin-heading,
html.z28-website-mode .admin-panel-title{color:#edf4fc!important}
html.z28-website-mode .admin-brand-sub,
html.z28-website-mode .admin-nav-label,
html.z28-website-mode .admin-role-caption,
html.z28-website-mode .admin-eyebrow,
html.z28-website-mode .admin-heading-sub,
html.z28-website-mode .admin-panel-sub{color:var(--dev-muted)!important}
html.z28-website-mode .admin-nav-item{color:#a9b8c9!important}
html.z28-website-mode .admin-nav-item:hover{background:rgba(116,177,230,.08)!important;color:#f3f8ff!important}
html.z28-website-mode .admin-nav-item.active{
 background:linear-gradient(90deg,rgba(58,143,211,.2),rgba(58,143,211,.055))!important;
 border-color:rgba(105,185,255,.24)!important;color:#eaf5ff!important;
 box-shadow:inset 2px 0 0 #69b9ff!important;
}
html.z28-website-mode .website-page-mark{border-color:#66809a!important;background:transparent!important}
html.z28-website-mode .website-page-link.active .website-page-mark{border-color:#79c4ff!important;background:#69b9ff!important;box-shadow:0 0 10px rgba(105,185,255,.45)!important}
html.z28-website-mode .admin-sidebar-footer{border-top-color:var(--dev-line)!important}
html.z28-website-mode .admin-secure-line{color:#c3d5e8!important}
html.z28-website-mode .admin-secure-dot{background:#4bd6a0!important;box-shadow:0 0 10px rgba(75,214,160,.32)!important}
html.z28-website-mode .admin-header{border-radius:12px!important;min-height:104px!important}
html.z28-website-mode .admin-heading{font-size:clamp(23px,2.2vw,30px)!important;letter-spacing:-.04em!important}
html.z28-website-mode .admin-session{background:rgba(4,10,18,.42)!important;border-color:var(--dev-line)!important}
html.z28-website-mode .admin-avatar{background:linear-gradient(145deg,#b9dfff,#528fbe)!important;color:#07111d!important}
html.z28-website-mode .admin-session-name{color:#e9f2fc!important}
html.z28-website-mode .admin-session-role{color:#8fa1b5!important}
html.z28-website-mode .admin-notification-button,
html.z28-website-mode .admin-refresh,
html.z28-website-mode .z28-website-logout{
 background:rgba(7,14,23,.62)!important;border-color:var(--dev-line)!important;
 color:#b9c9da!important;border-radius:8px!important;
}
html.z28-website-mode .admin-notification-button:hover,
html.z28-website-mode .admin-refresh:hover,
html.z28-website-mode .z28-website-logout:hover{
 background:var(--dev-accent-soft)!important;border-color:rgba(105,185,255,.36)!important;color:#fff!important;
}
html.z28-website-mode .admin-kpi,
html.z28-website-mode .admin-panel{border-radius:11px!important}
html.z28-website-mode .admin-kpi{position:relative!important;overflow:hidden!important;min-height:138px!important}
html.z28-website-mode .admin-kpi:before{
 content:""!important;position:absolute!important;inset:0 0 auto!important;height:2px!important;
 background:linear-gradient(90deg,transparent,rgba(105,185,255,.72),transparent)!important;
}
html.z28-website-mode .admin-kpi-icon{
 background:rgba(76,157,220,.11)!important;border-color:rgba(105,185,255,.18)!important;
 color:#8dccff!important;border-radius:9px!important;
}
html.z28-website-mode .admin-kpi-label{color:#94a7bb!important}
html.z28-website-mode .admin-kpi-value{color:#f0f6fd!important;font-variant-numeric:tabular-nums!important}
html.z28-website-mode .admin-kpi-note{color:#8294a8!important}
html.z28-website-mode .admin-panel{padding:19px!important}
html.z28-website-mode input,
html.z28-website-mode select,
html.z28-website-mode textarea{
 background:#0a121d!important;border-color:rgba(142,166,194,.22)!important;
 color:#e8f0f9!important;border-radius:8px!important;
}
html.z28-website-mode input:focus,
html.z28-website-mode select:focus,
html.z28-website-mode textarea:focus{
 border-color:#69b9ff!important;box-shadow:0 0 0 3px rgba(105,185,255,.12)!important;
}
html.z28-website-mode input::placeholder,
html.z28-website-mode textarea::placeholder{color:#71849a!important}
html.z28-website-mode .admin-save,
html.z28-website-mode button.save,
html.z28-website-mode button.refresh{
 border:1px solid rgba(143,205,255,.48)!important;border-radius:8px!important;
 background:linear-gradient(180deg,#8bcaff,#428fca)!important;color:#071321!important;
 box-shadow:0 7px 18px rgba(19,100,163,.18),inset 0 1px 0 rgba(255,255,255,.42)!important;
}
html.z28-website-mode .admin-save:hover,
html.z28-website-mode button.save:hover{background:linear-gradient(180deg,#b1dcff,#5aa6e2)!important}
html.z28-website-mode table{border-color:var(--dev-line)!important}
html.z28-website-mode th{background:rgba(111,151,193,.08)!important;border-bottom-color:var(--dev-line)!important;color:#9eb1c6!important}
html.z28-website-mode td{background:transparent!important;border-bottom-color:rgba(148,169,195,.1)!important;color:#c3d0de!important}
html.z28-website-mode tr:hover td{background:rgba(105,185,255,.045)!important}
html.z28-website-mode .notice{background:rgba(74,163,238,.09)!important;border:1px solid rgba(105,185,255,.18)!important;color:#dceeff!important}
html.z28-website-mode #notice{color:#dceeff!important}
html.z28-website-mode #splash{background:#080d15!important}
@media(max-width:800px){
 html.z28-website-mode #admin-shell{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
 html.z28-website-mode .admin-sidebar{position:relative!important;top:auto!important}
 html.z28-website-mode .admin-header{align-items:flex-start!important;min-height:0!important;padding:16px!important}
 html.z28-website-mode .admin-kpis{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important}
 html.z28-website-mode .admin-kpi{min-height:116px!important;padding:13px!important}
 html.z28-website-mode .admin-panel{padding:15px!important}
}
@media(max-width:480px){
 html.z28-website-mode body{padding:12px 10px 28px!important}
 html.z28-website-mode .admin-header{gap:10px!important;padding:13px!important}
 html.z28-website-mode .admin-heading{font-size:21px!important}
 html.z28-website-mode .admin-heading-sub{font-size:10px!important}
 html.z28-website-mode .admin-header-actions{flex-wrap:wrap!important;justify-content:flex-end!important}
 html.z28-website-mode .admin-kpis{gap:8px!important}
 html.z28-website-mode .admin-kpi-value{font-size:22px!important}
}


/* Z28 emblem: brighter, clean circular illumination */
html.z28-website-mode .z28-command-emblem{
  border:1px solid rgba(184,226,255,.78)!important;
  border-radius:50%!important;
  background:radial-gradient(circle,rgba(130,202,255,.32) 0%,rgba(48,132,194,.16) 48%,rgba(7,19,32,.12) 74%)!important;
  box-shadow:0 0 10px rgba(112,194,255,.48),0 0 26px rgba(82,171,235,.32),0 0 54px rgba(65,151,218,.18),inset 0 0 22px rgba(174,222,255,.2)!important;
  filter:none!important;
  animation:z28-circular-illumination 3.2s ease-in-out infinite!important;
  isolation:isolate;
}
html.z28-website-mode .z28-command-emblem span{
  color:#f4fbff!important;
  text-shadow:0 0 7px rgba(190,230,255,.95),0 0 19px rgba(107,194,255,.9),0 0 32px rgba(72,160,225,.55)!important;
}
html.z28-website-mode .z28-command-emblem:before{
  border-color:rgba(195,229,255,.48)!important;
}
html.z28-website-mode .z28-command-emblem:after{
  border-color:rgba(125,199,250,.56)!important;
}
@keyframes z28-circular-illumination{
  0%,100%{box-shadow:0 0 9px rgba(112,194,255,.38),0 0 24px rgba(82,171,235,.24),0 0 42px rgba(65,151,218,.12),inset 0 0 18px rgba(174,222,255,.14)}
  50%{box-shadow:0 0 15px rgba(150,215,255,.7),0 0 36px rgba(82,171,235,.44),0 0 64px rgba(65,151,218,.24),inset 0 0 28px rgba(194,231,255,.28)}
}
@media(prefers-reduced-motion:reduce){
 html.z28-website-mode .z28-command-emblem{animation:none!important}
}



/* Premium SaaS light workspace — standalone website only. */
html.z28-website-mode{
 color-scheme:light!important;
 --dev-bg:#f5f7fb;--dev-surface:#ffffff;--dev-surface-2:#f8faff;
 --dev-line:#e7eaf1;--dev-text:#202b3c;--dev-muted:#778398;
 --dev-accent:#5968e8;--dev-accent-soft:rgba(89,104,232,.09);
 --line:#e7eaf1!important;--ink:#202b3c!important;--muted:#778398!important;
}
html.z28-website-mode body{
 background:
  radial-gradient(ellipse at 82% 0%,rgba(110,126,246,.085),transparent 34%),
  linear-gradient(180deg,#f8f9fd 0%,#f3f5fa 100%)!important;
 color:#202b3c!important;
}
html.z28-website-mode #admin-shell{grid-template-columns:248px minmax(0,1fr)!important;gap:22px!important}
html.z28-website-mode .admin-sidebar,
html.z28-website-mode .admin-header,
html.z28-website-mode .admin-kpi,
html.z28-website-mode .admin-panel{
 background:#fff!important;border:1px solid #e7eaf1!important;
 box-shadow:0 3px 14px rgba(31,45,75,.045)!important;color:#202b3c!important;
}
html.z28-website-mode .admin-sidebar{border-radius:16px!important}
html.z28-website-mode .admin-brand{border-bottom-color:#eef0f5!important}
html.z28-website-mode .admin-brand-mark{
 background:linear-gradient(145deg,#6978f2,#4f5bd5)!important;
 border:0!important;color:#fff!important;border-radius:10px!important;
 box-shadow:0 5px 13px rgba(83,97,220,.22)!important;
}
html.z28-website-mode .admin-brand-title,
html.z28-website-mode .admin-heading,
html.z28-website-mode .admin-panel-title{color:#202b3c!important}
html.z28-website-mode .admin-brand-sub,
html.z28-website-mode .admin-nav-label,
html.z28-website-mode .admin-role-caption,
html.z28-website-mode .admin-eyebrow,
html.z28-website-mode .admin-heading-sub,
html.z28-website-mode .admin-panel-sub{color:#8994a7!important}
html.z28-website-mode .admin-nav-item{color:#657187!important;border-radius:9px!important}
html.z28-website-mode .admin-nav-item:hover{
 background:#f5f6ff!important;color:#4f5bd5!important;
}
html.z28-website-mode .admin-nav-item.active{
 background:#eef0ff!important;border-color:#e4e7ff!important;
 color:#4e5bd4!important;box-shadow:inset 3px 0 0 #6573ed!important;
}
html.z28-website-mode .website-page-mark{border-color:#aeb7c7!important;background:#fff!important}
html.z28-website-mode .website-page-link.active .website-page-mark{
 border-color:#6674ed!important;background:#6674ed!important;box-shadow:0 0 0 3px rgba(102,116,237,.12)!important;
}
html.z28-website-mode .admin-sidebar-footer{border-top-color:#eef0f5!important}
html.z28-website-mode .admin-secure-line{color:#59667b!important}
html.z28-website-mode .admin-secure-dot{background:#20b981!important;box-shadow:0 0 0 4px rgba(32,185,129,.10)!important}
html.z28-website-mode .admin-header{border-radius:16px!important;min-height:108px!important}
html.z28-website-mode .admin-heading{font-size:clamp(23px,2.2vw,30px)!important;font-weight:750!important;letter-spacing:-.045em!important}
html.z28-website-mode .admin-session{background:#fafbfe!important;border-color:#e9ecf3!important;border-radius:10px!important}
html.z28-website-mode .admin-avatar{background:#eef0ff!important;color:#5966dc!important;border-radius:9px!important}
html.z28-website-mode .admin-session-name{color:#303b50!important}
html.z28-website-mode .admin-session-role{color:#8994a7!important}
html.z28-website-mode .admin-notification-button,
html.z28-website-mode .admin-refresh,
html.z28-website-mode .z28-website-logout{
 background:#fff!important;border-color:#e6eaf1!important;color:#68758a!important;border-radius:9px!important;
}
html.z28-website-mode .admin-notification-button:hover,
html.z28-website-mode .admin-refresh:hover,
html.z28-website-mode .z28-website-logout:hover{
 background:#f3f4ff!important;border-color:#dfe2ff!important;color:#5966dc!important;
}
html.z28-website-mode .admin-kpi,
html.z28-website-mode .admin-panel{border-radius:14px!important}
html.z28-website-mode .admin-kpi{min-height:132px!important}
html.z28-website-mode .admin-kpi:before{
 content:""!important;position:absolute!important;inset:0 0 auto!important;height:3px!important;
 background:linear-gradient(90deg,#6978f2,#a4aaff)!important;
}
html.z28-website-mode .admin-kpi-icon{
 background:#f0f1ff!important;border-color:#e7e8ff!important;
 color:#626fe5!important;border-radius:10px!important;
}
html.z28-website-mode .admin-kpi-label{color:#7e899d!important}
html.z28-website-mode .admin-kpi-value{color:#202b3c!important;font-weight:750!important}
html.z28-website-mode .admin-kpi-note{color:#929caf!important}
html.z28-website-mode .admin-panel{padding:21px!important}
html.z28-website-mode input,
html.z28-website-mode select,
html.z28-website-mode textarea{
 background:#fff!important;border:1px solid #dfe4ed!important;
 color:#29364a!important;border-radius:9px!important;
}
html.z28-website-mode input:focus,
html.z28-website-mode select:focus,
html.z28-website-mode textarea:focus{
 border-color:#8993f0!important;box-shadow:0 0 0 3px rgba(102,116,237,.12)!important;
}
html.z28-website-mode input::placeholder,
html.z28-website-mode textarea::placeholder{color:#a0a9b8!important}
html.z28-website-mode button:focus-visible{outline:2px solid #7784ef!important;outline-offset:3px!important}
html.z28-website-mode .admin-save,
html.z28-website-mode button.save,
html.z28-website-mode button.refresh{
 border:1px solid #5c6be0!important;border-radius:9px!important;
 background:linear-gradient(135deg,#6978f2,#5261d8)!important;color:#fff!important;
 box-shadow:0 5px 12px rgba(84,99,218,.18)!important;
}
html.z28-website-mode .admin-save:hover,
html.z28-website-mode button.save:hover,
html.z28-website-mode button.refresh:hover{
 background:linear-gradient(135deg,#7885f7,#5e6ce4)!important;
}
html.z28-website-mode table{border-color:#e9ecf2!important}
html.z28-website-mode th{
 background:#f8f9fc!important;border-bottom-color:#e9ecf2!important;color:#7e899d!important;
}
html.z28-website-mode td{background:transparent!important;border-bottom-color:#edf0f5!important;color:#536176!important}
html.z28-website-mode tr:hover td{background:#fafbff!important}
html.z28-website-mode .notice{
 background:#f1f3ff!important;border:1px solid #e2e6ff!important;color:#4f5dc8!important;
}
html.z28-website-mode #notice{color:#4f5dc8!important}
html.z28-website-mode .admin-folder-strip{
 background:#fff!important;border-color:#e7eaf1!important;border-radius:11px!important;
}
html.z28-website-mode .admin-folder-tab{color:#748096!important;border-radius:8px!important}
html.z28-website-mode .admin-folder-tab:hover{background:#f5f6ff!important;color:#5966dc!important}
html.z28-website-mode .admin-folder-tab.active{
 background:#eef0ff!important;border-color:#e4e7ff!important;color:#5361d7!important;
}

/* Re-skin the Z28 command banner to the approved bright SaaS palette. */
html.z28-website-mode .z28-command-hero{
 border:1px solid #e4e8f5!important;border-radius:17px!important;
 background:linear-gradient(115deg,#fff 0%,#f4f5ff 58%,#eef4ff 100%)!important;
 box-shadow:0 8px 24px rgba(55,70,130,.07),inset 0 1px 0 #fff!important;
 color:#202b3c!important;
}
html.z28-website-mode .z28-command-grid{
 opacity:.24!important;
 background-image:linear-gradient(rgba(104,119,222,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(104,119,222,.10) 1px,transparent 1px)!important;
}
html.z28-website-mode .z28-command-overline{color:#6875d9!important}
html.z28-website-mode .z28-command-pulse{background:#26b98a!important;box-shadow:0 0 0 4px rgba(38,185,138,.12),0 0 14px rgba(38,185,138,.4)!important}
html.z28-website-mode .z28-command-title{color:#202b3c!important}
html.z28-website-mode .z28-command-title span{color:#5d6be0!important}
html.z28-website-mode .z28-command-description{color:#748096!important}
html.z28-website-mode .z28-command-tags span{
 background:#fff!important;border-color:#e3e7f4!important;color:#6572cf!important;border-radius:6px!important;
}
html.z28-website-mode .z28-command-visual{
 border-left-color:#e2e6f2!important;
 background:radial-gradient(ellipse at center,rgba(112,125,239,.17),transparent 70%)!important;
}
html.z28-website-mode .z28-command-emblem{
 border-color:rgba(101,116,231,.72)!important;
 background:radial-gradient(circle,rgba(129,145,255,.26),rgba(255,255,255,.25) 72%)!important;
 box-shadow:0 0 12px rgba(100,116,235,.28),0 0 34px rgba(100,116,235,.18),inset 0 0 20px rgba(130,145,255,.16)!important;
}
html.z28-website-mode .z28-command-emblem span{
 color:#5362d5!important;text-shadow:0 0 14px rgba(110,125,240,.38)!important;
}
html.z28-website-mode .z28-command-emblem:before,
html.z28-website-mode .z28-command-emblem:after{border-color:rgba(104,119,225,.38)!important}
html.z28-website-mode .z28-command-emblem i{background:#6474ed!important;box-shadow:0 0 12px rgba(100,116,235,.6)!important}
html.z28-website-mode .z28-command-orbit{border-color:rgba(111,124,224,.24)!important}
html.z28-website-mode .z28-command-orbit.orbit-b{border-color:rgba(111,124,224,.16)!important}
html.z28-website-mode .z28-command-scan{background:linear-gradient(90deg,transparent,rgba(112,125,239,.10),transparent)!important}
html.z28-website-mode .z28-command-bars i{background:linear-gradient(180deg,#8c98ff,#5968df)!important}
html.z28-website-mode .z28-command-visual-label{color:rgba(94,108,190,.55)!important}

/* All settings, tools, forms and data panels inherit this clean light workspace. */
html.z28-website-mode .admin-section{color:#29364a!important}
html.z28-website-mode .admin-section h1,
html.z28-website-mode .admin-section h2,
html.z28-website-mode .admin-section h3,
html.z28-website-mode .admin-section h4{color:#263248!important}
html.z28-website-mode .admin-section p,
html.z28-website-mode .admin-section label,
html.z28-website-mode .admin-section small{color:#748096}
html.z28-website-mode .admin-section button:not(.admin-save):not(.save):not(.refresh){
 color:#58657a;
}
@media(max-width:800px){
 html.z28-website-mode #admin-shell{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
 html.z28-website-mode .admin-sidebar{background:#fff!important}
 html.z28-website-mode .admin-header{min-height:0!important}
}
@media(max-width:540px){
 html.z28-website-mode body{background:#f4f6fb!important;padding:9px!important}
 html.z28-website-mode .admin-panel{padding:14px!important}
 html.z28-website-mode .admin-kpi{min-height:112px!important}
}



html.z28-website-mode #admin-devtools{display:none;width:100%;color:#29364a}
html.z28-website-mode #admin-devtools.admin-folder-visible{display:block!important}
html.z28-website-mode .z28-dt-head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:4px 0 16px;padding:20px;border:1px solid #e5e9f3;border-radius:12px;background:linear-gradient(115deg,#fff,#f4f5ff)}
html.z28-website-mode .z28-dt-head small{color:#6472d8;font-size:10px;font-weight:750;letter-spacing:.12em}
html.z28-website-mode .z28-dt-head h2{margin:7px 0 4px;color:#263248;font-size:22px}
html.z28-website-mode .z28-dt-head p{margin:0;color:#8490a0;font-size:11px}
html.z28-website-mode .z28-dt-head button,html.z28-website-mode .z28-dt-panel header button{padding:8px 11px;border:1px solid #dfe4f1;border-radius:7px;background:#fff;color:#5969d1;font-size:10px;font-weight:650;cursor:pointer}
html.z28-website-mode .z28-dt-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:12px}
html.z28-website-mode .z28-dt-grid article,html.z28-website-mode .z28-dt-panel{padding:15px;border:1px solid #e6eaf1;border-radius:10px;background:#fff;box-shadow:0 2px 8px #26344a06}
html.z28-website-mode .z28-dt-grid label{display:block;color:#788599;font-size:10px;font-weight:650}
html.z28-website-mode .z28-dt-grid b{display:block;margin:14px 0 3px;color:#29364a;font-size:23px;font-variant-numeric:tabular-nums}
html.z28-website-mode .z28-dt-grid small{display:block;color:#929cab;font-size:9px}
html.z28-website-mode .dt-bar{height:4px;margin:10px 0;background:#edf0f6;border-radius:5px;overflow:hidden}
html.z28-website-mode .dt-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8290f3,#55b8bc)}
html.z28-website-mode .z28-dt-cols{display:grid;grid-template-columns:1.2fr .8fr;gap:12px}
html.z28-website-mode .z28-dt-panel{margin-bottom:12px}
html.z28-website-mode .z28-dt-panel header{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
html.z28-website-mode .z28-dt-panel header b{display:block;color:#35425a;font-size:12px}
html.z28-website-mode .z28-dt-panel header small{display:block;margin-top:3px;color:#929cab;font-size:9px}
html.z28-website-mode .z28-dt-panel kbd,html.z28-website-mode .z28-dt-panel em{padding:4px 7px;border-radius:5px;background:#f1f3ff;color:#6875d9;font-size:9px;font-style:normal}
html.z28-website-mode .dt-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:9px 0;border-top:1px solid #f0f2f6}
html.z28-website-mode .dt-row b{color:#4b5870;font-size:10px}
html.z28-website-mode .dt-row span{grid-column:1/-1;color:#8792a1;font-size:9px;overflow-wrap:anywhere}
html.z28-website-mode .dt-row small{color:#a0a9b5;font-size:8px}
html.z28-website-mode .dt-empty{padding:15px;color:#98a2b0;font-size:10px;text-align:center}
html.z28-website-mode #dt-command{width:100%;height:38px;padding:0 10px;border:1px solid #e3e7ef;border-radius:7px;color:#40506a;font-size:11px}
html.z28-website-mode #dt-command-results{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:9px}
html.z28-website-mode #dt-command-results button{padding:9px;border:1px solid #edf0f5;border-radius:6px;background:#fff;color:#5968c9;font-size:10px;text-align:left;cursor:pointer}
html.z28-website-mode #dt-clocks{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
html.z28-website-mode .dt-clock{display:flex;flex-direction:column;gap:4px;padding:11px;border:1px solid #edf0f5;border-radius:7px;background:#fbfcfe}
html.z28-website-mode .dt-clock small,html.z28-website-mode .dt-clock span{color:#8b96a5;font-size:9px}
html.z28-website-mode .dt-clock b{color:#2c3951;font-size:19px;font-variant-numeric:tabular-nums}
html.z28-website-mode .dt-convert{margin-top:15px;padding-top:14px;border-top:1px solid #edf0f5}
html.z28-website-mode .dt-convert>b{display:block;margin-bottom:9px;color:#4a5870;font-size:11px}
html.z28-website-mode .dt-convert>div{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
html.z28-website-mode .dt-convert label{display:flex;flex-direction:column;gap:5px;color:#8591a1;font-size:9px}
html.z28-website-mode .dt-convert select,html.z28-website-mode .dt-convert input{height:36px;min-width:0;padding:0 8px;border:1px solid #e1e6ef;border-radius:6px;background:white;color:#46536a;font-size:10px}
html.z28-website-mode #dt-result{display:block;margin-top:10px;padding:10px;border-radius:6px;background:#f5f6ff;color:#5968c9;font-size:11px;font-weight:650}
html.z28-website-mode .dt-note{color:#9aa4b1;font-size:9px}

/* Grouped navigation and focused one-tool-per-page layout for the standalone website. */
html.z28-website-mode .admin-sidebar{overflow:hidden!important}
html.z28-website-mode .admin-nav{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;gap:12px!important;padding:2px 3px 12px!important;scrollbar-width:thin!important;scrollbar-color:#d8dee8 transparent!important}
html.z28-website-mode .website-nav-group{display:flex!important;flex-direction:column!important;gap:2px!important}
html.z28-website-mode .website-nav-group-title{margin:7px 9px 5px!important;color:#9aa4b1!important;font-size:9px!important;font-weight:750!important;letter-spacing:.11em!important;text-transform:uppercase!important}
html.z28-website-mode .website-nav-group:nth-child(2) .website-nav-group-title{color:#6472d8!important}
html.z28-website-mode .website-nav-group:nth-child(2){padding:7px 6px 8px!important;border:1px solid #e7eafd!important;border-radius:8px!important;background:#f8f9ff!important}
html.z28-website-mode .website-nav-group:nth-child(2) .admin-nav-item.active{background:#e9edff!important;border-color:#dce2ff!important;color:#4758bd!important}
html.z28-website-mode .website-page-link{min-height:36px!important;padding:0 9px!important;font-size:10px!important}
html.z28-website-mode .website-page-mark{width:6px!important;height:6px!important;flex:0 0 6px!important;border-radius:50%!important;border:0!important;background:#c4ccd7!important}
html.z28-website-mode .website-page-link.active .website-page-mark{background:#6574dc!important;box-shadow:0 0 0 3px #6574dc18!important}
html.z28-website-mode .admin-main{min-width:0!important}
html.z28-website-mode .admin-header{margin-bottom:17px!important}
html.z28-website-mode .admin-section.admin-folder-visible{display:block!important;animation:dt-page-enter .18s ease both}
@keyframes dt-page-enter{from{opacity:.7;transform:translateY(3px)}to{opacity:1;transform:translateY(0)}}
html.z28-website-mode .dt-page-intro{margin:4px 0 17px;padding:0 2px 14px;border-bottom:1px solid #e9edf2}
html.z28-website-mode .dt-page-intro small{color:#6876d8;font-size:9px;font-weight:750;letter-spacing:.12em}
html.z28-website-mode .dt-page-intro h2{margin:7px 0 5px;color:#263248;font-size:21px;font-weight:700;letter-spacing:-.45px}
html.z28-website-mode .dt-page-intro p{margin:0;color:#8490a0;font-size:11px;line-height:1.55}
html.z28-website-mode .dt-metric-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
html.z28-website-mode .dt-stat-card,html.z28-website-mode .dt-feature-card,html.z28-website-mode .dt-content-panel{border:1px solid #e5eaf1;border-radius:10px;background:#fff;box-shadow:0 3px 12px #27364a08}
html.z28-website-mode .dt-stat-card{padding:22px;max-width:720px}
html.z28-website-mode .dt-stat-top{display:flex;align-items:center;justify-content:space-between;color:#758297;font-size:11px;font-weight:650}
html.z28-website-mode .dt-live-pill{padding:4px 7px;border-radius:5px;background:#edf8f3;color:#27845f;font-size:8px;font-weight:750;letter-spacing:.09em}
html.z28-website-mode .dt-stat-card strong{display:block;margin-top:22px;color:#263248;font-size:34px;font-weight:730;letter-spacing:-1px;font-variant-numeric:tabular-nums}
html.z28-website-mode .dt-stat-card p{margin:4px 0 16px;color:#8994a3;font-size:10px}
html.z28-website-mode .dt-stat-card>small{display:block;margin-top:11px;color:#929cab;font-size:9px}
html.z28-website-mode .dt-bar{height:5px;overflow:hidden;border-radius:8px;background:#edf0f5}
html.z28-website-mode .dt-bar i{display:block;width:0;height:100%;border-radius:8px;background:linear-gradient(90deg,#7c8bf0,#58b9bd);transition:width .25s ease}
html.z28-website-mode .dt-page-actions{display:flex;gap:8px;margin-top:13px}
html.z28-website-mode .dt-page-actions button,html.z28-website-mode .dt-content-panel header button{padding:8px 11px;border:1px solid #dfe5ee;border-radius:7px;background:#fff;color:#5969cf;font-size:10px;font-weight:650;cursor:pointer}
html.z28-website-mode .dt-feature-card{display:flex;align-items:center;gap:15px;max-width:680px;padding:22px}
html.z28-website-mode .dt-feature-icon{display:grid;place-items:center;width:44px;height:44px;flex:0 0 44px;border:1px solid #e5e9f8;border-radius:9px;background:#f4f5ff;color:#6573d7;font-size:11px;font-weight:800}
html.z28-website-mode .dt-feature-card>div:last-child{display:flex;flex-direction:column;gap:5px}
html.z28-website-mode .dt-feature-card span{color:#8490a0;font-size:10px}
html.z28-website-mode .dt-feature-card strong{color:#29364a;font-size:20px;font-weight:720}
html.z28-website-mode .dt-feature-card small{color:#929cab;font-size:10px}
html.z28-website-mode .dt-two-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
html.z28-website-mode .dt-two-cards .dt-feature-card{max-width:none}
html.z28-website-mode .dt-content-panel{max-width:100%;padding:18px}
html.z28-website-mode .dt-content-panel header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
html.z28-website-mode .dt-content-panel header b{display:block;color:#35425a;font-size:12px}
html.z28-website-mode .dt-content-panel header small{display:block;margin-top:4px;color:#929cab;font-size:9px}
html.z28-website-mode .dt-content-panel kbd{padding:5px 7px;border:1px solid #e7eaf1;border-radius:5px;background:#f8f9fc;color:#8b96a5;font:9px ui-monospace,monospace}
html.z28-website-mode .dt-row{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:12px 0;border-top:1px solid #f0f2f6}
html.z28-website-mode .dt-row>div{display:flex;min-width:0;flex:1;flex-direction:column;gap:5px}
html.z28-website-mode .dt-row b{color:#46536a;font-size:10px;font-weight:650}
html.z28-website-mode .dt-row span{color:#8792a1;font-size:9px;line-height:1.5;overflow-wrap:anywhere}
html.z28-website-mode .dt-row>small{flex:0 0 auto;color:#a0a9b5;font-size:8px}
html.z28-website-mode .dt-empty{padding:22px 8px;color:#98a2b0;font-size:10px;text-align:center}
html.z28-website-mode #dt-command{width:100%;height:42px;padding:0 12px;border:1px solid #e2e7ef;border-radius:7px;background:#fbfcfe;color:#40506a;font-size:11px;outline:none}
html.z28-website-mode #dt-command:focus{border-color:#aab4ed;box-shadow:0 0 0 3px #6574dc14}
html.z28-website-mode #dt-command-results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:11px}
html.z28-website-mode #dt-command-results button{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;border:1px solid #edf0f5;border-radius:7px;background:#fff;color:#53617a;font-size:10px;text-align:left;cursor:pointer}
html.z28-website-mode #dt-command-results button:hover{border-color:#d7dcf6;background:#f8f9ff}
html.z28-website-mode #dt-command-results button small{color:#9aa4b1;font-size:9px}
html.z28-website-mode #dt-clocks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
html.z28-website-mode .dt-clock{display:flex;min-width:0;flex-direction:column;gap:5px;padding:13px;border:1px solid #edf0f5;border-radius:8px;background:#fbfcfe}
html.z28-website-mode .dt-clock small,html.z28-website-mode .dt-clock span{color:#8b96a5;font-size:9px}
html.z28-website-mode .dt-clock b{color:#2c3951;font-size:20px;font-variant-numeric:tabular-nums}
html.z28-website-mode .dt-convert{margin-top:18px;padding-top:16px;border-top:1px solid #edf0f5}
html.z28-website-mode .dt-convert>b{display:block;margin-bottom:11px;color:#43516a;font-size:11px}
html.z28-website-mode .dt-convert>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
html.z28-website-mode .dt-convert label{display:flex;min-width:0;flex-direction:column;gap:6px;color:#8490a0;font-size:9px}
html.z28-website-mode .dt-convert select,html.z28-website-mode .dt-convert input{width:100%;height:38px;min-width:0;padding:0 9px;border:1px solid #e1e6ef;border-radius:6px;background:#fff;color:#46536a;font:inherit;font-size:10px}
html.z28-website-mode #dt-result{display:block;margin-top:12px;padding:12px;border-radius:7px;background:#f5f6ff;color:#5968c9;font-size:11px;font-weight:650;line-height:1.5}
@media(max-width:1050px){html.z28-website-mode #dt-clocks{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:800px){html.z28-website-mode .admin-sidebar{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}html.z28-website-mode .admin-nav{max-height:260px!important}html.z28-website-mode .dt-two-cards{grid-template-columns:1fr}}
@media(max-width:560px){html.z28-website-mode .dt-two-cards{grid-template-columns:1fr}html.z28-website-mode #dt-clocks{grid-template-columns:repeat(2,minmax(0,1fr))}html.z28-website-mode .dt-convert>div{grid-template-columns:1fr 1fr}html.z28-website-mode #dt-command-results{grid-template-columns:1fr}}

/* Z28 signature identity — obsidian graphite, brushed titanium and restrained silver. */
html.z28-website-mode{
 color-scheme:dark!important;
 --z28-bg:#080b10;
 --z28-panel:#111720;
 --z28-panel-raised:#151d27;
 --z28-panel-inset:#0c121a;
 --z28-border:#293442;
 --z28-border-soft:#202a36;
 --z28-text:#d8dee6;
 --z28-muted:#8d99a8;
 --z28-silver:#b8c2ce;
 --z28-silver-bright:#e0e5eb;
 --z28-silver-dim:#738091;
 --z28-signal:#91a4b8;
 --line:#293442!important;
 --ink:#d8dee6!important;
 --muted:#8d99a8!important;
 background:#080b10!important;
}
html.z28-website-mode body{
 background:
  radial-gradient(ellipse at 50% -18%,rgba(170,185,202,.085),transparent 44%),
  radial-gradient(ellipse at 100% 42%,rgba(102,119,139,.045),transparent 36%),
  linear-gradient(180deg,#0b0f15 0%,#080b10 52%,#070a0e 100%)!important;
 color:var(--z28-text)!important;
}
html.z28-website-mode body:before{
 display:block!important;position:fixed!important;inset:0!important;z-index:-1!important;pointer-events:none!important;content:""!important;
 background-image:linear-gradient(rgba(190,202,216,.018) 1px,transparent 1px),linear-gradient(90deg,rgba(190,202,216,.018) 1px,transparent 1px)!important;
 background-size:42px 42px!important;opacity:.28!important;
}
html.z28-website-mode #app{color:var(--z28-text)!important}
html.z28-website-mode #notice{
 border:1px solid #354252!important;background:#151d27!important;color:#cbd4df!important;
 box-shadow:0 10px 26px rgba(0,0,0,.22)!important;
}
html.z28-website-mode #admin-shell{gap:18px!important}
html.z28-website-mode .admin-sidebar{
 background:linear-gradient(165deg,#121922 0%,#0d131b 56%,#0a1017 100%)!important;
 border:1px solid #303b48!important;border-radius:12px!important;
 box-shadow:0 18px 44px rgba(0,0,0,.32),inset 0 1px 0 rgba(221,230,240,.055)!important;
}
html.z28-website-mode .admin-brand{border-bottom-color:#2a3440!important}
html.z28-website-mode .admin-brand-mark{
 border:1px solid #8b98a7!important;border-radius:9px!important;
 background:linear-gradient(145deg,#d4dbe3 0%,#929daa 28%,#3a4654 52%,#aab4c0 76%,#596574 100%)!important;
 color:#10151c!important;font-weight:900!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.72),0 5px 14px rgba(0,0,0,.38)!important;
 text-shadow:0 1px 0 rgba(255,255,255,.42)!important;
}
html.z28-website-mode .admin-brand-title{color:#dce2e9!important;letter-spacing:.015em!important}
html.z28-website-mode .admin-brand-sub{color:#8793a2!important}
html.z28-website-mode .admin-nav-label{color:#738091!important}
html.z28-website-mode .website-nav-group-title{color:#758395!important}
html.z28-website-mode .admin-nav-item{
 color:#9aa6b5!important;background:transparent!important;border-color:transparent!important;
}
html.z28-website-mode .admin-nav-item:hover{
 color:#e0e6ed!important;background:linear-gradient(90deg,rgba(159,174,191,.11),rgba(159,174,191,.035))!important;
 border-color:#35414f!important;
}
html.z28-website-mode .admin-nav-item.active{
 color:#edf1f5!important;
 border-color:#475464!important;
 background:linear-gradient(105deg,rgba(176,190,206,.18),rgba(126,141,158,.075))!important;
 box-shadow:inset 2px 0 0 #b7c1cd,0 4px 14px rgba(0,0,0,.16)!important;
}
html.z28-website-mode .website-page-mark{background:#637181!important}
html.z28-website-mode .website-page-link.active .website-page-mark{background:#d0d8e1!important;box-shadow:0 0 0 3px rgba(184,196,210,.10)!important}
html.z28-website-mode .website-nav-group:nth-child(2){
 background:linear-gradient(145deg,rgba(185,198,213,.10),rgba(70,84,101,.045))!important;
 border-color:#465362!important;
}
html.z28-website-mode .website-nav-group:nth-child(2) .website-nav-group-title{color:#c2ccd7!important}
html.z28-website-mode .website-nav-group:nth-child(2) .admin-nav-item.active{
 background:linear-gradient(105deg,rgba(185,198,212,.20),rgba(97,113,132,.09))!important;
 border-color:#596676!important;color:#f0f3f7!important;
}
html.z28-website-mode .admin-sidebar-footer{border-top-color:#2a3440!important}
html.z28-website-mode .admin-secure-line{color:#b2bdc9!important}
html.z28-website-mode .admin-secure-dot{background:#9eacba!important;box-shadow:0 0 9px rgba(164,181,198,.35)!important}
html.z28-website-mode .admin-role-caption{color:#788697!important}

/* Main title bar and Z28 metallic command banner. */
html.z28-website-mode .admin-header{
 border:1px solid #303b48!important;border-radius:11px!important;
 background:linear-gradient(115deg,#141b24 0%,#101720 58%,#121a24 100%)!important;
 box-shadow:0 12px 30px rgba(0,0,0,.22),inset 0 1px 0 rgba(226,234,242,.045)!important;
}
html.z28-website-mode .admin-eyebrow{color:#929eac!important;letter-spacing:.14em!important}
html.z28-website-mode .admin-heading{color:#e0e5eb!important;text-shadow:0 2px 14px rgba(0,0,0,.35)!important}
html.z28-website-mode .admin-heading-sub{color:#8c98a7!important}
html.z28-website-mode .admin-session{
 border-color:#303b48!important;background:#0c121a!important;
}
html.z28-website-mode .admin-avatar{
 border:1px solid #637182!important;
 background:linear-gradient(145deg,#c1cad4,#647181 55%,#303a46)!important;
 color:#10151c!important;
}
html.z28-website-mode .admin-session-name{color:#dce2e9!important}
html.z28-website-mode .admin-session-role{color:#8491a0!important}
html.z28-website-mode .admin-notification-button,
html.z28-website-mode .admin-refresh,
html.z28-website-mode .z28-website-logout{
 border:1px solid #3a4654!important;background:linear-gradient(180deg,#202a35,#141c25)!important;
 color:#c5ced8!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 3px 8px rgba(0,0,0,.18)!important;
}
html.z28-website-mode .admin-notification-button:hover,
html.z28-website-mode .admin-refresh:hover,
html.z28-website-mode .z28-website-logout:hover{
 border-color:#7c8998!important;background:linear-gradient(180deg,#303c49,#1a2430)!important;color:#f0f3f7!important;
}
html.z28-website-mode .admin-notification-badge{background:#aeb9c6!important;color:#111820!important}
html.z28-website-mode .admin-notification-panel{
 border:1px solid #3a4654!important;background:#111922!important;
 box-shadow:0 22px 55px rgba(0,0,0,.52)!important;color:#d8dee6!important;
}
html.z28-website-mode .admin-notification-title{color:#e0e6ed!important}
html.z28-website-mode .admin-notification-sub{color:#8e9aaa!important}
html.z28-website-mode .admin-notification-item{border-top-color:#2b3541!important}
html.z28-website-mode .admin-notification-item-title{color:#cbd4de!important}
html.z28-website-mode .admin-notification-message{color:#98a5b4!important}
html.z28-website-mode .admin-notification-time{color:#778596!important}
html.z28-website-mode .admin-notification-empty{color:#8d99a8!important}
html.z28-website-mode .z28-command-hero{
 border:1px solid #465361!important;border-radius:13px!important;
 background:
  radial-gradient(ellipse at 82% 50%,rgba(177,191,207,.10),transparent 32%),
  linear-gradient(112deg,#171f29 0%,#111922 48%,#0b1118 100%)!important;
 box-shadow:0 18px 42px rgba(0,0,0,.34),inset 0 1px 0 rgba(231,238,245,.09)!important;
 color:#e1e6ec!important;
}
html.z28-website-mode .z28-command-grid{
 opacity:.22!important;background-image:linear-gradient(rgba(181,194,208,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(181,194,208,.09) 1px,transparent 1px)!important;
}
html.z28-website-mode .z28-command-overline{color:#aab5c1!important}
html.z28-website-mode .z28-command-pulse{background:#c1cbd6!important;box-shadow:0 0 0 4px rgba(190,202,214,.10),0 0 12px rgba(200,211,222,.30)!important}
html.z28-website-mode .z28-command-title{color:#e5e9ee!important}
html.z28-website-mode .z28-command-title span{color:#aeb9c6!important}
html.z28-website-mode .z28-command-description{color:#98a5b4!important}
html.z28-website-mode .z28-command-tags span{border-color:#3b4755!important;background:#171f29!important;color:#aeb9c6!important}
html.z28-website-mode .z28-command-visual{border-left-color:#35414e!important;background:radial-gradient(ellipse at center,rgba(182,196,210,.11),transparent 70%)!important}
html.z28-website-mode .z28-command-emblem{
 border-color:rgba(205,215,226,.58)!important;
 background:radial-gradient(circle,rgba(194,205,217,.19),rgba(19,27,37,.22) 72%)!important;
 box-shadow:0 0 12px rgba(192,205,218,.20),0 0 35px rgba(159,175,193,.11),inset 0 0 24px rgba(210,220,230,.10)!important;
}
html.z28-website-mode .z28-command-emblem span{color:#d8e0e8!important;text-shadow:0 0 14px rgba(194,207,220,.22)!important}
html.z28-website-mode .z28-command-emblem:before,html.z28-website-mode .z28-command-emblem:after{border-color:rgba(194,206,219,.30)!important}
html.z28-website-mode .z28-command-emblem i{background:#c2ccd7!important;box-shadow:0 0 12px rgba(198,210,222,.45)!important}
html.z28-website-mode .z28-command-orbit{border-color:rgba(188,201,214,.20)!important}
html.z28-website-mode .z28-command-orbit.orbit-b{border-color:rgba(188,201,214,.12)!important}
html.z28-website-mode .z28-command-scan{background:linear-gradient(90deg,transparent,rgba(192,205,218,.10),transparent)!important}
html.z28-website-mode .z28-command-bars i{background:linear-gradient(180deg,#c4ced9,#647282)!important}
html.z28-website-mode .z28-command-visual-label{color:rgba(195,207,219,.50)!important}

/* Shared surface, typography, form controls and data tables. */
html.z28-website-mode .admin-section{color:#cbd4de!important}
html.z28-website-mode .admin-section h1,
html.z28-website-mode .admin-section h2,
html.z28-website-mode .admin-section h3,
html.z28-website-mode .admin-section h4,
html.z28-website-mode .admin-panel-title{color:#d9e0e7!important}
html.z28-website-mode .admin-section p,
html.z28-website-mode .admin-section label,
html.z28-website-mode .admin-section small,
html.z28-website-mode .admin-panel-sub{color:#8996a5!important}
html.z28-website-mode .admin-kpi,
html.z28-website-mode .admin-panel{
 border:1px solid #2b3643!important;border-radius:10px!important;
 background:linear-gradient(150deg,#151d27 0%,#111821 72%,#0f161f 100%)!important;
 box-shadow:0 9px 24px rgba(0,0,0,.20),inset 0 1px 0 rgba(222,231,240,.035)!important;
}
html.z28-website-mode .admin-kpi{min-height:116px!important}
html.z28-website-mode .admin-kpi-icon{
 border-color:#3a4654!important;background:linear-gradient(145deg,#283442,#18212c)!important;color:#c0cad5!important;
}
html.z28-website-mode .admin-kpi-label{color:#96a2b0!important}
html.z28-website-mode .admin-kpi-value{color:#e0e6ec!important}
html.z28-website-mode .admin-kpi-note{color:#8592a1!important}
html.z28-website-mode .admin-panel-head{border-bottom-color:#2b3541!important}
html.z28-website-mode input,
html.z28-website-mode select,
html.z28-website-mode textarea,
html.z28-website-mode .dt-convert input,
html.z28-website-mode .dt-convert select{
 border:1px solid #394655!important;border-radius:7px!important;
 background:#0b121a!important;color:#d7dee6!important;
 box-shadow:inset 0 1px 2px rgba(0,0,0,.24)!important;
 color-scheme:dark!important;
}
html.z28-website-mode input::placeholder,
html.z28-website-mode textarea::placeholder{color:#697787!important;opacity:1!important}
html.z28-website-mode input:focus,
html.z28-website-mode select:focus,
html.z28-website-mode textarea:focus{
 border-color:#8492a2!important;outline:none!important;
 box-shadow:0 0 0 3px rgba(163,178,194,.10),inset 0 1px 2px rgba(0,0,0,.24)!important;
}
html.z28-website-mode option{background:#121a24!important;color:#d7dee6!important}
html.z28-website-mode button{
 color:#c6cfda!important;
}
html.z28-website-mode .admin-section button:not(.admin-save):not(.save):not(.refresh){
 color:#c2ccd7!important;
}
html.z28-website-mode button:focus-visible{outline:2px solid #a8b5c3!important;outline-offset:2px!important}
html.z28-website-mode .admin-save,
html.z28-website-mode button.save,
html.z28-website-mode button.refresh,
html.z28-website-mode .dt-page-actions button,
html.z28-website-mode .dt-content-panel header button,
html.z28-website-mode .z28-dt-head button{
 border:1px solid #687686!important;border-radius:7px!important;
 background:linear-gradient(180deg,#697786 0%,#414e5d 48%,#293542 100%)!important;
 color:#f0f3f6!important;font-weight:650!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.26),0 4px 10px rgba(0,0,0,.24)!important;
}
html.z28-website-mode .admin-save:hover,
html.z28-website-mode button.save:hover,
html.z28-website-mode button.refresh:hover,
html.z28-website-mode .dt-page-actions button:hover,
html.z28-website-mode .dt-content-panel header button:hover{
 background:linear-gradient(180deg,#83909e,#4e5c6a)!important;border-color:#a7b2bf!important;
}
html.z28-website-mode table{background:#111821!important;border-color:#2d3845!important}
html.z28-website-mode thead{background:#18212b!important}
html.z28-website-mode th{background:#1a2430!important;color:#9daab9!important;border-bottom:1px solid #35414e!important}
html.z28-website-mode td{background:#111821!important;color:#c0cad5!important;border-bottom:1px solid #26313d!important}
html.z28-website-mode tr:nth-child(even) td{background:#141d27!important}
html.z28-website-mode tr:hover td{background:#1b2632!important}
html.z28-website-mode .notice{border:1px solid #344150!important;background:#141d27!important;color:#d0d8e1!important}
html.z28-website-mode .notice.error{border-color:#75434a!important;background:#26191d!important;color:#e5b7bc!important}
html.z28-website-mode .notice.success{border-color:#476858!important;background:#17251f!important;color:#b7d2c1!important}

/* Focused developer tools pages use the same low-glare titanium surfaces. */
html.z28-website-mode .dt-page-intro{border-bottom-color:#2b3541!important}
html.z28-website-mode .dt-page-intro small{color:#b0bbc7!important}
html.z28-website-mode .dt-page-intro h2{color:#e0e6ec!important}
html.z28-website-mode .dt-page-intro p{color:#8d99a8!important}
html.z28-website-mode .dt-stat-card,
html.z28-website-mode .dt-feature-card,
html.z28-website-mode .dt-content-panel{
 border:1px solid #303c49!important;border-radius:10px!important;
 background:linear-gradient(155deg,#171f29,#111821 72%,#0e151d)!important;
 box-shadow:0 10px 28px rgba(0,0,0,.22),inset 0 1px 0 rgba(225,233,241,.035)!important;
 color:#d1d9e2!important;
}
html.z28-website-mode .dt-stat-top{color:#a3afbd!important}
html.z28-website-mode .dt-live-pill{border:1px solid #465565!important;background:#202b37!important;color:#c2ccd6!important}
html.z28-website-mode .dt-stat-card strong{color:#e4e9ee!important}
html.z28-website-mode .dt-stat-card p,
html.z28-website-mode .dt-stat-card>small{color:#8794a3!important}
html.z28-website-mode .dt-bar{background:#293542!important}
html.z28-website-mode .dt-bar i{background:linear-gradient(90deg,#8f9dad,#c1cbd5)!important}
html.z28-website-mode .dt-feature-icon{border-color:#465361!important;background:linear-gradient(145deg,#313e4c,#1a2530)!important;color:#d3dce5!important}
html.z28-website-mode .dt-feature-card span,
html.z28-website-mode .dt-feature-card small{color:#8f9cab!important}
html.z28-website-mode .dt-feature-card strong{color:#e0e6ec!important}
html.z28-website-mode .dt-content-panel header b{color:#d8e0e8!important}
html.z28-website-mode .dt-content-panel header small{color:#8592a1!important}
html.z28-website-mode .dt-content-panel kbd{border-color:#3a4654!important;background:#202a35!important;color:#acb8c5!important}
html.z28-website-mode .dt-row{border-top-color:#2b3541!important}
html.z28-website-mode .dt-row b{color:#d0d8e1!important}
html.z28-website-mode .dt-row span{color:#97a3b1!important}
html.z28-website-mode .dt-row>small{color:#7f8c9b!important}
html.z28-website-mode .dt-empty{color:#8794a3!important}
html.z28-website-mode #dt-command{border-color:#3a4654!important;background:#0b121a!important;color:#d7dee6!important}
html.z28-website-mode #dt-command-results button{
 border:1px solid #34404d!important;background:linear-gradient(145deg,#19222c,#111821)!important;color:#cbd4de!important;
}
html.z28-website-mode #dt-command-results button:hover{border-color:#738193!important;background:#222d39!important}
html.z28-website-mode #dt-command-results button small{color:#8592a1!important}
html.z28-website-mode .dt-clock{border-color:#35414e!important;background:linear-gradient(145deg,#1b2530,#121a23)!important}
html.z28-website-mode .dt-clock small,
html.z28-website-mode .dt-clock span{color:#8f9baa!important}
html.z28-website-mode .dt-clock b{color:#e0e6ec!important}

/* Live analogue timezone clocks — brushed titanium face and precision hands. */
html.z28-website-mode #dt-clocks{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:12px!important}
html.z28-website-mode .dt-clock{
 align-items:center!important;gap:9px!important;padding:15px 10px 13px!important;
 border:1px solid #35414e!important;border-radius:11px!important;
 background:linear-gradient(155deg,#1a242f 0%,#131c26 62%,#101720 100%)!important;
 box-shadow:0 8px 20px rgba(0,0,0,.20),inset 0 1px 0 rgba(225,234,243,.055)!important;
}
html.z28-website-mode .dt-clock-heading{display:flex!important;width:100%!important;align-items:center!important;justify-content:space-between!important;gap:6px!important}
html.z28-website-mode .dt-clock-heading small{color:#d2dae3!important;font-size:10px!important;font-weight:680!important;letter-spacing:.015em!important}
html.z28-website-mode .dt-clock-heading span{color:#8290a0!important;font-size:8px!important;white-space:nowrap!important}
html.z28-website-mode .dt-clock-face{
 position:relative!important;width:clamp(82px,8vw,104px)!important;aspect-ratio:1!important;flex:0 0 auto!important;
 border:1px solid #697787!important;border-radius:50%!important;overflow:hidden!important;
 background:radial-gradient(circle at 36% 28%,#293644 0%,#17212c 43%,#0d141c 100%)!important;
 box-shadow:inset 0 1px 2px rgba(255,255,255,.12),inset 0 -5px 13px rgba(0,0,0,.48),0 4px 14px rgba(0,0,0,.24),0 0 0 4px rgba(171,185,201,.035)!important;
}
html.z28-website-mode .dt-clock-dial{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;overflow:visible!important}
html.z28-website-mode .dt-clock-ring{fill:none!important;stroke:rgba(193,204,216,.27)!important;stroke-width:1!important}
html.z28-website-mode .dt-clock-major-ticks{fill:none!important;stroke:#aebbc8!important;stroke-width:2.1!important;stroke-linecap:round!important;opacity:.78!important}
html.z28-website-mode .dt-clock-pin-ring{fill:#d1d9e2!important;stroke:#778595!important;stroke-width:1!important}
html.z28-website-mode .dt-clock-hand{position:absolute!important;z-index:2!important;left:50%!important;bottom:50%!important;display:block!important;width:2px!important;border-radius:3px!important;transform-origin:50% 100%!important;pointer-events:none!important}
html.z28-website-mode .dt-clock-hour{height:25%!important;background:linear-gradient(180deg,#e0e6ec,#9eabb9)!important;box-shadow:0 0 4px rgba(209,220,231,.16)!important}
html.z28-website-mode .dt-clock-minute{height:35%!important;width:1.7px!important;background:linear-gradient(180deg,#e2e8ee,#aab6c3)!important}
html.z28-website-mode .dt-clock-second{height:39%!important;width:1px!important;background:#a6b6c7!important;opacity:.9!important}
html.z28-website-mode .dt-clock-hub{position:absolute!important;z-index:4!important;left:50%!important;top:50%!important;width:7px!important;height:7px!important;border:1px solid #d9e0e7!important;border-radius:50%!important;background:#7d8b9b!important;transform:translate(-50%,-50%)!important;box-shadow:0 0 6px rgba(213,223,233,.25)!important}
html.z28-website-mode .dt-clock-digital{color:#e2e7ed!important;font-size:17px!important;font-weight:720!important;font-variant-numeric:tabular-nums!important;letter-spacing:.035em!important}
html.z28-website-mode .dt-clock-date{color:#8996a5!important;font-size:8px!important;letter-spacing:.03em!important}
@media(max-width:1050px){html.z28-website-mode #dt-clocks{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
@media(max-width:650px){html.z28-website-mode #dt-clocks{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(prefers-reduced-motion:reduce){html.z28-website-mode .dt-clock-hand{transition:none!important}}
html.z28-website-mode .dt-convert{border-top-color:#303b47!important}
html.z28-website-mode .dt-convert>b{color:#cbd4de!important}
html.z28-website-mode .dt-convert label{color:#8d99a8!important}
html.z28-website-mode #dt-result{border:1px solid #3a4654!important;background:#202a35!important;color:#d2dbe4!important}
html.z28-website-mode .dt-note{color:#758394!important}
html.z28-website-mode #admin-devtools{color:#d2dae3!important}
html.z28-website-mode .z28-dt-head,
html.z28-website-mode .z28-dt-grid article,
html.z28-website-mode .z28-dt-panel{
 border-color:#303c49!important;background:linear-gradient(155deg,#171f29,#101720)!important;color:#d0d8e1!important;
}
html.z28-website-mode .z28-dt-head h2,
html.z28-website-mode .z28-dt-panel header b,
html.z28-website-mode .z28-dt-grid b{color:#dce3ea!important}
html.z28-website-mode .z28-dt-head p,
html.z28-website-mode .z28-dt-grid small,
html.z28-website-mode .z28-dt-panel header small{color:#8a97a6!important}
html.z28-website-mode .z28-dt-head small{color:#b2bdc9!important}
html.z28-website-mode .z28-dt-grid label{color:#9ba8b6!important}
html.z28-website-mode .z28-dt-head button,
html.z28-website-mode .z28-dt-panel header button{
 border-color:#596777!important;background:linear-gradient(180deg,#596777,#303c49)!important;color:#eef2f6!important;
}
html.z28-website-mode .dt-clock{background:#141c25!important}
html.z28-website-mode .website-nav-group:nth-child(2) .admin-nav-item.active{color:#edf1f5!important}
html.z28-website-mode ::selection{background:#aab8c8!important;color:#0b1016!important}
html.z28-website-mode *{scrollbar-color:#465362 #111821!important}
html.z28-website-mode ::-webkit-scrollbar{width:9px;height:9px}
html.z28-website-mode ::-webkit-scrollbar-track{background:#0d131b!important}
html.z28-website-mode ::-webkit-scrollbar-thumb{border:2px solid #0d131b!important;border-radius:12px!important;background:#465362!important}
html.z28-website-mode ::-webkit-scrollbar-thumb:hover{background:#657486!important}
@media(max-width:800px){
 html.z28-website-mode .admin-sidebar{background:linear-gradient(165deg,#121922,#0b1118)!important}
 html.z28-website-mode .admin-header{background:#111821!important}
}
@media(prefers-reduced-motion:reduce){
 html.z28-website-mode .admin-section.admin-folder-visible{animation:none!important}
}
@media(max-width:900px){html.z28-website-mode .z28-dt-grid{grid-template-columns:repeat(2,1fr)}html.z28-website-mode #dt-clocks{grid-template-columns:repeat(3,1fr)}}
@media(max-width:650px){html.z28-website-mode .z28-dt-cols{grid-template-columns:1fr}html.z28-website-mode .z28-dt-head{align-items:flex-start;flex-direction:column}html.z28-website-mode #dt-clocks{grid-template-columns:repeat(2,1fr)}html.z28-website-mode .dt-convert>div{grid-template-columns:1fr 1fr}html.z28-website-mode #dt-command-results{grid-template-columns:1fr 1fr}}

/* Z28 Photo Document Editor — standalone website only. */
html.z28-website-mode .dt-photo-topline{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 13px;color:#8995a3;font-size:10px}
html.z28-website-mode .dt-photo-local{display:inline-flex;align-items:center;gap:8px;color:#b6c1cc;font-size:9px;font-weight:750;letter-spacing:.12em}
html.z28-website-mode .dt-photo-local i{width:6px;height:6px;border-radius:50%;background:#9caebd;box-shadow:0 0 9px #9caebd66}
html.z28-website-mode .dt-photo-workspace{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(310px,.8fr);gap:14px;align-items:start}
html.z28-website-mode .dt-photo-panel{min-width:0;overflow:hidden;border:1px solid #283442;border-radius:12px;background:linear-gradient(155deg,#131c26,#0d141d);box-shadow:0 12px 30px #0003}
html.z28-website-mode .dt-photo-panel>header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 17px;border-bottom:1px solid #26323f}
html.z28-website-mode .dt-photo-panel>header>div,.dt-photo-text-heading>div,.dt-photo-savebar>div,.dt-photo-output-head>div{display:flex;flex-direction:column;gap:5px}
html.z28-website-mode .dt-photo-panel>header b{color:#e0e6ec;font-size:12px;font-weight:700}
html.z28-website-mode .dt-photo-panel>header small{color:#83909e;font-size:9px}
html.z28-website-mode .dt-photo-tag{padding:5px 8px;border:1px solid #344252;border-radius:5px;color:#a9b6c4;font-size:8px;font-weight:750;letter-spacing:.12em}
html.z28-website-mode .dt-photo-drop{display:flex;min-height:250px;margin:16px;align-items:center;justify-content:center;flex-direction:column;gap:9px;border:1px dashed #526171;border-radius:9px;background:linear-gradient(145deg,#111a24,#0b1118);color:#d5dde5;cursor:pointer;text-align:center;transition:border-color .18s,background .18s}
html.z28-website-mode .dt-photo-drop:hover,html.z28-website-mode .dt-photo-drop.dragover{border-color:#aebdca;background:#182331}
html.z28-website-mode .dt-photo-drop[hidden],html.z28-website-mode .dt-photo-stage[hidden],html.z28-website-mode .dt-photo-output[hidden],html.z28-website-mode [hidden]{display:none!important}
html.z28-website-mode .dt-photo-drop-icon{display:grid;width:42px;height:42px;place-items:center;border:1px solid #475767;border-radius:11px;background:#1b2632;color:#d7e0e8;font-size:25px;line-height:1}
html.z28-website-mode .dt-photo-drop b{font-size:12px}
html.z28-website-mode .dt-photo-drop span{color:#a0acb8;font-size:10px}
html.z28-website-mode .dt-photo-drop small{margin-top:4px;color:#6f7e8d;font-size:9px}
html.z28-website-mode .dt-photo-stage{margin:16px;padding:10px;border:1px solid #293644;border-radius:9px;background:#080c11}
html.z28-website-mode #dt-photo-canvas{display:block;width:100%;height:auto;max-height:580px;object-fit:contain;border-radius:4px;touch-action:none;background:#05080c}
html.z28-website-mode .dt-photo-stage-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 2px 0;color:#8794a2;font-size:9px}
html.z28-website-mode .dt-photo-quiet{border:1px solid #364555;border-radius:6px;background:#18222e;color:#b8c3ce;padding:7px 9px;font-size:9px;font-weight:650;cursor:pointer}
html.z28-website-mode .dt-photo-tools{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 12px}
html.z28-website-mode .dt-photo-tool{min-height:31px;padding:0 9px;border:1px solid #344252;border-radius:6px;background:#131d28;color:#aab6c2;font-size:9px;font-weight:650;cursor:pointer}
html.z28-website-mode .dt-photo-tool.active{border-color:#758697;background:#273442;color:#f1f4f7}
html.z28-website-mode .dt-photo-tool:disabled,html.z28-website-mode .dt-photo-primary:disabled{opacity:.42;cursor:not-allowed}
html.z28-website-mode .dt-photo-crop-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px;margin:0 16px 14px;padding-top:10px;border-top:1px solid #26323f;color:#8794a2;font-size:9px}
html.z28-website-mode #dt-photo-apply-crop{padding:7px 10px;border:1px solid #607184;border-radius:6px;background:#293847;color:#edf2f6;font-size:9px;font-weight:700;cursor:pointer}
html.z28-website-mode .dt-photo-ocr-controls{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:9px;align-items:end;padding:15px 16px}
html.z28-website-mode .dt-photo-ocr-controls label{display:flex;min-width:0;flex-direction:column;gap:6px;color:#8e9aa7;font-size:9px}
html.z28-website-mode .dt-photo-ocr-controls select{height:36px;min-width:0;padding:0 9px;border:1px solid #364554;border-radius:6px;background:#0c131b;color:#d5dde5;font-size:10px}
html.z28-website-mode .dt-photo-primary{min-height:36px;padding:0 13px;border:1px solid #8292a2;border-radius:6px;background:linear-gradient(180deg,#d5dde5,#8997a5);color:#111923;font-size:10px;font-weight:800;letter-spacing:.01em;cursor:pointer;box-shadow:0 4px 12px #0003}
html.z28-website-mode .dt-photo-ocr-status{margin:0 16px 14px;padding:10px 11px;border:1px solid #283746;border-radius:6px;background:#0b1219;color:#9aa8b6;font-size:9px;line-height:1.55}
html.z28-website-mode .dt-photo-ocr-status.error{border-color:#654349;color:#e2aeb3}
html.z28-website-mode .dt-photo-text-heading{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 16px 9px;padding-top:13px;border-top:1px solid #293542}
html.z28-website-mode .dt-photo-text-heading b{color:#d6dee6;font-size:10px}
html.z28-website-mode .dt-photo-text-heading small{color:#82909e;font-size:8px;line-height:1.4}
html.z28-website-mode .dt-photo-lines{display:flex;max-height:375px;flex-direction:column;gap:7px;overflow:auto;padding:0 16px 14px}
html.z28-website-mode .dt-photo-line{display:grid;grid-template-columns:25px minmax(0,1fr) 27px;gap:6px;align-items:center}
html.z28-website-mode .dt-photo-line-number{color:#728190;font-size:9px;font-variant-numeric:tabular-nums}
html.z28-website-mode .dt-photo-line-input{width:100%;min-width:0;height:34px;padding:0 9px;border:1px solid #334252;border-radius:5px;background:#0a1118;color:#e0e6ec;font-size:10px;outline:none}
html.z28-website-mode .dt-photo-line-input:focus{border-color:#8495a6;box-shadow:0 0 0 2px #8495a622}
html.z28-website-mode .dt-photo-remove-line{width:27px;height:27px;border:1px solid #3b4651;border-radius:5px;background:#171f28;color:#a6b1bb;font-size:15px;cursor:pointer}
html.z28-website-mode .dt-photo-empty{padding:22px 12px;border:1px dashed #344250;border-radius:7px;color:#748291;font-size:9px;line-height:1.6;text-align:center}
html.z28-website-mode .dt-photo-note{display:flex;flex-direction:column;gap:5px;margin:0 16px 16px;padding:11px 12px;border:1px solid #34414e;border-radius:7px;background:#131c25}
html.z28-website-mode .dt-photo-note b{color:#c4ced8;font-size:9px}
html.z28-website-mode .dt-photo-note span{color:#82909e;font-size:8px;line-height:1.6}
html.z28-website-mode .dt-photo-savebar{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:14px;padding:15px 17px;border:1px solid #2d3a47;border-radius:10px;background:linear-gradient(115deg,#141e28,#0d141c)}
html.z28-website-mode .dt-photo-savebar b{color:#e1e7ed;font-size:11px}
html.z28-website-mode .dt-photo-savebar span{color:#8996a4;font-size:9px;line-height:1.5}
html.z28-website-mode .dt-photo-savebar .dt-photo-primary{min-width:150px}
html.z28-website-mode .dt-photo-output{margin-top:14px;padding:14px;border:1px solid #344252;border-radius:10px;background:#0e151e}
html.z28-website-mode .dt-photo-output-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
html.z28-website-mode .dt-photo-output-head b{color:#e0e6ec;font-size:11px}
html.z28-website-mode .dt-photo-output-head span{color:#8693a1;font-size:9px}
html.z28-website-mode .dt-photo-output-head a{padding:9px 12px;border:1px solid #8797a6;border-radius:6px;background:#c2ccd5;color:#101720;font-size:9px;font-weight:800;text-decoration:none}
html.z28-website-mode .dt-photo-output-image{display:block;width:min(100%,900px);height:auto;margin:0 auto;border:1px solid #364453;border-radius:5px}
html.z28-website-mode .dt-photo-message{display:none;margin-top:10px;padding:10px 12px;border:1px solid #344252;border-radius:6px;background:#121b25;color:#aebbc7;font-size:9px;line-height:1.5}
html.z28-website-mode .dt-photo-message.visible{display:block}
html.z28-website-mode .dt-photo-message.error{border-color:#654349;color:#e2aeb3}
html.z28-website-mode .dt-photo-footnote{margin-top:12px;color:#748291;font-size:9px;line-height:1.6}
@media(max-width:980px){html.z28-website-mode .dt-photo-workspace{grid-template-columns:1fr}}
@media(max-width:650px){
 html.z28-website-mode .dt-photo-topline,html.z28-website-mode .dt-photo-savebar,html.z28-website-mode .dt-photo-output-head{align-items:flex-start;flex-direction:column}
 html.z28-website-mode .dt-photo-savebar .dt-photo-primary{width:100%}
 html.z28-website-mode .dt-photo-drop{min-height:210px}
 html.z28-website-mode .dt-photo-ocr-controls{grid-template-columns:1fr}
 html.z28-website-mode .dt-photo-ocr-controls .dt-photo-primary{width:100%}
 html.z28-website-mode .dt-photo-tools{gap:5px}
 html.z28-website-mode .dt-photo-tool{flex:1 1 auto}
}

/* Z28 Photo & Design Editor — independent text layers, standalone website only. */
html.z28-website-mode .dt-design-topline{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 13px;color:#8f9ba8;font-size:10px}
html.z28-website-mode .dt-design-topline>span:first-child{display:inline-flex;align-items:center;gap:8px;color:#c0cbd5;font-size:9px;font-weight:750;letter-spacing:.12em}
html.z28-website-mode .dt-design-topline i{width:6px;height:6px;border-radius:50%;background:#a9bdcd;box-shadow:0 0 9px #a9bdcd66}
html.z28-website-mode .dt-design-workspace{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(320px,.85fr);gap:14px;align-items:start}
html.z28-website-mode .dt-design-panel{min-width:0;overflow:hidden;border:1px solid #2b3947;border-radius:12px;background:linear-gradient(155deg,#131c26,#0d141d);box-shadow:0 12px 30px #0003}
html.z28-website-mode .dt-design-panel>header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 17px;border-bottom:1px solid #26323f}
html.z28-website-mode .dt-design-panel>header>div{display:flex;flex-direction:column;gap:5px}
html.z28-website-mode .dt-design-panel>header b{color:#e0e6ec;font-size:12px}
html.z28-website-mode .dt-design-panel>header small{color:#83909e;font-size:9px}
html.z28-website-mode .dt-design-tag{padding:5px 8px;border:1px solid #344252;border-radius:5px;color:#a9b6c4;font-size:8px;font-weight:750;letter-spacing:.12em}
html.z28-website-mode .dt-design-drop{display:flex;min-height:245px;margin:16px;align-items:center;justify-content:center;flex-direction:column;gap:9px;border:1px dashed #526171;border-radius:9px;background:linear-gradient(145deg,#111a24,#0b1118);color:#d5dde5;cursor:pointer;text-align:center}
html.z28-website-mode .dt-design-drop:hover,html.z28-website-mode .dt-design-drop.dragover{border-color:#aebdca;background:#182331}
html.z28-website-mode .dt-design-drop[hidden],html.z28-website-mode .dt-design-stage[hidden],html.z28-website-mode .dt-design-output[hidden],html.z28-website-mode [hidden]{display:none!important}
html.z28-website-mode .dt-design-drop-icon{display:grid;width:42px;height:42px;place-items:center;border:1px solid #475767;border-radius:11px;background:#1b2632;color:#d7e0e8;font-size:25px}
html.z28-website-mode .dt-design-drop b{font-size:12px}
html.z28-website-mode .dt-design-drop span{color:#a0acb8;font-size:10px}
html.z28-website-mode .dt-design-drop small{color:#6f7e8d;font-size:9px}
html.z28-website-mode .dt-design-stage{margin:16px;padding:10px;border:1px solid #293644;border-radius:9px;background:#080c11}
html.z28-website-mode #dt-design-canvas{display:block;width:100%;height:auto;max-height:620px;object-fit:contain;border-radius:4px;background:#05080c;touch-action:none;cursor:move}
html.z28-website-mode .dt-design-stage-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 2px 0;color:#8794a2;font-size:9px}
html.z28-website-mode .dt-design-stage-foot button,html.z28-website-mode .dt-design-control-actions button{padding:7px 9px;border:1px solid #364555;border-radius:6px;background:#18222e;color:#b8c3ce;font-size:9px;cursor:pointer}
html.z28-website-mode .dt-design-canvas-actions{display:flex;align-items:center;gap:10px;margin:0 16px 14px;padding-top:12px;border-top:1px solid #26323f}
html.z28-website-mode .dt-design-canvas-actions button{min-height:34px;padding:0 12px;border:1px solid #8292a2;border-radius:6px;background:linear-gradient(180deg,#d5dde5,#8997a5);color:#111923;font-size:9px;font-weight:800;cursor:pointer}
html.z28-website-mode .dt-design-canvas-actions button:disabled{opacity:.45;cursor:not-allowed}
html.z28-website-mode .dt-design-canvas-actions span{color:#82909e;font-size:9px}
html.z28-website-mode .dt-design-control-body{display:flex;flex-direction:column;gap:12px;padding:15px 16px}
html.z28-website-mode .dt-design-field{display:flex;min-width:0;flex-direction:column;gap:6px;color:#93a0ad;font-size:9px}
html.z28-website-mode .dt-design-field input:not([type=color]),html.z28-website-mode .dt-design-field select,html.z28-website-mode .dt-design-field textarea{width:100%;min-width:0;min-height:36px;padding:8px 9px;border:1px solid #364554;border-radius:6px;background:#0b121a;color:#e0e6ec;font:inherit;font-size:10px;outline:none}
html.z28-website-mode .dt-design-field textarea{resize:vertical;line-height:1.5}
html.z28-website-mode .dt-design-field input:focus,html.z28-website-mode .dt-design-field select:focus,html.z28-website-mode .dt-design-field textarea:focus{border-color:#8294a5;box-shadow:0 0 0 2px #8294a522}
html.z28-website-mode .dt-design-field input[type=color]{width:100%;height:36px;padding:3px;border:1px solid #364554;border-radius:6px;background:#0b121a}
html.z28-website-mode .dt-design-field :disabled{opacity:.48}
html.z28-website-mode .dt-design-control-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
html.z28-website-mode .dt-design-primary{min-height:36px;padding:0 13px;border:1px solid #8292a2;border-radius:6px;background:linear-gradient(180deg,#d5dde5,#8997a5);color:#111923;font-size:10px;font-weight:800;cursor:pointer;box-shadow:0 4px 12px #0003}
html.z28-website-mode .dt-design-primary:disabled{opacity:.45;cursor:not-allowed}
html.z28-website-mode .dt-design-control-actions{display:flex;justify-content:flex-end}
html.z28-website-mode .dt-design-control-actions button:disabled{opacity:.45;cursor:not-allowed}
html.z28-website-mode .dt-design-help{margin:0;padding:10px 11px;border:1px solid #334150;border-radius:7px;background:#111a23;color:#8493a1;font-size:9px;line-height:1.6}
html.z28-website-mode .dt-design-message{display:none;margin:0 16px 14px;padding:10px 11px;border:1px solid #344252;border-radius:6px;background:#121b25;color:#aebbc7;font-size:9px;line-height:1.5}
html.z28-website-mode .dt-design-message.visible{display:block}
html.z28-website-mode .dt-design-message.error{border-color:#654349;color:#e2aeb3}
html.z28-website-mode .dt-design-savebar{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:14px;padding:15px 17px;border:1px solid #2d3a47;border-radius:10px;background:linear-gradient(115deg,#141e28,#0d141c)}
html.z28-website-mode .dt-design-savebar>div{display:flex;flex-direction:column;gap:5px}
html.z28-website-mode .dt-design-savebar b{color:#e1e7ed;font-size:11px}
html.z28-website-mode .dt-design-savebar span{color:#8996a4;font-size:9px;line-height:1.5}
html.z28-website-mode .dt-design-output{margin-top:14px;padding:14px;border:1px solid #344252;border-radius:10px;background:#0e151e}
html.z28-website-mode .dt-design-output-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
html.z28-website-mode .dt-design-output-head>div{display:flex;flex-direction:column;gap:5px}
html.z28-website-mode .dt-design-output-head b{color:#e0e6ec;font-size:11px}
html.z28-website-mode .dt-design-output-head span{color:#8693a1;font-size:9px}
html.z28-website-mode .dt-design-output-head a{padding:9px 12px;border:1px solid #8797a6;border-radius:6px;background:#c2ccd5;color:#101720;font-size:9px;font-weight:800;text-decoration:none}
html.z28-website-mode .dt-design-output-image{display:block;width:min(100%,900px);height:auto;margin:0 auto;border:1px solid #364453;border-radius:5px}
html.z28-website-mode .dt-design-footnote{margin-top:12px;color:#748291;font-size:9px;line-height:1.6}
@media(max-width:980px){html.z28-website-mode .dt-design-workspace{grid-template-columns:1fr}}
@media(max-width:650px){html.z28-website-mode .dt-design-topline,html.z28-website-mode .dt-design-savebar,html.z28-website-mode .dt-design-output-head{align-items:flex-start;flex-direction:column}html.z28-website-mode .dt-design-savebar .dt-design-primary{width:100%}html.z28-website-mode .dt-design-drop{min-height:210px}html.z28-website-mode .dt-design-control-grid{grid-template-columns:1fr 1fr}}


/* GIF Maker — compact Imgflip-inspired workflow, branded for Z28. */
html.z28-website-mode #dt-page-gif-maker{max-width:1180px}
html.z28-website-mode .dt-gif-mode-tabs{display:flex;gap:4px;margin:0 0 13px;border-bottom:1px solid #35414d}
html.z28-website-mode .dt-gif-mode-tabs button{padding:10px 17px;border:1px solid transparent;border-bottom:0;border-radius:6px 6px 0 0;background:transparent;color:#8f9ba8;font-size:11px;font-weight:650;cursor:pointer}
html.z28-website-mode .dt-gif-mode-tabs button.active{border-color:#3a4653;background:#17212b;color:#edf1f5}
html.z28-website-mode .dt-gif-media-row{display:block;margin:0 0 13px;padding:10px 12px;border:1px solid #2b3947;border-radius:7px;background:#111923}
html.z28-website-mode .dt-gif-media-source{display:flex;align-items:center;gap:12px;min-height:40px}
html.z28-website-mode .dt-gif-media-source[hidden]{display:none!important}
html.z28-website-mode .dt-gif-media-source>span{color:#91a0ae;font-size:9px}
html.z28-website-mode .dt-gif-upload-button{padding:8px 13px;border:1px solid #697989;border-radius:5px;background:#c4ced8;color:#121a22;font-size:10px;font-weight:750;cursor:pointer;white-space:nowrap}
html.z28-website-mode .dt-gif-editor-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(350px,.9fr);gap:14px;align-items:start}
html.z28-website-mode .dt-gif-preview-column,html.z28-website-mode .dt-gif-control-column{min-width:0;border:1px solid #2b3947;border-radius:8px;background:#111923;overflow:hidden}
html.z28-website-mode .dt-gif-preview-head{display:flex;justify-content:space-between;align-items:center;padding:11px 13px;border-bottom:1px solid #2a3744}
html.z28-website-mode .dt-gif-preview-head>div{display:flex;align-items:center;gap:10px}
html.z28-website-mode .dt-gif-preview-head b{color:#e2e7ed;font-size:11px}
html.z28-website-mode .dt-gif-preview-head span{color:#8998a7;font-size:9px}
html.z28-website-mode .dt-gif-preview-state{font-size:8px!important;font-weight:750;letter-spacing:.11em}
html.z28-website-mode .dt-gif-canvas-wrap{position:relative;display:grid;min-height:280px;place-items:center;padding:12px;background:#080c11}
html.z28-website-mode .dt-gif-canvas-wrap canvas{display:block;width:100%;max-height:520px;object-fit:contain;touch-action:none;background:#101318;border:1px solid #2b3947}
html.z28-website-mode .dt-gif-empty{display:flex;min-height:250px;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center}
html.z28-website-mode .dt-gif-empty b{color:#dce3ea;font-size:12px}
html.z28-website-mode .dt-gif-empty span{color:#8998a6;font-size:10px}
html.z28-website-mode .dt-gif-image-drop{position:absolute;inset:10px;display:grid;place-items:center;border:1px dashed #697989;border-radius:6px;background:#131e29e8;color:#e0e7ee;font-size:11px;pointer-events:none}
html.z28-website-mode .dt-gif-image-drop[hidden],html.z28-website-mode #dt-gif-canvas[hidden],html.z28-website-mode .dt-gif-empty[hidden]{display:none!important}
html.z28-website-mode .dt-gif-playbar{display:flex;align-items:center;gap:7px;padding:9px 12px;border-top:1px solid #2a3744}
html.z28-website-mode .dt-gif-playbar button{padding:6px 12px;border:1px solid #536273;border-radius:4px;background:#1b2733;color:#d4dde6;font-size:9px;cursor:pointer}
html.z28-website-mode .dt-gif-playbar button:first-child{background:#c4ced8;color:#111923;border-color:#aeb9c4;font-weight:750}
html.z28-website-mode .dt-gif-playbar button:disabled,html.z28-website-mode button:disabled{opacity:.4;cursor:not-allowed}
html.z28-website-mode .dt-gif-playbar span{margin-left:auto;color:#99a6b3;font-size:9px;font-variant-numeric:tabular-nums}
html.z28-website-mode .dt-gif-timeline{padding:10px 13px 12px;border-top:1px solid #2a3744;background:#0d141c}
html.z28-website-mode .dt-gif-timeline-labels,html.z28-website-mode .dt-gif-timeline-ends{display:flex;justify-content:space-between;align-items:center}
html.z28-website-mode .dt-gif-timeline-labels b{color:#d5dde5;font-size:9px}
html.z28-website-mode .dt-gif-timeline-labels span,html.z28-website-mode .dt-gif-timeline-ends{color:#8998a6;font-size:8px}
html.z28-website-mode .dt-gif-timeline input{display:block;width:100%;margin:9px 0 5px;accent-color:#aebdca}
html.z28-website-mode .dt-gif-video-tools{padding:9px 12px;border-top:1px solid #2a3744;background:#111923}
html.z28-website-mode .dt-gif-video-tools[hidden]{display:none!important}
html.z28-website-mode .dt-gif-video-tools .dt-gif-fields{padding:0 0 8px}
html.z28-website-mode .dt-gif-fields{display:grid;gap:8px;padding:11px 12px}
html.z28-website-mode .dt-gif-fields-2{grid-template-columns:1fr 1fr}
html.z28-website-mode .dt-gif-fields-3{grid-template-columns:repeat(3,minmax(0,1fr))}
html.z28-website-mode .dt-gif-fields-4{grid-template-columns:repeat(4,minmax(0,1fr))}
html.z28-website-mode .dt-gif-fields label,html.z28-website-mode .dt-gif-field{display:flex;min-width:0;flex-direction:column;gap:4px;color:#9aa7b4;font-size:9px}
html.z28-website-mode .dt-gif-fields input:not([type=color]),html.z28-website-mode .dt-gif-fields select,html.z28-website-mode .dt-gif-field input,html.z28-website-mode .dt-gif-field textarea,html.z28-website-mode .dt-gif-field select{box-sizing:border-box;width:100%;min-width:0;padding:7px 8px;border:1px solid #354453;border-radius:4px;background:#0a1118;color:#e0e6ec;font:inherit;font-size:10px}
html.z28-website-mode .dt-gif-fields input[type=color]{width:100%;height:29px;padding:2px;border:1px solid #354453;border-radius:4px;background:#0a1118}
html.z28-website-mode .dt-gif-secondary{padding:7px 10px;border:1px solid #536273;border-radius:4px;background:#1b2733;color:#d4dde6;font-size:9px;cursor:pointer}
html.z28-website-mode .dt-gif-frames-panel{padding:11px 12px;border-top:1px solid #2a3744}
html.z28-website-mode .dt-gif-section-head{display:flex;align-items:center;justify-content:space-between;gap:9px;padding:10px 12px;border-bottom:1px solid #283541}
html.z28-website-mode .dt-gif-section-head b{color:#e0e6ec;font-size:10px}
html.z28-website-mode .dt-gif-section-head span{color:#83919f;font-size:8px}
html.z28-website-mode .dt-gif-section-head button{border:0;background:transparent;color:#b4c0cb;font-size:9px;cursor:pointer}
html.z28-website-mode .dt-gif-scene-list{display:flex;gap:8px;overflow-x:auto;padding:10px 0}
html.z28-website-mode .dt-gif-scene{position:relative;display:flex;flex:0 0 125px;flex-direction:column;gap:5px;padding:6px;border:1px solid #344251;border-radius:5px;background:#0d151e;cursor:grab}
html.z28-website-mode .dt-gif-scene.dragging{opacity:.45}
html.z28-website-mode .dt-gif-scene-thumb{display:block;width:100%;height:68px;object-fit:cover;border-radius:3px;background:#1b2733}
html.z28-website-mode .dt-gif-scene-name{overflow:hidden;color:#cbd4dd;font-size:8px;text-overflow:ellipsis;white-space:nowrap}
html.z28-website-mode .dt-gif-scene-meta{display:flex;align-items:center;justify-content:space-between;gap:4px;color:#8493a1;font-size:8px}
html.z28-website-mode .dt-gif-scene-meta input{width:45px;padding:4px;border:1px solid #394958;border-radius:3px;background:#080f16;color:#dce3ea;font-size:8px}
html.z28-website-mode .dt-gif-scene-remove{position:absolute;top:9px;right:9px;padding:3px 5px;border:1px solid #697989;border-radius:3px;background:#0c1219d9;color:#e0e6ec;font-size:8px;cursor:pointer}
html.z28-website-mode .dt-gif-empty-list{padding:11px 5px;color:#82909d;font-size:9px;text-align:left}
html.z28-website-mode .dt-gif-layer-timeline{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-top:1px solid #293642;color:#82909d;font-size:8px}
html.z28-website-mode .dt-gif-track{display:grid;grid-template-columns:95px 1fr;align-items:center;gap:8px}
html.z28-website-mode .dt-gif-track>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html.z28-website-mode .dt-gif-track>div{position:relative;height:7px;overflow:hidden;border-radius:4px;background:#263341}
html.z28-website-mode .dt-gif-track i{position:absolute;top:0;height:100%;border-radius:4px;background:#a5b2bf}
html.z28-website-mode .dt-gif-message{min-height:25px;padding:7px 12px;border-top:1px solid #293642;color:#aab8c6;font-size:8px}
html.z28-website-mode .dt-gif-message.error{color:#e0a4a4}
html.z28-website-mode .dt-gif-width-panel{padding-bottom:10px;border-bottom:1px solid #293642}
html.z28-website-mode .dt-gif-width-presets{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;padding:10px 12px 4px}
html.z28-website-mode .dt-gif-width-presets button{padding:7px 3px;border:1px solid #354453;border-radius:4px;background:#0c141d;color:#9daab7;font-size:8px;cursor:pointer}
html.z28-website-mode .dt-gif-width-presets button.active{border-color:#a8b6c3;background:#25313d;color:#edf1f5}
html.z28-website-mode .dt-gif-size-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:6px 12px 0}
html.z28-website-mode .dt-gif-size-fields label{display:flex;flex-direction:column;gap:4px;color:#94a2af;font-size:8px}
html.z28-website-mode .dt-gif-size-fields input{width:100%;box-sizing:border-box;padding:6px 7px;border:1px solid #354453;border-radius:4px;background:#0a1118;color:#e0e6ec;font-size:9px}
html.z28-website-mode .dt-gif-tools-panel{padding:0 12px 11px;border-bottom:1px solid #293642}
html.z28-website-mode .dt-gif-tool-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:10px 0}
html.z28-website-mode .dt-gif-tool-grid button{min-height:31px;padding:6px 4px;border:1px solid #354453;border-radius:4px;background:#1a2632;color:#cbd4dd;font-size:8px;cursor:pointer}
html.z28-website-mode .dt-gif-tool-grid button:hover,html.z28-website-mode .dt-gif-tool-grid button.active{border-color:#91a1b0;background:#2a3948;color:#f1f4f7}
html.z28-website-mode .dt-gif-subpanel{margin:8px 0;padding:8px 0;border:1px solid #2c3b49;border-radius:5px;background:#0d151e}
html.z28-website-mode .dt-gif-subpanel[hidden]{display:none!important}
html.z28-website-mode .dt-gif-subpanel-title{padding:0 10px;color:#d0d8e0;font-size:9px;font-weight:700}
html.z28-website-mode .dt-gif-subpanel .dt-gif-fields{padding:8px 10px}
html.z28-website-mode .dt-gif-panel-actions{display:flex;gap:6px;padding:0 10px}
html.z28-website-mode .dt-gif-panel-actions button,html.z28-website-mode .dt-gif-inline-action{padding:6px 9px;border:1px solid #536273;border-radius:4px;background:#1b2733;color:#d4dde6;font-size:8px;cursor:pointer}
html.z28-website-mode .dt-gif-check-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:10px;color:#aab6c1;font-size:8px}
html.z28-website-mode .dt-gif-check-grid label{display:flex;align-items:center;gap:6px}
html.z28-website-mode .dt-gif-layer-editor{padding:0 12px 10px;border-bottom:1px solid #293642}
html.z28-website-mode .dt-gif-layer-list{display:flex;flex-direction:column;gap:5px;padding:8px 0}
html.z28-website-mode .dt-gif-layer-row{display:flex;align-items:center;gap:6px;padding:5px 6px;border:1px solid #2e3c49;border-radius:4px;background:#0d151e}
html.z28-website-mode .dt-gif-layer-row.selected{border-color:#94a6b8;background:#1c2936}
html.z28-website-mode .dt-gif-layer-name{display:flex;min-width:0;flex:1;flex-direction:column;gap:2px;padding:3px;border:0;background:transparent;color:#dce3ea;text-align:left;cursor:pointer}
html.z28-website-mode .dt-gif-layer-name span{color:#91a0ad;font-size:7px;font-weight:750;letter-spacing:.1em}
html.z28-website-mode .dt-gif-layer-name b{overflow:hidden;font-size:9px;text-overflow:ellipsis;white-space:nowrap}
html.z28-website-mode .dt-gif-configure{display:grid;width:27px;height:26px;place-items:center;padding:0;border:1px solid #435363;border-radius:4px;background:#182330;color:#b8c4cf;cursor:pointer}
html.z28-website-mode .dt-gif-configure svg{width:14px;height:14px}
html.z28-website-mode .dt-gif-properties{margin-top:4px;border-top:1px solid #2c3b49}
html.z28-website-mode .dt-gif-properties-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0 4px}
html.z28-website-mode .dt-gif-properties-head b{color:#e0e6ec;font-size:9px}
html.z28-website-mode .dt-gif-properties-head button{padding:5px 8px;border:1px solid #4c5b69;border-radius:4px;background:#192530;color:#c9d3dc;font-size:8px;cursor:pointer}
html.z28-website-mode .dt-gif-layer-kind{color:#81909e;font-size:8px;padding:2px 0}
html.z28-website-mode .dt-gif-field{display:flex;flex-direction:column;gap:4px;padding:7px 0;color:#9aa7b4;font-size:8px}
html.z28-website-mode .dt-gif-field[hidden]{display:none!important}
html.z28-website-mode .dt-gif-field textarea{width:100%;box-sizing:border-box;resize:vertical;padding:7px;border:1px solid #354453;border-radius:4px;background:#0a1118;color:#e0e6ec;font-size:9px}
html.z28-website-mode .dt-gif-text-style{margin:6px 0}
html.z28-website-mode .dt-gif-motion-row{display:grid;grid-template-columns:.9fr 1.1fr;align-items:end;gap:8px;padding:5px 0}
html.z28-website-mode .dt-gif-motion-row>label:not(.dt-gif-check){display:flex;flex-direction:column;gap:4px;color:#9aa7b4;font-size:8px}
html.z28-website-mode .dt-gif-motion-row select{padding:6px;border:1px solid #354453;border-radius:4px;background:#0a1118;color:#e0e6ec;font-size:9px}
html.z28-website-mode .dt-gif-check{display:flex;align-items:center;gap:6px;color:#b5c0ca;font-size:8px}
html.z28-website-mode .dt-gif-help{margin:7px 0 0;color:#82909d;font-size:8px;line-height:1.5}
html.z28-website-mode .dt-gif-settings-panel{padding:0 12px 13px}
html.z28-website-mode .dt-gif-watermark-note{display:flex;align-items:center;gap:8px;margin:7px 0 10px;padding:8px;border:1px solid #354454;border-radius:5px;background:#0d151e}
html.z28-website-mode .dt-gif-watermark-mark{display:grid;width:31px;height:31px;flex:0 0 31px;place-items:center;border:1px solid #697a8b;border-radius:4px;color:#d5dde5;font-size:9px;font-weight:800;letter-spacing:.08em}
html.z28-website-mode .dt-gif-watermark-note>div{display:flex;min-width:0;flex:1;flex-direction:column;gap:3px}
html.z28-website-mode .dt-gif-watermark-note b{color:#dbe2e9;font-size:8px}
html.z28-website-mode .dt-gif-watermark-note small{color:#8795a3;font-size:7px;line-height:1.4}
html.z28-website-mode .dt-gif-watermark-note>span:last-child{padding:4px 5px;border:1px solid #3c4b5a;border-radius:3px;color:#a7b4c1;font-size:6px;font-weight:750;letter-spacing:.1em}
html.z28-website-mode .dt-gif-generate{width:100%;padding:11px 13px;border:1px solid #b8c5d1;border-radius:5px;background:#c4ced8;color:#101820;font-size:11px;font-weight:800;cursor:pointer}
html.z28-website-mode .dt-gif-export-progress{padding:8px 0;color:#8795a3;font-size:8px}
html.z28-website-mode .dt-gif-output{margin:8px 0;padding:10px;border:1px solid #354454;border-radius:5px;background:#0d151e}
html.z28-website-mode .dt-gif-output[hidden]{display:none!important}
html.z28-website-mode .dt-gif-output-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
html.z28-website-mode .dt-gif-output-head>div{display:flex;flex-direction:column;gap:3px}
html.z28-website-mode .dt-gif-output-head b{color:#dce3ea;font-size:9px}
html.z28-website-mode .dt-gif-output-head span{color:#8c9aa8;font-size:7px}
html.z28-website-mode .dt-gif-output-head a{padding:7px 9px;border:1px solid #8797a6;border-radius:4px;background:#c2ccd5;color:#101720;font-size:8px;font-weight:750;text-decoration:none;white-space:nowrap}
html.z28-website-mode .dt-gif-output img{display:block;max-width:100%;max-height:360px;margin:auto;border:1px solid #354454;border-radius:4px}
html.z28-website-mode .dt-gif-footnote{margin-top:10px;color:#748291;font-size:8px;line-height:1.5}
@media(max-width:1060px){html.z28-website-mode .dt-gif-editor-grid{grid-template-columns:1fr}}
@media(max-width:650px){html.z28-website-mode .dt-gif-media-source{align-items:flex-start;flex-direction:column;gap:6px}html.z28-website-mode .dt-gif-fields-3{grid-template-columns:1fr 1fr}html.z28-website-mode .dt-gif-fields-4{grid-template-columns:1fr 1fr}html.z28-website-mode .dt-gif-check-grid{grid-template-columns:1fr 1fr}html.z28-website-mode .dt-gif-canvas-wrap{min-height:210px}html.z28-website-mode .dt-gif-empty{min-height:185px}}

html.z28-website-mode .dt-gif-global-toggles{display:flex;flex-wrap:wrap;gap:14px;padding:9px 12px;border-bottom:1px solid #293642;background:#0d151e}
html.z28-website-mode .dt-gif-global-toggles label{display:flex;align-items:center;gap:6px;color:#b6c1cb;font-size:8px}
html.z28-website-mode .dt-gif-global-toggles input{accent-color:#b8c4d0}
html.z28-website-mode .dt-gif-canvas-wrap.dragover{outline:2px dashed #a8b7c5;outline-offset:-7px}

`;
  const dashboardHtml = assembleMiniApp(adminIndex, adminCss, bootstrap + websiteJs);
  const commandHero = `<section class="z28-command-hero" aria-label="Z28 platform identity">
    <div class="z28-command-grid" aria-hidden="true"></div><div class="z28-command-orbit orbit-a" aria-hidden="true"></div><div class="z28-command-orbit orbit-b" aria-hidden="true"></div>
    <div class="z28-command-emblem" aria-hidden="true"><span>Z28</span><i></i></div>
    <div class="z28-command-copy"><div class="z28-command-overline"><span class="z28-command-pulse"></span> Z28 PLATFORM / CONTROL CENTER</div>
      <div class="z28-command-title">Attendance <span>Command Center</span></div>
      <div class="z28-command-description">A unified workspace for platform administration and operations.</div>
      <div class="z28-command-tags"><span>ADMIN CONSOLE</span><span>ATTENDANCE SYSTEM</span><span>SECURE ACCESS</span></div>
    </div>
    <div class="z28-command-visual" aria-hidden="true"><div class="z28-command-scan"></div><div class="z28-command-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="z28-command-visual-label">Z28 / SYSTEM INTERFACE</div></div>
  </section>`;
  const dashboardWithHero = dashboardHtml.replace('<header class="admin-header">', commandHero + '<header class="admin-header">');
  if (dashboardWithHero === dashboardHtml) throw new Error("Could not attach the Z28 animated command banner.");
  const withLogout = dashboardWithHero.replace('<div class="admin-session">', '<button class="z28-website-logout" id="z28-website-logout" type="button" aria-label="Sign out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg><span>Sign out</span></button><div class="admin-session">');
  const withLogoutHandler = withLogout.replace("</body>", '<script>(function(){var button=document.getElementById("z28-website-logout");if(!button)return;button.addEventListener("click",async function(){button.disabled=true;try{await fetch("/api/admin/website-login/logout",{method:"POST",credentials:"same-origin",headers:{"Accept":"application/json"}});}finally{window.location.replace("/admin-website");}});})();</script></body>');
  const websiteNavigation = `<script>
(function(){
  var nav=document.querySelector(".admin-nav");
  var folderStrip=document.querySelector(".admin-folder-strip");
  var heading=document.querySelector(".admin-heading");
  var subtitle=document.querySelector(".admin-heading-sub");
  var main=document.querySelector(".admin-main");
  if(!nav||!folderStrip||!main)return;

  var toolsMarkup="<section class='admin-section' id='dt-page-system-monitor'><div class='dt-page-intro'><small>MONITORING / 01</small><h2>Live system monitor</h2><p>Server resource usage and runtime information.</p></div><div class='dt-metric-layout'><article class='dt-stat-card dt-stat-card-wide'><div class='dt-stat-top'><span>Heap memory usage</span><span class='dt-live-pill'>LIVE STATUS</span></div><strong id='dt-memory'>—</strong><p id='dt-memory-sub'>Server memory</p><div class='dt-bar'><i id='dt-memory-bar'></i></div><small id='dt-uptime'>Uptime —</small></article></div><div class='dt-page-actions'><button id='z28-dt-refresh' type='button'>Refresh system status</button></div></section><section class='admin-section' id='dt-page-telegram-monitor'><div class='dt-page-intro'><small>MONITORING / 02</small><h2>Telegram connection</h2><p>Current Telegram Bot API connectivity and response latency.</p></div><article class='dt-feature-card'><div class='dt-feature-icon'>TG</div><div><span>Telegram Bot API</span><strong id='dt-telegram'>Checking</strong><small id='dt-telegram-sub'>Waiting for connection check</small></div></article><div class='dt-page-actions'><button id='dt-telegram-refresh' type='button'>Check connection</button></div></section><section class='admin-section' id='dt-page-api-health'><div class='dt-page-intro'><small>MONITORING / 03</small><h2>API health</h2><p>Admin API response and storage availability.</p></div><div class='dt-two-cards'><article class='dt-feature-card'><div class='dt-feature-icon'>API</div><div><span>Admin API</span><strong id='dt-api'>Checking</strong><small id='dt-api-sub'>Waiting for health check</small></div></article><article class='dt-feature-card'><div class='dt-feature-icon'>DB</div><div><span>Storage service</span><strong id='dt-storage'>Checking</strong><small id='dt-storage-sub'>Waiting for storage check</small></div></article></div><div class='dt-page-actions'><button id='dt-api-refresh' type='button'>Run health check</button></div></section><section class='admin-section' id='dt-page-live-logs'><div class='dt-page-intro'><small>ACTIVITY / 01</small><h2>Live log viewer</h2><p>Recent administrator audit events from the existing audit log.</p></div><article class='dt-content-panel'><header><div><b>Recent events</b><small>Latest 25 entries</small></div><button id='dt-logs-refresh' type='button'>Refresh logs</button></header><div id='dt-logs'>Loading recent events…</div></article></section><section class='admin-section' id='dt-page-notifications'><div class='dt-page-intro'><small>ACTIVITY / 02</small><h2>Notification center</h2><p>System and dashboard error notifications.</p></div><article class='dt-content-panel'><header><div><b>System notifications</b><small>Existing notification records</small></div><button id='dt-notices-refresh' type='button'>Refresh notifications</button></header><div id='dt-notices'>Loading notifications…</div></article></section><section class='admin-section' id='dt-page-command-center'><div class='dt-page-intro'><small>UTILITIES / 01</small><h2>Quick command center</h2><p>Find dashboard sections and open them directly.</p></div><article class='dt-content-panel'><header><div><b>Command search</b><small>Search for a page or tool</small></div><kbd>Ctrl K</kbd></header><input id='dt-command' type='search' autocomplete='off' placeholder='Search commands…'><div id='dt-command-results'></div></article></section><section class='admin-section' id='dt-page-world-clock'><div class='dt-page-intro'><small>UTILITIES / 02</small><h2>World clock & timezone converter</h2><p>Compare local times and convert dates between time zones.</p></div><article class='dt-content-panel'><header><div><b>World clock</b><small>Live local time across selected cities</small></div><span class='dt-live-pill'>LIVE</span></header><div id='dt-clocks'></div><div class='dt-convert'><b>Timezone converter</b><div><label>From<select id='dt-from'><option value='Asia/Bangkok'>Bangkok</option><option value='Asia/Yangon'>Yangon</option><option value='Asia/Singapore'>Singapore</option><option value='Asia/Dubai'>Dubai</option><option value='Africa/Addis_Ababa'>Ethiopia — Addis Ababa</option><option value='Africa/Abidjan'>Ivory Coast — Abidjan</option><option value='America/Caracas'>Venezuela — Caracas</option><option value='Africa/Johannesburg'>South Africa — Johannesburg</option><option value='America/Asuncion'>Paraguay — Asunción</option><option value='Europe/London'>London</option><option value='America/New_York'>New York</option></select></label><label>To<select id='dt-to'><option value='Africa/Addis_Ababa'>Ethiopia — Addis Ababa</option><option value='Africa/Abidjan'>Ivory Coast — Abidjan</option><option value='America/Caracas'>Venezuela — Caracas</option><option value='Africa/Johannesburg'>South Africa — Johannesburg</option><option value='America/Asuncion'>Paraguay — Asunción</option><option value='Asia/Bangkok'>Bangkok</option><option value='Asia/Yangon'>Yangon</option><option value='Asia/Singapore'>Singapore</option><option value='Asia/Dubai'>Dubai</option><option value='Europe/London'>London</option><option value='America/New_York'>New York</option></select></label><label>Date & time<input id='dt-date' type='datetime-local'></label></div><output id='dt-result'>Choose a date and time.</output></div></article></section><p class='dt-note'>Monitoring panels are read-only. Logs use the existing audit endpoint; timezone calculations run in your browser. No new database tables or saved preferences are added.</p><section class='admin-section' id='dt-page-photo-editor'><div class='dt-page-intro'><small>DOCUMENT TOOLS / 01</small><h2>Photo document editor</h2><p>Review, redact and transcribe image documents in a controlled workspace.</p></div><div class='dt-photo-topline'><span class='dt-photo-local'><i></i> LOCAL PROCESSING</span><span>Source files stay in this browser session</span></div><div class='dt-photo-workspace'><article class='dt-photo-panel dt-photo-source'><header><div><b>Source image</b><small>Upload JPG, PNG or WEBP</small></div><span class='dt-photo-tag'>SOURCE</span></header><div id='dt-photo-drop' class='dt-photo-drop' role='button' tabindex='0' aria-label='Upload a photo document'><div class='dt-photo-drop-icon'>＋</div><b>Drop an image here</b><span>or browse files from this device</span><small>Paste a copied screenshot with Ctrl + V · Recommended maximum size: 15 MB</small><input id='dt-photo-file' type='file' accept='image/jpeg,image/png,image/webp' hidden></div><div id='dt-photo-stage' class='dt-photo-stage' hidden><canvas id='dt-photo-canvas' aria-label='Photo document preview'></canvas><div class='dt-photo-stage-foot'><span id='dt-photo-filename'>No image selected</span><button id='dt-photo-remove' type='button' class='dt-photo-quiet'>Remove image</button></div></div><div class='dt-photo-tools'><button type='button' class='dt-photo-tool active' data-photo-mode='view'>View</button><button type='button' class='dt-photo-tool' id='dt-photo-switch'>Switch</button><button type='button' class='dt-photo-tool' data-photo-mode='redact'>Redact area</button><button type='button' class='dt-photo-tool' data-photo-mode='crop'>Crop</button><button type='button' class='dt-photo-tool' id='dt-photo-rotate'>Rotate 90°</button><button type='button' class='dt-photo-tool' id='dt-photo-clear-marks'>Clear marks</button></div><div class='dt-photo-crop-row'><span><span id='dt-photo-mode-hint'>Select an editing tool to begin.</span><br><small id='dt-photo-switch-hint'>Original image is active.</small></span><button id='dt-photo-apply-crop' type='button' hidden>Apply crop</button></div></article><article class='dt-photo-panel dt-photo-transcription'><header><div><b>Text recognition</b><small>Extracted text is kept separate from the source image</small></div><span class='dt-photo-tag'>OCR</span></header><div class='dt-photo-ocr-controls'><label>Recognition language<select id='dt-photo-language'><option value='eng'>English</option><option value='eng+amh'>English + Amharic</option><option value='eng+mya'>English + Burmese</option></select></label><button id='dt-photo-ocr' type='button' class='dt-photo-primary'>Extract text</button></div><div id='dt-photo-ocr-status' class='dt-photo-ocr-status'>Upload an image to begin. OCR runs locally in your browser.</div><div class='dt-photo-text-heading'><div><b>Editable transcription</b><small>Review OCR results and correct recognition errors here.</small></div><button id='dt-photo-add-line' type='button' class='dt-photo-quiet'>＋ Add line</button></div><div id='dt-photo-lines' class='dt-photo-lines'><div class='dt-photo-empty'>Recognized text will appear here after extraction. You can also add lines manually.</div></div><div class='dt-photo-note'><b>Document integrity</b><span>Use Switch to preview corrected OCR text over its detected position. Exported copies visibly mark corrected areas and carry an EDITED COPY watermark.</span></div></article></div><div class='dt-photo-savebar'><div><b>Export edited copy</b><span>Includes the edited image preview, redactions, and a separate transcription record.</span></div><button id='dt-photo-save' type='button' class='dt-photo-primary' disabled>Save edited copy</button></div><div id='dt-photo-output' class='dt-photo-output' hidden></div><div id='dt-photo-message' class='dt-photo-message' role='status' aria-live='polite'></div><p class='dt-note dt-photo-footnote'>Privacy: image editing and OCR processing happen in this browser. OCR requires an internet connection to load its recognition engine and language data. Nothing is saved to the Z28 database.</p></section><section class='admin-section' id='dt-page-design-editor'><div class='dt-page-intro'><small>IMAGE DESIGN / 01</small><h2>Photo &amp; Design Editor</h2><p>Create editable text layers on photos and artwork with precise typography, colour, size and placement.</p></div><div class='dt-design-topline'><span><i></i> LOCAL IMAGE WORKSPACE</span><span>Original image pixels are kept intact beneath separate text layers.</span></div><div class='dt-design-workspace'><article class='dt-design-panel'><header><div><b>Image canvas</b><small>Upload JPG, PNG or WEBP · Paste with Ctrl + V</small></div><span class='dt-design-tag'>CANVAS</span></header><div id='dt-design-drop' class='dt-design-drop' role='button' tabindex='0' aria-label='Upload a photo or design'><div class='dt-design-drop-icon'>＋</div><b>Drop an image here</b><span>or browse files from this device</span><small>Maximum file size: 15 MB</small><input id='dt-design-file' type='file' accept='image/jpeg,image/png,image/webp' hidden></div><div id='dt-design-stage' class='dt-design-stage' hidden><canvas id='dt-design-canvas' aria-label='Photo and design preview'></canvas><div class='dt-design-stage-foot'><span id='dt-design-filename'>No image selected</span><button id='dt-design-remove-image' type='button'>Remove image</button></div></div><div class='dt-design-canvas-actions'><button id='dt-design-switch' type='button' disabled>Switch to edited preview</button><span id='dt-design-preview-hint'>Original image preview</span></div><div id='dt-design-message' class='dt-design-message' role='status' aria-live='polite'></div></article><aside class='dt-design-panel dt-design-controls'><header><div><b>Text design controls</b><small>Each text item is an independent editable layer</small></div><span class='dt-design-tag'>TYPE</span></header><div class='dt-design-control-body'><label class='dt-design-field'>Text content<textarea id='dt-design-text' rows='3' maxlength='500' placeholder='Enter the text to add to your image'></textarea></label><button id='dt-design-add-layer' type='button' class='dt-design-primary' disabled>Add text layer</button><label class='dt-design-field'>Selected text layer<select id='dt-design-layer-list' disabled><option value=''>No text layers</option></select></label><div class='dt-design-control-grid'><label class='dt-design-field'>Font family<select id='dt-design-font' disabled><option value='Arial, sans-serif'>Arial</option><option value='Helvetica, sans-serif'>Helvetica</option><option value='Verdana, sans-serif'>Verdana</option><option value='Tahoma, sans-serif'>Tahoma</option><option value='Georgia, serif'>Georgia</option><option value='Times New Roman, serif'>Times New Roman</option><option value='Courier New, monospace'>Courier New</option></select></label><label class='dt-design-field'>Weight<select id='dt-design-weight' disabled><option value='400'>Regular</option><option value='600'>Medium</option><option value='700' selected>Bold</option><option value='800'>Extra bold</option></select></label><label class='dt-design-field'>Font size (px)<input id='dt-design-size' type='number' min='8' max='500' value='48' disabled></label><label class='dt-design-field'>Text colour<input id='dt-design-colour' type='color' value='#ffffff' disabled></label><label class='dt-design-field'>Alignment<select id='dt-design-align' disabled><option value='left'>Left</option><option value='center' selected>Center</option><option value='right'>Right</option></select></label><label class='dt-design-field'>Horizontal position<input id='dt-design-x' type='number' min='0' max='100' value='50' disabled></label><label class='dt-design-field'>Vertical position<input id='dt-design-y' type='number' min='0' max='100' value='50' disabled></label></div><div class='dt-design-control-actions'><button id='dt-design-remove-layer' type='button' disabled>Remove selected layer</button></div><p class='dt-design-help'>Switch to the edited preview, then drag a text layer on the canvas to position it. The original image remains unchanged; text is added as a separate layer.</p></div></aside></div><div class='dt-design-savebar'><div><b>Export edited design</b><span>PNG export uses the original image dimensions and preserves its source pixels.</span></div><button id='dt-design-save' type='button' class='dt-design-primary' disabled>Save edited copy</button></div><div id='dt-design-output' class='dt-design-output' hidden></div><p class='dt-design-footnote'>All editing runs locally in this browser. Images and text layers are not uploaded or saved to the Z28 database.</p></section>";

  toolsMarkup +=
    "<section class='admin-section' id='dt-page-gif-maker'>" +
      "<div class='dt-page-intro'><small>ANIMATION STUDIO</small><h2>GIF Maker</h2><p>Create an animated GIF from a video clip or a sequence of images.</p></div>" +
      "<div class='dt-gif-mode-tabs' role='tablist' aria-label='GIF source type'><button id='dt-gif-mode-video' class='active' type='button' role='tab' aria-selected='true'>Video to GIF</button><button id='dt-gif-mode-images' type='button' role='tab' aria-selected='false'>Images to GIF</button></div>" +
      "<div class='dt-gif-media-row'>" +
        "<div id='dt-gif-video-source' class='dt-gif-media-source'><button id='dt-gif-pick-video' class='dt-gif-upload-button' type='button'>Upload or choose video</button><input id='dt-gif-video' type='file' accept='video/mp4,video/webm,video/ogg,video/quicktime' hidden><span id='dt-gif-video-meta'>Select a video file from your device.</span></div>" +
        "<div id='dt-gif-images-source' class='dt-gif-media-source' hidden><button id='dt-gif-pick-images' class='dt-gif-upload-button' type='button'>Upload images</button><input id='dt-gif-images' type='file' accept='image/jpeg,image/png,image/webp' multiple hidden><span>Choose several images, or drop them into the preview area.</span></div>" +
      "</div>" +
      "<div class='dt-gif-editor-grid'>" +
        "<section class='dt-gif-preview-column'>" +
          "<div class='dt-gif-preview-head'><div><b>Preview</b><span id='dt-gif-canvas-size'>640 × 360</span></div><span class='dt-gif-preview-state'>LIVE CANVAS</span></div>" +
          "<div id='dt-gif-canvas-wrap' class='dt-gif-canvas-wrap'><div id='dt-gif-empty' class='dt-gif-empty'><b>Choose a video or upload images</b><span>Your GIF preview will appear here.</span></div><canvas id='dt-gif-canvas' width='640' height='360' hidden aria-label='GIF preview'></canvas><div id='dt-gif-image-drop' class='dt-gif-image-drop' hidden>Drop image files here</div></div>" +
          "<div class='dt-gif-playbar'><button id='dt-gif-play' type='button' disabled>Preview</button><button id='dt-gif-stop' type='button' disabled>Stop</button><span id='dt-gif-preview-time'>00:00.0 / 00:00.0</span></div>" +
          "<div class='dt-gif-timeline'><div class='dt-gif-timeline-labels'><b>Time range</b><span id='dt-gif-scrub-label'>00:00.0</span></div><input id='dt-gif-scrub' type='range' min='0' max='1' step='0.05' value='0' disabled><div class='dt-gif-timeline-ends'><span>Start</span><span>End</span></div></div>" +
          "<div id='dt-gif-video-tools' class='dt-gif-video-tools' hidden><div class='dt-gif-fields dt-gif-fields-3'><label>Start time (sec)<input id='dt-gif-video-start' type='number' min='0' step='0.1' value='0'></label><label>End time (sec)<input id='dt-gif-video-end' type='number' min='0' step='0.1' value='3'></label><label>Extract FPS<select id='dt-gif-video-fps'><option value='4'>4</option><option value='6' selected>6</option><option value='8'>8</option><option value='10'>10</option></select></label></div><button id='dt-gif-extract-video' class='dt-gif-secondary' type='button'>Use selected video range</button></div>" +
          "<div class='dt-gif-frames-panel'><div class='dt-gif-section-head'><b>Arrange your images</b><span>Drag frames to reorder</span></div><div id='dt-gif-scene-list' class='dt-gif-scene-list'><div class='dt-gif-empty-list'>Frames appear here after images are uploaded or a video range is extracted.</div></div></div>" +
          "<div id='dt-gif-layer-timeline' class='dt-gif-layer-timeline'><span>Layer time ranges will appear here after adding text or images.</span></div>" +
          "<div id='dt-gif-message' class='dt-gif-message' role='status' aria-live='polite'>Ready to create your GIF.</div>" +
        "</section>" +
        "<aside class='dt-gif-control-column'>" +
          "<div class='dt-gif-width-panel'><div class='dt-gif-section-head'><b>Output width</b><button id='dt-gif-custom-size' type='button'>Custom</button></div><div class='dt-gif-width-presets'><button type='button' data-gif-width='360'>360 px</button><button type='button' data-gif-width='480'>480 px</button><button type='button' data-gif-width='640' class='active'>640 px</button><button type='button' data-gif-width='800'>800 px</button></div><div class='dt-gif-size-fields'><label>Width<input id='dt-gif-export-width' type='number' min='120' max='960' value='640'></label><label>Height<input id='dt-gif-export-height' type='number' min='80' max='960' value='360'></label></div></div>" +
          "<div class='dt-gif-tools-panel'><div class='dt-gif-tool-grid'><button id='dt-gif-add-text' type='button' disabled>Add Text</button><button id='dt-gif-crop-toggle' type='button' disabled>Crop</button><button id='dt-gif-rotate' type='button' disabled>Rotate</button><button id='dt-gif-add-image' type='button' disabled>Add Image</button><button id='dt-gif-draw-toggle' type='button' disabled>Draw</button><button id='dt-gif-spacing-toggle' type='button'>Spacing</button><button id='dt-gif-more-toggle' type='button'>More Options</button><input id='dt-gif-image-layer-file' type='file' accept='image/jpeg,image/png,image/webp' hidden></div>" +
            "<div id='dt-gif-crop-panel' class='dt-gif-subpanel' hidden><div class='dt-gif-subpanel-title'>Crop area (%)</div><div class='dt-gif-fields dt-gif-fields-4'><label>Left<input id='dt-gif-crop-x' type='number' min='0' max='95' value='0'></label><label>Top<input id='dt-gif-crop-y' type='number' min='0' max='95' value='0'></label><label>Width<input id='dt-gif-crop-w' type='number' min='5' max='100' value='100'></label><label>Height<input id='dt-gif-crop-h' type='number' min='5' max='100' value='100'></label></div><div class='dt-gif-panel-actions'><button id='dt-gif-crop-apply' type='button'>Apply crop</button><button id='dt-gif-crop-reset' type='button'>Reset</button></div></div>" +
            "<div id='dt-gif-spacing-panel' class='dt-gif-subpanel' hidden><div class='dt-gif-fields dt-gif-fields-2'><label>Frame delay<input id='dt-gif-frame-delay' type='number' min='50' max='5000' step='50' value='1500'> ms</label><label>Fit method<select id='dt-gif-fit-method'><option value='cover'>Fill frame</option><option value='contain'>Fit inside</option></select></label></div><button id='dt-gif-apply-delay' type='button' class='dt-gif-inline-action'>Apply delay to all frames</button></div>" +
            "<div id='dt-gif-more-panel' class='dt-gif-subpanel' hidden><div class='dt-gif-check-grid'><label><input id='dt-gif-reverse' type='checkbox'> Reverse GIF</label><label><input id='dt-gif-forverse' type='checkbox'> Forward then backward</label><label><input id='dt-gif-flip-v' type='checkbox'> Flip vertically</label><label><input id='dt-gif-flip-h' type='checkbox'> Flip horizontally</label><label><input id='dt-gif-grayscale' type='checkbox'> Black and white</label><label><input id='dt-gif-no-dither' type='checkbox'> Disable dithering</label></div></div>" +
            "<div class='dt-gif-global-toggles'><label><input id='dt-gif-drag-enabled' type='checkbox' checked> Enable drag/drop &amp; resize</label><label><input id='dt-gif-motion-global' type='checkbox' checked> Enable motion of text &amp; images</label></div>" +
            "<div id='dt-gif-layer-editor' class='dt-gif-layer-editor'><div class='dt-gif-section-head'><b>Layers</b><span>Text and images</span></div><div id='dt-gif-layer-list' class='dt-gif-layer-list'><div class='dt-gif-empty-list'>No overlay layers yet.</div></div>" +
              "<div class='dt-gif-properties'><div class='dt-gif-properties-head'><b id='dt-gif-properties-title'>Selected layer</b><button id='dt-gif-layer-remove' type='button' disabled>Remove</button></div><div id='dt-gif-layer-kind' class='dt-gif-layer-kind'>Select a layer to edit its settings.</div>" +
                "<label id='dt-gif-text-field' class='dt-gif-field'>Text content<textarea id='dt-gif-text-value' rows='2' maxlength='300' placeholder='Enter text for this textbox' disabled></textarea></label>" +
                "<div id='dt-gif-text-style' class='dt-gif-subpanel dt-gif-text-style' hidden><div class='dt-gif-subpanel-title'>Textbox settings</div><div class='dt-gif-fields dt-gif-fields-2'><label>Font<select id='dt-gif-font' disabled><option value='Arial, sans-serif'>Arial</option><option value='Inter, sans-serif'>Inter</option><option value='Verdana, sans-serif'>Verdana</option><option value='Georgia, serif'>Georgia</option><option value='Times New Roman, serif'>Times New Roman</option><option value='Courier New, monospace'>Courier New</option></select></label><label>Size<input id='dt-gif-font-size' type='number' min='8' max='160' value='32' disabled></label><label>Weight<select id='dt-gif-font-weight' disabled><option value='400'>Regular</option><option value='600'>Semi-bold</option><option value='700' selected>Bold</option><option value='800'>Extra bold</option></select></label><label>Text color<input id='dt-gif-font-color' type='color' value='#ffffff' disabled></label><label>Alignment<select id='dt-gif-text-align' disabled><option value='left'>Left</option><option value='center' selected>Center</option><option value='right'>Right</option></select></label><label>Outline<input id='dt-gif-outline-color' type='color' value='#111827' disabled></label></div></div>" +
                "<div class='dt-gif-fields dt-gif-fields-2'><label>Time start<input id='dt-gif-layer-start' type='number' min='0' step='0.1' value='0' disabled></label><label>Time end<input id='dt-gif-layer-end' type='number' min='0.1' step='0.1' value='1.5' disabled></label></div>" +
                "<div class='dt-gif-motion-row'><label class='dt-gif-check'><input id='dt-gif-motion-enabled' type='checkbox' disabled> Enable motion</label><label>Motion<select id='dt-gif-motion' disabled><option value='none'>None</option><option value='float-up'>Float up</option><option value='slide-left'>Slide from right</option><option value='slide-right'>Slide from left</option><option value='zoom'>Zoom in</option><option value='fade'>Fade in</option></select></label></div>" +
                "<div class='dt-gif-fields dt-gif-fields-4'><label>X %<input id='dt-gif-x' type='number' min='0' max='100' value='30' disabled></label><label>Y %<input id='dt-gif-y' type='number' min='0' max='100' value='38' disabled></label><label>W %<input id='dt-gif-w' type='number' min='2' max='100' value='40' disabled></label><label>H %<input id='dt-gif-h' type='number' min='2' max='100' value='18' disabled></label></div>" +
                "<p class='dt-gif-help'>Enable drag/drop &amp; resize to position the selected layer on the canvas. Use the gear icon for individual font settings.</p>" +
              "</div>" +
            "</div>" +
          "</div>" +
          "<div class='dt-gif-settings-panel'><div class='dt-gif-section-head'><b>GIF settings</b><span>OUTPUT</span></div><div class='dt-gif-fields dt-gif-fields-3'><label>Max FPS<select id='dt-gif-export-fps'><option value='6'>6</option><option value='8'>8</option><option value='10' selected>10</option><option value='12'>12</option><option value='15'>15</option></select></label><label>Speed %<input id='dt-gif-speed' type='number' min='10' max='300' value='100'></label><label>Play count<select id='dt-gif-loop'><option value='0' selected>Forever</option><option value='1'>1</option><option value='3'>3</option><option value='5'>5</option></select></label></div><div class='dt-gif-fields dt-gif-fields-2'><label>Quality<select id='dt-gif-quality'><option value='5'>High</option><option value='10' selected>Balanced</option><option value='15'>Compact</option><option value='20'>Small file</option></select></label><label>Title<input id='dt-gif-title' type='text' maxlength='60' placeholder='Z28 animation'></label></div>" +
            "<div class='dt-gif-watermark-note'><span class='dt-gif-watermark-mark'>Z28</span><div><b>Created with Z28 Studio</b><small>Automatic watermark · Bottom right · Every frame</small></div><span>LOCKED</span></div><button id='dt-gif-export-button' class='dt-gif-generate' type='button' disabled>Generate GIF</button><div id='dt-gif-export-progress' class='dt-gif-export-progress'>The Z28 Studio watermark is added automatically.</div><div id='dt-gif-output' class='dt-gif-output' hidden></div>" +
          "</div>" +
        "</aside>" +
      "</div>" +
      "<p class='dt-gif-footnote'>Media is processed locally in this browser. Large clips may need a lower frame rate or output width. Nothing is uploaded to the Z28 database.</p>" +
    "</section>";

  main.insertAdjacentHTML("beforeend",toolsMarkup);

  var pages=[
    {id:"overview",label:"Overview",group:"Workspace",folder:"dashboard",sections:["admin-overview","admin-health"],title:"Overview",description:"A live summary of your Z28 attendance system."},
    {id:"users",label:"Users",group:"Management",folder:"management",sections:["admin-users-management"],title:"User management",description:"Search users and review their attendance activity."},
    {id:"groups",label:"Groups",group:"Management",folder:"management",sections:["admin-groups-management"],title:"Group management",description:"Review managed groups, connections and group health."},
    {id:"analytics",label:"Analytics",group:"Insights",folder:"analytics",sections:["admin-analytics"],title:"Analytics",description:"Explore attendance trends and export reports."},
    {id:"duration",label:"Activity limits",group:"Configuration",folder:"configuration",sections:["admin-duration"],title:"Activity limits",description:"Set global duration rules for each activity."},
    {id:"counts",label:"Daily limits",group:"Configuration",folder:"configuration",sections:["admin-counts"],title:"Daily usage limits",description:"Control how often activities can be used each day."},
    {id:"automation",label:"Automation",group:"Configuration",folder:"configuration",sections:["admin-automation"],title:"Automation",description:"Configure automatic overdue reminders."},
    {id:"broadcast",label:"Broadcast",group:"Operations",folder:"operations",sections:["admin-broadcast"],title:"Broadcast center",description:"Send announcements or direct messages to users."},
    {id:"backup",label:"Data backup",group:"Operations",folder:"operations",sections:["admin-backup"],title:"Data backup",description:"Download a backup of stored attendance data."},
    {id:"maintenance",label:"Maintenance",group:"Operations",folder:"operations",sections:["admin-maintenance"],title:"Maintenance",description:"Manage administrative log retention."},
    {id:"audit",label:"Audit log",group:"Security",folder:"security",sections:["admin-audit"],title:"Audit log",description:"Review administrative changes and activity."},
    {id:"system-monitor",label:"Live System Monitor",group:"Developer tools",folder:"operations",sections:["dt-page-system-monitor"],title:"Live system monitor",description:"Monitor server memory usage and uptime."},
    {id:"telegram-monitor",label:"Telegram Connection",group:"Developer tools",folder:"operations",sections:["dt-page-telegram-monitor"],title:"Telegram connection",description:"Check Telegram Bot API availability and latency."},
    {id:"api-health",label:"API Health",group:"Developer tools",folder:"operations",sections:["dt-page-api-health"],title:"API health",description:"Check API response and storage availability."},
    {id:"live-logs",label:"Live Log Viewer",group:"Developer tools",folder:"security",sections:["dt-page-live-logs"],title:"Live log viewer",description:"Review recent administrator audit events."},
    {id:"notifications",label:"Notification Center",group:"Developer tools",folder:"security",sections:["dt-page-notifications"],title:"Notification center",description:"Review system and dashboard error notifications."},
    {id:"command-center",label:"Quick Command Center",group:"Developer tools",folder:"operations",sections:["dt-page-command-center"],title:"Quick command center",description:"Find and open dashboard pages quickly."},
    {id:"world-clock",label:"World Clock",group:"Developer tools",folder:"operations",sections:["dt-page-world-clock"],title:"World clock & timezone converter",description:"Compare live times and convert between time zones."},
    {id:"photo-editor",label:"Photo Document Editor",group:"Developer tools",folder:"operations",sections:["dt-page-photo-editor"],title:"Photo document editor",description:"Review, redact and transcribe image documents."},
    {id:"design-editor",label:"Photo & Design Editor",group:"Developer tools",folder:"operations",sections:["dt-page-design-editor"],title:"Photo & design editor",description:"Add and style independent text layers on photos and artwork."},
    {id:"gif-maker",label:"GIF Maker",group:"Developer tools",folder:"operations",sections:["dt-page-gif-maker"],title:"GIF maker",description:"Create animated GIFs with image and text layers, motion and Z28 branding."}
  ];
  var groupOrder=["Workspace","Developer tools","Management","Insights","Configuration","Operations","Security"];
  nav.innerHTML=groupOrder.map(function(group){
    var links=pages.filter(function(page){return page.group===group;});
    if(!links.length)return "";
    return '<div class="website-nav-group"><div class="website-nav-group-title">'+group+'</div>'+links.map(function(page){
      return '<button class="admin-nav-item website-page-link" type="button" data-website-page="'+page.id+'"><span class="website-page-mark" aria-hidden="true"></span><span>'+page.label+'</span></button>';
    }).join("")+'</div>';
  }).join("");

  function showPage(id){
    if(id==="developer-tools")id="system-monitor";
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
    if(page.id==="system-monitor"||page.id==="telegram-monitor"||page.id==="api-health")dtMonitor();
    if(page.id==="live-logs")dtLogs();
    if(page.id==="notifications")dtNotices();
    if(page.id==="world-clock"){dtClocks();dtConvert();}
    if(page.id==="photo-editor")dtPhotoRender();
    if(page.id==="design-editor")dtDesignRender();
    if(page.id==="gif-maker")dtGifRender();
  }

  var zones=[["Bangkok","Asia/Bangkok"],["Yangon","Asia/Yangon"],["Singapore","Asia/Singapore"],["Dubai","Asia/Dubai"],["Ethiopia · Addis Ababa","Africa/Addis_Ababa"],["Ivory Coast · Abidjan","Africa/Abidjan"],["Venezuela · Caracas","America/Caracas"],["South Africa · Johannesburg","Africa/Johannesburg"],["Paraguay · Asunción","America/Asuncion"],["London","Europe/London"],["New York","America/New_York"]];
  function dt(id){return document.getElementById(id);}
  function dtText(id,value){var el=dt(id);if(el)el.textContent=value;}
  function dtSafe(value){return String(value==null?"":value).replace(/[&<>"']/g,function(x){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x];});}
  async function dtGet(path){var response=await fetch("/api/admin"+path,{credentials:"same-origin",cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);return response.json();}
  async function dtMonitor(){
    var started=performance.now();
    try{
      var data=await dtGet("/health"),memory=data.memory||{},services=data.services||{},percent=Number(memory.heapUsagePercent)||0;
      dtText("dt-memory",Number(memory.heapUsedMb).toFixed(1)+" MB");
      dtText("dt-memory-sub",percent.toFixed(1)+"% of "+Number(memory.heapLimitMb).toFixed(1)+" MB heap");
      if(dt("dt-memory-bar"))dt("dt-memory-bar").style.width=Math.min(100,percent)+"%";
      dtText("dt-uptime","Server uptime "+Math.floor((data.uptimeSeconds||0)/3600)+"h "+Math.floor((data.uptimeSeconds||0)%3600/60)+"m");
      dtText("dt-telegram",services.telegram.status==="healthy"?"Connected":"Unavailable");
      dtText("dt-telegram-sub","Telegram API response: "+services.telegram.latencyMs+" ms");
      dtText("dt-storage",services.storage.status==="healthy"?"Healthy":"Unavailable");
      dtText("dt-storage-sub","Snapshot response: "+services.storage.latencyMs+" ms");
      dtText("dt-api","Healthy");
      dtText("dt-api-sub","Admin health response: "+Math.round(performance.now()-started)+" ms");
    }catch(error){
      ["dt-memory","dt-telegram","dt-storage","dt-api"].forEach(function(id){dtText(id,"Unavailable");});
      dtText("dt-api-sub",error.message||"Health check failed");
      dtText("dt-telegram-sub","Connection status unavailable");
    }
  }
  function dtRows(target,items){
    var element=dt(target);if(!element)return;
    if(!items||!items.length){element.innerHTML='<p class="dt-empty">No recent entries found.</p>';return;}
    element.innerHTML=items.map(function(item){
      var title=item.title||item.action||item.target||"System event";
      var detail=item.message||item.details||"";
      var timestamp=item.createdAt?new Date(item.createdAt).toLocaleString():"";
      return '<div class="dt-row"><div><b>'+dtSafe(title)+'</b><span>'+dtSafe(detail)+'</span></div><small>'+dtSafe(timestamp)+'</small></div>';
    }).join("");
  }
  async function dtLogs(){try{var data=await dtGet("/audit-logs?page=1&pageSize=25");dtRows("dt-logs",data.logs||[]);}catch(error){dtRows("dt-logs",[{title:"Unable to load audit events",details:error.message}]);}}
  async function dtNotices(){try{var data=await dtGet("/notifications?pageSize=20");dtRows("dt-notices",data.notifications||[]);}catch(error){dtRows("dt-notices",[{title:"Unable to load notifications",message:error.message}]);}}
  function dtClocks(){
    var element=dt("dt-clocks");if(!element)return;
    var now=new Date();
    element.innerHTML=zones.map(function(zone){
      var parts=new Intl.DateTimeFormat("en-GB",{
        timeZone:zone[1],hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"
      }).formatToParts(now);
      var values={};
      parts.forEach(function(part){if(part.type==="hour"||part.type==="minute"||part.type==="second")values[part.type]=Number(part.value);});
      var hour=values.hour||0,minute=values.minute||0,second=values.second||0;
      var hourAngle=(hour%12)*30+minute*.5;
      var minuteAngle=minute*6+second*.1;
      var secondAngle=second*6;
      var time=new Intl.DateTimeFormat("en-GB",{
        timeZone:zone[1],hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"
      }).format(now);
      var date=new Intl.DateTimeFormat("en-GB",{
        timeZone:zone[1],weekday:"short",day:"2-digit",month:"short"
      }).format(now);
      var offsetParts=new Intl.DateTimeFormat("en",{
        timeZone:zone[1],timeZoneName:"shortOffset"
      }).formatToParts(now);
      var offset=(offsetParts.filter(function(part){return part.type==="timeZoneName";})[0]||{}).value||"UTC";
      return '<article class="dt-clock">'+
        '<div class="dt-clock-heading"><small>'+dtSafe(zone[0])+'</small><span>'+dtSafe(offset)+'</span></div>'+
        '<div class="dt-clock-face" role="img" aria-label="'+dtSafe(zone[0])+' local time '+dtSafe(time)+'">'+
          '<svg class="dt-clock-dial" viewBox="0 0 120 120" aria-hidden="true">'+
            '<circle class="dt-clock-ring" cx="60" cy="60" r="55"/>'+
            '<path class="dt-clock-major-ticks" d="M60 8V17 M112 60H103 M60 112V103 M8 60H17 M23.2 23.2L29.6 29.6 M96.8 23.2L90.4 29.6 M96.8 96.8L90.4 90.4 M23.2 96.8L29.6 90.4"/>'+
            '<circle class="dt-clock-pin-ring" cx="60" cy="60" r="3.2"/>'+
          '</svg>'+
          '<i class="dt-clock-hand dt-clock-hour" style="transform:translateX(-50%) rotate('+hourAngle+'deg)"></i>'+
          '<i class="dt-clock-hand dt-clock-minute" style="transform:translateX(-50%) rotate('+minuteAngle+'deg)"></i>'+
          '<i class="dt-clock-hand dt-clock-second" style="transform:translateX(-50%) rotate('+secondAngle+'deg)"></i>'+
          '<i class="dt-clock-hub"></i>'+
        '</div>'+
        '<strong class="dt-clock-digital">'+dtSafe(time)+'</strong>'+
        '<small class="dt-clock-date">'+dtSafe(date)+'</small>'+
      '</article>';
    }).join("");
  }
  function dtConvert(){
    var input=dt("dt-date"),from=dt("dt-from"),to=dt("dt-to");if(!input||!from||!to)return;
    var value=input.value;if(!value){dtText("dt-result","Choose a date and time.");return;}
    var split=value.split("T"),date=split[0].split("-").map(Number),clock=split[1].split(":").map(Number);
    var guess=Date.UTC(date[0],date[1]-1,date[2],clock[0],clock[1]);
    function offsetAt(timestamp,zone){
      var format=new Intl.DateTimeFormat("en-US",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),parts={};
      format.formatToParts(new Date(timestamp)).forEach(function(part){parts[part.type]=Number(part.value);});
      return Date.UTC(parts.year,parts.month-1,parts.day,parts.hour,parts.minute)-timestamp;
    }
    var utc=guess-offsetAt(guess,from.value);utc=guess-offsetAt(utc,from.value);
    dtText("dt-result",new Intl.DateTimeFormat("en-GB",{timeZone:to.value,dateStyle:"full",timeStyle:"short"}).format(new Date(utc)));
  }


  var dtPhoto={image:null,fileName:"document",rotation:0,redactions:[],crop:null,mode:"view",previewMode:"original",textRegions:[],selection:null,ocrPromise:null,loadedUrl:""};
  function dtPhotoEl(id){return document.getElementById(id);}
  function dtPhotoStatus(message,isError){
    var el=dtPhotoEl("dt-photo-message");if(!el)return;
    el.textContent=message||"";el.classList.toggle("error",!!isError);el.classList.toggle("visible",!!message);
  }
  function dtPhotoOcrStatus(message,isError){
    var el=dtPhotoEl("dt-photo-ocr-status");if(!el)return;
    el.textContent=message||"";el.classList.toggle("error",!!isError);
  }
  function dtPhotoReadLines(){
    var area=dtPhotoEl("dt-photo-lines");if(!area)return [];
    return Array.prototype.slice.call(area.querySelectorAll(".dt-photo-line-input")).map(function(input){return input.value.trim();});
  }
  function dtPhotoRenderLines(lines){
    var area=dtPhotoEl("dt-photo-lines");if(!area)return;
    if(!lines||!lines.length){
      area.innerHTML='<div class="dt-photo-empty">No text detected yet. Add a line to enter a transcription manually.</div>';
      return;
    }
    area.innerHTML=lines.map(function(line,index){
      return '<div class="dt-photo-line"><span class="dt-photo-line-number">'+String(index+1).padStart(2,"0")+'</span><input class="dt-photo-line-input" type="text" maxlength="500" value="'+dtSafe(line)+'" data-photo-line-index="'+index+'" aria-label="Transcribed text line '+(index+1)+'"><button type="button" class="dt-photo-remove-line" data-photo-remove-line="'+index+'" aria-label="Remove line">×</button></div>';
    }).join("");
  }
  function dtPhotoUpdateSwitch(){
    var button=dtPhotoEl("dt-photo-switch");if(!button)return;
    button.textContent="Switch";
    button.setAttribute("aria-pressed",dtPhoto.previewMode==="edited"?"true":"false");
    button.classList.toggle("active",dtPhoto.previewMode==="edited");
    var hint=dtPhotoEl("dt-photo-switch-hint");
    if(hint)hint.textContent=dtPhoto.previewMode==="edited"?"Edited text preview is active. Switch to view the original image.":"Original image is active. Switch to preview the edited text on the image.";
  }
  function dtPhotoDrawEditedText(ctx,width,height){
    var inputs=dtPhotoEl("dt-photo-lines");
    if(!inputs||!dtPhoto.textRegions.length)return;
    var fields=Array.prototype.slice.call(inputs.querySelectorAll(".dt-photo-line-input"));
    ctx.save();
    fields.forEach(function(input,index){
      var text=String(input.value||"").trim(),region=dtPhoto.textRegions[index];
      if(!region||text===String(region.originalText||"").trim())return;
      var x=Math.max(0,Math.round(region.left)),y=Math.max(0,Math.round(region.top));
      var originalWidth=Math.max(1,Math.round(region.right-region.left));
      var originalHeight=Math.max(1,Math.round(region.bottom-region.top));
      var fontSize=Math.max(10,Math.min(26,originalHeight*.76));
      ctx.font="600 "+fontSize+"px Arial, sans-serif";
      var pad=Math.max(4,Math.round(fontSize*.28));
      var measured=Math.ceil(ctx.measureText(text).width)+pad*2;
      var boxWidth=Math.min(Math.max(originalWidth,measured),Math.max(1,width-x-3));
      var boxHeight=Math.max(originalHeight+4,fontSize+pad*2);
      if(y+boxHeight>height)boxHeight=Math.max(1,height-y);
      ctx.fillStyle="#f4f1e9";
      ctx.fillRect(x,y,boxWidth,boxHeight);
      ctx.strokeStyle="#c18a43";
      ctx.lineWidth=Math.max(1,Math.round(width/1500));
      ctx.strokeRect(x+.5,y+.5,Math.max(1,boxWidth-1),Math.max(1,boxHeight-1));
      ctx.fillStyle="#17212b";
      ctx.textBaseline="middle";
      ctx.fillText(text,x+pad,y+boxHeight/2,Math.max(1,boxWidth-pad*2));
      ctx.fillStyle="#8a5b21";
      ctx.font="700 8px Arial, sans-serif";
      ctx.textBaseline="top";
      ctx.fillText("EDITED",x+2,Math.max(0,y-10));
    });
    ctx.restore();
  }
  function dtPhotoHasTextEdits(){
    var area=dtPhotoEl("dt-photo-lines");
    if(!area)return false;
    return Array.prototype.slice.call(area.querySelectorAll(".dt-photo-line-input")).some(function(input,index){
      var region=dtPhoto.textRegions[index];
      return !!region&&String(input.value||"").trim()!==String(region.originalText||"").trim();
    });
  }
  function dtPhotoSwitch(){
    if(!dtPhoto.image){dtPhotoStatus("Upload an image before switching the preview.",true);return;}
    if(dtPhoto.previewMode!=="edited"){
      if(!dtPhoto.textRegions.some(Boolean)){
        dtPhotoStatus("Run Extract text first so the editor can locate the text on the image.",true);return;
      }
      if(!dtPhotoHasTextEdits()){
        dtPhotoStatus("Edit at least one extracted text line before switching to the edited preview.",true);return;
      }
      dtPhoto.previewMode="edited";
    }else{
      dtPhoto.previewMode="original";
    }
    dtPhotoDraw();
    dtPhotoUpdateSwitch();
    dtPhotoStatus(dtPhoto.previewMode==="edited"?"Edited text preview enabled. Only changed OCR lines are overlaid and visibly marked.":"Original image preview enabled.",false);
  }
  function dtPhotoDraw(){
    var canvas=dtPhotoEl("dt-photo-canvas");if(!canvas||!dtPhoto.image)return;
    var image=dtPhoto.image,iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height;
    var angle=((dtPhoto.rotation%360)+360)%360,sw=(angle===90||angle===270)?ih:iw,sh=(angle===90||angle===270)?iw:ih;
    var scale=Math.min(1,1800/Math.max(sw,sh));
    var w=Math.max(1,Math.round(sw*scale)),h=Math.max(1,Math.round(sh*scale));
    canvas.width=w;canvas.height=h;
    var ctx=canvas.getContext("2d");
    ctx.fillStyle="#080b10";ctx.fillRect(0,0,w,h);ctx.save();
    if(angle===90){ctx.translate(w,0);ctx.rotate(Math.PI/2);ctx.drawImage(image,0,0,h,w);}
    else if(angle===180){ctx.translate(w,h);ctx.rotate(Math.PI);ctx.drawImage(image,0,0,w,h);}
    else if(angle===270){ctx.translate(0,h);ctx.rotate(-Math.PI/2);ctx.drawImage(image,0,0,h,w);}
    else{ctx.drawImage(image,0,0,w,h);}
    ctx.restore();
    if(dtPhoto.previewMode==="edited")dtPhotoDrawEditedText(ctx,w,h);
    dtPhoto.redactions.forEach(function(mark){
      ctx.fillStyle="#050607";ctx.fillRect(mark.x,mark.y,mark.w,mark.h);
      ctx.strokeStyle="rgba(220,228,237,.8)";ctx.lineWidth=Math.max(1,Math.round(w/1200));ctx.strokeRect(mark.x,mark.y,mark.w,mark.h);
    });
    if(dtPhoto.selection){
      var sel=dtPhoto.selection,x=Math.min(sel.x,sel.x2),y=Math.min(sel.y,sel.y2),rw=Math.abs(sel.x2-sel.x),rh=Math.abs(sel.y2-sel.y);
      ctx.save();
      if(dtPhoto.mode==="crop"){ctx.strokeStyle="#d9e0e8";ctx.lineWidth=Math.max(2,w/700);ctx.setLineDash([9,6]);ctx.strokeRect(x,y,rw,rh);}
      else{ctx.fillStyle="rgba(205,215,226,.28)";ctx.fillRect(x,y,rw,rh);ctx.strokeStyle="#e1e7ed";ctx.lineWidth=Math.max(2,w/700);ctx.strokeRect(x,y,rw,rh);}
      ctx.restore();
    }
    var stage=dtPhotoEl("dt-photo-stage");if(stage)stage.hidden=false;
    var drop=dtPhotoEl("dt-photo-drop");if(drop)drop.hidden=true;
    var save=dtPhotoEl("dt-photo-save");if(save)save.disabled=false;
    var rotate=dtPhotoEl("dt-photo-rotate");if(rotate)rotate.disabled=false;
    var clear=dtPhotoEl("dt-photo-clear-marks");if(clear)clear.disabled=!(dtPhoto.redactions.length||dtPhoto.crop);
  }
  function dtPhotoRender(){
    if(!dtPhoto.image)return;
    dtPhotoDraw();
    var apply=dtPhotoEl("dt-photo-apply-crop");if(apply)apply.hidden=!dtPhoto.crop;
  }
  function dtPhotoSetMode(mode){
    dtPhoto.mode=mode;dtPhoto.selection=null;
    document.querySelectorAll("[data-photo-mode]").forEach(function(button){
      button.classList.toggle("active",button.getAttribute("data-photo-mode")===mode);
    });
    var hints={view:"Preview the source document. Redactions and crop marks remain visible.",redact:"Drag across sensitive content to apply an opaque redaction.",crop:"Drag across the image to select the area to keep."};
    var hint=dtPhotoEl("dt-photo-mode-hint");if(hint)hint.textContent=hints[mode]||hints.view;
    var canvas=dtPhotoEl("dt-photo-canvas");if(canvas)canvas.style.cursor=mode==="view"?"default":"crosshair";
    dtPhotoRender();
  }
  function dtPhotoAcceptFile(file){
    if(!file)return;
    if(!/^image\\/(jpeg|png|webp)$/i.test(file.type)){dtPhotoStatus("Unsupported file type. Please choose a JPG, PNG or WEBP image.",true);return;}
    if(file.size>15*1024*1024){dtPhotoStatus("This image is larger than 15 MB. Please choose a smaller file.",true);return;}
    if(dtPhoto.loadedUrl)URL.revokeObjectURL(dtPhoto.loadedUrl);
    var url=URL.createObjectURL(file),img=new Image();
    dtPhoto.loadedUrl=url;
    img.onload=function(){
      dtPhoto.image=img;dtPhoto.fileName=(file.name||"document").replace(/\\.[^.]+$/,"").replace(/[^a-z0-9_-]+/gi,"-").slice(0,48)||"document";
      dtPhoto.rotation=0;dtPhoto.redactions=[];dtPhoto.crop=null;dtPhoto.selection=null;dtPhoto.previewMode="original";dtPhoto.textRegions=[];
      var name=dtPhotoEl("dt-photo-filename");if(name)name.textContent=file.name+" · "+img.naturalWidth+" × "+img.naturalHeight;
      dtPhotoRender();dtPhotoSetMode("view");dtPhotoRenderLines([]);dtPhotoUpdateSwitch();
      dtPhotoOcrStatus("Image ready. Run OCR to extract text, or add a transcription manually.");
      dtPhotoStatus("Image loaded locally. The original file has not been changed.",false);
      var output=dtPhotoEl("dt-photo-output");if(output){output.hidden=true;output.innerHTML="";}
    };
    img.onerror=function(){dtPhotoStatus("The selected image could not be opened.",true);URL.revokeObjectURL(url);dtPhoto.loadedUrl="";};
    img.src=url;
  }
  function dtPhotoLoadOcr(){
    if(window.Tesseract)return Promise.resolve(window.Tesseract);
    if(dtPhoto.ocrPromise)return dtPhoto.ocrPromise;
    dtPhoto.ocrPromise=new Promise(function(resolve,reject){
      var script=document.createElement("script");
      script.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      script.crossOrigin="anonymous";
      script.onload=function(){if(window.Tesseract)resolve(window.Tesseract);else reject(Error("OCR engine did not initialize."));};
      script.onerror=function(){reject(Error("Could not load OCR engine. Check your internet connection and try again."));};
      document.head.appendChild(script);
    }).catch(function(error){dtPhoto.ocrPromise=null;throw error;});
    return dtPhoto.ocrPromise;
  }
  async function dtPhotoExtract(){
    if(!dtPhoto.image){dtPhotoOcrStatus("Upload an image before starting OCR.",true);return;}
    var button=dtPhotoEl("dt-photo-ocr");if(button)button.disabled=true;
    try{
      dtPhotoOcrStatus("Loading recognition engine and language data…");
      var engine=await dtPhotoLoadOcr();
      dtPhotoOcrStatus("Recognizing text in your browser…");
      var language=(dtPhotoEl("dt-photo-language")||{}).value||"eng";
      dtPhoto.selection=null;dtPhotoDraw();
      var result=await engine.recognize(dtPhotoEl("dt-photo-canvas"),language,{logger:function(info){
        if(info&&info.status==="recognizing text"&&typeof info.progress==="number")dtPhotoOcrStatus("Recognizing text… "+Math.round(info.progress*100)+"%");
        else if(info&&info.status==="loading language traineddata")dtPhotoOcrStatus("Downloading language data…");
      }});
      var ocrLines=result&&result.data&&result.data.lines||[];
      dtPhoto.textRegions=ocrLines.map(function(line){
        var box=line&&line.bbox||{};
        var left=Number(box.x0!=null?box.x0:box.left),top=Number(box.y0!=null?box.y0:box.top);
        var right=Number(box.x1!=null?box.x1:box.right),bottom=Number(box.y1!=null?box.y1:box.bottom);
        return [left,top,right,bottom].every(Number.isFinite)&&right>left&&bottom>top
          ?{left:left,top:top,right:right,bottom:bottom,originalText:String(line.text||"").trim()}:null;
      });
      var lines=ocrLines.map(function(line){return String(line.text||"").trim();}).filter(function(line){return line.length>0;});
      if(lines.length!==dtPhoto.textRegions.length){
        dtPhoto.textRegions=ocrLines.filter(function(line){return String(line.text||"").trim().length>0;}).map(function(line){
          var box=line&&line.bbox||{};
          var left=Number(box.x0!=null?box.x0:box.left),top=Number(box.y0!=null?box.y0:box.top);
          var right=Number(box.x1!=null?box.x1:box.right),bottom=Number(box.y1!=null?box.y1:box.bottom);
          return [left,top,right,bottom].every(Number.isFinite)&&right>left&&bottom>top
            ?{left:left,top:top,right:right,bottom:bottom,originalText:String(line.text||"").trim()}:null;
        });
      }
      dtPhoto.previewMode="original";
      dtPhotoRenderLines(lines);
      dtPhotoUpdateSwitch();
      dtPhotoOcrStatus(lines.length?"Extracted "+lines.length+" text lines. Review and correct them before export.":"No readable text was detected. You can enter lines manually.");
      dtPhotoStatus("OCR completed locally. Recognition may contain errors; verify every line against the source.",false);
    }catch(error){dtPhotoOcrStatus(error&&error.message?error.message:"OCR could not be completed.",true);dtPhotoStatus("OCR is unavailable. Manual transcription remains available.",true);}
    finally{if(button)button.disabled=false;}
  }
  function dtPhotoPoint(event){
    var canvas=dtPhotoEl("dt-photo-canvas"),rect=canvas.getBoundingClientRect();
    return {x:Math.max(0,Math.min(canvas.width,(event.clientX-rect.left)*(canvas.width/rect.width))),y:Math.max(0,Math.min(canvas.height,(event.clientY-rect.top)*(canvas.height/rect.height)))};
  }
  function dtPhotoStartSelection(event){
    if(!dtPhoto.image||dtPhoto.mode==="view")return;
    event.preventDefault();
    var point=dtPhotoPoint(event);dtPhoto.selection={x:point.x,y:point.y,x2:point.x,y2:point.y};
    var canvas=dtPhotoEl("dt-photo-canvas");if(canvas&&canvas.setPointerCapture)canvas.setPointerCapture(event.pointerId);
    dtPhotoDraw();
  }
  function dtPhotoMoveSelection(event){
    if(!dtPhoto.selection)return;
    var point=dtPhotoPoint(event);dtPhoto.selection.x2=point.x;dtPhoto.selection.y2=point.y;dtPhotoDraw();
  }
  function dtPhotoEndSelection(){
    if(!dtPhoto.selection)return;
    var s=dtPhoto.selection,x=Math.min(s.x,s.x2),y=Math.min(s.y,s.y2),w=Math.abs(s.x2-s.x),h=Math.abs(s.y2-s.y);
    dtPhoto.selection=null;
    if(w<8||h<8){dtPhotoRender();return;}
    if(dtPhoto.mode==="redact"){
      dtPhoto.redactions.push({x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h)});
      dtPhotoStatus("Redaction applied to the working copy. The covered pixels will be permanently obscured in the export.",false);
    }else if(dtPhoto.mode==="crop"){
      dtPhoto.crop={x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h)};
      dtPhotoStatus("Crop area selected. Apply crop to continue.",false);
    }
    dtPhotoRender();
  }
  function dtPhotoCreateNativeCanvas(){
    var image=dtPhoto.image;
    if(!image)throw Error("No source image is available.");
    var iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height;
    var angle=((dtPhoto.rotation%360)+360)%360;
    var width=(angle===90||angle===270)?ih:iw;
    var height=(angle===90||angle===270)?iw:ih;
    var canvas=document.createElement("canvas");
    canvas.width=width;canvas.height=height;
    var ctx=canvas.getContext("2d");
    if(!ctx)throw Error("The browser could not create an image canvas.");
    if(angle===90){ctx.translate(width,0);ctx.rotate(Math.PI/2);ctx.drawImage(image,0,0,iw,ih);}
    else if(angle===180){ctx.translate(width,height);ctx.rotate(Math.PI);ctx.drawImage(image,0,0,iw,ih);}
    else if(angle===270){ctx.translate(0,height);ctx.rotate(-Math.PI/2);ctx.drawImage(image,0,0,iw,ih);}
    else{ctx.drawImage(image,0,0,width,height);}
    return canvas;
  }
  function dtPhotoApplyCrop(){
    if(!dtPhoto.crop||!dtPhoto.image)return;
    var preview=dtPhotoEl("dt-photo-canvas"),r=dtPhoto.crop;
    dtPhoto.selection=null;
    try{
      var native=dtPhotoCreateNativeCanvas();
      var sx=native.width/preview.width,sy=native.height/preview.height;
      var x=Math.max(0,Math.min(native.width-1,Math.round(r.x*sx)));
      var y=Math.max(0,Math.min(native.height-1,Math.round(r.y*sy)));
      var width=Math.max(1,Math.min(native.width-x,Math.round(r.w*sx)));
      var height=Math.max(1,Math.min(native.height-y,Math.round(r.h*sy)));
      var next=document.createElement("canvas");next.width=width;next.height=height;
      var ctx=next.getContext("2d");if(!ctx)throw Error("The browser could not create the cropped image.");
      ctx.drawImage(native,x,y,width,height,0,0,width,height);
      var img=new Image();
      img.onload=function(){
        dtPhoto.image=img;dtPhoto.rotation=0;dtPhoto.redactions=[];dtPhoto.crop=null;
        dtPhoto.textRegions=[];dtPhoto.previewMode="original";
        dtPhotoRender();dtPhotoUpdateSwitch();dtPhotoSetMode("view");
        dtPhotoStatus("Crop applied at the source image resolution. Run Extract text again to refresh text positions.",false);
      };
      img.onerror=function(){dtPhotoStatus("The cropped image could not be generated.",true);};
      img.src=next.toDataURL("image/png");
    }catch(error){dtPhotoStatus(error&&error.message?error.message:"Could not apply the crop.",true);}
  }
  function dtPhotoRotate(){
    if(!dtPhoto.image)return;
    dtPhoto.selection=null;dtPhoto.crop=null;dtPhoto.textRegions=[];
    dtPhoto.previewMode="original";
    dtPhoto.rotation=((dtPhoto.rotation+90)%360);
    dtPhotoRender();dtPhotoUpdateSwitch();dtPhotoSetMode("view");
    dtPhotoStatus("Image rotated for preview and export without reducing source resolution. Run Extract text again to refresh text positions.",false);
  }
  function dtPhotoClearMarks(){
    dtPhoto.redactions=[];dtPhoto.crop=null;dtPhoto.selection=null;dtPhotoRender();dtPhotoStatus("Redaction and crop marks cleared from the working copy.",false);
  }
  function dtPhotoExport(){
    if(!dtPhoto.image){dtPhotoStatus("Upload an image before exporting.",true);return;}
    dtPhoto.selection=null;dtPhoto.crop=null;
    var previousPreview=dtPhoto.previewMode;
    var save=dtPhotoEl("dt-photo-save");if(save)save.disabled=true;
    try{
      dtPhoto.previewMode="edited";
      var out=dtPhotoCreateNativeCanvas();
      var ctx=out.getContext("2d");if(!ctx)throw Error("The browser could not create the full-resolution export.");
      var preview=dtPhotoEl("dt-photo-canvas");
      var sx=out.width/preview.width,sy=out.height/preview.height;
      if(dtPhoto.previewMode==="edited"){
        var area=dtPhotoEl("dt-photo-lines");
        var fields=area?Array.prototype.slice.call(area.querySelectorAll(".dt-photo-line-input")):[];
        fields.forEach(function(input,index){
          var text=String(input.value||"").trim(),region=dtPhoto.textRegions[index];
          if(!region||text===String(region.originalText||"").trim())return;
          var x=Math.max(0,Math.round(region.left*sx)),y=Math.max(0,Math.round(region.top*sy));
          var originalWidth=Math.max(1,Math.round((region.right-region.left)*sx));
          var originalHeight=Math.max(1,Math.round((region.bottom-region.top)*sy));
          var fontSize=Math.max(12,Math.round(originalHeight*.76));
          ctx.font="600 "+fontSize+"px Arial, sans-serif";
          var pad=Math.max(4,Math.round(fontSize*.28));
          var measured=Math.ceil(ctx.measureText(text).width)+pad*2;
          var boxWidth=Math.min(Math.max(originalWidth,measured),Math.max(1,out.width-x-3));
          var boxHeight=Math.max(originalHeight+4,fontSize+pad*2);
          if(y+boxHeight>out.height)boxHeight=Math.max(1,out.height-y);
          ctx.fillStyle="#f4f1e9";ctx.fillRect(x,y,boxWidth,boxHeight);
          ctx.strokeStyle="#c18a43";ctx.lineWidth=Math.max(1,Math.round(out.width/2400));
          ctx.strokeRect(x+.5,y+.5,Math.max(1,boxWidth-1),Math.max(1,boxHeight-1));
          if(text){
            ctx.fillStyle="#17212b";ctx.textBaseline="middle";
            ctx.fillText(text,x+pad,y+boxHeight/2,Math.max(1,boxWidth-pad*2));
          }
          ctx.fillStyle="#8a5b21";ctx.font="700 "+Math.max(8,Math.round(8*sx))+"px Arial, sans-serif";
          ctx.textBaseline="top";ctx.fillText("EDITED",x+2,Math.max(0,y-Math.max(9,Math.round(10*sy))));
        });
      }
      if(dtPhoto.redactions.length){
        dtPhoto.redactions.forEach(function(mark){
          var x=Math.round(mark.x*sx),y=Math.round(mark.y*sy);
          var w=Math.max(1,Math.round(mark.w*sx)),h=Math.max(1,Math.round(mark.h*sy));
          ctx.fillStyle="#050607";ctx.fillRect(x,y,w,h);
          ctx.strokeStyle="rgba(220,228,237,.8)";ctx.lineWidth=Math.max(1,Math.round(out.width/2400));ctx.strokeRect(x,y,w,h);
        });
      }
      // Keep the original pixel dimensions; PNG encoding is lossless.
      var watermarkText="EDITED COPY — NOT ORIGINAL";
      var watermarkSize=Math.max(12,Math.round(Math.min(out.width,out.height)*.018));
      ctx.save();
      ctx.font="700 "+watermarkSize+"px Arial, sans-serif";
      var watermarkWidth=Math.ceil(ctx.measureText(watermarkText).width)+watermarkSize*1.5;
      var watermarkHeight=watermarkSize*2.2;
      var wx=Math.max(0,out.width-watermarkWidth-12),wy=12;
      ctx.fillStyle="rgba(5,8,12,.82)";ctx.fillRect(wx,wy,watermarkWidth,watermarkHeight);
      ctx.fillStyle="#f0f3f6";ctx.textBaseline="middle";
      ctx.fillText(watermarkText,wx+watermarkSize*.75,wy+watermarkHeight/2);
      ctx.restore();
      var width=out.width,height=out.height;
      out.toBlob(function(blob){
        if(!blob){dtPhotoStatus("The browser could not create the full-resolution PNG.",true);if(save)save.disabled=false;return;}
        var url=URL.createObjectURL(blob),output=dtPhotoEl("dt-photo-output");
        if(output){
          output.hidden=false;
          output.innerHTML='<div class="dt-photo-output-head"><div><b>Full-resolution export ready</b><span>'+width.toLocaleString()+' × '+height.toLocaleString()+' px · Lossless PNG</span></div><a id="dt-photo-download" download="'+dtSafe(dtPhoto.fileName||"document")+'-edited-copy.png" href="'+url+'">Download PNG</a></div><img class="dt-photo-output-image" alt="Full-resolution edited image copy" src="'+url+'">';
          output.scrollIntoView({behavior:"smooth",block:"nearest"});
        }
        dtPhoto.previewMode=previousPreview;dtPhotoDraw();dtPhotoUpdateSwitch();
        dtPhotoStatus("Full-resolution edited copy created. Original pixel dimensions preserved; PNG export is lossless.",false);
        if(save)save.disabled=false;
      },"image/png");
    }catch(error){
      dtPhoto.previewMode=previousPreview;dtPhotoDraw();dtPhotoUpdateSwitch();
      dtPhotoStatus(error&&error.message?error.message:"Could not export the full-resolution image.",true);
      if(save)save.disabled=false;
    }
  }
  function dtPhotoInit(){
    var file=dtPhotoEl("dt-photo-file"),drop=dtPhotoEl("dt-photo-drop"),canvas=dtPhotoEl("dt-photo-canvas");
    if(!file||!drop||!canvas)return;
    file.addEventListener("change",function(){if(file.files&&file.files[0])dtPhotoAcceptFile(file.files[0]);file.value="";});
    document.addEventListener("paste",function(event){
      var page=dtPhotoEl("dt-page-photo-editor");
      if(!page||!page.classList.contains("admin-folder-visible"))return;
      var target=event.target;
      if(target&&(/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)||target.isContentEditable))return;
      var items=event.clipboardData&&event.clipboardData.items;
      if(!items)return;
      for(var i=0;i<items.length;i++){
        var item=items[i];
        if(item.kind==="file"&&/^image\\//i.test(item.type)){
          var pasted=item.getAsFile();
          if(pasted){event.preventDefault();dtPhotoAcceptFile(pasted);dtPhotoStatus("Pasted image loaded locally. The original clipboard image has not been changed.",false);}
          return;
        }
      }
    });
    drop.addEventListener("click",function(event){if(event.target!==file)file.click();});
    drop.addEventListener("keydown",function(event){if(event.key==="Enter"||event.key===" "){event.preventDefault();file.click();}});
    ["dragenter","dragover"].forEach(function(name){drop.addEventListener(name,function(event){event.preventDefault();drop.classList.add("dragover");});});
    ["dragleave","drop"].forEach(function(name){drop.addEventListener(name,function(event){event.preventDefault();drop.classList.remove("dragover");});});
    drop.addEventListener("drop",function(event){var f=event.dataTransfer&&event.dataTransfer.files&&event.dataTransfer.files[0];dtPhotoAcceptFile(f);});
    canvas.addEventListener("pointerdown",dtPhotoStartSelection);canvas.addEventListener("pointermove",dtPhotoMoveSelection);canvas.addEventListener("pointerup",dtPhotoEndSelection);canvas.addEventListener("pointercancel",dtPhotoEndSelection);
    document.querySelectorAll("[data-photo-mode]").forEach(function(button){button.addEventListener("click",function(){dtPhotoSetMode(button.getAttribute("data-photo-mode"));});});
    if(dtPhotoEl("dt-photo-ocr"))dtPhotoEl("dt-photo-ocr").addEventListener("click",dtPhotoExtract);
    if(dtPhotoEl("dt-photo-rotate"))dtPhotoEl("dt-photo-rotate").addEventListener("click",dtPhotoRotate);
    if(dtPhotoEl("dt-photo-clear-marks"))dtPhotoEl("dt-photo-clear-marks").addEventListener("click",dtPhotoClearMarks);
    if(dtPhotoEl("dt-photo-apply-crop"))dtPhotoEl("dt-photo-apply-crop").addEventListener("click",dtPhotoApplyCrop);
    if(dtPhotoEl("dt-photo-save"))dtPhotoEl("dt-photo-save").addEventListener("click",dtPhotoExport);
    if(dtPhotoEl("dt-photo-add-line"))dtPhotoEl("dt-photo-add-line").addEventListener("click",function(){var lines=dtPhotoReadLines();lines.push("");dtPhotoRenderLines(lines);var inputs=dtPhotoEl("dt-photo-lines").querySelectorAll(".dt-photo-line-input");if(inputs.length)inputs[inputs.length-1].focus();});
    if(dtPhotoEl("dt-photo-lines"))dtPhotoEl("dt-photo-lines").addEventListener("click",function(event){
      var button=event.target.closest("[data-photo-remove-line]");if(!button)return;
      var inputs=Array.prototype.slice.call(dtPhotoEl("dt-photo-lines").querySelectorAll(".dt-photo-line-input"));
      var index=Number(button.getAttribute("data-photo-remove-line"));
      dtPhoto.textRegions.splice(index,1);
      dtPhotoRenderLines(inputs.filter(function(_,i){return i!==index;}).map(function(input){return input.value;}));
      if(dtPhoto.previewMode==="edited")dtPhotoDraw();
    });
    if(dtPhotoEl("dt-photo-lines"))dtPhotoEl("dt-photo-lines").addEventListener("input",function(){if(dtPhoto.previewMode==="edited")dtPhotoDraw();});
    if(dtPhotoEl("dt-photo-switch"))dtPhotoEl("dt-photo-switch").addEventListener("click",dtPhotoSwitch);
    dtPhotoUpdateSwitch();
    if(dtPhotoEl("dt-photo-remove"))dtPhotoEl("dt-photo-remove").addEventListener("click",function(){
      if(dtPhoto.loadedUrl)URL.revokeObjectURL(dtPhoto.loadedUrl);
      dtPhoto.image=null;dtPhoto.loadedUrl="";dtPhoto.redactions=[];dtPhoto.crop=null;dtPhoto.selection=null;dtPhoto.textRegions=[];dtPhoto.previewMode="original";
      var stage=dtPhotoEl("dt-photo-stage"),placeholder=dtPhotoEl("dt-photo-drop"),save=dtPhotoEl("dt-photo-save"),output=dtPhotoEl("dt-photo-output");
      if(stage)stage.hidden=true;if(placeholder)placeholder.hidden=false;if(save)save.disabled=true;if(output){output.hidden=true;output.innerHTML="";}
      dtPhotoUpdateSwitch();
      dtPhotoOcrStatus("Upload an image to begin. OCR runs locally in your browser.");dtPhotoStatus("Image removed from the editing session.",false);dtPhotoRenderLines([]);
    });
    dtPhotoSetMode("view");
  }
  dtPhotoInit();
  var dtDesign={image:null,fileName:"design",loadedUrl:"",layers:[],selected:-1,previewMode:false,dragging:false};
  function dtDesignEl(id){return document.getElementById(id);}
  function dtDesignStatus(message,isError){
    var el=dtDesignEl("dt-design-message");if(!el)return;
    el.textContent=message||"";el.classList.toggle("error",!!isError);el.classList.toggle("visible",!!message);
  }
  function dtDesignScale(){
    if(!dtDesign.image)return 1;
    return Math.min(1,1800/Math.max(dtDesign.image.naturalWidth||dtDesign.image.width,dtDesign.image.naturalHeight||dtDesign.image.height));
  }
  function dtDesignFont(ctx,layer,scale){
    ctx.font=String(layer.weight||"700")+" "+Math.max(1,(Number(layer.size)||48)*scale)+"px "+(layer.font||"Arial, sans-serif");
  }
  function dtDesignMetrics(ctx,layer,width,height,scale){
    dtDesignFont(ctx,layer,scale);
    var lines=String(layer.text||"").split(String.fromCharCode(10)).slice(0,20);
    if(!lines.length)lines=[""];
    var size=Math.max(1,(Number(layer.size)||48)*scale),lineHeight=size*1.2;
    var maxWidth=0;
    lines.forEach(function(line){maxWidth=Math.max(maxWidth,ctx.measureText(line).width);});
    var x=(Number(layer.x)||0)*width/100,y=(Number(layer.y)||0)*height/100;
    var left=layer.align==="left"?x:layer.align==="right"?x-maxWidth:x-maxWidth/2;
    return {lines:lines,x:x,y:y,left:left,right:left+maxWidth,top:y-(lines.length*lineHeight)/2,bottom:y+(lines.length*lineHeight)/2,lineHeight:lineHeight};
  }
  function dtDesignDraw(ctx,width,height,showSelection){
    if(!dtDesign.image)return;
    ctx.drawImage(dtDesign.image,0,0,width,height);
    if(!dtDesign.previewMode)return;
    dtDesign.layers.forEach(function(layer,index){
      if(!layer.text)return;
      var scale=width/(dtDesign.image.naturalWidth||dtDesign.image.width);
      var bounds=dtDesignMetrics(ctx,layer,width,height,scale);
      dtDesignFont(ctx,layer,scale);
      ctx.fillStyle=layer.colour||"#ffffff";
      ctx.textAlign=layer.align||"center";ctx.textBaseline="middle";
      bounds.lines.forEach(function(line,lineIndex){
        var y=bounds.y+(lineIndex-(bounds.lines.length-1)/2)*bounds.lineHeight;
        ctx.fillText(line,bounds.x,y);
      });
      if(showSelection&&index===dtDesign.selected){
        var pad=Math.max(5,8*scale);
        ctx.save();ctx.strokeStyle="rgba(205,218,230,.9)";ctx.lineWidth=Math.max(1,1.5*scale);
        ctx.setLineDash([6*scale,4*scale]);
        ctx.strokeRect(bounds.left-pad,bounds.top-pad,Math.max(1,bounds.right-bounds.left+pad*2),Math.max(1,bounds.bottom-bounds.top+pad*2));
        ctx.restore();
      }
    });
  }
  function dtDesignRender(){
    var canvas=dtDesignEl("dt-design-canvas");if(!canvas||!dtDesign.image)return;
    var scale=dtDesignScale(),width=Math.max(1,Math.round((dtDesign.image.naturalWidth||dtDesign.image.width)*scale)),height=Math.max(1,Math.round((dtDesign.image.naturalHeight||dtDesign.image.height)*scale));
    canvas.width=width;canvas.height=height;
    var ctx=canvas.getContext("2d");if(!ctx){dtDesignStatus("The browser could not render the image canvas.",true);return;}
    dtDesignDraw(ctx,width,height,true);
    var stage=dtDesignEl("dt-design-stage"),drop=dtDesignEl("dt-design-drop"),save=dtDesignEl("dt-design-save"),add=dtDesignEl("dt-design-add-layer"),switchButton=dtDesignEl("dt-design-switch");
    if(stage)stage.hidden=false;if(drop)drop.hidden=true;if(save)save.disabled=false;if(add)add.disabled=false;if(switchButton)switchButton.disabled=false;
    dtDesignUpdateLayers();
    var hint=dtDesignEl("dt-design-preview-hint");if(hint)hint.textContent=dtDesign.previewMode?"Edited preview · drag text to reposition":"Original image preview";
    if(switchButton)switchButton.textContent=dtDesign.previewMode?"Switch to original":"Switch to edited preview";
  }
  function dtDesignUpdateLayers(){
    var list=dtDesignEl("dt-design-layer-list"),remove=dtDesignEl("dt-design-remove-layer");
    if(list){
      list.innerHTML=dtDesign.layers.map(function(layer,index){return '<option value="'+index+'">'+dtSafe((layer.text||"Text layer "+(index+1)).replace(/\\s+/g," ").slice(0,42))+'</option>';}).join("")||'<option value="">No text layers</option>';
      list.disabled=!dtDesign.layers.length;
      if(dtDesign.selected>=0&&dtDesign.selected<dtDesign.layers.length)list.value=String(dtDesign.selected);
    }
    if(remove)remove.disabled=dtDesign.selected<0||!dtDesign.layers[dtDesign.selected];
    var ids=["dt-design-font","dt-design-weight","dt-design-size","dt-design-colour","dt-design-align","dt-design-x","dt-design-y"];
    var layer=dtDesign.layers[dtDesign.selected];
    var textInput=dtDesignEl("dt-design-text");
    if(textInput)textInput.disabled=!dtDesign.image;
    ids.forEach(function(id){var el=dtDesignEl(id);if(el)el.disabled=!layer;});
    if(layer){
      var values={"dt-design-text":layer.text,"dt-design-font":layer.font,"dt-design-weight":layer.weight,"dt-design-size":layer.size,"dt-design-colour":layer.colour,"dt-design-align":layer.align,"dt-design-x":layer.x,"dt-design-y":layer.y};
      Object.keys(values).forEach(function(id){var el=dtDesignEl(id);if(el&&document.activeElement!==el)el.value=values[id];});
    }else if(!dtDesign.image&&textInput){
      textInput.value="";
    }
  }
  function dtDesignSetFile(file){
    if(!file)return;
    if(!/^image\\/(jpeg|png|webp)$/i.test(file.type)){dtDesignStatus("Unsupported file type. Choose a JPG, PNG or WEBP image.",true);return;}
    if(file.size>15*1024*1024){dtDesignStatus("This image is larger than 15 MB.",true);return;}
    if(dtDesign.loadedUrl)URL.revokeObjectURL(dtDesign.loadedUrl);
    var url=URL.createObjectURL(file),img=new Image();dtDesign.loadedUrl=url;
    img.onload=function(){
      dtDesign.image=img;dtDesign.layers=[];dtDesign.selected=-1;dtDesign.previewMode=false;
      var base=file.name||"design",dot=base.lastIndexOf(".");if(dot>0)base=base.slice(0,dot);
      dtDesign.fileName=base.replace(/[^a-z0-9_-]+/gi,"-").slice(0,48)||"design";
      var label=dtDesignEl("dt-design-filename");if(label)label.textContent=(file.name||"Image")+" · "+img.naturalWidth+" × "+img.naturalHeight;
      var output=dtDesignEl("dt-design-output");if(output){output.hidden=true;output.innerHTML="";}
      dtDesignRender();dtDesignStatus("Image loaded locally. Add text layers to build your design.",false);
    };
    img.onerror=function(){dtDesignStatus("The selected image could not be opened.",true);URL.revokeObjectURL(url);dtDesign.loadedUrl="";};
    img.src=url;
  }
  function dtDesignAddLayer(){
    if(!dtDesign.image){dtDesignStatus("Upload an image before adding text.",true);return;}
    var input=dtDesignEl("dt-design-text"),text=String(input&&input.value||"").trim();
    if(!text){dtDesignStatus("Enter text before adding a layer.",true);if(input)input.focus();return;}
    dtDesign.layers.push({text:text,font:"Arial, sans-serif",weight:"700",size:48,colour:"#ffffff",align:"center",x:50,y:50});
    dtDesign.selected=dtDesign.layers.length-1;dtDesign.previewMode=true;
    dtDesignUpdateLayers();dtDesignRender();dtDesignStatus("Text layer added. Adjust its style or drag it to position.",false);
  }
  function dtDesignUpdateSelected(){
    var layer=dtDesign.layers[dtDesign.selected];if(!layer)return;
    var map={"dt-design-text":"text","dt-design-font":"font","dt-design-weight":"weight","dt-design-size":"size","dt-design-colour":"colour","dt-design-align":"align","dt-design-x":"x","dt-design-y":"y"};
    Object.keys(map).forEach(function(id){
      var el=dtDesignEl(id);if(!el)return;
      var key=map[id],value=el.value;
      if(key==="size")value=Math.max(8,Math.min(500,Number(value)||48));
      if(key==="x"||key==="y")value=Math.max(0,Math.min(100,Number(value)||0));
      layer[key]=value;
    });
    dtDesignUpdateLayers();dtDesignRender();
  }
  function dtDesignPoint(event){
    var canvas=dtDesignEl("dt-design-canvas"),rect=canvas.getBoundingClientRect();
    return {x:(event.clientX-rect.left)*(canvas.width/rect.width),y:(event.clientY-rect.top)*(canvas.height/rect.height)};
  }
  function dtDesignPointerDown(event){
    if(!dtDesign.image||!dtDesign.previewMode||!dtDesign.layers.length)return;
    var point=dtDesignPoint(event),ctx=dtDesignEl("dt-design-canvas").getContext("2d"),scale=dtDesignScale(),found=-1;
    for(var i=dtDesign.layers.length-1;i>=0;i--){
      var bounds=dtDesignMetrics(ctx,dtDesign.layers[i],ctx.canvas.width,ctx.canvas.height,scale),pad=Math.max(8,12*scale);
      if(point.x>=bounds.left-pad&&point.x<=bounds.right+pad&&point.y>=bounds.top-pad&&point.y<=bounds.bottom+pad){found=i;break;}
    }
    if(found<0)return;
    dtDesign.selected=found;dtDesign.dragging=true;
    var layer=dtDesign.layers[found];layer.x=Math.max(0,Math.min(100,point.x/ctx.canvas.width*100));layer.y=Math.max(0,Math.min(100,point.y/ctx.canvas.height*100));
    dtDesignUpdateLayers();dtDesignRender();
    var canvas=dtDesignEl("dt-design-canvas");if(canvas&&canvas.setPointerCapture)canvas.setPointerCapture(event.pointerId);
  }
  function dtDesignPointerMove(event){
    if(!dtDesign.dragging||dtDesign.selected<0)return;
    var point=dtDesignPoint(event),canvas=dtDesignEl("dt-design-canvas"),layer=dtDesign.layers[dtDesign.selected];
    layer.x=Math.max(0,Math.min(100,point.x/canvas.width*100));layer.y=Math.max(0,Math.min(100,point.y/canvas.height*100));
    dtDesignUpdateLayers();dtDesignRender();
  }
  function dtDesignPointerUp(){dtDesign.dragging=false;}
  function dtDesignSwitch(){
    if(!dtDesign.image){dtDesignStatus("Upload an image first.",true);return;}
    dtDesign.previewMode=!dtDesign.previewMode;dtDesignRender();
    dtDesignStatus(dtDesign.previewMode?"Edited preview is active. Text layers are visible on the image.":"Original image preview is active.",false);
  }
  function dtDesignExport(){
    if(!dtDesign.image){dtDesignStatus("Upload an image before exporting.",true);return;}
    if(!dtDesign.layers.length){dtDesignStatus("Add at least one text layer before exporting.",true);return;}
    var save=dtDesignEl("dt-design-save");if(save)save.disabled=true;
    try{
      var width=dtDesign.image.naturalWidth||dtDesign.image.width,height=dtDesign.image.naturalHeight||dtDesign.image.height;
      var out=document.createElement("canvas");out.width=width;out.height=height;
      var ctx=out.getContext("2d");if(!ctx)throw Error("The browser could not create the full-resolution image.");
      var wasPreview=dtDesign.previewMode;dtDesign.previewMode=true;
      dtDesignDraw(ctx,width,height,false);
      dtDesign.previewMode=wasPreview;
      out.toBlob(function(blob){
        if(!blob){dtDesignStatus("The browser could not create the PNG file.",true);if(save)save.disabled=false;return;}
        var url=URL.createObjectURL(blob),output=dtDesignEl("dt-design-output");
        if(output){
          output.hidden=false;
          output.innerHTML='<div class="dt-design-output-head"><div><b>Edited design ready</b><span>'+width.toLocaleString()+' × '+height.toLocaleString()+' px · PNG</span></div><a download="'+dtSafe(dtDesign.fileName||"design")+'-edited.png" href="'+url+'">Download PNG</a></div><img class="dt-design-output-image" alt="Edited design preview" src="'+url+'">';
          output.scrollIntoView({behavior:"smooth",block:"nearest"});
        }
        dtDesignStatus("Edited design exported at the original image dimensions.",false);if(save)save.disabled=false;
      },"image/png");
    }catch(error){dtDesignStatus(error&&error.message?error.message:"Could not export the image.",true);if(save)save.disabled=false;}
  }
  function dtDesignInit(){
    var file=dtDesignEl("dt-design-file"),drop=dtDesignEl("dt-design-drop"),canvas=dtDesignEl("dt-design-canvas");
    if(!file||!drop||!canvas)return;
    file.addEventListener("change",function(){if(file.files&&file.files[0])dtDesignSetFile(file.files[0]);file.value="";});
    drop.addEventListener("click",function(){file.click();});
    drop.addEventListener("keydown",function(event){if(event.key==="Enter"||event.key===" "){event.preventDefault();file.click();}});
    ["dragenter","dragover"].forEach(function(name){drop.addEventListener(name,function(event){event.preventDefault();drop.classList.add("dragover");});});
    ["dragleave","drop"].forEach(function(name){drop.addEventListener(name,function(event){event.preventDefault();drop.classList.remove("dragover");});});
    drop.addEventListener("drop",function(event){var picked=event.dataTransfer&&event.dataTransfer.files&&event.dataTransfer.files[0];dtDesignSetFile(picked);});
    document.addEventListener("paste",function(event){
      var page=dtDesignEl("dt-page-design-editor");if(!page||!page.classList.contains("admin-folder-visible"))return;
      var target=event.target;if(target&&(/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)||target.isContentEditable))return;
      var items=event.clipboardData&&event.clipboardData.items;if(!items)return;
      for(var i=0;i<items.length;i++){var item=items[i];if(item.kind==="file"&&/^image\\//i.test(item.type)){var pasted=item.getAsFile();if(pasted){event.preventDefault();dtDesignSetFile(pasted);dtDesignStatus("Clipboard image loaded locally.",false);}return;}}
    });
    canvas.addEventListener("pointerdown",dtDesignPointerDown);canvas.addEventListener("pointermove",dtDesignPointerMove);canvas.addEventListener("pointerup",dtDesignPointerUp);canvas.addEventListener("pointercancel",dtDesignPointerUp);
    if(dtDesignEl("dt-design-add-layer"))dtDesignEl("dt-design-add-layer").addEventListener("click",dtDesignAddLayer);
    if(dtDesignEl("dt-design-switch"))dtDesignEl("dt-design-switch").addEventListener("click",dtDesignSwitch);
    if(dtDesignEl("dt-design-save"))dtDesignEl("dt-design-save").addEventListener("click",dtDesignExport);
    if(dtDesignEl("dt-design-layer-list"))dtDesignEl("dt-design-layer-list").addEventListener("change",function(){dtDesign.selected=Number(this.value);dtDesignUpdateLayers();dtDesignRender();});
    if(dtDesignEl("dt-design-remove-layer"))dtDesignEl("dt-design-remove-layer").addEventListener("click",function(){
      if(dtDesign.selected<0)return;
      dtDesign.layers.splice(dtDesign.selected,1);
      dtDesign.selected=dtDesign.layers.length?Math.min(dtDesign.selected,dtDesign.layers.length-1):-1;
      if(dtDesign.selected<0&&dtDesignEl("dt-design-text"))dtDesignEl("dt-design-text").value="";
      dtDesignUpdateLayers();dtDesignRender();
    });
    ["dt-design-text","dt-design-font","dt-design-weight","dt-design-size","dt-design-colour","dt-design-align","dt-design-x","dt-design-y"].forEach(function(id){
      var el=dtDesignEl(id);if(!el)return;
      el.addEventListener("input",dtDesignUpdateSelected);
      el.addEventListener("change",dtDesignUpdateSelected);
    });
    if(dtDesignEl("dt-design-remove-image"))dtDesignEl("dt-design-remove-image").addEventListener("click",function(){
      if(dtDesign.loadedUrl)URL.revokeObjectURL(dtDesign.loadedUrl);
      dtDesign.image=null;dtDesign.loadedUrl="";dtDesign.layers=[];dtDesign.selected=-1;dtDesign.previewMode=false;
      var stage=dtDesignEl("dt-design-stage"),placeholder=dtDesignEl("dt-design-drop"),save=dtDesignEl("dt-design-save"),add=dtDesignEl("dt-design-add-layer"),switchButton=dtDesignEl("dt-design-switch"),output=dtDesignEl("dt-design-output");
      if(stage)stage.hidden=true;if(placeholder)placeholder.hidden=false;if(save)save.disabled=true;if(add)add.disabled=true;if(switchButton)switchButton.disabled=true;if(output){output.hidden=true;output.innerHTML="";}
      dtDesignUpdateLayers();dtDesignStatus("Image removed from the editing session.",false);
    });
    dtDesignUpdateLayers();
  }
  dtDesignInit();

  var dtGif={scenes:[],layers:[],selected:-1,video:null,videoUrl:"",duration:0,currentTime:0,playing:false,raf:0,drag:null,drawing:false,drawMode:false,sceneDragIndex:-1,rotation:0,crop:{x:0,y:0,w:100,h:100},exportUrl:"",counter:0,mode:"video"};
  function dtGifEl(id){return dt(id);}
  function dtGifStatus(message,isError){var el=dtGifEl("dt-gif-message");if(el){el.textContent=message;el.classList.toggle("error",!!isError);}}
  function dtGifTotal(){return dtGif.scenes.reduce(function(sum,scene){return sum+scene.duration;},0);}
  function dtGifPlaybackTotal(){var total=dtGifTotal();return dtGifEl("dt-gif-forverse")&&dtGifEl("dt-gif-forverse").checked?total*2:total;}
  function dtGifMapTime(time){var total=dtGifTotal();if(!total)return 0;var t=Math.max(0,Number(time)||0);if(dtGifEl("dt-gif-forverse")&&dtGifEl("dt-gif-forverse").checked){t=t%(total*2);if(t>total)t=total*2-t;}else t=t%total;if(dtGifEl("dt-gif-reverse")&&dtGifEl("dt-gif-reverse").checked)t=total-t;return Math.max(0,Math.min(total-.001,t));}
  function dtGifThumb(image){try{var canvas=document.createElement("canvas");canvas.width=120;canvas.height=68;var ctx=canvas.getContext("2d");var ratio=Math.min(120/(image.naturalWidth||image.width),68/(image.naturalHeight||image.height));var w=(image.naturalWidth||image.width)*ratio,h=(image.naturalHeight||image.height)*ratio;ctx.fillStyle="#151f29";ctx.fillRect(0,0,120,68);ctx.drawImage(image,(120-w)/2,(68-h)/2,w,h);return canvas.toDataURL("image/jpeg",.65);}catch(_){return "";}}
  function dtGifSyncHeight(){if(!dtGif.scenes.length)return;var scene=dtGif.scenes[0],image=scene.image;if(!image)return;var crop=dtGif.crop||{x:0,y:0,w:100,h:100};var ratio=((image.naturalHeight||image.height)*(crop.h/100))/Math.max(1,(image.naturalWidth||image.width)*(crop.w/100));if(Math.abs(dtGif.rotation%180)===90)ratio=1/ratio;var width=Math.max(120,Number(dtGifEl("dt-gif-export-width")&&dtGifEl("dt-gif-export-width").value)||640);var height=Math.max(80,Math.min(960,Math.round(width*ratio)));var field=dtGifEl("dt-gif-export-height");if(field)field.value=height;}
  function dtGifToggle(id,button){var panel=dtGifEl(id);if(!panel)return;panel.hidden=!panel.hidden;if(button)button.classList.toggle("active",!panel.hidden);}
  function dtGifSetMode(mode){dtGif.mode=mode;var video=mode==="video",videoSource=dtGifEl("dt-gif-video-source"),imageSource=dtGifEl("dt-gif-images-source");if(videoSource)videoSource.hidden=!video;if(imageSource)imageSource.hidden=video;["video","images"].forEach(function(name){var button=dtGifEl("dt-gif-mode-"+name);if(button){var active=name===mode;button.classList.toggle("active",active);button.setAttribute("aria-selected",active?"true":"false");}});if(video&&dtGif.video){var tools=dtGifEl("dt-gif-video-tools");if(tools)tools.hidden=false;}else if(!video){var videoTools=dtGifEl("dt-gif-video-tools");if(videoTools)videoTools.hidden=true;}}
  function dtGifApplyCrop(){var ids=["x","y","w","h"],crop={};ids.forEach(function(key){var value=Number(dtGifEl("dt-gif-crop-"+key).value);crop[key]=Math.max(key==="w"||key==="h"?5:0,Math.min(100,value||0));});crop.w=Math.min(crop.w,100-crop.x);crop.h=Math.min(crop.h,100-crop.y);dtGif.crop=crop;dtGifSyncHeight();dtGifRender();dtGifStatus("Crop area applied to the GIF preview.",false);}
  function dtGifResetCrop(){dtGif.crop={x:0,y:0,w:100,h:100};dtGifSetField("dt-gif-crop-x",0);dtGifSetField("dt-gif-crop-y",0);dtGifSetField("dt-gif-crop-w",100);dtGifSetField("dt-gif-crop-h",100);dtGifSyncHeight();dtGifRender();}
  function dtGifRotate(){dtGif.rotation=(dtGif.rotation+90)%360;dtGifSyncHeight();dtGifRender();dtGifStatus("Rotation: "+dtGif.rotation+"°.",false);}
  function dtGifStartDraw(){if(!dtGif.scenes.length)return;dtGif.drawMode=!dtGif.drawMode;var button=dtGifEl("dt-gif-draw-toggle");if(button){button.classList.toggle("active",dtGif.drawMode);button.textContent=dtGif.drawMode?"Finish Draw":"Draw";}dtGifStatus(dtGif.drawMode?"Draw on the preview canvas. Pointer strokes are added as an editable layer.":"Drawing mode closed.",false);}
  function dtGifAddDrawStroke(point){var total=dtGifTotal(),layer={id:++dtGif.counter,type:"draw",name:"Drawing "+(dtGif.layers.filter(function(item){return item.type==="draw";}).length+1),points:[{x:point.x,y:point.y}],color:"#ffffff",lineWidth:5,start:0,end:Math.max(.2,total),x:0,y:0,w:100,h:100,motionEnabled:false,motion:"none"};dtGif.layers.push(layer);dtGif.selected=dtGif.layers.length-1;dtGif.drawing=true;dtGifRefreshLayers();}
  function dtGifFmt(seconds){seconds=Math.max(0,Number(seconds)||0);var m=Math.floor(seconds/60),s=(seconds%60).toFixed(1).padStart(4,"0");return String(m).padStart(2,"0")+":"+s;}
  function dtGifSceneAt(time){var cursor=0;for(var i=0;i<dtGif.scenes.length;i++){var scene=dtGif.scenes[i];if(time<cursor+scene.duration||i===dtGif.scenes.length-1)return {scene:scene,index:i,offset:time-cursor,start:cursor};cursor+=scene.duration;}return null;}
  function dtGifImage(file){return new Promise(function(resolve,reject){var url=URL.createObjectURL(file),img=new Image();img.onload=function(){URL.revokeObjectURL(url);resolve(img);};img.onerror=function(){URL.revokeObjectURL(url);reject(Error("Could not read "+(file.name||"the selected image") +"."));};img.src=url;});}
  function dtGifLoadScenes(files){var list=Array.prototype.slice.call(files||[]);if(!list.length)return;var allowed=["image/jpeg","image/png","image/webp"];list=list.filter(function(file){return allowed.indexOf(file.type)!==-1;});if(!list.length){dtGifStatus("Choose JPG, PNG or WEBP images.",true);return;}if(list.length>40){dtGifStatus("Choose up to 40 images in one import.",true);return;}Promise.all(list.map(function(file){return dtGifImage(file).then(function(image){return {name:file.name||"Image",image:image,thumb:dtGifThumb(image),duration:1.5,id:++dtGif.counter};});})).then(function(items){dtGif.scenes=dtGif.scenes.concat(items);dtGif.currentTime=0;dtGif.selected=-1;dtGifAfterMediaChange();dtGifStatus(items.length+" image scene(s) added to the animation.",false);}).catch(function(error){dtGifStatus(error.message||"Could not import the selected images.",true);});}
  function dtGifAfterMediaChange(){var empty=dtGifEl("dt-gif-empty"),canvas=dtGifEl("dt-gif-canvas"),play=dtGifEl("dt-gif-play"),stop=dtGifEl("dt-gif-stop"),addText=dtGifEl("dt-gif-add-text"),addImage=dtGifEl("dt-gif-add-image"),scrub=dtGifEl("dt-gif-scrub"),exportButton=dtGifEl("dt-gif-export-button"),crop=dtGifEl("dt-gif-crop-toggle"),rotate=dtGifEl("dt-gif-rotate"),draw=dtGifEl("dt-gif-draw-toggle");var has=dtGif.scenes.length>0;if(empty)empty.hidden=has;if(canvas)canvas.hidden=!has;if(play)play.disabled=!has;if(stop)stop.disabled=!has;if(addText)addText.disabled=!has;if(addImage)addImage.disabled=!has;if(crop)crop.disabled=!has;if(rotate)rotate.disabled=!has;if(draw)draw.disabled=!has;if(scrub)scrub.disabled=!has;if(exportButton)exportButton.disabled=!has;if(has)dtGifSyncHeight();dtGifUpdateTimeline();dtGifRefreshScenes();dtGifRefreshLayers();dtGifRender();}
  function dtGifUpdateTimeline(){var total=dtGifPlaybackTotal();dtGif.duration=total;var scrub=dtGifEl("dt-gif-scrub");if(scrub){scrub.max=Math.max(.1,total);scrub.value=Math.min(dtGif.currentTime,total);}var label=dtGifEl("dt-gif-scrub-label");if(label)label.textContent=dtGifFmt(dtGif.currentTime);var time=dtGifEl("dt-gif-preview-time");if(time)time.textContent=dtGifFmt(dtGif.currentTime)+" / "+dtGifFmt(total);var timeline=dtGifEl("dt-gif-layer-timeline"),base=dtGifTotal();if(timeline){timeline.innerHTML=dtGif.layers.length?dtGif.layers.map(function(layer){var left=base?Math.max(0,layer.start)/base*100:0,width=base?Math.max(1,(layer.end-layer.start)/base*100):1;return "<div class='dt-gif-track'><span>"+dtSafe(layer.name||layer.text||"Layer")+"</span><div><i style='left:"+left+"%;width:"+Math.min(100-left,width)+"%'></i></div></div>";}).join(""):"<span>Layer time ranges will appear here after adding text or images.</span>";}}
  function dtGifRefreshScenes(){var root=dtGifEl("dt-gif-scene-list");if(!root)return;if(!dtGif.scenes.length){root.innerHTML="<div class='dt-gif-empty-list'>Frames appear here after media is imported.</div>";return;}root.innerHTML=dtGif.scenes.map(function(scene,index){return "<div class='dt-gif-scene' draggable='true' data-gif-scene-index='"+index+"'><img class='dt-gif-scene-thumb' src='"+(scene.thumb||"")+"' alt='Frame "+(index+1)+"'><div class='dt-gif-scene-name' title='"+dtSafe(scene.name)+"'>"+dtSafe(scene.name)+"</div><div class='dt-gif-scene-meta'><label><input type='number' min='0.2' max='10' step='0.1' value='"+scene.duration.toFixed(1)+"' data-gif-scene-duration='"+index+"'> sec</label><button type='button' class='dt-gif-scene-remove' data-gif-scene-remove='"+index+"'>Remove</button></div></div>";}).join("");}
  function dtGifRefreshLayers(){var root=dtGifEl("dt-gif-layer-list");if(!root)return;if(!dtGif.layers.length){root.innerHTML="<div class='dt-gif-empty-list'>No overlay layers yet.</div>";}else{root.innerHTML=dtGif.layers.map(function(layer,index){var selected=index===dtGif.selected;return "<div class='dt-gif-layer-row "+(selected?"selected":"")+"' data-gif-layer-select='"+index+"'><button type='button' class='dt-gif-layer-name' data-gif-layer-select='"+index+"'><span>"+(layer.type==="text"?"TEXT":layer.type==="draw"?"DRAW":"IMAGE")+"</span><b>"+dtSafe(layer.name||layer.text||"Image layer")+"</b></button><button type='button' class='dt-gif-configure' data-gif-layer-config='"+index+"' aria-label='Open layer settings' title='Layer settings'><svg viewBox='0 0 24 24' aria-hidden='true'><path d='M12 8.3a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4Zm0-5v2m0 13.4v2m9-8.7h-2m-14 0H3m15.36-6.36-1.42 1.42M7.06 16.94l-1.42 1.42m12.72 0-1.42-1.42M7.06 7.06 5.64 5.64' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/></svg></button></div>";}).join("");}dtGifUpdateTimeline();dtGifUpdateInspector();}
  function dtGifSetField(id,value){var el=dtGifEl(id);if(el)el.value=value;}
  function dtGifSetDisabled(ids,disabled){ids.forEach(function(id){var el=dtGifEl(id);if(el)el.disabled=disabled;});}
  function dtGifUpdateInspector(){var layer=dtGif.layers[dtGif.selected],isText=!!layer&&layer.type==="text";var title=dtGifEl("dt-gif-properties-title"),kind=dtGifEl("dt-gif-layer-kind"),textField=dtGifEl("dt-gif-text-field"),style=dtGifEl("dt-gif-text-style");if(title)title.textContent=layer?(isText?"Textbox settings":"Image layer settings"):"Layer properties";if(kind)kind.textContent=layer?(isText?"TEXTBOX":"IMAGE"):"NOT SELECTED";if(textField)textField.hidden=!isText;if(style)style.hidden=!isText;
    var ids=["dt-gif-text-value","dt-gif-font","dt-gif-font-size","dt-gif-font-weight","dt-gif-font-color","dt-gif-text-align","dt-gif-outline-color","dt-gif-layer-start","dt-gif-layer-end","dt-gif-motion-enabled","dt-gif-motion","dt-gif-x","dt-gif-y","dt-gif-w","dt-gif-h","dt-gif-layer-remove"];dtGifSetDisabled(ids,!layer);
    if(!layer)return;
    var values={"dt-gif-text-value":layer.text||"","dt-gif-font":layer.font||"Arial, sans-serif","dt-gif-font-size":layer.fontSize||32,"dt-gif-font-weight":layer.weight||"700","dt-gif-font-color":layer.color||"#ffffff","dt-gif-text-align":layer.align||"center","dt-gif-outline-color":layer.outline||"#111827","dt-gif-layer-start":layer.start,"dt-gif-layer-end":layer.end,"dt-gif-motion-enabled":layer.motionEnabled?"on":"off","dt-gif-motion":layer.motion||"none","dt-gif-x":layer.x,"dt-gif-y":layer.y,"dt-gif-w":layer.w,"dt-gif-h":layer.h};
    Object.keys(values).forEach(function(id){var el=dtGifEl(id);if(!el)return;if(id==="dt-gif-motion-enabled")el.checked=values[id]==="on";else if(document.activeElement!==el)el.value=values[id];});
  }
  function dtGifSelectLayer(index){if(index<0||index>=dtGif.layers.length)return;dtGif.selected=index;dtGifRefreshLayers();dtGifRender();}
  function dtGifAddText(){if(!dtGif.scenes.length)return;var total=dtGifTotal(),text=String(dtGifEl("dt-gif-text-value")&&dtGifEl("dt-gif-text-value").value||"").trim();if(!text)text="Your text";dtGif.layers.push({id:++dtGif.counter,type:"text",name:text.slice(0,26),text:text,font:"Arial, sans-serif",fontSize:32,weight:"700",color:"#ffffff",outline:"#111827",align:"center",x:30,y:38,w:40,h:18,start:0,end:Math.max(.2,total),motionEnabled:false,motion:"none"});dtGifSelectLayer(dtGif.layers.length-1);dtGifStatus("Textbox added. Configure its font and time range, or drag it on the canvas.",false);}
  function dtGifAddImage(file){if(!file)return;if(["image/jpeg","image/png","image/webp"].indexOf(file.type)===-1){dtGifStatus("Choose a JPG, PNG or WEBP overlay image.",true);return;}dtGifImage(file).then(function(image){var total=dtGifTotal();dtGif.layers.push({id:++dtGif.counter,type:"image",name:file.name||"Image overlay",image:image,x:35,y:35,w:30,h:30,start:0,end:Math.max(.2,total),motionEnabled:false,motion:"none"});dtGifSelectLayer(dtGif.layers.length-1);dtGifStatus("Image overlay added as a separate layer.",false);}).catch(function(error){dtGifStatus(error.message||"Could not load the overlay image.",true);});}
  function dtGifUpdateSelected(){var layer=dtGif.layers[dtGif.selected];if(!layer)return;var ids={"dt-gif-text-value":"text","dt-gif-font":"font","dt-gif-font-size":"fontSize","dt-gif-font-weight":"weight","dt-gif-font-color":"color","dt-gif-text-align":"align","dt-gif-outline-color":"outline","dt-gif-layer-start":"start","dt-gif-layer-end":"end","dt-gif-motion":"motion","dt-gif-x":"x","dt-gif-y":"y","dt-gif-w":"w","dt-gif-h":"h"};Object.keys(ids).forEach(function(id){var el=dtGifEl(id);if(!el||el.disabled)return;var key=ids[id],value=el.value;if(["fontSize","start","end","x","y","w","h"].indexOf(key)!==-1)value=Number(value);if(key==="fontSize")value=Math.max(8,Math.min(160,value||32));if(key==="start")value=Math.max(0,Math.min(dtGifTotal(),value||0));if(key==="end")value=Math.max(layer.start+.1,Math.min(dtGifTotal(),value||dtGifTotal()));if(key==="x"||key==="y")value=Math.max(0,Math.min(100,value||0));if(key==="w"||key==="h")value=Math.max(2,Math.min(100,value||20));layer[key]=value;});var motion=dtGifEl("dt-gif-motion-enabled");if(motion)layer.motionEnabled=motion.checked;if(layer.type==="text")layer.name=(layer.text||"Text").slice(0,26);dtGifRefreshLayers();dtGifRender();}
  function dtGifDraw(time,target,showSelection){if(!dtGif.scenes.length||!target)return;var mapped=dtGifMapTime(time),hit=dtGifSceneAt(mapped);if(!hit)return;var exportWidth=Number(dtGifEl("dt-gif-export-width")&&dtGifEl("dt-gif-export-width").value)||640,exportHeight=Number(dtGifEl("dt-gif-export-height")&&dtGifEl("dt-gif-export-height").value)||360;var width=target===dtGifEl("dt-gif-canvas")?640:exportWidth,height=target===dtGifEl("dt-gif-canvas")?Math.max(80,Math.round(640*exportHeight/exportWidth)):exportHeight;target.width=width;target.height=height;var ctx=target.getContext("2d");if(!ctx)return;ctx.clearRect(0,0,width,height);ctx.fillStyle="#101318";ctx.fillRect(0,0,width,height);
    var source=hit.scene.image,sourceW=source.naturalWidth||source.width,sourceH=source.naturalHeight||source.height,crop=dtGif.crop||{x:0,y:0,w:100,h:100},sx=sourceW*crop.x/100,sy=sourceH*crop.y/100,sw=sourceW*crop.w/100,sh=sourceH*crop.h/100,rotation=dtGif.rotation%360,flipH=dtGifEl("dt-gif-flip-h")&&dtGifEl("dt-gif-flip-h").checked,flipV=dtGifEl("dt-gif-flip-v")&&dtGifEl("dt-gif-flip-v").checked,fit=dtGifEl("dt-gif-fit-method")&&dtGifEl("dt-gif-fit-method").value==="contain"?"contain":"cover";
    var rotated=rotation===90||rotation===270,baseW=rotated?sh:sw,baseH=rotated?sw:sh,scale=fit==="contain"?Math.min(width/baseW,height/baseH):Math.max(width/baseW,height/baseH),drawW=baseW*scale,drawH=baseH*scale;
    ctx.save();if(dtGifEl("dt-gif-grayscale")&&dtGifEl("dt-gif-grayscale").checked)ctx.filter="grayscale(1)";ctx.translate(width/2,height/2);ctx.scale(flipH?-1:1,flipV?-1:1);if(rotation)ctx.rotate(rotation*Math.PI/180);if(rotated)ctx.drawImage(source,sx,sy,sw,sh,-drawH/2,-drawW/2,drawH,drawW);else ctx.drawImage(source,sx,sy,sw,sh,-drawW/2,-drawH/2,drawW,drawH);ctx.restore();
    dtGif.layers.forEach(function(layer,index){if(mapped<layer.start||mapped>layer.end)return;var span=Math.max(.001,layer.end-layer.start),p=Math.max(0,Math.min(1,(mapped-layer.start)/span)),x=layer.x/100*width,y=layer.y/100*height,w=layer.w/100*width,h=layer.h/100*height,alpha=1,scaleLayer=1,motionEnabled=layer.motionEnabled&&(!dtGifEl("dt-gif-motion-global")||dtGifEl("dt-gif-motion-global").checked);if(motionEnabled){if(layer.motion==="float-up")y+=(1-p)*height*.12;if(layer.motion==="slide-left")x+=(1-p)*width*.18;if(layer.motion==="slide-right")x-=(1-p)*width*.18;if(layer.motion==="zoom")scaleLayer=.72+.28*p;if(layer.motion==="fade")alpha=p;}
      ctx.save();ctx.globalAlpha=alpha;
      if(layer.type==="image"&&layer.image){ctx.drawImage(layer.image,x,y,w*scaleLayer,h*scaleLayer);}
      else if(layer.type==="draw"&&layer.points&&layer.points.length){ctx.strokeStyle=layer.color||"#ffffff";ctx.lineWidth=layer.lineWidth||5;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();layer.points.forEach(function(point,index){var px=point.x/100*width,py=point.y/100*height;if(index===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);});ctx.stroke();}
      else if(layer.type==="text"){var size=Math.max(8,(layer.fontSize||32)*width/640);ctx.font=(layer.weight||"700")+" "+size+"px "+(layer.font||"Arial, sans-serif");ctx.textAlign=layer.align||"center";ctx.textBaseline="middle";var tx=x+(layer.align==="left"?0:layer.align==="right"?w:w/2),ty=y+h/2,text=String(layer.text||"");ctx.lineWidth=Math.max(1,size*.09);ctx.strokeStyle=layer.outline||"#111827";ctx.fillStyle=layer.color||"#ffffff";if(text.length>90)text=text.slice(0,90);ctx.strokeText(text,tx,ty,w);ctx.fillText(text,tx,ty,w);}
      ctx.restore();if(showSelection&&index===dtGif.selected&&layer.type!=="draw"){ctx.save();ctx.strokeStyle="#d5dce5";ctx.lineWidth=Math.max(1,width/640);ctx.setLineDash([5,4]);ctx.strokeRect(x,y,w,h);ctx.setLineDash([]);ctx.fillStyle="#eef2f6";ctx.fillRect(x+w-7,y+h-7,14,14);ctx.strokeStyle="#29323d";ctx.strokeRect(x+w-7,y+h-7,14,14);ctx.restore();}
    });
    var mark="Created with Z28 Studio";ctx.save();var markSize=Math.max(9,width*.018);ctx.font="600 "+markSize+"px Arial, sans-serif";ctx.textAlign="right";ctx.textBaseline="bottom";ctx.globalAlpha=.74;ctx.shadowColor="rgba(0,0,0,.65)";ctx.shadowBlur=Math.max(2,width*.004);ctx.fillStyle="#ffffff";ctx.fillText(mark,width-width*.025,height-height*.022);ctx.restore();var sizeLabel=dtGifEl("dt-gif-canvas-size");if(sizeLabel&&target===dtGifEl("dt-gif-canvas"))sizeLabel.textContent=width+" × "+height;
  }
  function dtGifRender(){if(!dtGif.scenes.length)return;var canvas=dtGifEl("dt-gif-canvas");dtGifDraw(dtGif.currentTime,canvas,true);dtGifUpdateTimeline();}
  function dtGifPlay(){if(dtGif.playing||!dtGif.scenes.length)return;dtGif.playing=true;var button=dtGifEl("dt-gif-play");if(button)button.textContent="Playing";var last=performance.now(),speed=Math.max(10,Math.min(300,Number(dtGifEl("dt-gif-speed")&&dtGifEl("dt-gif-speed").value)||100))/100,limit=dtGifPlaybackTotal();function tick(now){if(!dtGif.playing)return;var delta=(now-last)/1000;last=now;dtGif.currentTime+=delta*speed;if(dtGif.currentTime>=limit)dtGif.currentTime=0;dtGifRender();dtGif.raf=requestAnimationFrame(tick);}dtGif.raf=requestAnimationFrame(tick);}
  function dtGifStop(){dtGif.playing=false;if(dtGif.raf)cancelAnimationFrame(dtGif.raf);dtGif.raf=0;var button=dtGifEl("dt-gif-play");if(button)button.textContent="Preview";dtGif.currentTime=0;dtGifRender();}
  function dtGifPoint(event){var canvas=dtGifEl("dt-gif-canvas"),rect=canvas.getBoundingClientRect();return {x:(event.clientX-rect.left)*canvas.width/rect.width,y:(event.clientY-rect.top)*canvas.height/rect.height};}
  function dtGifPointerDown(event){if(!dtGif.scenes.length)return;var point=dtGifPoint(event),canvas=dtGifEl("dt-gif-canvas"),w=canvas.width,h=canvas.height;if(dtGif.drawMode){dtGifAddDrawStroke(point);var stroke=dtGif.layers[dtGif.selected];stroke.points[0]={x:point.x/w*100,y:point.y/h*100};if(canvas.setPointerCapture)canvas.setPointerCapture(event.pointerId);event.preventDefault();dtGifRender();return;}var found=-1;for(var i=dtGif.layers.length-1;i>=0;i--){var layer=dtGif.layers[i];if(dtGif.currentTime<layer.start||dtGif.currentTime>layer.end||layer.type==="draw")continue;var x=layer.x/100*w,y=layer.y/100*h,bw=layer.w/100*w,bh=layer.h/100*h;if(point.x>=x&&point.x<=x+bw&&point.y>=y&&point.y<=y+bh){found=i;break;}}if(found<0)return;dtGifSelectLayer(found);if(dtGifEl("dt-gif-drag-enabled")&&!dtGifEl("dt-gif-drag-enabled").checked)return;var selected=dtGif.layers[found],sx=selected.x/100*w,sy=selected.y/100*h,sw=selected.w/100*w,sh=selected.h/100*h;dtGif.drag={mode:point.x>sx+sw-20&&point.y>sy+sh-20?"resize":"move",x:point.x,y:point.y,ox:selected.x,oy:selected.y,ow:selected.w,oh:selected.h};if(canvas.setPointerCapture)canvas.setPointerCapture(event.pointerId);event.preventDefault();}
  function dtGifPointerMove(event){if(dtGif.drawing&&dtGif.selected>=0){var point=dtGifPoint(event),canvas=dtGifEl("dt-gif-canvas"),layer=dtGif.layers[dtGif.selected];if(layer&&layer.type==="draw"){layer.points.push({x:point.x/canvas.width*100,y:point.y/canvas.height*100});dtGifDraw(dtGif.currentTime,canvas,true);}return;}if(!dtGif.drag)return;var point=dtGifPoint(event),canvas=dtGifEl("dt-gif-canvas"),layer=dtGif.layers[dtGif.selected];if(!layer)return;var dx=(point.x-dtGif.drag.x)/canvas.width*100,dy=(point.y-dtGif.drag.y)/canvas.height*100;if(dtGif.drag.mode==="resize"){layer.w=Math.max(2,Math.min(100-dtGif.drag.ox,dtGif.drag.ow+dx));layer.h=Math.max(2,Math.min(100-dtGif.drag.oy,dtGif.drag.oh+dy));}else{layer.x=Math.max(0,Math.min(100-layer.w,dtGif.drag.ox+dx));layer.y=Math.max(0,Math.min(100-layer.h,dtGif.drag.oy+dy));}dtGifUpdateInspector();dtGifDraw(dtGif.currentTime,canvas,true);}
  function dtGifPointerUp(){dtGif.drag=null;dtGif.drawing=false;}
  function dtGifSeek(video,seconds){return new Promise(function(resolve,reject){var done=function(){video.removeEventListener("seeked",done);video.removeEventListener("loadeddata",done);resolve();};video.addEventListener("seeked",done);video.addEventListener("loadeddata",done);if(Math.abs(video.currentTime-seconds)<.001&&video.readyState>=2){done();return;}try{video.currentTime=seconds;}catch(error){video.removeEventListener("seeked",done);video.removeEventListener("loadeddata",done);reject(error);}});}
  function dtGifLoadVideo(file){if(!file)return;if(dtGif.videoUrl)URL.revokeObjectURL(dtGif.videoUrl);var video=document.createElement("video");video.preload="auto";video.muted=true;video.playsInline=true;dtGif.videoUrl=URL.createObjectURL(file);video.onloadedmetadata=function(){dtGif.video=video;var end=Number.isFinite(video.duration)?video.duration:3;dtGifSetField("dt-gif-video-start","0");dtGifSetField("dt-gif-video-end",Math.min(3,end).toFixed(1));var tools=dtGifEl("dt-gif-video-tools");if(tools)tools.hidden=false;var meta=dtGifEl("dt-gif-video-meta");if(meta)meta.textContent=(file.name||"Video")+" · "+dtGifFmt(end)+" · "+(video.videoWidth||0)+" × "+(video.videoHeight||0);dtGifStatus("Video loaded. Select a time range and extract it into frames.",false);};video.onerror=function(){dtGifStatus("This video could not be decoded by the current browser.",true);};video.src=dtGif.videoUrl;video.load();}
  async function dtGifExtractVideo(){var video=dtGif.video;if(!video)return;var start=Math.max(0,Number(dtGifEl("dt-gif-video-start").value)||0),end=Math.min(video.duration,Number(dtGifEl("dt-gif-video-end").value)||0),fps=Number(dtGifEl("dt-gif-video-fps").value)||6;if(end<=start){dtGifStatus("End time must be later than start time.",true);return;}var count=Math.ceil((end-start)*fps);if(count>100){dtGifStatus("This selection creates more than 100 frames. Shorten the range or choose a lower extraction FPS.",true);return;}var button=dtGifEl("dt-gif-extract-video");if(button)button.disabled=true;try{var canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");canvas.width=video.videoWidth;canvas.height=video.videoHeight;var frames=[];for(var i=0;i<count;i++){var t=Math.min(end-.001,start+i/fps);await dtGifSeek(video,t);ctx.drawImage(video,0,0,canvas.width,canvas.height);var image=await dtGifImageData(canvas);frames.push({name:"Video frame "+String(i+1).padStart(2,"0"),image:image,thumb:dtGifThumb(image),duration:1/fps,id:++dtGif.counter});if(i%8===0)dtGifStatus("Extracting video frames: "+(i+1)+" / "+count,false);}dtGif.scenes=dtGif.scenes.concat(frames);dtGif.currentTime=0;dtGifAfterMediaChange();dtGifStatus(frames.length+" video frame(s) extracted. You can reorder or remove individual frames.",false);}catch(error){dtGifStatus(error.message||"Video extraction failed.",true);}finally{if(button)button.disabled=false;}}
  function dtGifImageData(canvas){return new Promise(function(resolve,reject){canvas.toBlob(function(blob){if(!blob){reject(Error("Could not snapshot a video frame."));return;}var url=URL.createObjectURL(blob),img=new Image();img.onload=function(){URL.revokeObjectURL(url);resolve(img);};img.onerror=function(){URL.revokeObjectURL(url);reject(Error("Could not decode an extracted frame."));};img.src=url;},"image/png");});}
  function dtGifLoadEncoder(){return new Promise(function(resolve,reject){if(window.GIF){resolve(window.GIF);return;}var existing=document.querySelector("script[data-z28-gif-encoder]");if(existing){existing.addEventListener("load",function(){resolve(window.GIF);},{once:true});existing.addEventListener("error",function(){reject(Error("Could not load the GIF encoder library."));},{once:true});return;}var script=document.createElement("script");script.src="https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.js";script.async=true;script.dataset.z28GifEncoder="1";script.onload=function(){if(window.GIF)resolve(window.GIF);else reject(Error("GIF encoder library loaded but did not initialize."));};script.onerror=function(){reject(Error("Could not load the GIF encoder. Check the internet connection and try again."));};document.head.appendChild(script);});}
  async function dtGifLoadWorker(){var response=await fetch("https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js",{mode:"cors",cache:"force-cache"});if(!response.ok)throw Error("Could not load the GIF worker. HTTP "+response.status);var source=await response.text();return URL.createObjectURL(new Blob([source],{type:"application/javascript"}));}
  async function dtGifExport(){if(!dtGif.scenes.length)return;dtGifStop();var fps=Number(dtGifEl("dt-gif-export-fps").value)||10,speed=Math.max(10,Math.min(300,Number(dtGifEl("dt-gif-speed")&&dtGifEl("dt-gif-speed").value)||100))/100,duration=dtGifPlaybackTotal()/speed,frames=Math.ceil(duration*fps);if(frames>180){dtGifStatus("This animation needs "+frames+" frames. Reduce the duration or FPS to 180 frames or fewer.",true);return;}if(frames<1){dtGifStatus("Add at least one frame before exporting.",true);return;}var button=dtGifEl("dt-gif-export-button"),progress=dtGifEl("dt-gif-export-progress"),workerUrl="";button.disabled=true;button.textContent="Generating…";if(progress)progress.textContent="Preparing animation frames…";try{var GIFEncoder=await dtGifLoadEncoder(),width=Math.max(120,Math.min(960,Number(dtGifEl("dt-gif-export-width").value)||640)),height=Math.max(80,Math.min(960,Number(dtGifEl("dt-gif-export-height").value)||360)),quality=Number(dtGifEl("dt-gif-quality").value)||10,repeat=Number(dtGifEl("dt-gif-loop").value),noDither=dtGifEl("dt-gif-no-dither")&&dtGifEl("dt-gif-no-dither").checked;workerUrl=await dtGifLoadWorker();var gif=new GIFEncoder({workers:2,quality:quality,repeat:repeat,width:width,height:height,workerScript:workerUrl,dither:noDither?false:"FloydSteinberg"});var canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;var ctx=canvas.getContext("2d");for(var i=0;i<frames;i++){var time=Math.min(dtGifPlaybackTotal()-.001,i/fps*speed);dtGifDraw(time,canvas,false);gif.addFrame(ctx,{copy:true,delay:Math.round(1000/fps)});if(i%6===0&&progress)progress.textContent="Preparing frame "+(i+1)+" of "+frames+"…";}gif.on("progress",function(value){if(progress)progress.textContent="Encoding GIF: "+Math.round(value*100)+"%";});gif.on("finished",function(blob){if(workerUrl){URL.revokeObjectURL(workerUrl);workerUrl="";}if(dtGif.exportUrl)URL.revokeObjectURL(dtGif.exportUrl);dtGif.exportUrl=URL.createObjectURL(blob);var output=dtGifEl("dt-gif-output"),title=String(dtGifEl("dt-gif-title")&&dtGifEl("dt-gif-title").value||"z28-studio-animation").trim().replace(/[^a-z0-9_-]+/gi,"-").replace(/^-+|-+$/g,"")||"z28-studio-animation";if(output){output.hidden=false;output.innerHTML="<div class='dt-gif-output-head'><div><b>GIF generated</b><span>"+width+" × "+height+" px · "+frames+" frames · "+(blob.size/1024).toFixed(1)+" KB</span></div><a href='"+dtGif.exportUrl+"' download='"+dtSafe(title)+".gif'>Download GIF</a></div><img src='"+dtGif.exportUrl+"' alt='Generated GIF preview'>";output.scrollIntoView({behavior:"smooth",block:"nearest"});}if(progress)progress.textContent="Created with Z28 Studio watermark included in every frame.";dtGifStatus("GIF generation completed.",false);button.disabled=false;button.textContent="Generate GIF";});gif.render();if(progress)progress.textContent="Encoding GIF…";}catch(error){if(workerUrl)URL.revokeObjectURL(workerUrl);dtGifStatus(error.message||"GIF export failed.",true);if(progress)progress.textContent="Export could not be completed.";button.disabled=false;button.textContent="Generate GIF";}}
  function dtGifInit(){if(!dtGifEl("dt-page-gif-maker"))return;var images=dtGifEl("dt-gif-images"),video=dtGifEl("dt-gif-video"),imageDrop=dtGifEl("dt-gif-image-drop"),canvas=dtGifEl("dt-gif-canvas"),canvasWrap=dtGifEl("dt-gif-canvas-wrap"),sceneList=dtGifEl("dt-gif-scene-list");dtGifSetMode("video");dtGifEl("dt-gif-mode-video").addEventListener("click",function(){dtGifSetMode("video");});dtGifEl("dt-gif-mode-images").addEventListener("click",function(){dtGifSetMode("images");});
    dtGifEl("dt-gif-pick-images").addEventListener("click",function(){images.click();});dtGifEl("dt-gif-pick-video").addEventListener("click",function(){video.click();});images.addEventListener("change",function(){dtGifLoadScenes(images.files);images.value="";});video.addEventListener("change",function(){if(video.files&&video.files[0])dtGifLoadVideo(video.files[0]);video.value="";});
    ["dragenter","dragover"].forEach(function(name){canvasWrap.addEventListener(name,function(event){if(dtGif.mode!=="images")return;event.preventDefault();canvasWrap.classList.add("dragover");});});["dragleave","drop"].forEach(function(name){canvasWrap.addEventListener(name,function(event){event.preventDefault();canvasWrap.classList.remove("dragover");});});canvasWrap.addEventListener("drop",function(event){if(dtGif.mode==="images")dtGifLoadScenes(event.dataTransfer&&event.dataTransfer.files);});
    dtGifEl("dt-gif-extract-video").addEventListener("click",dtGifExtractVideo);dtGifEl("dt-gif-add-text").addEventListener("click",dtGifAddText);dtGifEl("dt-gif-add-image").addEventListener("click",function(){dtGifEl("dt-gif-image-layer-file").click();});dtGifEl("dt-gif-image-layer-file").addEventListener("change",function(){if(this.files&&this.files[0])dtGifAddImage(this.files[0]);this.value="";});
    dtGifEl("dt-gif-crop-toggle").addEventListener("click",function(){dtGifToggle("dt-gif-crop-panel",this);});dtGifEl("dt-gif-crop-apply").addEventListener("click",dtGifApplyCrop);dtGifEl("dt-gif-crop-reset").addEventListener("click",dtGifResetCrop);dtGifEl("dt-gif-rotate").addEventListener("click",dtGifRotate);dtGifEl("dt-gif-draw-toggle").addEventListener("click",dtGifStartDraw);dtGifEl("dt-gif-spacing-toggle").addEventListener("click",function(){dtGifToggle("dt-gif-spacing-panel",this);});dtGifEl("dt-gif-more-toggle").addEventListener("click",function(){dtGifToggle("dt-gif-more-panel",this);});dtGifEl("dt-gif-apply-delay").addEventListener("click",function(){var delay=Math.max(50,Math.min(10000,Number(dtGifEl("dt-gif-frame-delay").value)||1500))/1000;dtGif.scenes.forEach(function(scene){scene.duration=delay;});dtGifRefreshScenes();dtGifUpdateTimeline();dtGifRender();dtGifStatus("Frame delay applied to all scenes.",false);});
    dtGifEl("dt-gif-play").addEventListener("click",dtGifPlay);dtGifEl("dt-gif-stop").addEventListener("click",dtGifStop);dtGifEl("dt-gif-export-button").addEventListener("click",dtGifExport);dtGifEl("dt-gif-scrub").addEventListener("input",function(){dtGifStop();dtGif.currentTime=Number(this.value)||0;dtGifRender();});
    dtGifEl("dt-gif-scene-list").addEventListener("click",function(event){var remove=event.target.closest("[data-gif-scene-remove]");if(remove){dtGif.scenes.splice(Number(remove.getAttribute("data-gif-scene-remove")),1);dtGif.currentTime=0;dtGifAfterMediaChange();}});
    sceneList.addEventListener("change",function(event){var field=event.target.closest("[data-gif-scene-duration]");if(field){var index=Number(field.getAttribute("data-gif-scene-duration"));dtGif.scenes[index].duration=Math.max(.2,Math.min(10,Number(field.value)||1.5));field.value=dtGif.scenes[index].duration.toFixed(1);dtGifUpdateTimeline();dtGifRender();}});
    sceneList.addEventListener("dragstart",function(event){var card=event.target.closest("[data-gif-scene-index]");if(!card)return;dtGif.sceneDragIndex=Number(card.getAttribute("data-gif-scene-index"));card.classList.add("dragging");if(event.dataTransfer)event.dataTransfer.effectAllowed="move";});
    sceneList.addEventListener("dragend",function(){dtGif.sceneDragIndex=-1;sceneList.querySelectorAll(".dragging").forEach(function(item){item.classList.remove("dragging");});});
    sceneList.addEventListener("dragover",function(event){if(dtGif.sceneDragIndex<0)return;event.preventDefault();});
    sceneList.addEventListener("drop",function(event){if(dtGif.sceneDragIndex<0)return;var card=event.target.closest("[data-gif-scene-index]");if(!card)return;event.preventDefault();var target=Number(card.getAttribute("data-gif-scene-index")),from=dtGif.sceneDragIndex;if(target!==from){var item=dtGif.scenes.splice(from,1)[0];dtGif.scenes.splice(target,0,item);dtGif.currentTime=0;dtGifRefreshScenes();dtGifRender();}dtGif.sceneDragIndex=-1;});
    dtGifEl("dt-gif-layer-list").addEventListener("click",function(event){var button=event.target.closest("[data-gif-layer-select],[data-gif-layer-config]");if(!button)return;var index=Number(button.getAttribute("data-gif-layer-select")||button.getAttribute("data-gif-layer-config"));dtGifSelectLayer(index);});
    dtGifEl("dt-gif-layer-remove").addEventListener("click",function(){if(dtGif.selected<0)return;dtGif.layers.splice(dtGif.selected,1);dtGif.selected=dtGif.layers.length?Math.min(dtGif.selected,dtGif.layers.length-1):-1;dtGifRefreshLayers();dtGifRender();});
    ["dt-gif-text-value","dt-gif-font","dt-gif-font-size","dt-gif-font-weight","dt-gif-font-color","dt-gif-text-align","dt-gif-outline-color","dt-gif-layer-start","dt-gif-layer-end","dt-gif-motion-enabled","dt-gif-motion","dt-gif-x","dt-gif-y","dt-gif-w","dt-gif-h"].forEach(function(id){var el=dtGifEl(id);if(!el)return;el.addEventListener("input",dtGifUpdateSelected);el.addEventListener("change",dtGifUpdateSelected);});
    ["dt-gif-reverse","dt-gif-forverse","dt-gif-flip-v","dt-gif-flip-h","dt-gif-grayscale"].forEach(function(id){var el=dtGifEl(id);if(el)el.addEventListener("change",dtGifRender);});
    ["dt-gif-drag-enabled","dt-gif-motion-global"].forEach(function(id){var el=dtGifEl(id);if(el)el.addEventListener("change",dtGifRender);});
    dtGifEl("dt-gif-export-width").addEventListener("change",function(){dtGifSyncHeight();dtGifRender();});dtGifEl("dt-gif-export-height").addEventListener("change",dtGifRender);dtGifEl("dt-gif-speed").addEventListener("change",dtGifUpdateTimeline);
    dtGifEl("dt-gif-custom-size").addEventListener("click",function(){dtGifEl("dt-gif-export-width").focus();});
    document.querySelectorAll("[data-gif-width]").forEach(function(button){button.addEventListener("click",function(){var width=Number(button.getAttribute("data-gif-width"));dtGifSetField("dt-gif-export-width",width);dtGifSyncHeight();document.querySelectorAll("[data-gif-width]").forEach(function(item){item.classList.toggle("active",item===button);});dtGifRender();});});
    canvas.addEventListener("pointerdown",dtGifPointerDown);canvas.addEventListener("pointermove",dtGifPointerMove);canvas.addEventListener("pointerup",dtGifPointerUp);canvas.addEventListener("pointercancel",dtGifPointerUp);dtGifAfterMediaChange();
  }
  function dtCommands(query){
    var results=dt("dt-command-results");if(!results)return;
    var search=String(query||"").toLowerCase();
    var matches=pages.filter(function(page){return (page.label+" "+page.title+" "+page.group).toLowerCase().indexOf(search)!==-1;});
    results.innerHTML=matches.map(function(page){return '<button type="button" data-dt-command="'+page.id+'"><span>'+dtSafe(page.label)+'</span><small>'+dtSafe(page.group)+'</small></button>';}).join("")||'<p class="dt-empty">No matching pages.</p>';
  }
  if(dt("z28-dt-refresh"))dt("z28-dt-refresh").addEventListener("click",dtMonitor);
  if(dt("dt-telegram-refresh"))dt("dt-telegram-refresh").addEventListener("click",dtMonitor);
  if(dt("dt-api-refresh"))dt("dt-api-refresh").addEventListener("click",dtMonitor);
  if(dt("dt-logs-refresh"))dt("dt-logs-refresh").addEventListener("click",dtLogs);
  if(dt("dt-notices-refresh"))dt("dt-notices-refresh").addEventListener("click",dtNotices);
  if(dt("dt-command"))dt("dt-command").addEventListener("input",function(){dtCommands(this.value);});
  if(dt("dt-command-results"))dt("dt-command-results").addEventListener("click",function(event){var button=event.target.closest("[data-dt-command]");if(button)showPage(button.getAttribute("data-dt-command"));});
  ["dt-from","dt-to","dt-date"].forEach(function(id){if(dt(id))dt(id).addEventListener("change",dtConvert);});
  document.addEventListener("keydown",function(event){
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){
      event.preventDefault();showPage("command-center");if(dt("dt-command"))dt("dt-command").focus();
    }
  });
  var localNow=new Date();localNow.setMinutes(localNow.getMinutes()-localNow.getTimezoneOffset());
  if(dt("dt-date"))dt("dt-date").value=localNow.toISOString().slice(0,16);
  dtCommands("");dtClocks();dtConvert();dtMonitor();dtLogs();dtNotices();
  setInterval(dtClocks,1000);
  setInterval(function(){var id=(location.hash||"").slice(1);if(["system-monitor","telegram-monitor","api-health"].indexOf(id)!==-1)dtMonitor();if(id==="live-logs")dtLogs();if(id==="notifications")dtNotices();},15000);

  nav.addEventListener("click",function(event){
    var button=event.target.closest("[data-website-page]");
    if(button)showPage(button.getAttribute("data-website-page"));
  });
  folderStrip.hidden=true;folderStrip.style.display="none";
  var requested=(location.hash||"").slice(1);
  showPage(pages.some(function(page){return page.id===requested;})?requested:(requested==="developer-tools"?"system-monitor":"overview"));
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
