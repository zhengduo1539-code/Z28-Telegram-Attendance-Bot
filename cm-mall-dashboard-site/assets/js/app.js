import { request, getSession, requestId } from "./core/api.js";
import { signIn, getCurrentUser, signOut } from "./core/auth.js";
import {
  el, actionButton, navGlyph, loadingState, errorState, showToast, setBusy, openDialog, closeDialog, textField
} from "./core/dom.js";
import { renderOverview } from "./modules/overview.js";
import { renderConversations } from "./modules/conversations.js";
import { renderAgentMessenger } from "./modules/agent-messenger.js";
import { renderWorkload } from "./modules/workload.js";
import { renderFollowups } from "./modules/followups.js";
import { renderTeam } from "./modules/team.js";
import { renderAccounts } from "./modules/accounts.js";
import { renderActivity } from "./modules/activity.js";

const $ = selector => document.querySelector(selector);
const boot = $("#boot-screen");
const loginLayout = $("#login-layout");
const workspace = $("#workspace");
const pageContent = $("#page-content");
const navigation = $("#navigation");
const staffNavigation = $("#staff-navigation");
const staffNavWrap = $("#staff-nav-wrap");
const roleModules = {
  owner: () => import("./dashboards/owner/index.js"),
  agent: () => import("./dashboards/agent/index.js")
};
const rolePrefixes = {
  owner: "/owner-dashboard/",
  agent: "/agent-dashboard/"
};
const pageTitles = {
  overview: "Overview",
  conversations: "Customer Service",
  workload: "Work allocation",
  followups: "Follow-ups",
  team: "Agent Messages",
  accounts: "Team access",
  activity: "Activity history"
};
const pageRenderers = {
  overview: (user, app) => renderOverview(user, app.navigate),
  conversations: (user, app) => user.role === "agent" ? renderAgentMessenger(user, app) : renderConversations(user, app),
  workload: user => renderWorkload(user),
  followups: user => renderFollowups(user),
  team: user => renderTeam(user),
  accounts: user => renderAccounts(user),
  activity: user => renderActivity(user)
};

let currentUser = null;
let roleConfig = null;
let currentPage = "overview";
let presenceTimer = null;
let teamNotificationTimer = null;
let teamNotificationInFlight = false;
let teamUnreadCount = 0;
let loginContactUnreadCount = 0;
let currentRecoveryUsername = "";
let recoveryNotificationTimer = null;
let recoveryNotificationInFlight = false;
let theme = readTheme();

function readTheme() {
  try { return localStorage.getItem("cm-mall-dashboard-theme") === "dark" ? "dark" : "light"; }
  catch { return "light"; }
}

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  const loginTheme = $("#theme-login");
  if (loginTheme) loginTheme.textContent = theme === "dark" ? "Use light theme" : "Use dark theme";
  const toggle = $("#theme-toggle");
  if (toggle) {
    const nextTheme = theme === "dark" ? "light" : "dark";
    toggle.textContent = theme === "dark" ? "☀" : "☾";
    toggle.setAttribute("aria-label", "Switch to " + nextTheme + " theme");
    toggle.title = "Switch to " + nextTheme + " theme";
  }
  try { localStorage.setItem("cm-mall-dashboard-theme", theme); } catch { /* Theme remains active in memory. */ }
}

function toggleTheme() {
  theme = theme === "dark" ? "light" : "dark";
  applyTheme();
}

function canonicalizeRole(role) {
  const target = rolePrefixes[role];
  if (!target) throw new Error("This account has no supported dashboard role.");
  const current = window.location.pathname;
  const suffix = window.location.hash || "";
  if (current !== target && current !== target.slice(0, -1)) {
    window.location.replace(target + suffix);
    return false;
  }
  return true;
}

