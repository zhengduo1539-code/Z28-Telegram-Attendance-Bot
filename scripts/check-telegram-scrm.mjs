import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const base = resolve(root, "artifacts/api-server/src/telegram-scrm");
const read = (path) => readFileSync(resolve(root, path), "utf8");

const html = readFileSync(resolve(base, "assets/index.html"), "utf8");
const css = readFileSync(resolve(base, "assets/styles.css"), "utf8");
const js = readFileSync(resolve(base, "assets/app.js"), "utf8");
const icon = readFileSync(resolve(base, "assets/favicon.svg"), "utf8");
const app = read("artifacts/api-server/src/app.ts");
const entry = read("artifacts/api-server/src/index.ts");
const build = read("artifacts/api-server/build.mjs");
const router = readFileSync(resolve(base, "index.ts"), "utf8");
const api = readFileSync(resolve(base, "api.ts"), "utf8");
const config = readFileSync(resolve(base, "config.ts"), "utf8");
const security = readFileSync(resolve(base, "security.ts"), "utf8");
const accountStore = readFileSync(resolve(base, "account-store.ts"), "utf8");
const duplicateStore = readFileSync(resolve(base, "duplicate-store.ts"), "utf8");
const manager = readFileSync(resolve(base, "client-manager.ts"), "utf8");
const packageJson = JSON.parse(read("artifacts/api-server/package.json"));
const lock = read("pnpm-lock.yaml");

function pass(message) {
  console.log("PASS:", message);
}
function fail(message) {
  console.error("FAIL:", message);
  process.exitCode = 1;
}

const jsCheck = spawnSync(process.execPath, ["--check", resolve(base, "assets/app.js")], { encoding: "utf8" });
if (jsCheck.status === 0) pass("SCRM browser JavaScript syntax");
else fail("SCRM browser JavaScript syntax failed.\n" + (jsCheck.stderr || jsCheck.stdout));

const cssOpen = (css.match(/{/g) || []).length;
const cssClose = (css.match(/}/g) || []).length;
if (cssOpen === cssClose) pass("SCRM stylesheet blocks are balanced");
else fail("SCRM stylesheet blocks are unbalanced");

assert.match(html, /<title>Z28 Contact Desk<\/title>/);
assert.match(html, /Not affiliated with Telegram/i);
assert.match(html, /not an official Telegram website or application/i);
assert.match(html, /duplicate-mark/);
assert.match(html, /app\.js\?v=20261223-live-scrm/);
assert.match(html, /telegram-scrm\/assets\/favicon\.svg/);
assert.match(icon, /<svg/);
assert.match(html, /id="login-form"/);
assert.match(html, /id="challenge-form"/);
assert.match(html, /id="message-form"/);
pass("SCRM application shell, custom favicon, login, verification flow and duplicate badge UI");

assert.match(app, /telegramScrmUiRouter/);
assert.match(app, /telegramScrmApiRouter/);
assert.match(app, /\/telegram-scrm/);
assert.match(app, /\/api\/telegram-scrm/);
assert.match(router, /telegramScrmApiRouter/);
assert.match(router, /getTelegramScrmReadiness/);
assert.match(api, /\/auth\/login/);
assert.match(api, /\/accounts\/login/);
assert.match(api, /\/dialogs\//);
assert.match(api, /\/duplicates/);
pass("SCRM UI, authenticated API, account authorization, inbox and duplicate routes are mounted");
assert.match(api, /\/users\/:peerId\/photo/);
assert.match(manager, /downloadProfilePhoto/);
assert.match(manager, /512 \* 1024/);
assert.match(manager, /profilePhotoCache.size >= 100/);
assert.ok(manager.includes("photo.length > 512 * 1024"));
assert.ok(manager.includes("profilePhotoCache.clear()"));
assert.ok(manager.includes('key.startsWith(telegramUserId + ":")'));
assert.match(manager, /new TelegramLogger/);

assert.match(js, /\/photo/);
assert.match(css, /\.avatar img/);
pass("Avatar photos use the authenticated Telegram client and bounded memory cache; duplicate badges stay layered above the photo");


assert.match(config, /TELEGRAM_SCRM_API_ID/);
assert.match(config, /TELEGRAM_SCRM_API_HASH/);
assert.match(config, /TELEGRAM_SCRM_SESSION_KEY/);
assert.match(config, /TELEGRAM_SCRM_ACCESS_PASSWORD/);
assert.match(config, /TELEGRAM_SCRM_COOKIE_SECRET/);
assert.match(config, /canConnectAccounts: ready/);
assert.match(build, /"teleproto"/);
assert.equal(packageJson.dependencies.teleproto, "1.237.0");
assert.match(lock, /teleproto@1\.237\.0/);
assert.match(lock, /teleproto:\n        specifier: 1\.237\.0/);
pass("Pinned Telegram MTProto client and complete environment readiness checks");

assert.match(security, /timingSafeEqual/);
assert.match(security, /HttpOnly/);
assert.match(security, /SameSite=Strict/);
assert.match(security, /isSameOriginRequest/);
assert.match(api, /requireTelegramScrmSession/);
assert.match(api, /requireTelegramScrmSameOrigin/);
pass("Owner authentication, signed HttpOnly cookies and same-origin request protection");

assert.match(accountStore, /createCipheriv\("aes-256-gcm"/);
assert.match(accountStore, /createDecipheriv\(/);
assert.match(accountStore, /setAAD\(/);
assert.match(accountStore, /encryptedSession/);
assert.match(accountStore, /telegram_scrm_accounts/);
assert.doesNotMatch(accountStore, /otpCode|twoFactorPassword/);
pass("Telegram sessions are stored as authenticated AES-256-GCM ciphertext in the isolated account collection");

assert.match(manager, /new TelegramClient\(/);
assert.match(manager, /new StringSession\(/);
assert.match(manager, /phoneCode:/);
assert.match(manager, /password:/);
assert.match(manager, /client\.session\.save\(\)/);
assert.match(manager, /client\.logOut\(\)/);
assert.match(manager, /new NewMessage\(\{ incoming: true \}\)/);
assert.match(manager, /event\.isPrivate/);
assert.match(manager, /recordTelegramScrmContactObservation/);
assert.doesNotMatch(manager, /console\.log\([^\n]*(?:phoneCode|password|session)/i);
pass("Teleproto authorization, session lifecycle and private incoming-message synchronization");

assert.match(duplicateStore, /telegram_scrm_contact_identities/);
assert.match(duplicateStore, /seenOnAccountTelegramIds/);
assert.match(duplicateStore, /seenOnAccountTelegramIds\.length > 1/);
assert.match(duplicateStore, /workspaceId/);
assert.doesNotMatch(duplicateStore, /messageBody|messageText|otpCode|twoFactorPassword/i);
assert.match(js, /duplicate-mark/);
assert.doesNotMatch(js, /localStorage|sessionStorage/);
pass("Cross-account Telegram ID duplicate detection; no browser session storage or message-body persistence");

assert.match(entry, /initializeTelegramScrm/);
assert.match(entry, /stopTelegramScrm/);
assert.match(entry, /closeScrmDatabase/);
pass("SCRM runtime is started and gracefully stopped alongside the existing API server");
