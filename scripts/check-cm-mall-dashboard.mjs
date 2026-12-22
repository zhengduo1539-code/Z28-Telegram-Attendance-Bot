import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve, dirname, extname, relative, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const siteRoot = resolve(repositoryRoot, "cm-mall-dashboard-site");
const requiredFiles = [
  "index.html",
  "package.json",
  "assets/css/tokens.css",
  "assets/css/app.css",
  "assets/css/responsive.css",
  "assets/js/app.js",
  "assets/js/core/api.js",
  "assets/js/core/auth.js",
  "assets/js/core/dom.js",
  "assets/js/dashboards/owner/index.js",
  "assets/js/dashboards/admin/index.js",
  "assets/js/dashboards/agent/index.js",
  "assets/js/modules/overview.js",
  "assets/js/modules/conversations.js",
  "assets/js/modules/workload.js",
  "assets/js/modules/followups.js",
  "assets/js/modules/team.js",
  "assets/js/modules/accounts.js",
  "assets/js/modules/activity.js",
  "README.md"
];

for (const relativePath of requiredFiles) {
  const fullPath = resolve(siteRoot, relativePath);
  if (!fullPath.startsWith(siteRoot) || !existsSync(fullPath)) {
    throw new Error("Missing dashboard file: " + relativePath);
  }
}

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const fullPath = join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

const allFiles = walk(siteRoot);
const jsFiles = allFiles.filter(file => extname(file) === ".js");
for (const file of jsFiles) {
  const checked = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (checked.status !== 0) {
    throw new Error("JavaScript syntax failed for " + relative(siteRoot, file) + "\n" + checked.stderr + checked.stdout);
  }
}

const knownFiles = new Set(allFiles.map(file => resolve(file)));
const importPattern = /(?:from\s*|import\s*\(\s*)["'](\.\.?\/[^"']+)["']/g;
for (const file of jsFiles) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(importPattern)) {
    const imported = resolve(dirname(file), match[1]);
    if (!knownFiles.has(imported)) {
      throw new Error("Broken relative import in " + relative(siteRoot, file) + ": " + match[1]);
    }
  }
}

const html = readFileSync(resolve(siteRoot, "index.html"), "utf8");
for (const asset of ["./assets/css/tokens.css", "./assets/css/app.css", "./assets/css/responsive.css", "./assets/js/app.js"]) {
  if (!html.includes(asset) || !existsSync(resolve(siteRoot, asset))) {
    throw new Error("HTML asset reference is missing: " + asset);
  }
}

const appSource = readFileSync(resolve(repositoryRoot, "artifacts/api-server/src/app.ts"), "utf8");
for (const route of ["/owner-dashboard", "/admin-dashboard", "/agent-dashboard"]) {
  if (!appSource.includes(route)) throw new Error("Missing static dashboard mount: " + route);
}
if (!appSource.includes('app.use("/api/support", supportChatRouter)')) {
  throw new Error("Existing support API route was unexpectedly changed.");
}

const apiSource = readFileSync(resolve(siteRoot, "assets/js/core/api.js"), "utf8");
if (!apiSource.includes('const API_ROOT = "/api/support"')) {
  throw new Error("Dashboard must call the existing same-origin Support API.");
}

const conversationSource = readFileSync(resolve(siteRoot, "assets/js/modules/conversations.js"), "utf8");
const teamSource = readFileSync(resolve(siteRoot, "assets/js/modules/team.js"), "utf8");
const followupSource = readFileSync(resolve(siteRoot, "assets/js/modules/followups.js"), "utf8");
for (const [name, source] of [["customer replies", conversationSource], ["team messages", teamSource]]) {
  if (!source.includes("let pendingMessageId = requestId()") || !source.includes("clientMessageId: pendingMessageId")) {
    throw new Error(name + " must retain an idempotency key across retry attempts.");
  }
  if (!source.includes("message sent, but") && !source.includes("Reply sent, but")) {
    throw new Error(name + " must report a successful send separately from a failed refresh.");
  }
}
if (!followupSource.includes('if (["owner", "admin"].includes(user.role))')) {
  throw new Error("Only Owner and Admin may see the follow-up completion action.");
}
if (followupSource.includes('const complete = actionButton("Complete"') && !followupSource.includes('if (["owner", "admin"].includes(user.role))')) {
  throw new Error("Agent follow-up completion controls must remain hidden.");
}

console.log("CM Mall dashboard checks passed.");
console.log("Verified " + jsFiles.length + " JavaScript modules, asset references, role entry points and API mount.");