function showLogin(message = "") {
  stopPresence();
  currentRecoveryUsername = "";
  renderLoginNotifications([]);
  setLoginNotificationPopover(false);
  currentUser = null;
  roleConfig = null;
  boot.hidden = true;
  workspace.hidden = true;
  loginLayout.hidden = false;
  $("#login-message").textContent = message;
  $("#login-password").value = "";
  applyTheme();
}

function renderNavigation() {
  const isAgent = currentUser?.role === "agent";
  if (staffNavWrap) staffNavWrap.hidden = true;
  navigation.replaceChildren();
  if (staffNavigation) staffNavigation.replaceChildren();

  if (isAgent) return;

  for (const section of roleConfig.sections) {
    navigation.appendChild(el("div", "navigation-group", section.group));
    for (const page of section.pages) {
      const item = actionButton("", "nav-link" + (page.id === currentPage ? " is-active" : ""), () => navigate(page.id));
      item.dataset.page = page.id;
      item.append(el("span", "nav-glyph", navGlyph(page.id)), el("span", "", page.label));
      if (page.id === "team" && teamUnreadCount > 0) {
        const dot = el("span", "nav-unread-dot");
        dot.setAttribute("aria-label", "Unread private messages");
        item.appendChild(dot);
      }
      if (page.id === "accounts" && loginContactUnreadCount > 0) {
        item.appendChild(el("span", "nav-count", loginContactUnreadCount > 99 ? "99+" : String(loginContactUnreadCount)));
      }
      item.setAttribute("aria-current", page.id === currentPage ? "page" : "false");
      navigation.appendChild(item);
    }
  }
}

function updateHeader() {
  const title = currentPage === "team"
    ? (currentUser?.role === "owner" ? "Agent Messages" : "Contact to Owner")
    : currentPage === "conversations" && currentUser?.role === "agent"
      ? "Customer Service"
      : (pageTitles[currentPage] || "Workspace");
  $("#page-title").textContent = title;
  $("#breadcrumb-title").textContent = title.toUpperCase();
  $("#workspace-role").textContent = roleConfig.label.toUpperCase() + " ACCESS";
  $("#sidebar-name").textContent = currentUser.displayName || currentUser.username;
  $("#sidebar-role").textContent = roleConfig.label;
  $("#sidebar-avatar").textContent = initials(currentUser.displayName || currentUser.username);
  $("#topbar-user").textContent = currentUser.displayName || currentUser.username;
  const staffLabel = $("#staff-brand-label");
  if (staffLabel) staffLabel.textContent = currentUser.role === "agent" ? "CUSTOMER SERVICE" : "";
  const ownerContact = $("#agent-owner-contact");
  if (ownerContact) {
    ownerContact.hidden = currentUser.role !== "agent";
    ownerContact.setAttribute("aria-haspopup", "dialog");
  }
  renderNavigation();
  syncTeamNotificationIndicator();
}

function syncTeamNotificationIndicator() {
  const unread = teamUnreadCount > 0;
  const ownerContact = $("#agent-owner-contact");
  if (ownerContact && currentUser?.role === "agent") {
    ownerContact.classList.toggle("has-unread", unread);
    ownerContact.setAttribute("aria-label", unread ? "Contact Owner · Unread messages" : "Contact Owner");
  }

  if (currentUser?.role === "owner") {
    const teamLink = navigation.querySelector('[data-page="team"]');
    const existingDot = teamLink?.querySelector(".nav-unread-dot");
    if (unread && teamLink && !existingDot) {
      const dot = el("span", "nav-unread-dot");
      dot.setAttribute("aria-label", "Unread private messages");
      teamLink.appendChild(dot);
    } else if (!unread) {
      existingDot?.remove();
    }
    const accountsLink = navigation.querySelector('[data-page="accounts"]');
    const existingCount = accountsLink?.querySelector(".nav-count");
    if (loginContactUnreadCount > 0 && accountsLink) {
      if (existingCount) existingCount.textContent = loginContactUnreadCount > 99 ? "99+" : String(loginContactUnreadCount);
      else accountsLink.appendChild(el("span", "nav-count", loginContactUnreadCount > 99 ? "99+" : String(loginContactUnreadCount)));
    } else {
      existingCount?.remove();
    }
  }
}

