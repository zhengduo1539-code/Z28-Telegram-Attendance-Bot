import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const base = resolve(root, "artifacts/api-server/src/telegram-scrm");
const htmlPath = resolve(base, "assets/index.html");
const cssPath = resolve(base, "assets/styles.css");
const jsPath = resolve(base, "assets/app.js");
const iconPath = resolve(base, "assets/favicon.svg");
const appPath = resolve(root, "artifacts/api-server/src/app.ts");
const buildPath = resolve(root, "artifacts/api-server/build.mjs");
const routerPath = resolve(base, "index.ts");
const configPath = resolve(base, "config.ts");
const storePath = resolve(base, "duplicate-store.ts");

const html = readFileSync(htmlPath, "utf8");
const css = readFileSync(cssPath, "utf8");
const js = readFileSync(jsPath, "utf8");
const icon = readFileSync(iconPath, "utf8");
const app = readFileSync(appPath, "utf8");
const build = readFileSync(buildPath, "utf8");
const router = readFileSync(routerPath, "utf8");
const config = readFileSync(configPath, "utf8");
const store = readFileSync(storePath, "utf8");

function pass(message) {
  console.log("PASS:", message);
}

function fail(message) {
  console.error("FAIL:", message);
  process.exitCode = 1;
}

const jsCheck = spawnSync(process.execPath, ["--check", jsPath], { encoding: "utf8" });
if (jsCheck.status === 0) pass("SCRM browser JavaScript syntax");
else fail("SCRM browser JavaScript syntax failed.\n" + (jsCheck.stderr || jsCheck.stdout));

const cssOpen = (css.match(/{/g) || []).length;
const cssClose = (css.match(/}/g) || []).length;
if (cssOpen === cssClose) pass("SCRM stylesheet blocks are balanced");
else fail("SCRM stylesheet blocks are unbalanced");

assert.match(html, /<title>Z28 Contact Desk<\/title>/);
assert.match(html, /Independent third-party client/);
assert.match(html, /not affiliated with or endorsed by Telegram/i);
assert.match(html, /duplicate-mark/);
assert.match(html, /app\.js\?v=20261223-foundation/);
assert.match(html, /telegram-scrm\/assets\/favicon\.svg/);
assert.match(icon, /<svg/);
pass("SCRM page identity, own favicon, third-party disclosure and duplicate badge preview");

assert.match(app, /telegramScrmUiRouter/);
assert.match(app, /telegramScrmApiRouter/);
assert.match(app, /\/telegram-scrm/);
assert.match(app, /\/api\/telegram-scrm/);
assert.match(router, /\/status/);
assert.match(router, /favicon\.svg/);
pass("SCRM UI and API routes are mounted in separate namespaces");

if (!build.includes("assets")) fail("SCRM static asset loader configuration is missing");
else pass("Build configuration includes the dedicated asset loader; the following production build validates the actual imports");
assert.match(config, /TELEGRAM_SCRM_API_ID/);
assert.match(config, /TELEGRAM_SCRM_API_HASH/);
assert.match(config, /TELEGRAM_SCRM_SESSION_KEY/);
assert.match(config, /canConnectAccounts: false/);
assert.match(router, /getTelegramScrmReadiness/);
pass("Fail-closed Telegram readiness configuration");

assert.match(store, /telegram_scrm_contact_identities/);
assert.match(store, /seenOnAccountTelegramIds/);
assert.match(store, /returnDocument: "after"/);
assert.match(store, /seenOnAccountTelegramIds\.length > 1/);
assert.match(store, /observationCount/);
assert.doesNotMatch(store, /messageBody|messageText|otpCode|twoFactorPassword/i);
pass("Duplicate detection uses cross-account Telegram IDs without storing messages or login secrets");

assert.doesNotMatch(router, /TELEGRAM_BOT_TOKEN/);
assert.doesNotMatch(config, /return\s+.*process\.env/);
pass("SCRM readiness route does not expose bot tokens or environment values");
