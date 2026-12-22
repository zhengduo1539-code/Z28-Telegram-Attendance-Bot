/* CM Mall Workspace — clean role-based application */
(function () {
  "use strict";

  var API = "https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support";
  var SESSION_KEY = "cm_mall_support_admin_session";
  var $ = function (selector, scope) { return (scope || document).querySelector(selector); };
  var $$ = function (selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); };
  var loginScreen = $("#login-screen");
  var workspace = $("#workspace");
  var loginForm = $("#login-form");
  var loginButton = $("#login-submit");
  var loginNotice = $("#login-notice");
  var pageContent = $("#page-content");
  var nav = $("#primary-navigation");
  var modalRoot = $("#modal-root");
  var toastRoot = $("#toast-region");
  var token = readSession();
  var user = null;
  var activePage = "inbox";
  var activeConversationId = "";
  var activeConversationStayUnread = false;
  var sendingConversationId = "";
  var activeAgentId = null;
  var sendingTeamAgentId = null;
  var activeInboxFilter = "open";
  var activeInboxQuery = "";
  var conversations = [];
  var staffAccounts = [];
  var followUps = [];
  var pollTimer = null;
  var presenceTimer = null;
  var inboxBusy = false;
  var inboxRefreshPromise = null;
  var inboxRefreshNeedsDetail = false;
  var conversationLoadSequence = 0;
  var conversationLoadPromise = null;
  var conversationLoadPromiseId = "";
  var conversationLoadPromiseMarksRead = null;
  var teamMessageLoadSequence = 0;
  var pageSequence = 0;
  var theme = readTheme();
  var requestScopes = Object.create(null);
  var requestScopeSequence = 0;

  var pageLabels = {
    inbox: "Conversations",
    queue: "Work allocation",
    team: "Agent Messages",
    staff: "Manage Admins",
    insights: "Performance",
    followups: "Follow-up planner",
    activity: "Audit trail"
  };

  var pageDescriptions = {
    inbox: "Review customer conversations and coordinate the next response.",
    queue: "Balance active cases across the support team.",
    team: "Private messages for agent coordination and owner handoffs.",
    staff: "Owner-only administration of team accounts and access.",
    insights: "Understand service volume, response performance and priority distribution.",
    followups: "Keep scheduled customer commitments visible and actionable.",
    activity: "Review account and customer-service actions recorded by the system."
  };

  function readSession() {
    try { return sessionStorage.getItem(SESSION_KEY) || ""; } catch (_) { return ""; }
  }

  function saveSession(value) {
    token = value || "";
    try {
      if (token) sessionStorage.setItem(SESSION_KEY, token);
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function readTheme() {
    try {
      var stored = localStorage.getItem("cm-workspace-theme");
      return stored === "dark" ? "dark" : "light";
    } catch (_) { return "light"; }
  }

  function applyTheme() {
    document.documentElement.dataset.theme = theme;
    var toggle = $("#theme-toggle");
    if (toggle) {
      toggle.textContent = theme === "dark" ? "Light appearance" : "Dark appearance";
      toggle.setAttribute("aria-pressed", String(theme === "dark"));
    }
    var loginToggle = $("#login-theme-toggle");
    if (loginToggle) loginToggle.textContent = theme === "dark" ? "Use light appearance" : "Use dark appearance";
    try { localStorage.setItem("cm-workspace-theme", theme); } catch (_) {}
  }

  function beginRequestScope(name) {
    var previous = requestScopes[name];
    if (previous && previous.controller) previous.controller.abort();
    var scope = { id: ++requestScopeSequence, controller: typeof AbortController === "function" ? new AbortController() : null };
    requestScopes[name] = scope;
    return scope;
  }

  function isCurrentRequestScope(name, scope) {
    return !!scope && requestScopes[name] === scope;
  }

  function finishRequestScope(name, scope) {
    if (isCurrentRequestScope(name, scope)) delete requestScopes[name];
  }

  function cancelRequestScope(name) {
    var scope = requestScopes[name];
    if (scope && scope.controller) scope.controller.abort();
    delete requestScopes[name];
  }

  function cancelPageRequests(page) {
    Object.keys(requestScopes).forEach(function (name) {
      if (name.indexOf(page + ":") === 0) cancelRequestScope(name);
    });
  }

  function cancelAllRequestScopes() {
    Object.keys(requestScopes).forEach(cancelRequestScope);
  }

  function isRequestAbort(error) {
    return !!(error && (error.isRequestAborted || error.name === "AbortError"));
  }

  function api(path, options) {
    options = options || {};
    var externalSignal = options.signal || null;
    var headers = Object.assign({ Accept: "application/json" }, options.headers || {});
    if (token) headers["x-admin-session"] = token;
    if (options.body !== undefined) headers["Content-Type"] = "application/json";
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var relayAbort = null;
    if (controller && externalSignal) {
      relayAbort = function () { controller.abort(); };
      if (externalSignal.aborted) controller.abort();
      else externalSignal.addEventListener("abort", relayAbort, { once: true });
    }
    var timeoutId = controller ? window.setTimeout(function () { controller.abort(); }, 25000) : null;
    var requestOptions = Object.assign({}, options, { headers: headers, cache: "no-store" });
    delete requestOptions.signal;
    if (controller) requestOptions.signal = controller.signal;
    else if (externalSignal) requestOptions.signal = externalSignal;
    return fetch(API + path, requestOptions)
      .then(function (response) {
        var renewed = response.headers.get("x-admin-session-renewed");
        if (renewed && token) saveSession(renewed);
        return response.text().then(function (raw) {
          var data = {};
          try { data = raw ? JSON.parse(raw) : {}; } catch (_) { data = { error: raw || "Unexpected server response." }; }
          if (!response.ok) {
            var error = new Error(data.error || "The request could not be completed.");
            error.status = response.status;
            throw error;
          }
          return data;
        });
      })
      .catch(function (error) {
        if (error && error.name === "AbortError" && externalSignal && externalSignal.aborted) {
          error.isRequestAborted = true;
          throw error;
        }
        if (error && error.name === "AbortError") error = new Error("The server did not respond within 25 seconds. Check your connection and try again.");
        if (error && error.status === 401 && token) {
          saveSession("");
          clearRuntime();
          showLogin("Your session has expired. Sign in again to continue.", true);
        }
        throw error;
      })
      .finally(function () {
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        if (externalSignal && relayAbort) externalSignal.removeEventListener("abort", relayAbort);
      });
  }
  function clearRuntime() {
    cancelAllRequestScopes();
    user = null;
    activeConversationId = "";
    activeConversationStayUnread = false;
    sendingConversationId = "";
    sendingTeamAgentId = null;
    conversationLoadSequence += 1;
    conversationLoadPromise = null;
    conversationLoadPromiseId = "";
    conversationLoadPromiseMarksRead = null;
    teamMessageLoadSequence += 1;
    activeAgentId = null;
    conversations = [];
    staffAccounts = [];
    followUps = [];
    if (pollTimer) window.clearInterval(pollTimer);
    if (presenceTimer) window.clearInterval(presenceTimer);
    pollTimer = null;
    presenceTimer = null;
  }
  function node(tag, className, text) {
    var item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined && text !== null) item.textContent = String(text);
    return item;
  }

  function button(label, className, action, type) {
    var item = node("button", className || "button", label);
    item.type = type || "button";
    if (action) item.addEventListener("click", action);
    return item;
  }

  function icon(name) {
    var paths = {
      grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      inbox: '<path d="M4 5h16v14H4z"/><path d="M4 13h4l2 3h4l2-3h4"/>',
      users: '<path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7" r="3.5"/><path d="M17 11a3.5 3.5 0 0 0 0-7M17 14h1a3 3 0 0 1 3 3v3"/>',
      chat: '<path d="M4 5.5h16v12H9l-5 3v-15Z"/><path d="M8 10h8M8 14h5"/>',
      chart: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      activity: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
      layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
      search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2"/>',
      send: '<path d="m21 3-7.2 18-3.6-7.2L3 10.2 21 3Z"/><path d="M10.2 13.8 21 3"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      shield: '<path d="M12 3 19 6v5c0 4.4-2.8 7.7-7 10-4.2-2.3-7-5.6-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
      refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
    };
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.innerHTML = paths[name] || paths.grid;
    return svg;
  }

  function iconButton(name, label, action, className) {
    var item = button("", className || "icon-button", action);
    item.appendChild(icon(name));
    item.setAttribute("aria-label", label);
    item.title = label;
    return item;
  }

  function formatDate(value, options) {
    if (!value) return "—";
    var date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "—";
    return date.toLocaleString([], options || { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  function formatTime(value) {
    return formatDate(value, { hour: "numeric", minute: "2-digit" });
  }

  function relativeTime(value) {
    if (!value) return "";
    var diff = Math.max(0, Date.now() - new Date(value).getTime());
    if (!Number.isFinite(diff)) return "";
    var mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return mins + "m ago";
    var hours = Math.floor(mins / 60);
    if (hours < 24) return hours + "h ago";
    return Math.floor(hours / 24) + "d ago";
  }

  function number(value) {
    var parsed = Number(value);
    return Number.isFinite(parsed) ? parsed.toLocaleString() : "—";
  }

  function createClientMessageId() {
    var bytes = new Uint8Array(32);
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      window.crypto.getRandomValues(bytes);
    } else {
      for (var i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(bytes).map(function (value) { return value.toString(16).padStart(2, "0"); }).join("");
  }

  function messageRequestId(field, body) {
    if (!field.dataset.clientMessageId || field.dataset.clientMessageText !== body) {
      field.dataset.clientMessageId = createClientMessageId();
      field.dataset.clientMessageText = body;
    }
    return field.dataset.clientMessageId;
  }

  function clearMessageRequestId(field) {
    delete field.dataset.clientMessageId;
    delete field.dataset.clientMessageText;
  }

  function duration(value) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return "—";
    var mins = Number(value);
    if (mins < 1) return "Under 1 min";
    if (mins < 60) return Math.round(mins) + " min";
    var hours = Math.floor(mins / 60);
    var rest = Math.round(mins % 60);
    return hours + "h" + (rest ? " " + rest + "m" : "");
  }

  function initials(value) {
    var parts = String(value || "CM").trim().split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).map(function (part) { return part.charAt(0).toUpperCase(); }).join("") || "CM";
  }

  function showToast(message, kind) {
    if (!toastRoot) return;
    var toast = node("div", "toast " + (kind || "info"), message);
    toast.setAttribute("role", "status");
    toastRoot.appendChild(toast);
    window.setTimeout(function () {
      toast.classList.add("is-leaving");
      window.setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 250);
    }, 3600);
  }

  function showLogin(message, error) {
    loginScreen.hidden = false;
    workspace.hidden = true;
    if (loginNotice) {
      loginNotice.hidden = !message;
      loginNotice.textContent = message || "";
      loginNotice.classList.toggle("is-error", !!error);
    }
    if (loginButton) loginButton.disabled = false;
    var password = $("#login-password");
    if (password && error) password.value = "";
  }

  function showWorkspace() {
    loginScreen.hidden = true;
    workspace.hidden = false;
    var title = $("#account-name");
    var roleName = $("#account-role");
    var avatar = $("#account-avatar");
    if (title) title.textContent = user.displayName || user.username;
    if (roleName) roleName.textContent = String(user.role || "agent").toUpperCase();
    if (avatar) avatar.textContent = initials(user.displayName || user.username);
    var chipAvatar = $("#account-chip-avatar");
    var chipName = $("#account-chip-name");
    var chipRole = $("#account-chip-role");
    if (chipAvatar) chipAvatar.textContent = initials(user.displayName || user.username);
    if (chipName) chipName.textContent = user.displayName || user.username;
    if (chipRole) chipRole.textContent = String(user.role || "agent").toUpperCase();
    buildNavigation();
    startTimers();
    applyTheme();
    navigate(activePage, false);
  }

  function rolePages() {
    if (user.role === "owner") return [
      ["inbox", "inbox", "Conversations"],
      ["queue", "layers", "Work allocation"],
      ["team", "chat", "Agent Messages"],
      ["staff", "users", "Manage Admins"],
      ["insights", "chart", "Performance"],
      ["activity", "activity", "Audit trail"]
    ];
    if (user.role === "admin") return [
      ["inbox", "inbox", "Conversations"],
      ["queue", "layers", "Work allocation"],
      ["team", "chat", "Agent Messages"],
      ["followups", "calendar", "Follow-up planner"],
      ["activity", "activity", "Audit trail"]
    ];
    return [
      ["inbox", "inbox", "My conversations"],
      ["team", "chat", "Contact owner"],
      ["followups", "calendar", "Follow-up planner"],
      ["activity", "activity", "My activity"]
    ];
  }

  function canAccessPage(page) {
    return !!user && rolePages().some(function (entry) { return entry[0] === page; });
  }

  function canManageCases() {
    return !!user && (user.role === "owner" || user.role === "admin");
  }

  function canManageStaff() {
    return !!user && user.role === "owner";
  }
  function buildNavigation() {
    nav.innerHTML = "";
    var groups = [];
    var entries = rolePages();
    var primaryCount = user.role === "agent" ? 2 : 3;
    groups.push({ title: user.role === "agent" ? "CUSTOMER SERVICE" : "SERVICE DESK", items: entries.slice(0, primaryCount) });
    if (user.role === "owner") groups.push({ title: "GOVERNANCE", items: entries.slice(primaryCount) });
    else if (user.role === "admin") groups.push({ title: "OPERATIONS", items: entries.slice(primaryCount) });
    else groups.push({ title: "MY WORK", items: entries.slice(primaryCount) });

    groups.forEach(function (group) {
      var label = node("div", "nav-section-label", group.title);
      nav.appendChild(label);
      group.items.forEach(function (entry) {
        var item = button("", "nav-link", function () { navigate(entry[0], true); });
        item.dataset.page = entry[0];
        item.append(icon(entry[1]), node("span", "", entry[2]));
        item.setAttribute("aria-current", "false");
        nav.appendChild(item);
      });
    });
    updateNavigation();
  }

  function updateNavigation() {
    $$("[data-page]", nav).forEach(function (item) {
      var active = item.dataset.page === activePage;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-current", active ? "page" : "false");
    });
  }

  function setHeader(page) {
    var label = pageLabels[page] || "Workspace";
    if (user.role === "agent") {
      if (page === "inbox") label = "My conversations";
      else if (page === "team") label = "Contact owner";
      else if (page === "activity") label = "My activity";
    }
    $("#page-title").textContent = label;
    var description = pageDescriptions[page] || "";
    if (user.role === "agent" && page === "team") description = "Send a private message to the Owner for help and handoffs.";
    if (user.role === "agent" && page === "inbox") description = "Review and respond to your assigned customer conversations.";
    $("#page-description").textContent = description;
    $("#workspace-breadcrumb").textContent = (user.role || "support") + " / " + label;
  }

  function navigate(page, updateHistory) {
    var allowed = rolePages().map(function (entry) { return entry[0]; });
    if (allowed.indexOf(page) < 0) page = "inbox";
    var previousPage = activePage;
    if (previousPage !== page) cancelPageRequests(previousPage);
    if (page !== "inbox" && activePage === "inbox" && activeConversationId) {
      activeConversationId = "";
      activeConversationStayUnread = false;
      conversationLoadSequence += 1;
      conversationLoadPromise = null;
      conversationLoadPromiseId = "";
      conversationLoadPromiseMarksRead = null;
    }
    activePage = page;
    if (updateHistory !== false) {
      try { history.replaceState({ page: page }, "", location.pathname + location.search + "#" + page); } catch (_) {}
    }
    updateNavigation();
    setHeader(page);
    pageContent.innerHTML = "";
    pageSequence += 1;
    var pageLoad = null;
    if (page === "inbox") pageLoad = renderInbox();
    else if (page === "queue") pageLoad = renderQueue();
    else if (page === "team") pageLoad = renderTeam();
    else if (page === "staff") pageLoad = renderStaff();
    else if (page === "insights") pageLoad = renderInsights();
    else if (page === "followups") pageLoad = renderFollowUps();
    else if (page === "activity") pageLoad = renderActivity();
    return Promise.resolve(pageLoad);
  }
  function pageHeader(title, description, actions) {
    var header = node("section", "page-heading");
    var copy = node("div", "page-heading-copy");
    copy.append(node("div", "eyebrow", user.role === "owner" ? "OWNER WORKSPACE" : user.role === "admin" ? "SUPPORT OPERATIONS" : "PERSONAL WORKSPACE"));
    copy.append(node("h2", "", title), node("p", "", description));
    header.appendChild(copy);
    if (actions) {
      var tools = node("div", "page-heading-actions");
      actions.forEach(function (action) { tools.appendChild(action); });
      header.appendChild(tools);
    }
    return header;
  }

  function panel(title, subtitle, className) {
    var section = node("section", "panel" + (className ? " " + className : ""));
    var heading = node("header", "panel-heading");
    var copy = node("div", "");
    copy.append(node("h3", "", title));
    if (subtitle) copy.append(node("p", "", subtitle));
    heading.appendChild(copy);
    section.append(heading, node("div", "panel-body"));
    return section;
  }

  function emptyState(title, description, glyph) {
    var box = node("div", "empty-state");
    var badge = node("div", "empty-state-icon");
    badge.appendChild(icon(glyph || "grid"));
    box.append(badge, node("strong", "", title), node("p", "", description));
    return box;
  }

  function statCard(label, value, hint, glyph, tone) {
    var card = node("article", "stat-card tone-" + (tone || "blue"));
    var top = node("div", "stat-card-top");
    top.append(node("span", "stat-label", label));
    var symbol = node("span", "stat-icon");
    symbol.appendChild(icon(glyph));
    top.appendChild(symbol);
    card.append(top, node("strong", "stat-value", value), node("small", "stat-hint", hint || ""));
    return card;
  }

  function loadAllConversations(scope) {
    return api("/admin/conversations?status=all&limit=100", { signal: scope && scope.controller ? scope.controller.signal : undefined }).then(function (data) {
      if (scope && !isCurrentRequestScope("inbox:list", scope)) return false;
      if (activePage !== "inbox") return false;
      conversations = Array.isArray(data.conversations) ? data.conversations : [];
      return data;
    });
  }
  function loadAnalytics() {
    return api("/admin/analytics");
  }

  function runRefreshAction(control, action) {
    if (control && control.disabled) return Promise.resolve(false);
    if (control) {
      control.disabled = true;
      control.setAttribute("aria-busy", "true");
      control.classList.add("is-refreshing");
    }
    var request;
    try { request = action(); }
    catch (error) { request = Promise.reject(error); }
    return Promise.resolve(request).then(function (result) {
      if (result !== false) {
        var sync = $("#last-sync");
        if (sync) sync.textContent = "Updated " + formatTime(new Date());
        showToast("Page refreshed.", "success");
      }
      return result;
    }).catch(function (error) {
      if (!isRequestAbort(error)) showToast(error.message || "Refresh failed. Please try again.", "error");
      return false;
    }).finally(function () {
      if (control && control.isConnected) {
        control.disabled = false;
        control.removeAttribute("aria-busy");
        control.classList.remove("is-refreshing");
      }
    });
  }
  function canRefreshSelectedConversation() {
    if (!activeConversationId || modalRoot.children.length) return false;
    var reply = $(".reply-composer textarea", pageContent);
    var labels = $(".labels-field input", pageContent);
    return !(reply && (reply.value.trim() || document.activeElement === reply)) && !(labels && document.activeElement === labels);
  }

  function canRefreshSelectedTeamThread() {
    if (activeAgentId === null || modalRoot.children.length) return false;
    var input = $(".team-composer textarea", pageContent);
    return !(input && (input.value.trim() || document.activeElement === input));
  }

  function refreshCurrentPage(control) {
    var page = activePage;
    return runRefreshAction(control, function () {
      if (page !== activePage) return false;
      if (page === "inbox") return refreshInbox(false, canRefreshSelectedConversation());
      if (page === "team") {
        var list = $(".team-thread-list", pageContent);
        var chat = $(".team-chat", pageContent);
        return list && chat ? loadTeamThreads(list, chat, { background: true, refreshMessages: canRefreshSelectedTeamThread() }) : false;
      }
      if (page === "queue") return loadQueueData($(".compact-stats", pageContent), $(".queue-panel .panel-body", pageContent));
      if (page === "staff") return loadStaff($(".staff-panel .panel-body", pageContent));
      if (page === "insights") return loadInsightsData($(".stat-grid", pageContent), $(".insight-priority .panel-body", pageContent), $(".insight-signals .panel-body", pageContent));
      if (page === "followups") return loadFollowUps($(".followup-panel .panel-body", pageContent));
      if (page === "activity") return loadActivityEntries($(".activity-panel .panel-body", pageContent));
      return false;
    });
  }
  function activityRow(entry) {
    var row = node("div", "activity-row");
    var marker = node("span", "activity-marker");
    var copy = node("div", "activity-copy");
    copy.append(node("strong", "", entry.action || "Workspace activity"));
    copy.append(node("small", "", (entry.adminName || "Team member") + (entry.customerName ? " · " + entry.customerName : "") + (entry.details ? " · " + entry.details : "")));
    row.append(marker, copy, node("time", "", relativeTime(entry.createdAt)));
    return row;
  }

  function conversationRow(item, action) {
    var row = button("", "conversation-row", action);
    row.dataset.id = item.id;
    row.classList.toggle("is-unread", Number(item.unreadForAdmin) > 0);
    row.classList.toggle("is-high-priority", item.priority === "high");
    row.setAttribute("aria-label", (item.customerName || "Customer") + (Number(item.unreadForAdmin) > 0 ? ", unread messages" : "") + (item.lastMessagePreview ? ", " + item.lastMessagePreview : ""));
    var avatar = node("span", "conversation-avatar", initials(item.customerName));
    var copy = node("span", "conversation-copy");
    var titleLine = node("span", "conversation-title-line");
    titleLine.append(node("strong", "", item.customerName || "Customer"));
    if (Number(item.unreadForAdmin) > 0) titleLine.append(node("span", "unread-pill", number(item.unreadForAdmin)));
    var preview = node("span", "conversation-preview", item.lastMessagePreview || "No message preview");
    var metaText = item.customerUsername ? "@" + String(item.customerUsername).replace(/^@/, "") : "Customer";
    metaText += item.assignedAdminName ? " · Assigned to " + item.assignedAdminName : " · Unassigned";
    var meta = node("span", "conversation-meta", metaText);
    preview.title = preview.textContent;
    copy.append(titleLine, preview, meta);
    var side = node("span", "conversation-row-side");
    var lastActivity = node("time", "conversation-time", relativeTime(item.lastMessageAt));
    lastActivity.title = formatDate(item.lastMessageAt);
    side.appendChild(lastActivity);
    if (item.priority === "high") side.appendChild(node("span", "priority-flag", "High priority"));
    else if (item.status === "closed") side.appendChild(node("span", "closed-flag", "Closed"));
    row.append(avatar, copy, side);
    return row;
  }

  function updateInboxFilterCounts() {
    var counts = {
      open: conversations.filter(function (item) { return item.status === "open"; }).length,
      all: conversations.length,
      closed: conversations.filter(function (item) { return item.status === "closed"; }).length,
      unread: conversations.filter(function (item) { return Number(item.unreadForAdmin) > 0; }).length
    };
    $$(".segment", pageContent).forEach(function (item) {
      var count = $(".segment-count", item);
      if (count) count.textContent = number(counts[item.dataset.filter] || 0);
    });
  }

  function isMobileInboxView() {
    return !!(window.matchMedia && window.matchMedia("(max-width: 767px)").matches);
  }

  function clearConversationSelection() {
    activeConversationId = "";
    activeConversationStayUnread = false;
    cancelRequestScope("inbox:detail");
    conversationLoadSequence += 1;
    conversationLoadPromise = null;
    conversationLoadPromiseId = "";
    conversationLoadPromiseMarksRead = null;
    var layout = $(".inbox-layout", pageContent);
    if (layout) layout.classList.remove("has-selection");
    var detail = $(".conversation-detail", pageContent);
    if (detail) {
      delete detail.dataset.conversationId;
      detail.removeAttribute("aria-busy");
      detail.replaceChildren(emptyState("Choose a conversation", "Select a customer from the queue to review the history and take action.", "chat"));
    }
    $$(".conversation-row", pageContent).forEach(function (row) {
      row.classList.remove("is-selected");
      row.setAttribute("aria-pressed", "false");
    });
  }

  function writeMobileConversationHistory(id, replace) {
    var state = { page: "inbox", mobileConversationView: true, conversationId: String(id) };
    var url = location.pathname + location.search + "#inbox";
    try {
      if (replace) history.replaceState(state, "", url);
      else history.pushState(state, "", url);
    } catch (_) {}
  }

  function goBackToConversationList(useBrowserHistory) {
    if (!activeConversationId) return false;
    var state = history.state || {};
    if (useBrowserHistory !== false && isMobileInboxView() && state.page === "inbox" && state.mobileConversationView) {
      history.back();
      return true;
    }
    clearConversationSelection();
    return true;
  }

  function writeMobileTeamHistory(id, replace) {
    var state = { page: "team", mobileTeamConversationView: true, agentId: String(id) };
    var url = location.pathname + location.search + "#team";
    try {
      if (replace) history.replaceState(state, "", url);
      else history.pushState(state, "", url);
    } catch (_) {}
  }

  function goBackToTeamList(useBrowserHistory) {
    if (activeAgentId === null) return false;
    var state = history.state || {};
    if (useBrowserHistory !== false && isMobileInboxView() && state.page === "team" && state.mobileTeamConversationView) {
      history.back();
      return true;
    }
    activeAgentId = null;
    cancelRequestScope("team:messages");
    teamMessageLoadSequence += 1;
    var layout = $(".team-layout", pageContent);
    if (layout) layout.classList.remove("has-selection");
    $(".team-thread", pageContent).forEach(function (row) {
      row.classList.remove("is-selected");
      row.setAttribute("aria-pressed", "false");
    });
    var chat = $(".team-chat", pageContent);
    if (chat) {
      chat.dataset.agentId = "";
      chat.replaceChildren(emptyState("Choose a team conversation", "Select a colleague to read and send a private message.", "chat"));
    }
    return true;
  }

  function selectInboxConversation(item, list, row) {
    activeConversationStayUnread = false;
    var layout = $(".inbox-layout", pageContent);
    var mobile = isMobileInboxView();
    var alreadySelected = layout && layout.classList.contains("has-selection");
    if (mobile) writeMobileConversationHistory(item.id, !!alreadySelected);
    activeConversationId = item.id;
    if (layout) layout.classList.add("has-selection");
    $(".conversation-row", list).forEach(function (entry) {
      var selected = String(entry.dataset.id) === String(item.id);
      entry.classList.toggle("is-selected", selected);
      entry.setAttribute("aria-pressed", String(selected));
    });
    row.classList.add("is-selected");
    row.setAttribute("aria-pressed", "true");
    loadConversation(item.id);
  }

  function showShortcutHelp() {
    if (modalRoot.children.length) return;
    var dialog = node("div", "modal-backdrop shortcut-help-backdrop");
    var card = node("section", "modal-card shortcut-help-card");
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "shortcut-help-title");
    var heading = node("div", "modal-heading");
    heading.append(node("h2", "", "Keyboard shortcuts"));
    var close = button("Close", "button button-secondary button-small", function () { modalRoot.replaceChildren(); });
    heading.appendChild(close);
    card.append(heading, node("p", "modal-description", "Use these shortcuts while working in Conversations."));
    var shortcuts = [
      ["/", "Focus conversation search"],
      ["?", "Show this shortcuts guide"],
      ["Enter", "Send the current customer reply"],
      ["Shift + Enter", "Add a new line without sending"],
      ["Esc", "Close this guide, or return to the conversation list on mobile"]
    ];
    var list = node("div", "shortcut-help-list");
    shortcuts.forEach(function (entry) {
      var row = node("div", "shortcut-help-row");
      var key = node("kbd", "shortcut-key", entry[0]);
      row.append(key, node("span", "", entry[1]));
      list.appendChild(row);
    });
    card.append(list);
    dialog.appendChild(card);
    modalRoot.appendChild(dialog);
    close.focus();
  }

  function renderInbox() {
    var toolbar = node("section", "inbox-page-tools");
    toolbar.append(button("Shortcuts", "button button-secondary shortcut-help-button", showShortcutHelp));
    var layout = node("section", "inbox-layout");
    var listPane = node("section", "inbox-list-pane");
    var listTop = node("div", "inbox-list-top");
    listTop.append(node("strong", "", "Customer conversations"), node("span", "queue-count", "Loading…"));
    var searchWrap = node("div", "inbox-search-wrap");
    var searchSymbol = icon("search");
    searchSymbol.setAttribute("aria-hidden", "true");
    var search = node("input", "field-control inbox-search");
    search.type = "search";
    search.placeholder = "Search by customer, username or message";
    search.setAttribute("aria-label", "Search conversations by customer, username or message");
    search.autocomplete = "off";
    searchWrap.append(searchSymbol, search);
    var filters = node("div", "segmented-filters");
    filters.setAttribute("role", "group");
    filters.setAttribute("aria-label", "Filter customer conversations");
    ["open", "all", "closed", "unread"].forEach(function (value) {
      var filterButton = button("", value === "open" ? "segment is-active" : "segment", function () {
        activeInboxFilter = value;
        $$(".segment", filters).forEach(function (el) {
          var selected = el.dataset.filter === value;
          el.classList.toggle("is-active", selected);
          el.setAttribute("aria-pressed", String(selected));
        });
        renderConversationList(activeInboxQuery, activeInboxFilter);
      });
      filterButton.dataset.filter = value;
      filterButton.setAttribute("aria-pressed", String(value === "open"));
      filterButton.append(node("span", "segment-label", value.charAt(0).toUpperCase() + value.slice(1)), node("span", "segment-count", "—"));
      filters.appendChild(filterButton);
    });
    var list = node("div", "conversation-list");
    listPane.append(listTop, searchWrap, filters, list);
    var detail = node("section", "conversation-detail");
    detail.setAttribute("aria-label", "Conversation details");
    detail.appendChild(emptyState("Choose a conversation", "Select a customer to review their message history and respond.", "chat"));
    layout.append(listPane, detail);
    pageContent.append(toolbar, layout);
    search.addEventListener("input", function () {
      activeInboxQuery = search.value;
      renderConversationList(activeInboxQuery, activeInboxFilter);
    });
    return refreshInbox(false).then(function (result) {
      if (activePage !== "inbox" || !layout.isConnected) return false;
      if (result === false) {
        var queueCount = $(".queue-count", layout);
        var conversationList = $(".conversation-list", layout);
        if (queueCount) queueCount.textContent = "Unavailable";
        if (conversationList && !conversationList.children.length) {
          var failedState = emptyState("Conversations unavailable", "The queue could not be loaded. Check the connection and try again.", "inbox");
          failedState.appendChild(button("Try again", "button button-secondary button-small", function () { refreshInbox(false, false); }));
          conversationList.appendChild(failedState);
        }
        return false;
      }
      var current = activeConversationId && conversations.some(function (row) { return row.id === activeConversationId; });
      if (!current && activeConversationId) clearConversationSelection();
      if (current) {
        layout.classList.add("has-selection");
        if (isMobileInboxView()) {
          var state = history.state || {};
          writeMobileConversationHistory(activeConversationId, !!state.mobileConversationView);
        }
      } else activeConversationId = "";
      updateInboxFilterCounts();
      renderConversationList(search.value, activeInboxFilter);
      if (current) return loadConversation(activeConversationId);
      return true;
    });
  }

  function renderConversationList(query, filter) {
    var list = $(".conversation-list", pageContent);
    if (!list) return;
    var previousScrollTop = list.scrollTop;
    var focusedRow = document.activeElement && document.activeElement.closest ? document.activeElement.closest(".conversation-row") : null;
    var focusedId = focusedRow ? focusedRow.dataset.id : "";
    list.innerHTML = "";
    var term = String(query || "").trim().toLowerCase();
    var rows = conversations.filter(function (item) {
      if (filter === "open" && item.status !== "open") return false;
      if (filter === "closed" && item.status !== "closed") return false;
      if (filter === "unread" && Number(item.unreadForAdmin) <= 0) return false;
      if (!term) return true;
      return [item.customerName, item.customerUsername, item.lastMessagePreview, item.customerLanguage, item.customerId].join(" ").toLowerCase().indexOf(term) >= 0;
    }).sort(function (a, b) {
      return new Date(b.lastMessageAt || b.createdAt || 0) - new Date(a.lastMessageAt || a.createdAt || 0);
    });
    var count = $(".queue-count", pageContent);
    if (count) count.textContent = rows.length + (rows.length === 1 ? " conversation" : " conversations");
    if (!rows.length) {
      var emptyTitle = term ? "No matching conversations" : filter === "open" ? "No open conversations" : filter === "unread" ? "All caught up" : "No conversations yet";
      var emptyDescription = term ? "Try a different customer name, username or message." : filter === "unread" ? "There are no unread customer messages right now." : "Conversations that match this view will appear here.";
      list.appendChild(emptyState(emptyTitle, emptyDescription, "search"));
      list.scrollTop = previousScrollTop;
      return;
    }
    rows.forEach(function (item) {
      var row = conversationRow(item, null);
      var selected = String(item.id) === String(activeConversationId);
      row.classList.toggle("is-selected", selected);
      row.setAttribute("aria-pressed", String(selected));
      list.appendChild(row);
    });
    list.scrollTop = previousScrollTop;
    if (focusedId) { var replacementRow = $('.conversation-row[data-id="' + focusedId + '"]', list); if (replacementRow) replacementRow.focus({ preventScroll: true }); }
  }

  function refreshInbox(showMessage, refreshActiveConversation) {
    if (activePage !== "inbox") return Promise.resolve(false);
    var scope = beginRequestScope("inbox:list");
    var signal = scope.controller ? scope.controller.signal : undefined;
    return loadAllConversations(scope).then(function (data) {
      if (data === false || !isCurrentRequestScope("inbox:list", scope) || activePage !== "inbox") return false;
      updateInboxFilterCounts();
      renderConversationList(activeInboxQuery, activeInboxFilter);
      if (showMessage) showToast("Conversation queue updated.", "success");
      if (refreshActiveConversation && activeConversationId && sendingConversationId !== String(activeConversationId) && !modalRoot.children.length) {
        return loadConversation(activeConversationId).then(function (detailResult) { return detailResult === false ? false : data; });
      }
      return data;
    }).catch(function (error) {
      if (!isRequestAbort(error) && isCurrentRequestScope("inbox:list", scope) && activePage === "inbox") showToast(error.message || "Conversation refresh failed.", "error");
      return false;
    }).finally(function () { finishRequestScope("inbox:list", scope); });
  }
  function renderConversationOpening(id, target) {
    var conversation = conversations.find(function (item) { return String(item.id) === String(id); }) || {};
    var customerName = conversation.customerName || "Customer";
    var customerHandle = conversation.customerUsername ? "@" + String(conversation.customerUsername).replace(/^@/, "") : "Customer";
    var language = String(conversation.customerLanguage || "en").toUpperCase();

    target.dataset.conversationId = String(id);
    target.setAttribute("aria-busy", "true");

    var header = node("header", "detail-header");
    var identity = node("div", "detail-identity");
    identity.append(
      node("span", "conversation-avatar detail-avatar", initials(customerName)),
      (function () {
        var copy = node("div", "");
        copy.append(node("h3", "", customerName), node("p", "", customerHandle + " · " + language));
        return copy;
      })()
    );
    header.append(identity, node("span", "case-status", "Opening"));

    var opening = node("div", "conversation-opening");
    var spinner = node("span", "conversation-opening-spinner");
    spinner.setAttribute("aria-hidden", "true");
    opening.append(
      spinner,
      node("strong", "", "Opening conversation"),
      node("p", "", "Loading the latest messages and case details…")
    );
    target.replaceChildren(header, opening);
  }

  function loadConversation(id) {
    var target = $(".conversation-detail", pageContent);
    if (!target || activePage !== "inbox" || String(activeConversationId) !== String(id)) return Promise.resolve(false);
    if (String(target.dataset.conversationId || "") !== String(id)) renderConversationOpening(id, target);
    var shouldMarkRead = !activeConversationStayUnread;
    if (conversationLoadPromise && conversationLoadPromiseId === String(id) && conversationLoadPromiseMarksRead === shouldMarkRead) return conversationLoadPromise;
    var previousReply = $(".reply-composer textarea", target);
    var previousThread = $(".message-thread", target);
    var labelsInput = $(".labels-field input", target);
    var viewState = {
      draft: previousReply ? previousReply.value : "",
      clientMessageId: previousReply ? (previousReply.dataset.clientMessageId || "") : "",
      clientMessageText: previousReply ? (previousReply.dataset.clientMessageText || "") : "",
      replyFocused: !!(previousReply && document.activeElement === previousReply),
      selectionStart: previousReply && typeof previousReply.selectionStart === "number" ? previousReply.selectionStart : null,
      selectionEnd: previousReply && typeof previousReply.selectionEnd === "number" ? previousReply.selectionEnd : null,
      threadScrollTop: previousThread ? previousThread.scrollTop : 0,
      threadAtBottom: previousThread ? previousThread.scrollHeight - previousThread.scrollTop - previousThread.clientHeight < 72 : true,
      caseManagementOpen: !!($(".case-management", target) && $(".case-management", target).open),
      labelsDraft: labelsInput ? labelsInput.value : null,
      labelsFocused: !!(labelsInput && document.activeElement === labelsInput),
      labelsSelectionStart: labelsInput && typeof labelsInput.selectionStart === "number" ? labelsInput.selectionStart : null,
      labelsSelectionEnd: labelsInput && typeof labelsInput.selectionEnd === "number" ? labelsInput.selectionEnd : null
    };
    if (!previousThread) target.replaceChildren(emptyState("Loading conversation", "Retrieving the latest messages and case details.", "chat"));
    var requestSequence = ++conversationLoadSequence;
    var scope = beginRequestScope("inbox:detail");
    var messagesPath = "/admin/conversations/" + encodeURIComponent(id) + "/messages" + (shouldMarkRead ? "?markRead=1" : "");
    var request = api(messagesPath, { signal: scope.controller ? scope.controller.signal : undefined })
      .then(function (data) {
        if (!isCurrentRequestScope("inbox:detail", scope) || requestSequence !== conversationLoadSequence || activePage !== "inbox" || String(activeConversationId) !== String(id) || !target.isConnected) return false;
        var index = conversations.findIndex(function (row) { return String(row.id) === String(id); });
        if (index >= 0) {
          var unreadCount = Number(conversations[index].unreadForAdmin || 0);
          conversations[index] = Object.assign({}, conversations[index], data.conversation);
          conversations[index].unreadForAdmin = shouldMarkRead ? 0 : unreadCount;
        }
        renderConversationDetail(data.conversation, data.messages || [], viewState);
        updateInboxFilterCounts();
        renderConversationList(activeInboxQuery, activeInboxFilter);
        return data;
      })
      .catch(function (error) {
        if (isRequestAbort(error)) return false;
        if (isCurrentRequestScope("inbox:detail", scope) && requestSequence === conversationLoadSequence && activePage === "inbox" && String(activeConversationId) === String(id) && target.isConnected) {
          var errorView = node("div", "conversation-load-error");
          if (isMobileInboxView()) errorView.appendChild(button("← Back", "button button-secondary button-small conversation-back", function () { goBackToConversationList(true); }));
          errorView.appendChild(emptyState("Conversation unavailable", error.message, "inbox"));
          delete target.dataset.conversationId;
          target.removeAttribute("aria-busy");
          target.replaceChildren(errorView);
        }
        return false;
      }).finally(function () {
        finishRequestScope("inbox:detail", scope);
        if (conversationLoadPromise === request) {
          conversationLoadPromise = null;
          conversationLoadPromiseId = "";
          conversationLoadPromiseMarksRead = null;
        }
      });
    conversationLoadPromise = request;
    conversationLoadPromiseId = String(id);
    conversationLoadPromiseMarksRead = shouldMarkRead;
    return request;
  }
  function renderConversationDetail(conversation, messages, viewState) {
    viewState = viewState || {};
    var target = $(".conversation-detail", pageContent);
    if (!target) return;
    target.dataset.conversationId = String(conversation.id);
    target.removeAttribute("aria-busy");
    target.innerHTML = "";
    var head = node("header", "detail-header");
    if (window.matchMedia && window.matchMedia("(max-width: 767px)").matches) {
      head.appendChild(button("← Back", "button button-secondary button-small conversation-back", function () {
        goBackToConversationList(true);
      }));
    }
    var identity = node("div", "detail-identity");
    identity.append(node("span", "conversation-avatar detail-avatar", initials(conversation.customerName)));
    var label = node("div", "");
    label.append(node("h3", "", conversation.customerName || "Customer"));
    label.append(node("p", "", (conversation.customerUsername ? "@" + String(conversation.customerUsername).replace(/^@/, "") : "Customer") + " · " + (conversation.customerLanguage || "en").toUpperCase()));
    identity.appendChild(label);
    var status = node("span", "case-status " + conversation.status, conversation.status === "closed" ? "Resolved" : "In progress");
    head.append(identity, status);
    target.appendChild(head);

    var details = node("div", "case-summary");
    [
      ["Customer ID", conversation.customerId || "Not linked"],
      ["Assigned to", conversation.assignedAdminName || "Unassigned"],
      ["Created", formatDate(conversation.createdAt)],
      ["Expires", formatDate(conversation.expiresAt)]
    ].forEach(function (pair) {
      var block = node("div", "case-summary-item");
      block.append(node("small", "", pair[0]), node("strong", "", pair[1]));
      details.appendChild(block);
    });
    target.appendChild(details);

    var thread = node("div", "message-thread");
    if (!messages.length) thread.appendChild(emptyState("No messages yet", "The customer has not sent a message.", "chat"));
    messages.forEach(function (message) {
      var bubble = node("article", "message-bubble " + (message.senderType === "admin" ? "from-team" : "from-customer"));
      var meta = node("div", "message-meta");
      meta.append(node("strong", "", message.senderName || (message.senderType === "admin" ? "Support" : "Customer")), node("time", "", formatDate(message.createdAt)));
      bubble.append(meta, node("p", "", message.body || ""));
      thread.appendChild(bubble);
    });
    target.appendChild(thread);

    var canManage = user.role === "owner" || user.role === "admin";
    var controls = node("section", "case-controls");
    if (canManage) {
      var assignment = node("label", "control-field");
      assignment.append(node("span", "", "Assigned to"));
      var assignSelect = node("select", "field-control");
      assignSelect.disabled = true;
      assignSelect.appendChild(new Option("Loading team…", ""));
      api("/admin/admins").then(function (data) {
        assignSelect.replaceChildren(new Option("Unassigned", ""));
        (data.admins || []).filter(function (staff) { return staff.active !== false; }).forEach(function (staff) {
          assignSelect.appendChild(new Option(staff.name + " · " + staff.role, String(staff.id)));
        });
        assignSelect.value = conversation.assignedAdminId ? String(conversation.assignedAdminId) : "";
        assignSelect.disabled = false;
      }).catch(function () {
        assignSelect.replaceChildren(new Option("Team unavailable", ""));
        assignSelect.disabled = true;
        showToast("Could not load the team list for assignment.", "error");
      });
      assignSelect.addEventListener("change", function () {
        if (!canManageCases()) { assignSelect.value = conversation.assignedAdminId ? String(conversation.assignedAdminId) : ""; showToast("Your role cannot reassign cases.", "error"); return; }
        var value = assignSelect.value ? Number(assignSelect.value) : null;
        assignSelect.disabled = true;
        api("/admin/conversations/" + encodeURIComponent(conversation.id) + "/assignment", { method: "PATCH", body: JSON.stringify({ adminId: value }) })
          .then(function () { showToast("Assignment saved.", "success"); return refreshInbox(false, activePage === "inbox" && String(activeConversationId) === String(conversation.id)); })
          .catch(function (error) { showToast(error.message, "error"); })
          .finally(function () { assignSelect.disabled = false; });
      });
      assignment.appendChild(assignSelect);
      controls.appendChild(assignment);

      var priorityField = node("label", "control-field");
      priorityField.append(node("span", "", "Priority"));
      var priority = node("select", "field-control");
      ["low", "medium", "high"].forEach(function (v) { priority.appendChild(new Option(v.charAt(0).toUpperCase() + v.slice(1), v)); });
      priority.value = conversation.priority || "medium";
      priority.addEventListener("change", function () {
        if (!canManageCases()) { showToast("Your role cannot change case priority.", "error"); return; }
        priority.disabled = true;
        api("/admin/conversations/" + encodeURIComponent(conversation.id) + "/metadata", { method: "PATCH", body: JSON.stringify({ priority: priority.value }) })
          .then(function () { showToast("Priority saved.", "success"); return refreshInbox(false, activePage === "inbox" && String(activeConversationId) === String(conversation.id)); })
          .catch(function (error) { showToast(error.message, "error"); })
          .finally(function () { priority.disabled = false; });
      });
      priorityField.appendChild(priority);
      controls.appendChild(priorityField);

      var labelField = node("label", "control-field labels-field");
      labelField.append(node("span", "", "Labels"));
      var labelInput = node("input", "field-control");
      labelInput.value = viewState.labelsDraft !== null && viewState.labelsDraft !== undefined ? viewState.labelsDraft : (conversation.labels || []).join(", ");
      labelInput.placeholder = "billing, verification, urgent";
      var saveLabels = button("Save labels", "button button-secondary button-small", function () {
        if (!canManageCases()) { showToast("Your role cannot edit case labels.", "error"); return; }
        var labels = labelInput.value.split(",").map(function (v) { return v.trim(); }).filter(Boolean).slice(0, 8);
        saveLabels.disabled = true;
        api("/admin/conversations/" + encodeURIComponent(conversation.id) + "/metadata", { method: "PATCH", body: JSON.stringify({ labels: labels }) })
          .then(function () { showToast("Labels saved.", "success"); return refreshInbox(false, activePage === "inbox" && String(activeConversationId) === String(conversation.id)); })
          .catch(function (error) { showToast(error.message, "error"); })
          .finally(function () { saveLabels.disabled = false; });
      });
      labelField.append(labelInput, saveLabels);
      controls.appendChild(labelField);
    }

    var actions = node("footer", "detail-actions");
    if (user.role !== "agent") {
      var resolveButton = button(conversation.status === "closed" ? "Reopen case" : "Resolve case", "button " + (conversation.status === "closed" ? "button-secondary" : "button-primary"), function () {
        if (!canManageCases()) { showToast("Your role cannot change case status.", "error"); return; }
        resolveButton.disabled = true;
        api("/admin/conversations/" + encodeURIComponent(conversation.id), { method: "PATCH", body: JSON.stringify({ status: conversation.status === "closed" ? "open" : "closed" }) })
          .then(function () { showToast(conversation.status === "closed" ? "Case reopened." : "Case resolved.", "success"); return refreshInbox(false, activePage === "inbox" && String(activeConversationId) === String(conversation.id)); })
          .catch(function (error) { showToast(error.message, "error"); })
          .finally(function () { resolveButton.disabled = false; });
      });
      actions.appendChild(resolveButton);
      actions.appendChild(button("Delete", "button button-danger", function () {
        if (!canManageCases()) { showToast("Your role cannot delete conversations.", "error"); return; }
        confirmAction("Delete conversation?", "This permanently removes this conversation and its message history.", "Delete conversation", function () {
          var deletedId = String(conversation.id);
          api("/admin/conversations/" + encodeURIComponent(deletedId), { method: "DELETE" })
            .then(function () {
              showToast("Conversation deleted.", "success");
              if (activePage === "inbox" && String(activeConversationId) === deletedId) {
                var state = history.state || {};
                if (isMobileInboxView() && state.mobileConversationView && String(state.conversationId) === deletedId) {
                  activeConversationId = "";
                  activeConversationStayUnread = false;
                  cancelRequestScope("inbox:detail");
                  conversationLoadSequence += 1;
                  conversationLoadPromise = null;
                  conversationLoadPromiseId = "";
                  conversationLoadPromiseMarksRead = null;
                  history.back();
                } else {
                  clearConversationSelection();
                }
              }
              return activePage === "inbox" ? refreshInbox(false, false) : false;
            })
            .catch(function (error) { showToast(error.message, "error"); });
        });
      }));
    }
    var unreadButton = button("Mark unread", "text-button", function () {
      unreadButton.disabled = true;
      api("/admin/conversations/" + encodeURIComponent(conversation.id) + "/read-state", { method: "PATCH", body: JSON.stringify({ isRead: false }) })
        .then(function () {
          if (activePage === "inbox" && String(activeConversationId) === String(conversation.id)) activeConversationStayUnread = true;
          showToast("Marked as unread.", "success");
          return refreshInbox(false, activePage === "inbox" && String(activeConversationId) === String(conversation.id));
        })
        .catch(function (error) { showToast(error.message, "error"); })
        .finally(function () { unreadButton.disabled = false; });
    });
    actions.appendChild(unreadButton);
    var management = node("details", "case-management");
    var managementSummary = node("summary", "case-management-summary");
    managementSummary.append(node("span", "", "Case management"), node("small", "", canManage ? "Assignment, priority and case actions" : "Conversation status and read actions"));
    var managementContent = node("div", "case-management-content");
    managementContent.append(controls, actions);
    management.append(managementSummary, managementContent);
    management.open = !!viewState.caseManagementOpen;
    target.appendChild(management);

    var composer = node("form", "reply-composer");
    var reply = node("textarea", "field-control");
    reply.rows = 2;
    reply.maxLength = 3000;
    reply.placeholder = conversation.status === "closed" ? "Reopen the case to send a reply." : (!conversation.firstMessageAt ? "Waiting for the customer's first message." : "Write a customer response…");
    reply.disabled = conversation.status !== "open" || !conversation.firstMessageAt;
    var send = button("Send response", "button button-primary", null, "submit");
    send.disabled = reply.disabled;
    send.prepend(icon("send"));
    composer.append(reply, send);
    composer.addEventListener("submit", function (event) {
      event.preventDefault();
      var message = reply.value.trim();
      if (!message || send.disabled) return;
      var clientMessageId = messageRequestId(reply, message);
      send.disabled = true;
      reply.disabled = true;
      sendingConversationId = String(conversation.id);
      api("/admin/conversations/" + encodeURIComponent(conversation.id) + "/messages", {
        method: "POST",
        body: JSON.stringify({ message: message, clientMessageId: clientMessageId })
      })
        .then(function () {
          reply.value = "";
          clearMessageRequestId(reply);
          if (sendingConversationId === String(conversation.id)) sendingConversationId = "";
          if (activePage === "inbox" && String(activeConversationId) === String(conversation.id)) activeConversationStayUnread = false;
          return refreshInbox(false, activePage === "inbox" && String(activeConversationId) === String(conversation.id)).catch(function (error) {
            console.warn("[CM Support] Inbox refresh after acknowledged reply failed:", error);
            showToast("Reply sent. The inbox could not refresh just now; please refresh to confirm it.", "success");
          });
        })
        .catch(function (error) { showToast("Reply could not be confirmed by the server: " + error.message, "error"); })
        .finally(function () {
          if (sendingConversationId === String(conversation.id)) sendingConversationId = "";
          send.disabled = false;
          reply.disabled = conversation.status !== "open" || !conversation.firstMessageAt;
        });
    });
    target.appendChild(composer);
    reply.value = viewState.draft || "";
    if (viewState.clientMessageId) {
      reply.dataset.clientMessageId = viewState.clientMessageId;
      reply.dataset.clientMessageText = viewState.clientMessageText;
    }
    var currentLabelsInput = $(".labels-field input", target);
    if (viewState.labelsFocused && currentLabelsInput) {
      currentLabelsInput.focus({ preventScroll: true });
      if (viewState.labelsSelectionStart !== null && viewState.labelsSelectionEnd !== null) {
        try { currentLabelsInput.setSelectionRange(viewState.labelsSelectionStart, viewState.labelsSelectionEnd); } catch (_) {}
      }
    }
    if (viewState.replyFocused && !reply.disabled) {
      reply.focus({ preventScroll: true });
      if (viewState.selectionStart !== null && viewState.selectionEnd !== null) {
        try { reply.setSelectionRange(viewState.selectionStart, viewState.selectionEnd); } catch (_) {}
      }
    }
    if (viewState.threadAtBottom !== false) thread.scrollTop = thread.scrollHeight;
    else thread.scrollTop = viewState.threadScrollTop || 0;
  }

  function toLocalDateTime(date) {
    var d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return d.toISOString().slice(0, 16);
  }

  function confirmAction(title, description, confirmLabel, action) {
    modalRoot.innerHTML = "";
    var dialog = node("div", "modal-backdrop");
    var card = node("section", "modal-card");
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.append(node("h2", "", title), node("p", "", description));
    var footer = node("div", "modal-actions");
    footer.append(button("Cancel", "button button-secondary", function () { modalRoot.innerHTML = ""; }));
    footer.append(button(confirmLabel, "button button-danger", function () { modalRoot.innerHTML = ""; action(); }));
    card.appendChild(footer);
    dialog.appendChild(card);
    modalRoot.appendChild(dialog);
    footer.querySelector("button").focus();
  }

  function renderQueue() {
    if (!canAccessPage("queue")) { navigate("inbox", false); return Promise.resolve(false); }
    pageContent.appendChild(pageHeader("Work allocation", "Keep incoming demand balanced and make ownership clear."));
    var summary = node("section", "stat-grid compact-stats");
    var body = node("section", "panel queue-panel");
    body.appendChild(node("div", "panel-body"));
    var bodyTarget = body.querySelector(".panel-body");
    bodyTarget.appendChild(node("div", "loading-state", "Loading the allocation queue…"));
    pageContent.append(summary, body);
    return loadQueueData(summary, bodyTarget);
  }

  function loadQueueData(summary, bodyTarget) {
    if (!summary || !bodyTarget || activePage !== "queue") return Promise.resolve(false);
    var scope = beginRequestScope("queue:data");
    var signal = scope.controller ? scope.controller.signal : undefined;
    return Promise.all([api("/admin/assignments", { signal: signal }), api("/admin/admins", { signal: signal })]).then(function (data) {
      if (!isCurrentRequestScope("queue:data", scope) || activePage !== "queue" || !summary.isConnected || !bodyTarget.isConnected) return false;
      var assignment = data[0] || {};
      var admins = data[1] && data[1].admins ? data[1].admins : assignment.admins || [];
      var rows = assignment.conversations || [];
      summary.replaceChildren(
        statCard("Open assignments", number(rows.length), "Across all support queues", "layers", "blue"),
        statCard("Unassigned", number(assignment.unassignedCount), "Awaiting allocation", "clock", "orange"),
        statCard("Team members", number(admins.filter(function (a) { return a.active !== false && a.role !== "owner"; }).length), "Available staff profiles", "users", "green")
      );
      bodyTarget.replaceChildren();
      if (!rows.length) { bodyTarget.appendChild(emptyState("No open work", "There are no active conversations in the allocation queue.", "check")); return data[0]; }
      var tableWrap = node("div", "table-scroll");
      var table = node("table", "data-table");
      var thead = node("thead");
      var tr = node("tr");
      ["Customer", "Priority", "Current owner", "Last activity", "Reassign"].forEach(function (label) { tr.appendChild(node("th", "", label)); });
      thead.appendChild(tr);
      var tbody = node("tbody");
      rows.forEach(function (row) {
        var rowNode = node("tr");
        rowNode.append(node("td", "table-primary", row.customerName || "Customer"), node("td", "", row.priority || "medium"), node("td", "", row.assignedAdminName || "Unassigned"), node("td", "", relativeTime(row.lastMessageAt)));
        var actionCell = node("td");
        var select = node("select", "field-control table-select");
        select.appendChild(new Option("Unassigned", ""));
        admins.filter(function (admin) { return admin.active !== false; }).forEach(function (admin) { select.appendChild(new Option(admin.name + " · " + admin.role, String(admin.id))); });
        select.value = row.assignedAdminId ? String(row.assignedAdminId) : "";
        select.addEventListener("change", function () {
          if (!canManageCases()) { select.value = row.assignedAdminId ? String(row.assignedAdminId) : ""; showToast("Your role cannot reassign cases.", "error"); return; }
          var previousValue = row.assignedAdminId ? String(row.assignedAdminId) : "";
          var nextValue = select.value;
          select.disabled = true;
          select.setAttribute("aria-busy", "true");
          api("/admin/conversations/" + encodeURIComponent(row.id) + "/assignment", { method: "PATCH", body: JSON.stringify({ adminId: nextValue ? Number(nextValue) : null }) })
            .then(function () { showToast("Ownership reassigned.", "success"); return loadQueueData(summary, bodyTarget); })
            .catch(function (error) { select.value = previousValue; showToast(error.message, "error"); })
            .finally(function () { if (select.isConnected) { select.disabled = false; select.removeAttribute("aria-busy"); } });
        });
        actionCell.appendChild(select);
        actionCell.appendChild(button("Open", "text-button", function () { activeConversationId = String(row.id); navigate("inbox", true); }));
        rowNode.appendChild(actionCell);
        tbody.appendChild(rowNode);
      });
      table.append(thead, tbody);
      tableWrap.appendChild(table);
      bodyTarget.appendChild(tableWrap);
      return data[0];
    }).catch(function (error) {
      if (!isRequestAbort(error) && isCurrentRequestScope("queue:data", scope) && activePage === "queue") {
        if (!bodyTarget.children.length || bodyTarget.querySelector(".loading-state")) bodyTarget.replaceChildren(emptyState("Allocation unavailable", error.message, "layers"));
        else showToast("Could not refresh the allocation queue: " + error.message, "error");
      }
      return false;
    }).finally(function () { finishRequestScope("queue:data", scope); });
  }
  function renderTeam() {
    if (!canAccessPage("team")) { navigate("inbox", false); return Promise.resolve(false); }
    pageContent.appendChild(pageHeader(user.role === "agent" ? "Contact owner" : "Agent Messages", user.role === "agent" ? "A private channel to contact the Owner and coordinate customer support." : "Private one-to-one messages for clear handoffs and team coordination."));
    var teamLayout = node("section", "team-layout");
    var teamList = node("aside", "team-list");
    var teamListHead = node("div", "team-list-head");
    var headCopy = node("div", "team-list-head-copy");
    headCopy.append(node("strong", "", user.role === "agent" ? "Owner contact" : "Team members"), node("small", "", "Private conversations"));
    teamListHead.append(headCopy, node("span", "team-list-count", "Loading…"));
    teamList.appendChild(teamListHead);
    var threads = node("div", "team-thread-list");
    var chat = node("section", "team-chat");
    chat.appendChild(emptyState("Choose a colleague", "Select a person to view the private message history.", "chat"));
    if (activeAgentId !== null) teamLayout.classList.add("has-selection");
    teamList.appendChild(threads); teamLayout.append(teamList, chat); pageContent.appendChild(teamLayout);
    api("/admin/team-chat/presence", { method: "POST", body: JSON.stringify({ online: true }) }).catch(function () {});
    return loadTeamThreads(threads, chat, { refreshMessages: true });
  }
  function selectTeamThread(agentId, target, chat, selectedItem) {
    if (!Number.isFinite(agentId) || agentId <= 0 || !chat || !target) return false;
    if (Number(activeAgentId) !== Number(agentId)) cancelRequestScope("team:messages");
    activeAgentId = agentId;
    var teamLayout = $(".team-layout", pageContent);
    if (teamLayout) teamLayout.classList.add("has-selection");
    if (isMobileInboxView()) {
      var historyState = history.state || {};
      writeMobileTeamHistory(activeAgentId, !!historyState.mobileTeamConversationView);
    }
    $(".team-thread", target).forEach(function (row) {
      var selected = Number(row.dataset.id) === activeAgentId;
      row.classList.toggle("is-selected", selected);
      row.setAttribute("aria-pressed", String(selected));
    });
    if (selectedItem) selectedItem.classList.add("is-selected");
    return loadTeamMessages({ agentId: activeAgentId }, chat);
  }

  function loadTeamThreads(target, chat, options) {
    options = options || {};
    if (activePage !== "team" || !target || !chat) return Promise.resolve(false);
    var scope = beginRequestScope("team:threads");
    var signal = scope.controller ? scope.controller.signal : undefined;
    var previousScrollTop = target.scrollTop;
    var focusedThread = document.activeElement && document.activeElement.closest ? document.activeElement.closest(".team-thread") : null;
    var focusedAgentId = focusedThread ? focusedThread.dataset.id : "";
    return api("/admin/team-chat/threads", { signal: signal }).then(function (data) {
      if (!isCurrentRequestScope("team:threads", scope) || activePage !== "team" || !target.isConnected || !chat.isConnected) return false;
      var rows = data.threads || [];
      var onlineCount = rows.filter(function (thread) { return !!thread.peerOnline; }).length;
      var listCount = $(".team-list-count", pageContent);
      if (listCount) listCount.textContent = onlineCount + " online · " + rows.length + " total";
      target.replaceChildren();
      if (!rows.length) {
        target.appendChild(emptyState("No team profiles", "Create or activate a support account to start a private conversation.", "users"));
        if (activeAgentId === null) { chat.dataset.agentId = ""; chat.replaceChildren(emptyState("No team profiles", "Create or activate a support account to start a private conversation.", "users")); var emptyLayout = $(".team-layout", pageContent); if (emptyLayout) emptyLayout.classList.remove("has-selection"); }
        target.scrollTop = previousScrollTop; return data;
      }
      rows.forEach(function (thread) {
        var item = button("", "team-thread", null);
        item.dataset.id = String(thread.agentId);
        item.setAttribute("aria-pressed", String(activeAgentId === Number(thread.agentId)));
        item.classList.toggle("is-selected", activeAgentId === Number(thread.agentId));
        var avatar = node("span", "team-thread-avatar", initials(thread.displayName || thread.username));
        var copy = node("span", "team-thread-copy");
        var top = node("span", "team-thread-top");
        top.append(node("strong", "", thread.displayName || "Team member"), node("small", "presence " + (thread.peerOnline ? "online" : ""), thread.peerOnline ? "Online" : "Offline"));
        var username = node("span", "team-thread-username", "@" + (thread.username || "team"));
        var preview = node("span", "team-thread-preview", thread.peerTyping ? "Typing…" : (thread.latestMessage || "No messages yet"));
        preview.title = preview.textContent; copy.append(top, username, preview); item.append(avatar, copy);
        if (Number(thread.unread) > 0) item.appendChild(node("span", "team-unread-pill", number(thread.unread)));
        target.appendChild(item);
      });
      target.scrollTop = previousScrollTop;
      if (focusedAgentId) { var focusedReplacement = $('.team-thread[data-id="' + focusedAgentId + '"]', target); if (focusedReplacement) focusedReplacement.focus({ preventScroll: true }); }
      var selectedThread = rows.find(function (thread) { return Number(thread.agentId) === Number(activeAgentId); });
      if (selectedThread && options.refreshMessages !== false && sendingTeamAgentId !== activeAgentId) return loadTeamMessages(selectedThread, chat).then(function (result) { return result === false ? false : data; });
      return data;
    }).catch(function (error) {
      if (!isRequestAbort(error) && isCurrentRequestScope("team:threads", scope) && activePage === "team") {
        if (!target.children.length) target.appendChild(emptyState("Team list unavailable", error.message, "users"));
        else showToast("Could not refresh the team list: " + error.message, "error");
      }
      return false;
    }).finally(function () { finishRequestScope("team:threads", scope); });
  }
  function loadTeamMessages(thread, chat) {
    if (!thread && activeAgentId === null) return Promise.resolve(false);
    var id = Number(thread ? thread.agentId : activeAgentId);
    if (activePage !== "team" || Number(activeAgentId) !== id || !chat || !chat.isConnected) return Promise.resolve(false);
    var sameThread = chat.dataset.agentId === String(id);
    var oldInput = sameThread ? $(".team-composer textarea", chat) : null;
    var oldMessages = sameThread ? $(".team-messages", chat) : null;
    var viewState = {
      draft: oldInput ? oldInput.value : "", clientMessageId: oldInput ? (oldInput.dataset.clientMessageId || "") : "",
      clientMessageText: oldInput ? (oldInput.dataset.clientMessageText || "") : "",
      focused: !!(oldInput && document.activeElement === oldInput),
      selectionStart: oldInput && typeof oldInput.selectionStart === "number" ? oldInput.selectionStart : null,
      selectionEnd: oldInput && typeof oldInput.selectionEnd === "number" ? oldInput.selectionEnd : null,
      scrollTop: oldMessages ? oldMessages.scrollTop : 0,
      atBottom: oldMessages ? oldMessages.scrollHeight - oldMessages.scrollTop - oldMessages.clientHeight < 72 : true
    };
    chat.dataset.agentId = String(id);
    if (!sameThread) { var opening = emptyState("Opening conversation", "Loading the latest private messages.", "chat"); opening.setAttribute("aria-live", "polite"); chat.replaceChildren(opening); }
    var requestSequence = ++teamMessageLoadSequence;
    var scope = beginRequestScope("team:messages");
    return api("/admin/team-chat/messages?agentId=" + encodeURIComponent(id), { signal: scope.controller ? scope.controller.signal : undefined }).then(function (data) {
      if (!isCurrentRequestScope("team:messages", scope) || requestSequence !== teamMessageLoadSequence || activePage !== "team" || Number(activeAgentId) !== id || chat.dataset.agentId !== String(id) || !chat.isConnected) return false;
      chat.replaceChildren();
      var head = node("header", "team-chat-header");
      var peer = data.agent || {}; var peerName = peer.displayName || "Team conversation";
      var peerStatus = node("small", "", data.peerStatus && data.peerStatus.online ? "Online now · Private conversation" : "Offline · Private conversation");
      var name = node("div", "team-chat-header-copy"); name.append(node("strong", "", peerName), peerStatus);
      head.append(node("span", "team-chat-avatar", initials(peerName)), name);
      if (window.matchMedia("(max-width: 767px)").matches) head.prepend(button("← Back", "button button-secondary button-small", function () { goBackToTeamList(true); }));
      var messages = node("div", "team-messages");
      (data.messages || []).forEach(function (message) {
        var bubble = node("article", "team-message " + (message.isMine ? "mine" : ""));
        bubble.append(node("small", "", (message.senderName || "Team member") + " · " + formatDate(message.createdAt)), node("p", "", message.body || "")); messages.appendChild(bubble);
      });
      if (!(data.messages || []).length) messages.appendChild(emptyState("No messages yet", "Send the first message to start this conversation.", "chat"));
      var form = node("form", "team-composer"); var input = node("textarea", "field-control");
      input.rows = 2; input.maxLength = 3000; input.placeholder = "Write an internal message…";
      var send = button("Send", "button button-primary", null, "submit"); send.prepend(icon("send")); form.append(input, send);
      form.addEventListener("submit", function (event) {
        event.preventDefault(); var body = input.value.trim(); if (!body || send.disabled) return;
        var clientMessageId = messageRequestId(input, body); send.disabled = true; input.disabled = true; sendingTeamAgentId = id;
        api("/admin/team-chat/messages", { method: "POST", body: JSON.stringify({ agentId: id, message: body, clientMessageId: clientMessageId }) })
          .then(function () {
            input.value = ""; clearMessageRequestId(input);
            if (sendingTeamAgentId === id) sendingTeamAgentId = null;
            if (activePage !== "team" || Number(activeAgentId) !== id) return true;
            var currentChat = $(".team-chat", pageContent);
            if (!currentChat) return true;
            return loadTeamMessages({ agentId: id }, currentChat).then(function (result) {
              if (result !== false && activePage === "team" && Number(activeAgentId) === id) { var nextInput = $(".team-composer textarea", currentChat); if (nextInput) nextInput.focus({ preventScroll: true }); }
              return result;
            }).catch(function (error) {
              if (!isRequestAbort(error)) { console.warn("[CM Support] Team Room refresh after acknowledged message failed:", error); showToast("Message sent. The Team Room could not refresh just now; refresh the thread to confirm it.", "success"); }
            });
          })
          .catch(function (error) { showToast("Message could not be confirmed by the server: " + error.message, "error"); })
          .finally(function () { if (sendingTeamAgentId === id) sendingTeamAgentId = null; if (send.isConnected) send.disabled = false; if (input.isConnected) input.disabled = false; });
      });
      chat.append(head, messages, form); input.value = viewState.draft || "";
      if (viewState.clientMessageId) { input.dataset.clientMessageId = viewState.clientMessageId; input.dataset.clientMessageText = viewState.clientMessageText; }
      if (viewState.focused && !input.disabled) { input.focus({ preventScroll: true }); if (viewState.selectionStart !== null && viewState.selectionEnd !== null) { try { input.setSelectionRange(viewState.selectionStart, viewState.selectionEnd); } catch (_) {} } }
      if (viewState.atBottom) messages.scrollTop = messages.scrollHeight; else messages.scrollTop = viewState.scrollTop || 0;
      return data;
    }).catch(function (error) {
      if (isRequestAbort(error)) return false;
      if (isCurrentRequestScope("team:messages", scope) && requestSequence === teamMessageLoadSequence && activePage === "team" && Number(activeAgentId) === id && chat.dataset.agentId === String(id) && chat.isConnected) {
        var errorView = node("div", "team-load-error");
        if (window.matchMedia && window.matchMedia("(max-width: 767px)").matches) errorView.appendChild(button("← Back", "button button-secondary button-small", function () { goBackToTeamList(true); }));
        errorView.appendChild(emptyState("Messages unavailable", error.message, "chat")); chat.replaceChildren(errorView);
      }
      return false;
    }).finally(function () { finishRequestScope("team:messages", scope); });
  }
  function renderStaff() {
    if (!canManageStaff() || !canAccessPage("staff")) { navigate("inbox", false); return Promise.resolve(false); }
    pageContent.appendChild(pageHeader("Manage Admins", "Create support profiles and maintain clear account ownership.", [
      button("Add team member", "button button-primary", function () { openStaffModal(); })
    ]));
    var panelTarget = panel("Team directory", "Account status, workspace role and access controls.", "staff-panel");
    var target = panelTarget.querySelector(".panel-body");
    target.appendChild(node("div", "loading-state", "Loading team directory…"));
    pageContent.appendChild(panelTarget);
    return loadStaff(target);
  }
  function loadStaff(target) {
    if (!canManageStaff() || activePage !== "staff" || !target) return Promise.resolve(false);
    var scope = beginRequestScope("staff:directory");
    return api("/admin/accounts", { signal: scope.controller ? scope.controller.signal : undefined }).then(function (data) {
      if (!isCurrentRequestScope("staff:directory", scope) || activePage !== "staff" || !target.isConnected) return false;
      staffAccounts = data.accounts || [];
      target.replaceChildren();
      var tableWrap = node("div", "table-scroll");
      var table = node("table", "data-table");
      var head = node("thead");
      var tr = node("tr");
      ["Person", "Login", "Role", "Status", "Joined", "Controls"].forEach(function (label) { tr.appendChild(node("th", "", label)); });
      head.appendChild(tr);
      var body = node("tbody");
      staffAccounts.forEach(function (account) {
        var row = node("tr");
        var person = node("td", "table-person");
        person.append(node("strong", "", account.displayName), node("small", "", account.email || "No email added"));
        var login = node("td", "", "@" + account.username);
        var role = node("td", "", account.role.toUpperCase());
        var status = node("td");
        status.appendChild(node("span", "account-state " + (account.active ? "active" : "disabled"), account.active ? "Active" : "Disabled"));
        var created = node("td", "", formatDate(account.createdAt, { year: "numeric", month: "short", day: "numeric" }));
        var controls = node("td", "account-controls");
        if (account.role === "owner") controls.appendChild(node("span", "protected-label", "Protected account"));
        else {
          controls.append(
            button("Edit", "button button-secondary button-small", function () { openStaffModal(account); }),
            (function () {
              var toggle = button(account.active ? "Disable" : "Activate", "button button-secondary button-small", function () {
                if (!canManageStaff()) { showToast("Only the Owner can manage team accounts.", "error"); return; }
                confirmAction(account.active ? "Disable account?" : "Activate account?", account.active ? "This account will lose access. Any active assignments will return to the Owner." : "This account will be able to sign in again.", account.active ? "Disable" : "Activate", function () {
                  toggle.disabled = true; toggle.setAttribute("aria-busy", "true");
                  api("/admin/accounts/" + encodeURIComponent(account.id), { method: "PATCH", body: JSON.stringify({ active: !account.active }) })
                    .then(function () { showToast("Account status updated.", "success"); return loadStaff(target); })
                    .catch(function (error) { showToast(error.message, "error"); })
                    .finally(function () { if (toggle.isConnected) { toggle.disabled = false; toggle.removeAttribute("aria-busy"); } });
                });
              });
              return toggle;
            })()
          );
        }
        row.append(person, login, role, status, created, controls);
        body.appendChild(row);
      });
      if (!staffAccounts.length) body.appendChild(node("tr", "", "No team accounts have been created."));
      table.append(head, body); tableWrap.appendChild(table); target.appendChild(tableWrap);
      return data;
    }).catch(function (error) {
      if (!isRequestAbort(error) && isCurrentRequestScope("staff:directory", scope) && activePage === "staff") {
        if (!target.children.length || target.querySelector(".loading-state")) target.replaceChildren(emptyState("Directory unavailable", error.message, "users"));
        else showToast("Could not refresh the team directory: " + error.message, "error");
      }
      return false;
    }).finally(function () { finishRequestScope("staff:directory", scope); });
  }
  function openStaffModal(account) {
    if (!canManageStaff()) { showToast("Only the Owner can manage team accounts.", "error"); return; }
    var editing = !!account;
    modalRoot.innerHTML = "";
    var backdrop = node("div", "modal-backdrop");
    var card = node("section", "modal-card staff-modal");
    card.setAttribute("role", "dialog"); card.setAttribute("aria-modal", "true");
    var head = node("header", "modal-heading");
    head.append(node("h2", "", editing ? "Update team member" : "Create team member"), button("×", "modal-close", function () { modalRoot.replaceChildren(); }));
    var form = node("form", "staff-form");
    function field(label, name, type, value, required) {
      var wrap = node("label", "form-field"); wrap.append(node("span", "", label));
      var input = node("input", "field-control"); input.name = name; input.type = type || "text"; input.value = value || ""; input.required = !!required;
      if (name === "password") { input.minLength = 6; input.autocomplete = "new-password"; }
      wrap.appendChild(input); return wrap;
    }
    form.append(field("Display name", "displayName", "text", account && account.displayName, true));
    if (!editing) form.append(field("Username", "username", "text", "", true));
    form.append(field("Email address", "email", "email", account && account.email, false));
    if (!editing) form.append(field("Temporary password", "password", "password", "", true));
    else form.append(field("New password (optional)", "password", "password", "", false));
    var roleField = node("label", "form-field"); roleField.append(node("span", "", "Workspace role"));
    var roleSelect = node("select", "field-control");
    roleSelect.append(new Option("Administrator", "admin"), new Option("Agent", "agent"));
    roleSelect.value = editing ? account.role : "agent"; roleField.appendChild(roleSelect); form.appendChild(roleField);
    var footer = node("footer", "modal-actions");
    footer.append(button("Cancel", "button button-secondary", function () { modalRoot.replaceChildren(); }));
    var save = button(editing ? "Save changes" : "Create account", "button button-primary", null, "submit");
    footer.appendChild(save); form.appendChild(footer);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!canManageStaff()) { showToast("Only the Owner can manage team accounts.", "error"); return; }
      if (!form.reportValidity()) return;
      var payload = { displayName: $('[name="displayName"]', form).value.trim(), email: $('[name="email"]', form).value.trim(), role: roleSelect.value };
      if (!editing) { payload.username = $('[name="username"]', form).value.trim(); payload.password = $('[name="password"]', form).value; }
      else { var password = $('[name="password"]', form).value; if (password) payload.password = password; }
      save.disabled = true; save.setAttribute("aria-busy", "true");
      api(editing ? "/admin/accounts/" + encodeURIComponent(account.id) : "/admin/accounts", { method: editing ? "PATCH" : "POST", body: JSON.stringify(payload) })
        .then(function () { modalRoot.replaceChildren(); showToast(editing ? "Team profile updated." : "Team profile created.", "success"); var staffTarget = $(".staff-panel .panel-body", pageContent); if (staffTarget) loadStaff(staffTarget); })
        .catch(function (error) { showToast(error.message, "error"); save.disabled = false; save.removeAttribute("aria-busy"); });
    });
    card.append(head, node("p", "modal-description", editing ? "Changes take effect on the next authenticated request." : "Use a unique username and a password with at least six characters."), form);
    backdrop.appendChild(card);
    backdrop.addEventListener("click", function (event) { if (event.target === backdrop) modalRoot.replaceChildren(); });
    modalRoot.appendChild(backdrop);
    $("input", form).focus();
  }
  function renderInsights() {
    if (!canAccessPage("insights")) { navigate("inbox", false); return Promise.resolve(false); }
    pageContent.appendChild(pageHeader("Performance", "Service-level indicators based on currently retained conversations."));
    var stats = node("section", "stat-grid");
    var priorityPanel = panel("Priority profile", "Distribution of cases by urgency.", "insight-priority");
    var signalsPanel = panel("Operational indicators", "Workload and response performance.", "insight-signals");
    var grid = node("section", "insights-grid");
    grid.append(priorityPanel, signalsPanel);
    pageContent.append(stats, grid);
    return loadInsightsData(stats, priorityPanel.querySelector(".panel-body"), signalsPanel.querySelector(".panel-body"));
  }

  function loadInsightsData(stats, priorityBody, signalBody) {
    if (!stats || !priorityBody || !signalBody || activePage !== "insights") return Promise.resolve(false);
    var scope = beginRequestScope("insights:data");
    return api("/admin/analytics", { signal: scope.controller ? scope.controller.signal : undefined }).then(function (data) {
      if (!isCurrentRequestScope("insights:data", scope) || activePage !== "insights" || !stats.isConnected) return false;
      stats.replaceChildren(
        statCard("Total conversations", number(data.total), "Currently retained", "inbox", "blue"),
        statCard("Open", number(data.open), "In progress", "layers", "green"),
        statCard("Closed", number(data.closed), "Resolved", "check", "slate"),
        statCard("Unread", number(data.unread), "Awaiting response", "chat", "orange"),
        statCard("Average first reply", duration(data.averageFirstReplyMinutes), number(data.firstReplyCount) + " measured", "activity", "violet")
      );
      var priority = data.byPriority || {};
      var values = [["High", Number(priority.high || 0), "orange"], ["Medium", Number(priority.medium || 0), "blue"], ["Low", Number(priority.low || 0), "green"]];
      priorityBody.replaceChildren();
      var total = Math.max(1, values.reduce(function (sum, row) { return sum + row[1]; }, 0));
      values.forEach(function (row) {
        var item = node("div", "distribution-row");
        var top = node("div", "distribution-top");
        top.append(node("span", "", row[0]), node("strong", "", number(row[1])));
        var track = node("div", "distribution-track");
        var fill = node("span", "distribution-fill " + row[2]);
        fill.style.width = (row[1] / total * 100) + "%";
        track.appendChild(fill); item.append(top, track); priorityBody.appendChild(item);
      });
      var signals = [["High-priority cases", data.highPriority], ["Unassigned work", data.unassigned], ["Follow-ups due", data.dueFollowUps], ["Upcoming follow-ups", data.upcomingFollowUps]];
      signalBody.replaceChildren();
      signals.forEach(function (row) {
        var line = node("div", "signal-row");
        line.append(node("span", "signal-name", row[0]), node("strong", "", number(row[1])));
        signalBody.appendChild(line);
      });
      if (data.generatedAt) $("#last-sync").textContent = "Updated " + formatTime(data.generatedAt);
      return data;
    }).catch(function (error) {
      if (!isRequestAbort(error) && isCurrentRequestScope("insights:data", scope) && activePage === "insights") {
        if (!priorityBody.children.length) priorityBody.appendChild(emptyState("Performance unavailable", error.message, "chart"));
        else showToast("Could not refresh performance data: " + error.message, "error");
      }
      return false;
    }).finally(function () { finishRequestScope("insights:data", scope); });
  }
  function renderFollowUps() {
    if (!canAccessPage("followups")) { navigate("inbox", false); return Promise.resolve(false); }
    pageContent.appendChild(pageHeader("Follow-up planner", "Review and complete reminders already scheduled for customer cases."));
    var area = panel("Scheduled customer commitments", "Reminders are limited to the conversation's retention window.", "followup-panel");
    var body = area.querySelector(".panel-body");
    body.appendChild(node("div", "loading-state", "Loading reminders…"));
    pageContent.appendChild(area);
    return loadFollowUps(body);
  }

  function loadFollowUps(body) {
    if (!body || activePage !== "followups") return Promise.resolve(false);
    var scope = beginRequestScope("followups:list");
    return api("/admin/follow-ups", { signal: scope.controller ? scope.controller.signal : undefined }).then(function (data) {
      if (!isCurrentRequestScope("followups:list", scope) || activePage !== "followups" || !body.isConnected) return false;
      followUps = data.followUps || [];
      body.replaceChildren();
      if (!followUps.length) { body.appendChild(emptyState("No outstanding reminders", "There are no scheduled customer reminders to review.", "calendar")); return data; }
      followUps.forEach(function (item) {
        var row = node("article", "followup-row");
        var main = node("div", "followup-main");
        main.append(node("strong", "", item.customerName || "Customer"), node("small", "", item.customerUsername ? "@" + String(item.customerUsername).replace(/^@/, "") : "Customer"));
        var time = node("div", "followup-time");
        var due = new Date(item.followUpAt);
        time.append(node("strong", "", formatDate(item.followUpAt)), node("small", "", due.getTime() <= Date.now() ? "Due now" : relativeTime(item.followUpAt)));
        var tools = node("div", "followup-actions");
        tools.append(button("Open case", "button button-secondary button-small", function () { activeConversationId = String(item.id); navigate("inbox", true); }));
        if (user.role !== "agent") {
          var complete = button("Complete", "button button-primary button-small", function () {
            if (!canManageCases()) { showToast("Your role cannot complete follow-ups.", "error"); return; }
            complete.disabled = true; complete.setAttribute("aria-busy", "true");
            api("/admin/conversations/" + encodeURIComponent(item.id) + "/follow-up", { method: "PATCH", body: JSON.stringify({ followUpAt: null }) })
              .then(function () { showToast("Reminder completed.", "success"); return loadFollowUps(body); })
              .catch(function (error) { showToast(error.message, "error"); })
              .finally(function () { if (complete.isConnected) { complete.disabled = false; complete.removeAttribute("aria-busy"); } });
          });
          tools.append(complete);
        }
        row.append(main, time, tools);
        if (item.followUpNote) row.appendChild(node("p", "followup-note", item.followUpNote));
        body.appendChild(row);
      });
      return data;
    }).catch(function (error) {
      if (!isRequestAbort(error) && isCurrentRequestScope("followups:list", scope) && activePage === "followups") {
        if (!body.children.length || body.querySelector(".loading-state")) body.replaceChildren(emptyState("Reminders unavailable", error.message, "calendar"));
        else showToast("Could not refresh reminders: " + error.message, "error");
      }
      return false;
    }).finally(function () { finishRequestScope("followups:list", scope); });
  }
  function renderActivity() {
    if (!canAccessPage("activity")) { navigate("inbox", false); return Promise.resolve(false); }
    pageContent.appendChild(pageHeader("Audit trail", "A chronological record of operational and account-management events."));
    var area = panel("Recent activity", "Latest actions visible to your account.", "activity-panel");
    var body = area.querySelector(".panel-body");
    body.appendChild(node("div", "loading-state", "Loading audit events…"));
    pageContent.appendChild(area);
    return loadActivityEntries(body);
  }

  function loadActivityEntries(body) {
    if (!body || activePage !== "activity") return Promise.resolve(false);
    var scope = beginRequestScope("activity:list");
    return api("/admin/activity?limit=100", { signal: scope.controller ? scope.controller.signal : undefined }).then(function (data) {
      if (!isCurrentRequestScope("activity:list", scope) || activePage !== "activity" || !body.isConnected) return false;
      body.replaceChildren();
      var rows = data.activities || [];
      if (!rows.length) body.appendChild(emptyState("No recorded events", "Actions will appear here as the team works.", "activity"));
      rows.forEach(function (entry) { body.appendChild(activityRow(entry)); });
      return data;
    }).catch(function (error) {
      if (!isRequestAbort(error) && isCurrentRequestScope("activity:list", scope) && activePage === "activity") {
        if (!body.children.length || body.querySelector(".loading-state")) body.replaceChildren(emptyState("Audit trail unavailable", error.message, "activity"));
        else showToast("Could not refresh the audit trail: " + error.message, "error");
      }
      return false;
    }).finally(function () { finishRequestScope("activity:list", scope); });
  }
  function startTimers() {
    if (pollTimer) clearInterval(pollTimer);
    if (presenceTimer) clearInterval(presenceTimer);
    pollTimer = window.setInterval(function () {
      if (document.hidden || !token || modalRoot.children.length) return;
      if (activePage === "inbox") {
        if (!requestScopes["inbox:list"] && (!sendingConversationId || sendingConversationId !== String(activeConversationId))) refreshInbox(false, false);
      } else if (activePage === "team") {
        var list = $(".team-thread-list", pageContent); var chat = $(".team-chat", pageContent);
        if (list && chat && !requestScopes["team:threads"] && (!sendingTeamAgentId || sendingTeamAgentId !== activeAgentId)) loadTeamThreads(list, chat, { background: true, refreshMessages: false });
      }
    }, 15000);
    presenceTimer = window.setInterval(function () {
      if (document.hidden || !token) return;
      api("/admin/team-chat/presence", { method: "POST", body: JSON.stringify({ online: true }) }).catch(function () {});
    }, 20000);
  }
  function doLogout() {
    if (token) api("/admin/team-chat/presence", { method: "POST", body: JSON.stringify({ online: false }) }).catch(function () {});
    saveSession("");
    clearRuntime();
    showLogin("You have signed out.", false);
    $("#login-username").focus();
  }

  function doLogin(event) {
    event.preventDefault();
    if (!loginForm.reportValidity()) return;
    var username = $("#login-username").value.trim();
    var password = $("#login-password").value;
    loginButton.disabled = true;
    loginNotice.hidden = true;
    api("/admin/login", { method: "POST", body: JSON.stringify({ username: username, password: password }) })
      .then(function (data) {
        saveSession(data.session);
        user = data.user || null;
        if (!user || !user.role) throw new Error("Your account profile could not be loaded.");
        activePage = "inbox";
        $("#login-password").value = "";
        showWorkspace();
      })
      .catch(function (error) {
        loginNotice.hidden = false;
        loginNotice.classList.add("is-error");
        loginNotice.textContent = error.message || "Unable to sign in.";
      })
      .finally(function () { loginButton.disabled = false; });
  }

  function restoreSession() {
    if (!token) { showLogin("", false); return; }
    api("/admin/me").then(function (data) {
      user = data.user || null;
      if (!user) throw new Error("Your session profile could not be verified.");
      var hash = String(location.hash || "").replace(/^#/, "");
      var pages = rolePages().map(function (entry) { return entry[0]; });
      activePage = pages.indexOf(hash) >= 0 ? hash : "inbox";
      showWorkspace();
    }).catch(function (error) {
      if (error && error.status === 401) { saveSession(""); clearRuntime(); showLogin("Your session has expired. Sign in again to continue.", true); return; }
      showLogin(error && error.message === "Failed to fetch" ? "Unable to verify your saved session because the service is temporarily unavailable. Your session has been kept; retry when the service is reachable." : "Your saved session could not be verified: " + (error.message || "Please retry."), true);
    });
  }

  pageContent.addEventListener("click", function (event) {
    var eventTarget = event.target && event.target.nodeType === 1
      ? event.target
      : event.target && event.target.parentElement;
    if (!eventTarget || !eventTarget.closest) return;

    var conversationRow = eventTarget.closest(".conversation-row");
    if (conversationRow && pageContent.contains(conversationRow) && activePage === "inbox") {
      var conversationList = conversationRow.closest(".conversation-list");
      var conversation = conversations.find(function (item) {
        return String(item.id) === String(conversationRow.dataset.id);
      });
      if (conversation && conversationList) {
        selectInboxConversation(conversation, conversationList, conversationRow);
      }
      return;
    }

    var teamRow = eventTarget.closest(".team-thread");
    if (teamRow && pageContent.contains(teamRow) && activePage === "team") {
      var teamList = teamRow.closest(".team-thread-list");
      var chat = $(".team-chat", pageContent);
      if (teamList && chat) selectTeamThread(Number(teamRow.dataset.id), teamList, chat, teamRow);
    }
  }, true);

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || event.isComposing || event.keyCode === 229 || !user) return;
    var handled = false;

    if (modalRoot.children.length) {
      modalRoot.replaceChildren();
      handled = true;
    } else if (workspace.classList.contains("navigation-open")) {
      workspace.classList.remove("navigation-open");
      $("#navigation-backdrop").hidden = true;
      handled = true;
    } else {
      var drawer = $(".details-drawer.is-open, [data-drawer-open=\"true\"]", workspace);
      var expandedCase = $(".case-management[open]", pageContent);
      if (drawer) {
        drawer.classList.remove("is-open");
        drawer.setAttribute("aria-hidden", "true");
        handled = true;
      } else if (expandedCase) {
        expandedCase.open = false;
        handled = true;
      } else if (activePage === "inbox" && activeConversationId) {
        goBackToConversationList(isMobileInboxView());
        handled = true;
      } else if (activePage === "team" && activeAgentId !== null) {
        goBackToTeamList(isMobileInboxView());
        handled = true;
      }
    }
    if (handled) { event.preventDefault(); event.stopPropagation(); }
  }, true);

  loginForm.addEventListener("submit", doLogin);
  $("#password-toggle").addEventListener("click", function () {
    var input = $("#login-password");
    var visible = input.type === "password";
    input.type = visible ? "text" : "password";
    this.textContent = visible ? "Hide" : "Show";
    this.setAttribute("aria-label", visible ? "Hide password" : "Show password");
    this.setAttribute("aria-pressed", String(visible));
  });
  $("#login-theme-toggle").addEventListener("click", function () {
    theme = theme === "dark" ? "light" : "dark";
    applyTheme();
  });
  nav.addEventListener("click", function (event) {
    if (event.target.closest && event.target.closest("[data-page]")) {
      workspace.classList.remove("navigation-open");
      $("#navigation-backdrop").hidden = true;
    }
  });
  $("#logout-button").addEventListener("click", function () {
    confirmAction("Sign out of this workspace?", "You will need your username and password to sign in again.", "Sign out", doLogout);
  });
  $("#refresh-button").addEventListener("click", function () {
    refreshCurrentPage(this);
  });
  $("#theme-toggle").addEventListener("click", function () {
    theme = theme === "dark" ? "light" : "dark";
    applyTheme();
  });
  $("#sidebar-toggle").addEventListener("click", function () {
    workspace.classList.toggle("navigation-open");
    $("#navigation-backdrop").hidden = !workspace.classList.contains("navigation-open");
  });
  $("#navigation-backdrop").addEventListener("click", function () {
    workspace.classList.remove("navigation-open");
    $("#navigation-backdrop").hidden = true;
  });
  window.addEventListener("hashchange", function () {
    if (!user) return;
    var page = String(location.hash || "").replace(/^#/, "");
    var pages = rolePages().map(function (entry) { return entry[0]; });
    if (pages.indexOf(page) >= 0 && page !== activePage) navigate(page, false);
  });
  window.addEventListener("popstate", function (event) {
    if (!user) return;
    var state = event.state || {};
    var pages = rolePages().map(function (entry) { return entry[0]; });
    if (activePage === "inbox" && isMobileInboxView()) {
      if (state.page === "inbox" && state.mobileConversationView && state.conversationId) {
        activeConversationId = String(state.conversationId);
        var layout = $(".inbox-layout", pageContent);
        if (layout) layout.classList.add("has-selection");
        loadConversation(activeConversationId);
        return;
      }
      clearConversationSelection();
      if (pages.indexOf(state.page) >= 0 && state.page !== "inbox") navigate(state.page, false);
      return;
    }
    if (activePage === "team" && isMobileInboxView()) {
      if (state.page === "team" && state.mobileTeamConversationView && state.agentId) {
        activeAgentId = Number(state.agentId);
        var teamLayout = $(".team-layout", pageContent);
        if (teamLayout) teamLayout.classList.add("has-selection");
        var threadList = $(".team-thread-list", pageContent);
        var teamChat = $(".team-chat", pageContent);
        if (threadList && teamChat) loadTeamThreads(threadList, teamChat);
        return;
      }
      activeAgentId = null;
      var activeTeamLayout = $(".team-layout", pageContent);
      if (activeTeamLayout) activeTeamLayout.classList.remove("has-selection");
      var activeTeamChat = $(".team-chat", pageContent);
      if (activeTeamChat) {
        activeTeamChat.dataset.agentId = "";
        activeTeamChat.replaceChildren(emptyState("Choose a team conversation", "Select a colleague to read and send a private message.", "chat"));
      }
      if (pages.indexOf(state.page) >= 0 && state.page !== "team") navigate(state.page, false);
      return;
    }
    if (pages.indexOf(state.page) >= 0 && state.page !== activePage) navigate(state.page, false);
  });
  window.addEventListener("keydown", function (event) {
    var target = event.target;
    var isEditable = !!(target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)));
    var hasCommand = event.ctrlKey || event.metaKey;

    if (modalRoot.children.length) return;

    if (event.key === "Enter" && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey && !event.isComposing && event.keyCode !== 229) {
      var composer = target && target.closest ? target.closest(".reply-composer, .team-composer") : null;
      var composerInput = composer && $("textarea", composer);
      var send = composer && $("button[type='submit']", composer);
      if (composer && composerInput === target) {
        if (!composerInput.disabled && send && !send.disabled && composerInput.value.trim()) {
          event.preventDefault();
          if (typeof composer.requestSubmit === "function") composer.requestSubmit(send);
          else composer.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        }
        return;
      }
    }

    if (isEditable) return;
    if (activePage === "inbox" && event.key === "/") {
      var search = $(".inbox-search", pageContent);
      if (search) {
        event.preventDefault();
        search.focus();
      }
    } else if (activePage === "inbox" && event.key === "?" && !hasCommand && !event.altKey) {
      event.preventDefault();
      showShortcutHelp();
    }
  }, true);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && token && activePage === "inbox") refreshInbox(false);
  });

  applyTheme();
  restoreSession();
})();