async function refreshTeamNotificationState() {
  if (!currentUser || document.hidden || teamNotificationInFlight) return;
  teamNotificationInFlight = true;
  try {
    const [result, loginMessages] = await Promise.all([
      request("/admin/team-chat/threads", { timeoutMs: 8000 }),
      currentUser.role === "owner"
        ? request("/admin/login-contact-messages?unreadOnly=1", { timeoutMs: 8000 })
        : Promise.resolve({ unreadCount: 0 }),
    ]);
    if (!currentUser) return;
    const nextCount = (result.threads || []).reduce((sum, thread) => sum + Math.max(0, Number(thread.unread || 0)), 0);
    const nextLoginContactCount = Math.max(0, Number(loginMessages.unreadCount || 0));
    if (nextCount !== teamUnreadCount || nextLoginContactCount !== loginContactUnreadCount) {
      teamUnreadCount = nextCount;
      loginContactUnreadCount = nextLoginContactCount;
      syncTeamNotificationIndicator();
    }
  } catch {
    // Keep the last known unread state during temporary network interruptions.
  } finally {
    teamNotificationInFlight = false;
  }
}

function startTeamNotifications() {
  stopTeamNotifications();
  void refreshTeamNotificationState();
  teamNotificationTimer = window.setInterval(() => {
    void refreshTeamNotificationState();
  }, 4000);
}

function stopTeamNotifications() {
  if (teamNotificationTimer) window.clearInterval(teamNotificationTimer);
  teamNotificationTimer = null;
  teamNotificationInFlight = false;
  teamUnreadCount = 0;
  loginContactUnreadCount = 0;
  syncTeamNotificationIndicator();
}

function initials(value) {
  return String(value || "CM").trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join("").toUpperCase() || "CM";
}

function permittedPages() {
  return roleConfig.sections.flatMap(section => section.pages.map(page => page.id));
}

function closeMobileNavigation() {
  workspace.classList.remove("navigation-open");
  $("#mobile-scrim").hidden = true;
  $("#mobile-menu").setAttribute("aria-expanded", "false");
}

async function navigate(page, options = {}) {
  if (!permittedPages().includes(page)) {
    showToast("This dashboard role does not have access to that section.", "error");
    return;
  }
  currentPage = page;
  updateHeader();
  closeMobileNavigation();
  if (options.updateHash !== false) {
    const nextHash = "#" + page;
    if (window.location.hash !== nextHash) window.history.replaceState(null, "", nextHash);
  }
  await loadPage();
}

async function loadPage() {
  setBusy(true);
  const loadingTitle = currentPage === "team" && currentUser?.role !== "owner"
    ? "Contact to Owner"
    : (pageTitles[currentPage] || "workspace");
  pageContent.replaceChildren(loadingState("Loading " + loadingTitle.toLowerCase()));
  try {
    const renderer = pageRenderers[currentPage];
    if (!renderer) throw new Error("This workspace section is not available.");
    const nextView = await renderer(currentUser, { navigate });
    if (currentUser) pageContent.replaceChildren(nextView);
  } catch (error) {
    if (error?.status === 401) return;
    pageContent.replaceChildren(errorState(error, loadPage));
  } finally {
    setBusy(false);
  }
}

