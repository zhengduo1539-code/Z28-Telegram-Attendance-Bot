import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const supportDir = resolve(root, "craigslist-mall-site/admin/support");
const htmlPath = resolve(supportDir, "index.html");
const jsPath = resolve(supportDir, "workspace-v3.js");
const cssPath = resolve(supportDir, "workspace-v3.css");
const professionalCssPath = resolve(supportDir, "workspace-professional-v4.css");
const customerWidgetPath = resolve(root, "craigslist-mall-site/customer-support.js");
const informationIndexPath = resolve(root, "craigslist-mall-site/index.html");
const contactPagePath = resolve(root, "craigslist-mall-site/contact.html");
const supportApiPath = resolve(root, "artifacts/api-server/src/bot/support-chat.ts");
const apiAppPath = resolve(root, "artifacts/api-server/src/app.ts");
const apiEntryPath = resolve(root, "artifacts/api-server/src/index.ts");

function fail(message) {
  console.error("FAIL:", message);
  process.exitCode = 1;
}
function pass(message) {
  console.log("PASS:", message);
}

const html = readFileSync(htmlPath, "utf8");
const js = readFileSync(jsPath, "utf8");
const css = readFileSync(cssPath, "utf8");
const professionalCss = readFileSync(professionalCssPath, "utf8");
const customerWidget = readFileSync(customerWidgetPath, "utf8");
const informationIndex = readFileSync(informationIndexPath, "utf8");
const contactPage = readFileSync(contactPagePath, "utf8");
const supportApi = readFileSync(supportApiPath, "utf8");
const apiApp = readFileSync(apiAppPath, "utf8");
const apiEntry = readFileSync(apiEntryPath, "utf8");

const syntax = spawnSync(process.execPath, ["--check", jsPath], { encoding: "utf8" });
if (syntax.status !== 0) fail("workspace-v3.js syntax failed.\n" + (syntax.stderr || syntax.stdout));
else pass("workspace-v3.js syntax");
const customerSyntax = spawnSync(process.execPath, ["--check", customerWidgetPath], { encoding: "utf8" });
if (customerSyntax.status !== 0) fail("customer-support.js syntax failed.\\n" + (customerSyntax.stderr || customerSyntax.stdout));
else pass("customer-support.js syntax");

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
if (duplicateIds.length) fail("Duplicate HTML IDs: " + duplicateIds.join(", "));
else pass("HTML IDs are unique (" + ids.length + ")");

const requiredIds = [
  "login-screen", "login-form", "login-username", "login-password",
  "password-toggle", "login-submit", "workspace", "sidebar",
  "primary-navigation", "page-content", "refresh-button", "theme-toggle",
  "modal-root", "toast-region"
];
const idSet = new Set(ids);
const missingRequired = requiredIds.filter((id) => !idSet.has(id));
if (missingRequired.length) fail("Required HTML IDs missing: " + missingRequired.join(", "));
else pass("Login, navigation, workspace and feedback mounts");

