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
  "assets/css/messenger.css",
  "assets/js/app.js",
  "assets/js/core/api.js",
  "assets/js/core/auth.js",
  "assets/js/core/dom.js",
  "assets/js/dashboards/owner/index.js",
  "assets/js/dashboards/agent/index.js",
  "assets/js/modules/overview.js",
  "assets/js/modules/conversations.js",
  "assets/js/modules/agent-messenger.js",
  "assets/js/modules/agent-owner-card.js",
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
for (const asset of ["./assets/css/tokens.css", "./assets/css/app.css", "./assets/css/responsive.css", "./assets/css/staff.css", "./assets/css/messenger.css", "./assets/js/app.js"]) {
  if (!html.includes(asset) || !existsSync(resolve(siteRoot, asset))) {
    throw new Error("HTML asset reference is missing: " + asset);
  }
}

const appSource = readFileSync(resolve(repositoryRoot, "artifacts/api-server/src/app.ts"), "utf8");
for (const route of ["/owner-dashboard", "/agent-dashboard"]) {
  if (!appSource.includes(route)) throw new Error("Missing static dashboard mount: " + route);
}
if (!appSource.includes('app.use("/admin-dashboard", (_req, res) => res.redirect(308, "/agent-dashboard/"))')) {
  throw new Error("The retired Admin dashboard path must redirect to the Agent customer inbox.");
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
const dashboardAppSource = readFileSync(resolve(siteRoot, "assets/js/app.js"), "utf8");
const domSource = readFileSync(resolve(siteRoot, "assets/js/core/dom.js"), "utf8");
if (!domSource.includes('if (!options.multiline) input.type = options.type || "text";')) {
  throw new Error("Textarea creation must not assign the read-only HTMLTextAreaElement.type property.");
}
const staffCssSource = readFileSync(resolve(siteRoot, "assets/css/staff.css"), "utf8");
const messengerCssSource = readFileSync(resolve(siteRoot, "assets/css/messenger.css"), "utf8");
const agentMessengerSource = readFileSync(resolve(siteRoot, "assets/js/modules/agent-messenger.js"), "utf8");
const ownerCardSource = readFileSync(resolve(siteRoot, "assets/js/modules/agent-owner-card.js"), "utf8");
const accountsSource = readFileSync(resolve(siteRoot, "assets/js/modules/accounts.js"), "utf8");
const agentEntrySource = readFileSync(resolve(siteRoot, "assets/js/dashboards/agent/index.js"), "utf8");
const supportChatSource = readFileSync(resolve(repositoryRoot, "artifacts/api-server/src/bot/support-chat.ts"), "utf8");
if (!html.includes('id="staff-nav-wrap"') || !html.includes('id="staff-navigation"')) {
  throw new Error("The separate staff navigation mount must exist in the dashboard shell.");
}
if (!dashboardAppSource.includes("renderAgentMessenger") ||
    !dashboardAppSource.includes('user.role === "agent" ? renderAgentMessenger(user, app) : renderConversations(user, app)') ||
    dashboardAppSource.includes('import("./dashboards/admin/index.js")')) {
  throw new Error("Agent must open the dedicated messenger UI, with no Admin dashboard entry.");
}
if (!dashboardAppSource.includes('const isAgent = currentUser?.role === "agent"') ||
    !dashboardAppSource.includes('staffLabel.textContent = currentUser.role === "agent" ? "CUSTOMER SERVICE" : ""')) {
  throw new Error("The Agent shell must be a focused customer-service workspace.");
}
if (!messengerCssSource.includes(".agent-messenger") ||
    !messengerCssSource.includes(".messenger-sidebar") ||
    !messengerCssSource.includes(".messenger-thread") ||
    !messengerCssSource.includes(".messenger-composer") ||
    !messengerCssSource.includes("@media (max-width:700px)")) {
  throw new Error("The Agent messenger layout must include a chat list, thread, composer and mobile view.");
}
if (!agentMessengerSource.includes("POLL_INTERVAL_MS = 3000") ||
    !agentMessengerSource.includes("/admin/conversations?status=all&limit=100") ||
    !agentMessengerSource.includes("/messages?markRead=1") ||
    !agentMessengerSource.includes("clientMessageId: pendingMessageId") ||
    !agentMessengerSource.includes('showToast("Reply sent.")')) {
  throw new Error("Agent customer conversations must support live refresh, read state and retry-safe replies.");
}
if (!staffCssSource.includes(".staff-workspace .sidebar { display: none !important; }")) {
  throw new Error("The Owner and Agent shells must remain visually separated.");
}
if (!ownerEntrySource.includes('label: "Agent Messages"')) {
  throw new Error("Owner navigation must retain the Agent Messages page.");
}
if (!agentEntrySource.includes('landingPage: "conversations"') ||
    !agentEntrySource.includes('id: "conversations", label: "Inbox"') ||
    agentEntrySource.includes('id: "team"') ||
    agentEntrySource.includes('id: "overview"') ||
    agentEntrySource.includes('id: "followups"')) {
  throw new Error("Agent navigation must stay inside the customer Inbox; Contact Owner is a popover action.");
}
if (!html.includes('class="agent-contact-button" id="agent-owner-contact"') ||
    !ownerCardSource.includes('mountAgentOwnerCard') ||
    !agentMessengerSource.includes('mountAgentOwnerCard(document.querySelector("#agent-owner-contact"))') ||
    dashboardAppSource.includes('navigate(currentPage === "team" ? "conversations" : "team")')) {
  throw new Error("Contact Owner must open the private message card without changing pages.");
}
if (!ownerCardSource.includes('"/admin/team-chat/threads"') ||
    !ownerCardSource.includes('"/admin/team-chat/messages?agentId="') ||
    !ownerCardSource.includes('"/admin/team-chat/messages"') ||
    !ownerCardSource.includes("clientMessageId: pendingMessageId") ||
    !ownerCardSource.includes("POLL_MS = 3000")) {
  throw new Error("The Owner contact card must use the existing private-message API with retry-safe live updates.");
}
if (!messengerCssSource.includes("height:100dvh") ||
    !messengerCssSource.includes(":root[data-theme=\"light\"] .role-agent") ||
    !messengerCssSource.includes(":root[data-theme=\"dark\"] .role-agent") ||
    !messengerCssSource.includes(".agent-owner-popover")) {
  throw new Error("Agent light/dark themes, viewport sizing and Contact Owner card styling must be defined.");
}

if (!agentMessengerSource.includes("function closeSelectedConversation()") ||
    !agentMessengerSource.includes("async function toggleConversationStatus(") ||
    !agentMessengerSource.includes('body: { status: nextStatus }') ||
    agentMessengerSource.includes("await selectConversation(first.id)")) {
  throw new Error("The Agent inbox must let staff close/reopen assigned cases, return to the queue, and never auto-open a conversation.");
}
if (!conversationSource.includes("function closeSelectedConversation()") ||
    !conversationSource.includes("conversation-back-button")) {
  throw new Error("The Owner conversation view must provide a clear return-to-list action.");
}
const conversationStatusRouteStart = supportChatSource.indexOf('supportChatRouter.patch("/admin/conversations/:id"');
const conversationStatusRoute = conversationStatusRouteStart >= 0
  ? supportChatSource.slice(conversationStatusRouteStart, conversationStatusRouteStart + 1800)
  : "";
if (!conversationStatusRoute.includes("hasConversationAccess(existingConversation, auth.user)") ||
    !conversationStatusRoute.includes("...conversationScope(auth.user)") ||
    conversationStatusRoute.includes('requirePermission(auth.user, ["owner", "admin"], res)')) {
  throw new Error("Conversation status changes must be available to Owners and only the Agent assigned to that conversation.");
}
if (!dashboardAppSource.includes("refreshTeamNotificationState") ||
    !dashboardAppSource.includes('request("/admin/team-chat/threads"') ||
    !dashboardAppSource.includes("teamUnreadCount > 0") ||
    !dashboardAppSource.includes('classList.toggle("has-unread", unread)') ||
    !messengerCssSource.includes("#agent-owner-contact.has-unread::after") ||
    !messengerCssSource.includes(".nav-unread-dot")) {
  throw new Error("Both the Agent Contact Owner button and Owner Agent Messages navigation must show unread private-message dots.");
}
if (!messengerCssSource.includes("--agent-accent:#536f91") ||
    messengerCssSource.includes("#0d806c") ||
    messengerCssSource.includes("#62c5ad")) {
  throw new Error("The Agent workspace must use the calmer slate-blue palette instead of green accents.");
}

if (!accountsSource.includes('role: "agent"') ||
    accountsSource.includes('{ value: "admin", label: "Admin" }') ||
    accountsSource.includes('"Admin or Agent"')) {
  throw new Error("Owner account management must create Agent accounts only.");
}
if (!supportChatSource.includes('role: account.role === "owner" ? "owner" : "agent"') ||
    !supportChatSource.includes('const staffType = req.body?.role === "agent" ? "agent" : "";') ||
    !supportChatSource.includes('if (role !== "agent")')) {
  throw new Error("All non-owner accounts must be exposed as Agent with Agent-only provisioning.");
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
if (!html.includes('id="forgot-password"') ||
    !html.includes('id="login-notification-bell"') ||
    !html.includes('id="login-notification-popover"') ||
    !dashboardAppSource.includes("function openForgotPasswordDialog()") ||
    !dashboardAppSource.includes("function openLoginContactDialog(") ||
    !dashboardAppSource.includes('request("/password-recovery/request"') ||
    !dashboardAppSource.includes('request("/password-recovery/notifications?"') ||
    !dashboardAppSource.includes('request("/password-recovery/confirm"') ||
    !dashboardAppSource.includes('request("/login-contact-messages"') ||
    !dashboardAppSource.includes("setLoginNotificationPopover") ||
    !dashboardAppSource.includes("previously used to sign in as this Agent")) {
  throw new Error("Forgot Password must provide OTP recovery through the login Notifications bell, with Contact Owner fallback.");
}
if (!dashboardAppSource.includes('request("/admin/login-contact-messages?unreadOnly=1"') ||
    !dashboardAppSource.includes("loginContactUnreadCount") ||
    !dashboardAppSource.includes('el("span", "nav-count"')) {
  throw new Error("The Owner Team access navigation must show unread login contact messages.");
}
if (!accountsSource.includes("window.setInterval") ||
    !accountsSource.includes("root.isConnected") ||
    !accountsSource.includes('request("/admin/login-contact-messages", { timeoutMs: 8000 })') ||
    !accountsSource.includes("loginMessagesFingerprint")) {
  throw new Error("The Owner login contact inbox must update live without requiring a manual page refresh.");
}
if (!dashboardAppSource.includes('import { request, getSession, requestId } from "./core/api.js"') ||
    !dashboardAppSource.includes("clientMessageId: pendingMessageId") ||
    !dashboardAppSource.includes("pendingMessageBody = body")) {
  throw new Error("Login contact submission must retain one idempotency key across a retry of the same message.");
}
if (!accountsSource.includes('request("/admin/login-contact-messages")') ||
    !accountsSource.includes("function renderLoginContactMessages(") ||
    !accountsSource.includes('"/admin/login-contact-messages/" + encodeURIComponent(item.id) + "/read"') ||
    accountsSource.includes("resetPasswordDialog") ||
    accountsSource.includes("Approve and reset")) {
  throw new Error("Owner Team access must show login contact messages and allow them to be marked as read only.");
}
const publicContactStart = supportChatSource.indexOf('supportChatRouter.post("/login-contact-messages"');
const publicContactRoute = publicContactStart >= 0
  ? supportChatSource.slice(publicContactStart, publicContactStart + 3600)
  : "";
if (!publicContactRoute.includes('rateLimit(req, res, "login-contact-ip"') ||
    !publicContactRoute.includes('rateLimit(req, res, "login-contact-user:"') ||
    !publicContactRoute.includes('staffType: "agent"') ||
    !publicContactRoute.includes('active: true') ||
    !publicContactRoute.includes('message = cleanText(req.body?.message, 1200)') ||
    !publicContactRoute.includes("parseClientMessageId(req.body?.clientMessageId)") ||
    !publicContactRoute.includes("clientMessageId") ||
    !publicContactRoute.includes('status: "unread"') ||
    !publicContactRoute.includes("message has been submitted")) {
  throw new Error("Public login contact messages must be rate-limited, Agent-scoped, length-limited and store only a message.");
}
const ownerContactStart = supportChatSource.indexOf('supportChatRouter.get("/admin/login-contact-messages"');
const ownerContactRoutes = ownerContactStart >= 0
  ? supportChatSource.slice(ownerContactStart, ownerContactStart + 3400)
  : "";
if (!ownerContactRoutes.includes('auth.user.role !== "owner"') ||
    !ownerContactRoutes.includes('"/admin/login-contact-messages/:id/read"') ||
    !ownerContactRoutes.includes('status: "read"') ||
    !ownerContactRoutes.includes('unreadCount: await loginContactMessages.countDocuments')) {
  throw new Error("Only the Owner may view login contact messages and mark them as read.");
}
if (!supportChatSource.includes('const LOGIN_CONTACT_MESSAGES = "cm_support_login_contact_messages"') ||
    !supportChatSource.includes("LOGIN_CONTACT_TTL_MS = 30 * 24 * 60 * 60 * 1000") ||
    !supportChatSource.includes("cm_support_login_contact_expiry") ||
    !supportChatSource.includes("cm_support_login_contact_idempotency") ||
    !supportChatSource.includes('const RECOVERY_DEVICES = "cm_support_recovery_devices"') ||
    !supportChatSource.includes('const RECOVERY_CHALLENGES = "cm_support_recovery_challenges"') ||
    !supportChatSource.includes("PASSWORD_RECOVERY_TTL_MS = 10 * 60 * 1000") ||
    !supportChatSource.includes("PASSWORD_RECOVERY_MAX_ATTEMPTS = 5") ||
    !supportChatSource.includes("createCipheriv") ||
    !supportChatSource.includes("createDecipheriv") ||
    !supportChatSource.includes("encryptRecoveryCode") ||
    !supportChatSource.includes("recoveryCodeHash") ||
    !supportChatSource.includes('sameSite: "strict"') ||
    !supportChatSource.includes("httpOnly: true") ||
    !supportChatSource.includes("secure: req.secure") ||
    !supportChatSource.includes('staffType: "agent"') ||
    !supportChatSource.includes('supportChatRouter.post("/password-recovery/request"') ||
    !supportChatSource.includes('supportChatRouter.get("/password-recovery/notifications"') ||
    !supportChatSource.includes('supportChatRouter.post("/password-recovery/confirm"') ||
    !supportChatSource.includes("password-recovery-confirm-user:") ||
    !supportChatSource.includes("await ensureRecoveryDevice(req, res, account, recoveryDevices)") ||
    !supportChatSource.includes("hashAdminPassword(newPassword)") ||
    !supportChatSource.includes("recoveryChallenges.deleteMany({ accountId: account._id })") ||
    !supportChatSource.includes("recoveryDevices.deleteMany({ accountId: account._id })")) {
  throw new Error("Agent password recovery must use short-lived one-time encrypted OTPs, trusted-device delivery, attempt limits and session invalidation.");
}

if (!followupSource.includes('if (user.role === "owner")')) {
  throw new Error("Only Owner may see the follow-up completion action.");
}

console.log("CM Mall dashboard checks passed.");
console.log("Verified " + jsFiles.length + " JavaScript modules, asset references, request ID contract, role entry points and API mount.");