async function enterWorkspace(user) {
  stopRecoveryNotificationPolling();
  setLoginNotificationPopover(false);
  if (!roleModules[user.role]) {
    showLogin("This account role is not supported by the workspace.");
    return;
  }
  if (!canonicalizeRole(user.role)) return;
  const loaded = await roleModules[user.role]();
  roleConfig = loaded.default;
  currentUser = user;
  boot.hidden = true;
  loginLayout.hidden = true;
  workspace.hidden = false;
  workspace.classList.remove("navigation-open", "staff-workspace", "role-owner", "role-agent");
  workspace.classList.add("role-" + user.role);
  if (user.role === "agent") workspace.classList.add("staff-workspace");
  currentPage = permittedPages().includes(window.location.hash.slice(1))
    ? window.location.hash.slice(1)
    : roleConfig.landingPage;
  updateHeader();
  startPresence();
  startTeamNotifications();
  await navigate(currentPage, { updateHash: true });
}

function setLoginNotificationPopover(open) {
  const popover = $("#login-notification-popover");
  const bell = $("#login-notification-bell");
  if (!popover || !bell) return;
  popover.hidden = !open;
  bell.setAttribute("aria-expanded", String(open));
  if (open) {
    void refreshLoginNotifications();
    startRecoveryNotificationPolling();
  } else {
    stopRecoveryNotificationPolling();
  }
}

