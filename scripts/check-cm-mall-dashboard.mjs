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
  "assets/css/staff.css",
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
for (const asset of ["./assets/css/tokens.css", "./assets/css/app.css", "./assets/css/responsive.css", "./assets/css/staff.css", "./assets/js/app.js"]) {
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
if (!apiSource.includes('window.crypto.randomUUID().replaceAll("-", "").toLowerCase()')) {
  throw new Error("Message request IDs must be normalized to the Support API's hexadecimal format.");
}

// Exercise both supported browser crypto paths against the backend's 32–64 hex contract.
const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalSessionStorageDescriptor = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
const testSessionStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
try {
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, writable: true, value: testSessionStorage });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: {
      crypto: { randomUUID: () => "550e8400-e29b-41d4-a716-446655440000" },
      sessionStorage: testSessionStorage
    }
  });
  const { requestId } = await import(new URL("../cm-mall-dashboard-site/assets/js/core/api.js", import.meta.url));
  const uuidPathId = requestId();
  if (uuidPathId !== "550e8400e29b41d4a716446655440000" || !/^[a-f0-9]{32,64}$/i.test(uuidPathId)) {
    throw new Error("crypto.randomUUID() must produce a valid 32-character hexadecimal message ID.");
  }

  globalThis.window.crypto = { getRandomValues: bytes => { bytes.fill(0xab); return bytes; } };
  const fallbackId = requestId();
  if (fallbackId !== "ab".repeat(16) || !/^[a-f0-9]{32,64}$/i.test(fallbackId)) {
    throw new Error("The getRandomValues fallback must produce a valid hexadecimal message ID.");
  }
} finally {
  if (originalWindowDescriptor) Object.defineProperty(globalThis, "window", originalWindowDescriptor);
  else delete globalThis.window;
  if (originalSessionStorageDescriptor) Object.defineProperty(globalThis, "sessionStorage", originalSessionStorageDescriptor);
  else delete globalThis.sessionStorage;
}

const conversationSource = readFileSync(resolve(siteRoot, "assets/js/modules/conversations.js"), "utf8");
const teamSource = readFileSync(resolve(siteRoot, "assets/js/modules/team.js"), "utf8");
const followupSource = readFileSync(resolve(siteRoot, "assets/js/modules/followups.js"), "utf8");
const ownerEntrySource = readFileSync(resolve(siteRoot, "assets/js/dashboards/owner/index.js"), "utf8");
const adminEntrySource = readFileSync(resolve(siteRoot, "assets/js/dashboards/admin/index.js"), "utf8");
const dashboardAppSource = readFileSync(resolve(siteRoot, "assets/js/app.js"), "utf8");
const staffOverviewSource = readFileSync(resolve(siteRoot, "assets/js/modules/overview.js"), "utf8");
const staffCssSource = readFileSync(resolve(siteRoot, "assets/css/staff.css"), "utf8");
const agentEntrySource = readFileSync(resolve(siteRoot, "assets/js/dashboards/agent/index.js"), "utf8");
const supportChatSource = readFileSync(resolve(repositoryRoot, "artifacts/api-server/src/bot/support-chat.ts"), "utf8");
if (!html.includes('id="staff-nav-wrap"') || !html.includes('id="staff-navigation"')) {
  throw new Error("The separate staff navigation mount must exist in the dashboard shell.");
}
if (!dashboardAppSource.includes('workspace.classList.add("staff-workspace")') ||
    !dashboardAppSource.includes('workspace.classList.add("role-" + user.role)') ||
    !dashboardAppSource.includes('const isStaff = currentUser?.role === "admin" || currentUser?.role === "agent"')) {
  throw new Error("Admin and Agent must use the compact staff shell while Owner retains the original navigation.");
}
if (!staffCssSource.includes(".staff-workspace .sidebar { display: none !important; }") ||
    !staffCssSource.includes(".staff-workspace.role-admin") ||
    !staffCssSource.includes(".staff-workspace.role-agent") ||
    !staffCssSource.includes(".staff-overview-layout")) {
  throw new Error("Staff styling must separate Admin and Agent from the Owner dashboard and support both themes.");
}
if (!staffOverviewSource.includes("function renderStaffOverview") ||
    !staffOverviewSource.includes('if (user.role !== "owner")') ||
    !staffOverviewSource.includes("My priority queue") ||
    !staffOverviewSource.includes("Operations desk")) {
  throw new Error("Admin and Agent must receive the focused staff overview, not the Owner operations overview.");
}
if (!ownerEntrySource.includes('label: "Agent Messages"')) throw new Error("Owner navigation must label the private staff inbox Agent Messages.");
if (!adminEntrySource.includes('label: "Contact to Owner"') || !agentEntrySource.includes('label: "Contact to Owner"')) {
  throw new Error("Admin and Agent navigation must expose Contact to Owner.");
}
if (!teamSource.includes('user.role === "owner" ? "Agent Messages" : "Contact to Owner"')) {
  throw new Error("The private messaging page heading must match the authenticated role.");
}
if (!teamSource.includes("const LIVE_REFRESH_MS = 2500") || !teamSource.includes("window.setInterval")) {
  throw new Error("Private messages must refresh automatically without a page reload.");
}
if (!supportChatSource.includes('const staffId = auth.user.role === "owner" ? requestedId : auth.user.id;')) {
  throw new Error("Non-owner accounts must be pinned to their own private Owner thread.");
}
if (!supportChatSource.includes('senderId: { $in: [ownerAccount.adminId, staffAccount.adminId] }')) {
  throw new Error("Private thread reads must be restricted to the Owner and one staff participant.");
}
if (!supportChatSource.includes('readByOwner: auth.user.role === "owner"') || !supportChatSource.includes('readByAgent: auth.user.role !== "owner"')) {
  throw new Error("Private message read receipts must be initialized for the correct recipient.");
}
if (!conversationSource.includes("let pendingMessageId = requestId()") || !conversationSource.includes("clientMessageId: pendingMessageId")) {
  throw new Error("Customer replies must retain an idempotency key across retry attempts.");
}
if (!conversationSource.includes("Reply sent, but")) {
  throw new Error("Customer replies must report a successful send separately from a failed refresh.");
}
if (!teamSource.includes("let pendingMessageId = requestId()") || !teamSource.includes("clientMessageId: pendingMessageId")) {
  throw new Error("Private team messages must retain an idempotency key across retry attempts.");
}
if (!teamSource.includes('showToast("Private message sent.")') || !teamSource.includes("New private message from ")) {
  throw new Error("Private team messages must confirm sends and notify recipients of incoming messages.");
}
if (!followupSource.includes('if (["owner", "admin"].includes(user.role))')) {
  throw new Error("Only Owner and Admin may see the follow-up completion action.");
}
if (followupSource.includes('const complete = actionButton("Complete"') && !followupSource.includes('if (["owner", "admin"].includes(user.role))')) {
  throw new Error("Agent follow-up completion controls must remain hidden.");
}

console.log("CM Mall dashboard checks passed.");
console.log("Verified " + jsFiles.length + " JavaScript modules, asset references, request ID contract, role entry points and API mount.");