const selectorRefs = new Set();
for (const match of js.matchAll(/\$\(\s*(["'])#([A-Za-z][\w-]*)\1\s*(?:,|\))/g)) selectorRefs.add(match[2]);
for (const match of js.matchAll(/getElementById\(\s*(["'])([A-Za-z][\w-]*)\1\s*\)/g)) selectorRefs.add(match[2]);
const missingSelectors = [...selectorRefs].filter((id) => !idSet.has(id));
if (missingSelectors.length) fail("Static selectors reference missing IDs: " + missingSelectors.join(", "));
else pass("Static DOM selectors resolve (" + selectorRefs.size + ")");

if (
  html.indexOf("workspace-v3.css") >= 0 &&
  html.indexOf("workspace-professional-v4.css?v=cm-ops-v4-20261222") > html.indexOf("workspace-v3.css")
) pass("Professional workspace stylesheet loads after the unchanged base stylesheet");
else fail("Professional workspace stylesheet is missing or loaded before the base stylesheet");

if (
  professionalCss.includes("#workspace .inbox-layout.has-selection") &&
  professionalCss.includes("#workspace .team-layout.has-selection") &&
  professionalCss.includes("#modal-root .modal-backdrop") &&
  professionalCss.includes("#toast-region .toast")
) pass("Inbox, Team Room, dialog and toast components use the new workspace system");
else fail("Professional workspace component styles are incomplete");

const professionalCssOpen = (professionalCss.match(/{/g) || []).length;
const professionalCssClose = (professionalCss.match(/}/g) || []).length;
if (professionalCssOpen === professionalCssClose) pass("Professional workspace CSS braces are balanced (" + professionalCssOpen + " blocks)");
else fail("Professional workspace CSS braces are unbalanced");

const refreshButtonCount = (html.match(/id=["']refresh-button["']/g) || []).length;
const refreshLabelCount = (html.match(/>\s*Refresh\s*</g) || []).length;
if (refreshButtonCount !== 1 || refreshLabelCount !== 1) {
  fail("Expected one top-bar Refresh control; button=" + refreshButtonCount + ", labels=" + refreshLabelCount);
} else pass("Single top-bar Refresh control");

const cssVersion = html.match(/workspace-v3\.css\?v=([^"'&]+)/)?.[1];
const jsVersion = html.match(/workspace-v3\.js\?v=([^"'&]+)/)?.[1];
if (!cssVersion || !jsVersion || cssVersion !== jsVersion) fail("CSS/JS asset cache versions are missing or mismatched");
else pass("CSS and JavaScript asset versions match (" + cssVersion + ")");

if (/Next contact/i.test(html + js)) fail("Removed Next contact UI has reappeared");
else pass("Removed Next contact UI stays absent");

if (!js.includes("mobileTeamConversationView") || !js.includes("history.pushState") || !js.includes("history.back()")) {
  fail("Mobile Team Room history navigation markers are missing");
} else pass("Mobile Team Room browser-history navigation is present");

const reliabilityChecks = [
  [supportApi.includes("function withSupportTransaction") && supportApi.includes("session.withTransaction"), "API message writes use MongoDB transactions"],
  [supportApi.includes("cm_support_message_idempotency") && supportApi.includes("cm_support_team_message_idempotency"), "Unique idempotency indexes exist for customer/admin and Team Room messages"],
  [supportApi.includes("parseClientMessageId") && supportApi.includes("clientMessageId"), "API validates optional message request IDs"],
  [js.includes("clientMessageId: clientMessageId") && js.includes("messageRequestId(reply, message)") && js.includes("messageRequestId(input, body)"), "Owner/Admin/Agent message clients reuse request IDs on retry"],
  [customerWidget.includes("clientMessageId: pendingCustomerMessageId") && customerWidget.includes("pendingCustomerMessageText !== message"), "Customer widget reuses request IDs for the same pending message"],
  [customerWidget.includes("refreshConversation().catch(function (error)") && customerWidget.includes("Message sent. The chat could not refresh just now; your message was saved."), "Customer refresh errors do not turn an acknowledged send into a failed send"],
  [js.includes('return refreshInbox(false, activePage === "inbox" && String(activeConversationId) === String(conversation.id)).then(function (refreshResult)') && js.includes('if (refreshResult === false) showToast("Reply sent.'), "Staff inbox refresh errors preserve the successful reply result"],
  [js.includes('result === false && activePage === "team"') && js.includes('Message sent. The Team Room could not refresh just now'), "Team Room refresh errors preserve the successful message result"],
];
for (const [passed, description] of reliabilityChecks) {
  if (passed) pass(description);
  else fail(description + " is missing");
}


const navigationBlock = js.match(/function rolePages\(\) \{[\s\S]*?\n  \}/)?.[0] || "";
if (/overview/i.test(navigationBlock) || /\["overview"/.test(js)) fail("Overview is still exposed as a workspace page");
else pass("Overview is removed from role navigation");
if (!js.includes('var activePage = "inbox";') || !js.includes('pages.indexOf(hash) >= 0 ? hash : "inbox"')) {
  fail("Conversations is not the default workspace landing page");
} else pass("Conversations is the default workspace landing page");
if (!html.includes('<section class="login-screen" id="login-screen">') || !html.includes('id="login-form"')) {
  fail("Existing secure login surface is missing");
} else pass("Existing login surface remains present");
if (!js.includes('node("span", "team-thread-avatar"') || !js.includes('node("span", "team-unread-pill"')) {
  fail("Team Room roster clarity elements are missing");
} else pass("Team Room roster identity and unread indicators are present");
if (!css.includes("#workspace .conversation-preview{font-size:9px") || !css.includes("#workspace .team-thread-avatar")) {
  fail("Conversations / Team Room clarity styles are missing");
} else pass("Conversations and Team Room readability styles are present");


const clickDispatchChecks = [
  [js.includes('row.addEventListener("click"') && js.includes("selectInboxConversation(currentItem, list, row)"), "Inbox rows own a direct one-click selection callback"],
  [js.includes('item.addEventListener("click"') && js.includes("selectTeamThread(Number(item.dataset.id), target, chat, item)"), "Agent Messages rows own a direct one-click selection callback"],
  [!js.includes('pageContent.addEventListener("click"') && !js.includes('list.addEventListener("click"') && !js.includes('threads.addEventListener("click"'), "Chat selection does not depend on delegated or list-level click handlers"],
  [js.includes('document.addEventListener("keydown"') && js.includes('event.key !== "Escape"') && js.includes('}, true);'), "Escape is intercepted in document capture phase"],
  [js.includes('activePage === "inbox" && activeConversationId') && js.includes('goBackToConversationList(isMobileInboxView())'), "Escape returns to the conversation list on desktop and mobile"],
  [js.includes('activePage === "team" && activeAgentId !== null') && js.includes('goBackToTeamList(isMobileInboxView())'), "Escape returns to the Team Room list on desktop and mobile"],
  [js.includes('row.classList.remove("is-selected")') && js.includes('row.setAttribute("aria-pressed", "false")'), "Escape clears stale selected row highlighting"],
  [js.includes('var requestSequence = ++teamMessageLoadSequence') && js.includes('requestSequence !== teamMessageLoadSequence'), "Late Team Room responses cannot replace the currently selected thread"]
];
for (const [passed, description] of clickDispatchChecks) {
  if (passed) pass(description);
  else fail(description + " is missing");
}
if (
  js.includes("function renderConversationOpening(id, target)") &&
  js.includes('target.dataset.conversationId') &&
  js.includes("renderConversationOpening(id, target)") &&
  js.includes('target.setAttribute("aria-busy", "true")') &&
  css.includes(".conversation-opening-spinner")
) pass("A newly selected customer chat opens immediately with a visible loading state");
else fail("Instant customer chat opening feedback is missing");
if (!js.includes('event.key === "Enter" && !event.shiftKey') || !js.includes('target.closest(".reply-composer, .team-composer")')) {
  fail("Enter-to-send handling is missing for the message composers");
} else pass("Enter sends in both customer and Team Room composers");
if (!js.includes('["Shift + Enter", "Add a new line without sending"]') || !js.includes("!event.isComposing") || !js.includes("event.keyCode !== 229")) {
  fail("Shift+Enter newline or IME-safe keyboard handling is missing");
} else pass("Shift+Enter newline and IME-safe message composition");

let open = 0;
let close = 0;
let quote = null;
let escaped = false;
let comment = false;
for (let i = 0; i < css.length; i += 1) {
  const ch = css[i];
  const next = css[i + 1];
  if (comment) {
    if (ch === "*" && next === "/") { comment = false; i += 1; }
    continue;
  }
  if (quote) {
    if (escaped) escaped = false;
    else if (ch === "\\") escaped = true;
    else if (ch === quote) quote = null;
    continue;
  }
  if (ch === "/" && next === "*") { comment = true; i += 1; continue; }
  if (ch === "'" || ch === '"') { quote = ch; continue; }
  if (ch === "{") open += 1;
  if (ch === "}") close += 1;
  if (close > open) break;
}
if (open !== close || comment || quote) fail("CSS structure is unbalanced (opening=" + open + ", closing=" + close + ")");
else pass("CSS block structure is balanced (" + open + " blocks)");

if (
  css.includes("#workspace .inbox-layout:not(.has-selection) .conversation-detail") &&
  css.includes("#workspace .team-layout:not(.has-selection) .team-chat")
) pass("Desktop list-first layout hides inactive chat panes until a row is selected");
else fail("Desktop list-first chat pane visibility is missing");


const operationalChecks = [
  [js.includes('!requestScopes["inbox:list"]') && js.includes('!requestScopes["team:threads"]'), "Poll timers do not abort a slower request that is still in flight"],
  [js.includes("function beginRequestScope(name)") && js.includes("function isCurrentRequestScope(name, scope)") && js.includes("function cancelRequestScope(name)"), "Scoped request IDs invalidate stale workspace responses"],
  [js.includes('externalSignal.addEventListener("abort", relayAbort') && js.includes("error.isRequestAborted = true"), "AbortController cancellation is propagated without user-facing request errors"],
  [js.includes("refreshInbox(false, false)") && js.includes("loadAllConversations(scope)"), "Inbox polling refreshes queue data without reloading the selected conversation"],
  [js.includes("function canRefreshSelectedConversation()") && js.includes("function canRefreshSelectedTeamThread()"), "Manual refresh preserves unsent drafts and focused composers"],
  [js.includes("loadQueueData(") && js.includes("loadFollowUps(") && js.includes("loadActivityEntries(") && js.includes("loadStaff("), "Secondary pages refresh their existing content regions"],
  [js.includes("loadTeamThreads(list, chat, { background: true, refreshMessages: false })") && js.includes("options.refreshMessages !== false"), "Team polling updates roster without replacing open messages"],
  [js.includes("function canManageCases()") && js.includes("function canManageStaff()") && js.includes("if (!canManageStaff())"), "Role-based action guards are present"],
  [js.includes('["team", "chat", "Agent Messages"]') && js.includes('["staff", "users", "Manage Admins"]'), "Owner navigation exposes Agent Messages and Manage Admins"],
  [js.includes("String(activeConversationId) === String(conversation.id)") && js.includes("String(activeConversationId) === deletedId"), "Late case-action responses do not overwrite or clear a different selected conversation"],
  [js.includes('event.key !== "Escape" || event.isComposing || event.keyCode === 229') && js.includes('var expandedCase = $(".case-management[open]", pageContent)'), "Escape is IME-safe and closes secondary details before exiting a thread"],
  [js.includes('} else if (workspace.classList.contains("navigation-open"))') && js.includes("goBackToConversationList(isMobileInboxView())") && js.includes("goBackToTeamList(isMobileInboxView())"), "Escape closes mobile navigation before leaving the active conversation"],
  [js.includes('window.addEventListener("keydown", function (event) {') && js.includes('!event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey && !event.isComposing') && js.includes('  }, true);\n  document.addEventListener("visibilitychange"'), "Enter sends in capture phase while Shift+Enter retains newline behavior"],
  [js.includes("Your session has been kept; retry when the service is reachable.") && js.includes('var SESSION_KEY = "cm_mall_support_admin_session"'), "Transient session failures retain the saved session"],
  [js.includes('var API = "https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support"') && js.includes('headers["x-admin-session"] = token') && js.includes('api("/admin/login"') && js.includes('api("/admin/me")') && js.includes("sessionStorage.getItem(SESSION_KEY)"), "Login API, auth header and session-storage contract are present"],
  [professionalCss.includes("height:100dvh") && professionalCss.includes("overflow-x:hidden") && professionalCss.includes("overflow-y:auto") && professionalCss.includes("overscroll-behavior:contain"), "Workspace viewport and nested-scroll containment rules are present"],
  [js.includes('(max-width: 767px)') && professionalCss.includes("max-width:767px"), "Inbox and Team Room mobile behavior covers widths below 768px"]
];
for (const [passed, description] of operationalChecks) {
  if (passed) pass(description);
  else fail(description + " is missing");
}



const oneTimePurgeGuarded = apiEntry.includes('CM_SUPPORT_PURGE_CUSTOMER_DATA_ONCE') &&
  apiEntry.includes('customer-support-customer-data-purge-v1') &&
  apiEntry.includes('"cm_support_conversations"') &&
  apiEntry.includes('"cm_support_messages"') &&
  apiEntry.includes('"cm_support_customers"') &&
  apiEntry.includes('"cm_support_admin_activity"') &&
  apiEntry.includes('"cm_support_presence"');
const unrelatedSupportDataPreserved = !apiEntry.includes('"cm_support_admin_accounts"') &&
  !apiEntry.includes('"cm_support_team_messages"') &&
  !apiEntry.includes('"cm_support_team_presence"');
if (oneTimePurgeGuarded && unrelatedSupportDataPreserved) {
  pass("Customer Support data purge is explicit, one-time, verifies zero remaining customer records, and preserves admin/team collections");
} else {
  fail("Customer Support purge safety guard or collection isolation is incomplete");
}

const retiredDashboardMount = apiApp.includes('app.use(["/admin-dashboard", "/owner-dashboard", "/agent-dashboard"]') &&
  apiApp.includes('res.status(410).type("text/plain")') &&
  apiApp.includes("The CM Mall Owner and Agent dashboards have been retired.") &&
  !apiApp.includes("dashboardStatic");
const sharedSupportApiRetained = apiApp.includes('app.use("/api/support", supportChatRouter)');

const informationCentreWidgetRemoved = !/customer-support\.js/i.test(informationIndex) &&
  !/id=["']cm-mall-customer-support["']/i.test(informationIndex);
const contactPageSupportRetained = /<script[^>]+src=["']customer-support\.js["']/i.test(contactPage);
if (informationCentreWidgetRemoved && contactPageSupportRetained && sharedSupportApiRetained) {
  pass("INFORMATION CENTRE floating Customer Support widget is removed while Contact & Support chat and shared API remain available");
} else {
  fail("INFORMATION CENTRE widget removal must not remove the Contact & Support chat or shared API");
}
if (retiredDashboardMount && sharedSupportApiRetained) pass("Retired Owner/Agent dashboard routes return HTTP 410 while shared Customer Support API remains mounted");
else fail("Owner/Agent dashboard routes are not fully retired or the shared Customer Support API was changed");

if (supportApi.includes('supportChatRouter.post("/password-recovery/request"') ||
    supportApi.includes('supportChatRouter.get("/password-recovery/notifications"') ||
    supportApi.includes('supportChatRouter.post("/password-recovery/confirm"')) {
  fail("Retired CM Mall dashboard password recovery endpoints are still mounted in the shared API");
} else pass("Retired CM Mall dashboard OTP recovery endpoints are removed");

if (html.includes("workspace-professional-v4.css?v=cm-ops-v4-20261222-04")) pass("Professional stylesheet cache version is current");
else fail("Professional stylesheet cache version is missing or stale");
if (cssVersion === "workspace-v3-20261222-25" && jsVersion === "workspace-v3-20261222-25") pass("Base workspace CSS/JS cache versions are current and matched");
else fail("Base workspace CSS/JS cache versions are stale or mismatched");

const frontendFiles = { html, js, css, professionalCss };
for (const [fileName, content] of Object.entries(frontendFiles)) {
  for (const term of ["Performance", "Insights", "Analytics"]) {
    const count = (content.match(new RegExp(term, "gi")) || []).length;
    if (count) fail(fileName + " retains " + count + " occurrence(s) of " + term);
  }
}
if (js.includes("/admin/analytics") || js.includes("renderInsights") || js.includes("loadInsightsData") || js.includes("loadAnalytics")) fail("Reporting route or API loader has reappeared");
else pass("Reporting route and API loader stay absent");
if (js.includes('var SESSION_KEY = "cm_mall_support_admin_session"') && js.includes('headers["x-admin-session"] = token') && js.includes('api("/admin/login"') && js.includes('api("/admin/me")')) pass("Login endpoints, session key and session header remain unchanged");
else fail("Login/session contract changed");
if (process.exitCode) process.exit(process.exitCode);
console.log("Support workspace static checks completed.");