function formatNotificationTime(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function renderLoginNotifications(items = []) {
  const list = $("#login-notification-list");
  const count = $("#login-notification-count");
  if (!list || !count) return;

  list.replaceChildren();
  const notifications = Array.isArray(items) ? items.slice(0, 5) : [];
  count.hidden = notifications.length === 0;
  count.textContent = notifications.length > 9 ? "9+" : String(notifications.length);

  if (!notifications.length) {
    list.appendChild(el(
      "p",
      "login-notification-empty",
      "No recovery code is available on this browser. Use a previously trusted Agent device or contact the Owner."
    ));
    return;
  }

  for (const item of notifications) {
    const card = el("article", "login-notification-item");
    const heading = el("div", "login-notification-item-heading");
    heading.append(
      el("strong", "", item.title || "Agent password reset code"),
      el("span", "login-notification-expiry", "Expires " + formatNotificationTime(item.expiresAt))
    );
    const code = el("code", "login-notification-code", String(item.code || ""));
    code.setAttribute("aria-label", "Six digit password recovery code");
    const created = el("small", "login-notification-created", "Requested " + formatNotificationTime(item.createdAt));
    card.append(heading, code, created);
    list.appendChild(card);
  }
}

async function refreshLoginNotifications(username = currentRecoveryUsername || $("#login-username").value.trim()) {
  const cleanUsername = String(username || "").trim();
  if (!cleanUsername || !/^[a-z0-9][a-z0-9._-]{2,31}$/i.test(cleanUsername) || recoveryNotificationInFlight) {
    if (!cleanUsername) renderLoginNotifications([]);
    return;
  }

  currentRecoveryUsername = cleanUsername;
  recoveryNotificationInFlight = true;
  try {
    const query = new URLSearchParams({ username: cleanUsername });
    const result = await request("/password-recovery/notifications?" + query.toString(), {
      auth: false,
      timeoutMs: 8000,
    });
    renderLoginNotifications(result.notifications || []);
  } catch {
    // Keep the last rendered notification during a brief network interruption.
  } finally {
    recoveryNotificationInFlight = false;
  }
}

function startRecoveryNotificationPolling() {
  stopRecoveryNotificationPolling();
  recoveryNotificationTimer = window.setInterval(() => {
    if (!document.hidden && !$("#login-notification-popover")?.hidden) {
      void refreshLoginNotifications();
    }
  }, 5000);
}

function stopRecoveryNotificationPolling() {
  if (recoveryNotificationTimer) window.clearInterval(recoveryNotificationTimer);
  recoveryNotificationTimer = null;
}

function openLoginContactDialog(initialUsername = "") {
  setLoginNotificationPopover(false);
  const form = el("div", "form-stack login-contact-form");
  const username = textField("Agent username", {
    value: initialUsername || $("#login-username").value.trim(),
    required: true,
    minLength: 3,
    maxLength: 32,
    placeholder: "Enter your Agent username",
  });
  username.input.autocomplete = "username";
  const message = textField("Message to Owner", {
    multiline: true,
    rows: 4,
    required: true,
    maxLength: 1200,
    placeholder: "Write a message explaining how the Owner can contact you…",
  });
  message.input.minLength = 5;
  let pendingMessageId = requestId();
  let pendingMessageBody = "";
  message.input.setAttribute("aria-describedby", "login-contact-note");
  const note = el("p", "forgot-password-note", "Send a message directly to the workspace Owner. This does not change your password.");
  note.id = "login-contact-note";
  form.append(username.label, message.label, note);

  const dialog = $("#app-dialog");
  dialog.classList.add("login-contact-dialog");
  dialog.addEventListener("close", () => dialog.classList.remove("login-contact-dialog"), { once: true });

  const cancel = actionButton("Cancel", "button button-secondary", closeDialog);
  const submit = actionButton("Send message", "button button-primary", async () => {
    const value = username.input.value.trim();
    const body = message.input.value.trim();
    if (!/^[a-z0-9][a-z0-9._-]{2,31}$/i.test(value)) {
      showToast("Enter a valid Agent username.", "error");
      username.input.focus();
      return;
    }
    if (body.length < 5 || body.length > 1200) {
      showToast("Write a message between 5 and 1,200 characters.", "error");
      message.input.focus();
      return;
    }

    if (body !== pendingMessageBody) {
      pendingMessageId = requestId();
      pendingMessageBody = body;
    }
    submit.disabled = true;
    submit.textContent = "Sending…";
    try {
      const result = await request("/login-contact-messages", {
        method: "POST",
        auth: false,
        body: { username: value, message: body, clientMessageId: pendingMessageId },
        timeoutMs: 10000,
      });
      closeDialog();
      showToast(result.message || "Your message has been submitted to the Owner.");
    } catch (error) {
      showToast(error.message || "Your message could not be sent. Please try again.", "error");
      submit.disabled = false;
      submit.textContent = "Send message";
    }
  });
  openDialog("Contact Owner", "Send a message to the workspace Owner.", form, [cancel, submit]);
  username.input.focus({ preventScroll: true });
}

function openForgotPasswordDialog() {
  setLoginNotificationPopover(false);
  const form = el("div", "form-stack login-recovery-form");
  const username = textField("Agent username", {
    value: $("#login-username").value.trim(),
    required: true,
    minLength: 3,
    maxLength: 32,
    placeholder: "Enter your Agent username",
  });
  username.input.autocomplete = "username";

  const code = textField("6-digit code", {
    required: true,
    minLength: 6,
    maxLength: 6,
    placeholder: "Enter the code from Notifications",
  });
  code.input.inputMode = "numeric";
  code.input.autocomplete = "one-time-code";
  code.input.pattern = "[0-9]{6}";
  code.input.maxLength = 6;

  const password = textField("New password", {
    type: "password",
    required: true,
    minLength: 6,
    maxLength: 128,
    placeholder: "Create a new password",
  });
  password.input.autocomplete = "new-password";

  const confirmPassword = textField("Confirm new password", {
    type: "password",
    required: true,
    minLength: 6,
    maxLength: 128,
    placeholder: "Enter the new password again",
  });
  confirmPassword.input.autocomplete = "new-password";

  const note = el(
    "p",
    "forgot-password-note",
    "A recovery code is shown only in Notifications on a browser previously used to sign in as this Agent. The code expires in 10 minutes and works once. On a new device, contact the Owner."
  );
  const sendCode = actionButton("Send recovery code", "button button-secondary login-recovery-send", async () => {
    const value = username.input.value.trim();
    if (!/^[a-z0-9][a-z0-9._-]{2,31}$/i.test(value)) {
      showToast("Enter a valid Agent username.", "error");
      username.input.focus();
      return;
    }

    sendCode.disabled = true;
    sendCode.textContent = "Requesting…";
    try {
      const result = await request("/password-recovery/request", {
        method: "POST",
        auth: false,
        body: { username: value },
        timeoutMs: 10000,
      });
      currentRecoveryUsername = value;
      await refreshLoginNotifications(value);
      setLoginNotificationPopover(true);
      showToast(result.message || "Check the Notifications bell on this trusted browser.");
    } catch (error) {
      showToast(error.message || "A recovery code could not be requested. Please try again.", "error");
    } finally {
      sendCode.disabled = false;
      sendCode.textContent = "Send recovery code";
    }
  });

  const contactOwner = actionButton("Contact Owner", "text-button login-recovery-contact", () => {
    const value = username.input.value.trim();
    closeDialog();
    openLoginContactDialog(value);
  });

  form.append(username.label, sendCode, note, code.label, password.label, confirmPassword.label, contactOwner);

  const dialog = $("#app-dialog");
  dialog.classList.add("login-contact-dialog");
  dialog.addEventListener("close", () => dialog.classList.remove("login-contact-dialog"), { once: true });

  const cancel = actionButton("Cancel", "button button-secondary", closeDialog);
  const reset = actionButton("Reset password", "button button-primary", async () => {
    const value = username.input.value.trim();
    const otp = code.input.value.trim();
    const newPassword = password.input.value;
    const repeatedPassword = confirmPassword.input.value;
    if (!/^[a-z0-9][a-z0-9._-]{2,31}$/i.test(value)) {
      showToast("Enter a valid Agent username.", "error");
      username.input.focus();
      return;
    }
    if (!/^\d{6}$/.test(otp)) {
      showToast("Enter the six-digit code shown in Notifications.", "error");
      code.input.focus();
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      showToast("The new password must be between 6 and 128 characters.", "error");
      password.input.focus();
      return;
    }
    if (newPassword !== repeatedPassword) {
      showToast("The new passwords do not match.", "error");
      confirmPassword.input.focus();
      return;
    }

    reset.disabled = true;
    reset.textContent = "Updating…";
    try {
      const result = await request("/password-recovery/confirm", {
        method: "POST",
        auth: false,
        body: { username: value, code: otp, newPassword, confirmPassword: repeatedPassword },
        timeoutMs: 10000,
      });
      code.input.value = "";
      password.input.value = "";
      confirmPassword.input.value = "";
      $("#login-password").value = "";
      currentRecoveryUsername = value;
      renderLoginNotifications([]);
      setLoginNotificationPopover(false);
      closeDialog();
      showToast(result.message || "Your password has been updated. Sign in with the new password.");
    } catch (error) {
      showToast(error.message || "Password recovery failed. Check the code and try again.", "error");
      reset.disabled = false;
      reset.textContent = "Reset password";
    }
  });

  openDialog("Reset Agent password", "Verify your recovery code and choose a new password.", form, [cancel, reset]);
  username.input.focus({ preventScroll: true });
}

async function handleLogin(event) {
  event.preventDefault();
  const username = $("#login-username").value.trim();
  const password = $("#login-password").value;
  const submit = $("#login-submit");
  if (!username || !password) return;
  submit.disabled = true;
  submit.querySelector("span").textContent = "Signing in…";
  $("#login-message").textContent = "";
  try {
    const user = await signIn(username, password);
    $("#login-password").value = "";
    await enterWorkspace(user);
  } catch (error) {
    $("#login-message").textContent = error.message || "Sign in failed. Check your details and try again.";
  } finally {
    submit.disabled = false;
    submit.querySelector("span").textContent = "Sign in";
  }
}

async function restoreSession() {
  if (!getSession()) {
    showLogin();
    return;
  }
  try {
    const user = await getCurrentUser();
    await enterWorkspace(user);
  } catch (error) {
    if (error?.status === 401) showLogin("Your session has expired. Sign in again to continue.");
    else showLogin(error.message || "The service could not validate your session. Try again when the service is reachable.");
  }
}

function endWorkspace() {
  stopPresence();
  signOut();
  currentPage = "overview";
  showLogin("You have signed out.");
}

function sendPresence(online) {
  if (!getSession()) return;
  request("/admin/team-chat/presence", {
    method: "POST",
    body: { online },
    timeoutMs: 7000
  }).catch(() => {});
}

function startPresence() {
  stopPresence();
  const ping = () => {
    if (document.hidden || !currentUser) return;
    sendPresence(true);
  };
  ping();
  presenceTimer = window.setInterval(ping, 20000);
}

function stopPresence() {
  if (presenceTimer) window.clearInterval(presenceTimer);
  presenceTimer = null;
  stopTeamNotifications();
  if (getSession()) sendPresence(false);
}

function wireControls() {
  $("#login-form").addEventListener("submit", handleLogin);
  $("#login-username").addEventListener("input", () => {
    const nextUsername = $("#login-username").value.trim();
    if (nextUsername === currentRecoveryUsername) return;
    currentRecoveryUsername = nextUsername;
    renderLoginNotifications([]);
    if (!$("#login-notification-popover").hidden) void refreshLoginNotifications(nextUsername);
  });
  $("#forgot-password").addEventListener("click", openForgotPasswordDialog);
  $("#login-notification-bell").addEventListener("click", () => {
    const opening = $("#login-notification-popover").hidden;
    setLoginNotificationPopover(opening);
  });
  $("#login-notification-refresh").addEventListener("click", () => {
    void refreshLoginNotifications();
  });
  document.addEventListener("click", event => {
    const wrap = $("#login-notification-wrap");
    if (wrap && !wrap.contains(event.target)) setLoginNotificationPopover(false);
  });
  $("#theme-login").addEventListener("click", toggleTheme);
  $("#theme-toggle").addEventListener("click", toggleTheme);
  $("#refresh-page").addEventListener("click", loadPage);
  $("#sidebar-signout").addEventListener("click", endWorkspace);
  $("#topbar-signout").addEventListener("click", endWorkspace);
  $("#mobile-menu").addEventListener("click", () => {
    workspace.classList.toggle("navigation-open");
    const open = workspace.classList.contains("navigation-open");
    $("#mobile-scrim").hidden = !open;
    $("#mobile-menu").setAttribute("aria-expanded", String(open));
  });
  $("#mobile-scrim").addEventListener("click", closeMobileNavigation);
  $("#dialog-close").addEventListener("click", () => $("#app-dialog").close());
  $("#app-dialog").addEventListener("click", event => {
    if (event.target === $("#app-dialog")) $("#app-dialog").close();
  });
  window.addEventListener("hashchange", () => {
    if (!currentUser) return;
    const page = window.location.hash.slice(1);
    if (permittedPages().includes(page) && page !== currentPage) navigate(page, { updateHash: false });
  });
  window.addEventListener("cm-dashboard:session-expired", () => {
    stopPresence();
    showLogin("Your session has expired or your account access has changed. Sign in again.");
  });
  document.addEventListener("visibilitychange", () => {
    if (!currentUser) return;
    if (document.hidden) {
      if (presenceTimer) window.clearInterval(presenceTimer);
      presenceTimer = null;
      stopTeamNotifications();
    } else {
      startPresence();
      startTeamNotifications();
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.isComposing || event.keyCode === 229) return;
    if (!$("#login-notification-popover").hidden) {
      setLoginNotificationPopover(false);
      event.preventDefault();
      return;
    }
    if ($("#app-dialog").open) {
      $("#app-dialog").close();
      event.preventDefault();
      return;
    }
    if (workspace.classList.contains("navigation-open")) {
      closeMobileNavigation();
      event.preventDefault();
      return;
    }
    const target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
  }, true);
  window.addEventListener("pagehide", () => sendPresence(false));
}

applyTheme();
wireControls();
restoreSession();
