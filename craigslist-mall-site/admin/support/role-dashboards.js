(function () {
  "use strict";

  var API = "https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support";
  var SESSION_KEY = "cm_mall_support_admin_session";
  var dashboard = document.getElementById("dashboard");
  var shell = document.getElementById("support-owner-shell");
  var nav = document.getElementById("support-owner-nav");
  var deck = document.getElementById("support-owner-page-deck");
  var inboxPage = document.getElementById("support-owner-inbox-page");
  var ownerOverviewPage = document.getElementById("support-owner-dashboard-page");
  if (!dashboard || !shell || !nav || !deck || !inboxPage || !ownerOverviewPage) return;

  var originalOwnerNav = nav.innerHTML;
  var pages = {};
  var role = "";
  var currentPage = "";
  var currentUser = null;
  var authCheckBusy = false;
  var refreshTimer = null;
  var requestSequence = 0;
  var ownerInsights = null;
  var toast = null;
  var lastAnalytics = null;
  var lastAssignments = null;

  function node(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  }

  function actionButton(label, className, callback) {
    var element = node("button", className || "role-button", label);
    element.type = "button";
    if (callback) element.addEventListener("click", callback);
    return element;
  }

  function number(value) {
    var parsed = Number(value);
    return Number.isFinite(parsed) ? parsed.toLocaleString() : "—";
  }

  function duration(value) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return "—";
    var mins = Number(value);
    if (mins < 1) return "Under 1 min";
    if (mins < 60) return Math.round(mins) + " min";
    var hrs = Math.floor(mins / 60);
    var remainder = Math.round(mins % 60);
    return hrs + "h" + (remainder ? " " + remainder + "m" : "");
  }

  function dateLabel(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return "—";
    return date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  function api(path, options) {
    options = options || {};
    var headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    var token = "";
    try { token = sessionStorage.getItem(SESSION_KEY) || ""; } catch (_) {}
    if (token) headers["x-admin-session"] = token;
    return fetch(API + path, Object.assign({}, options, { headers: headers, cache: "no-store" })).then(function (response) {
      var renewed = response.headers.get("x-admin-session-renewed");
      if (renewed && token) {
        try {
          if (sessionStorage.getItem(SESSION_KEY) === token) sessionStorage.setItem(SESSION_KEY, renewed);
        } catch (_) {}
      }
      return response.text().then(function (raw) {
        var data = {};
        try { data = raw ? JSON.parse(raw) : {}; } catch (_) {}
        if (!response.ok) {
          var error = new Error(data.error || "The request could not be completed.");
          error.status = response.status;
          throw error;
        }
        return data;
      });
    });
  }

  function notice(message, tone) {
    if (!toast) {
      toast = node("div", "role-toast");
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.className = "role-toast visible " + (tone || "info");
    toast.textContent = message;
    window.clearTimeout(notice.timer);
    notice.timer = window.setTimeout(function () { toast.classList.remove("visible"); }, 3600);
  }

  function heading(title, description, eyebrow) {
    var header = node("header", "role-page-heading");
    var copy = node("div", "role-page-copy");
    copy.append(node("div", "role-eyebrow", eyebrow || "WORKSPACE"), node("h2", "", title), node("p", "", description));
    header.appendChild(copy);
    var status = node("div", "role-page-status");
    status.append(node("span", "role-live-dot"), node("span", "", "Live data"));
    header.appendChild(status);
    return header;
  }

  function createPage(key, id) {
    var page = node("section", "support-owner-page role-page hidden");
    page.id = id;
    pages[key] = page;
    deck.appendChild(page);
    return page;
  }

  function ensurePages() {
    if (pages.overview) return;
    createPage("overview", "cm-role-overview");
    createPage("assignments", "cm-role-assignments");
    createPage("followups", "cm-role-followups");
    createPage("activity", "cm-role-activity");
  }

  function panel(title, subtitle) {
    var section = node("section", "role-panel");
    var titleNode = node("div", "role-panel-heading");
    var copy = node("div", "");
    copy.append(node("h3", "", title));
    if (subtitle) copy.appendChild(node("p", "", subtitle));
    titleNode.appendChild(copy);
    section.appendChild(titleNode);
    return section;
  }

  function empty(title, description) {
    var section = node("div", "role-empty");
    section.append(node("strong", "", title), node("p", "", description));
    return section;
  }

  function metric(label, value, caption, tone) {
    var card = node("article", "role-metric " + (tone || ""));
    card.append(node("span", "role-metric-label", label), node("strong", "role-metric-value", value), node("small", "role-metric-caption", caption || ""));
    return card;
  }

  function renderMetrics(target, rows) {
    target.innerHTML = "";
    rows.forEach(function (row) {
      target.appendChild(metric(row.label, row.value, row.caption, row.tone));
    });
  }

  function setHeaderIdentity() {
    var title = document.querySelector("#dashboard .topbrand h1");
    var subtitle = document.querySelector("#dashboard .topbrand p");
    if (title) title.textContent = "CM Mall";
    if (subtitle) {
      subtitle.textContent = role === "owner"
        ? "Owner Control Center · Secure access"
        : role === "admin"
          ? "Operations Console · Team performance"
          : "Agent Workspace · Assigned customer care";
    }
    var identity = document.getElementById("support-admin-identity");
    if (identity && currentUser) identity.textContent = currentUser.displayName + " · " + role.charAt(0).toUpperCase() + role.slice(1);
  }

  function setRoleBadge() {
    var badge = document.getElementById("cm-role-access-tag");
    if (!badge) {
      badge = node("span", "cm-role-access-tag");
      badge.id = "cm-role-access-tag";
      var actions = document.querySelector("#dashboard .top-actions");
      var connection = document.getElementById("connection");
      if (actions && connection) actions.insertBefore(badge, connection.nextSibling);
    }
    if (!badge) return;
    badge.textContent = role === "owner" ? "OWNER" : role === "admin" ? "ADMINISTRATOR" : "AGENT";
    badge.className = "cm-role-access-tag " + role;
  }

  function buildNavigation(items, caption) {
    nav.innerHTML = "";
    nav.appendChild(node("div", "role-nav-brand", "CM"));
    nav.appendChild(node("div", "role-nav-caption", caption));
    items.forEach(function (item) {
      var button = actionButton("", "support-owner-nav-item role-nav-button");
      button.setAttribute("data-role-page", item.key);
      button.appendChild(node("span", "role-nav-glyph", item.glyph));
      button.appendChild(node("span", "role-nav-label", item.label));
      if (item.badge) {
        var count = node("span", "role-nav-count", "0");
        count.hidden = true;
        count.setAttribute("data-role-badge", item.badge);
        button.appendChild(count);
      }
      nav.appendChild(button);
    });
    var footer = node("div", "role-nav-footer");
    footer.append(node("span", "role-nav-footer-dot"), node("span", "", role === "admin" ? "Team operations access" : "Assigned work only"));
    nav.appendChild(footer);
  }

  function updateNavBadge(key, value) {
    var badge = nav.querySelector('[data-role-badge="' + key + '"]');
    if (!badge) return;
    var count = Math.max(0, Number(value) || 0);
    badge.textContent = count > 99 ? "99+" : String(count);
    badge.hidden = count === 0;
  }

  function showPage(key, writeHistory) {
    if (key !== "inbox" && !pages[key]) key = "overview";
    currentPage = key;
    Object.keys(pages).forEach(function (name) {
      pages[name].classList.toggle("hidden", name !== key);
    });
    inboxPage.classList.toggle("hidden", key !== "inbox");
    ownerOverviewPage.classList.toggle("hidden", role !== "owner");
    var ownerAgentPage = document.getElementById("support-owner-agent-page");
    var ownerAdminPage = document.getElementById("support-owner-admin-page");
    if (role !== "owner") {
      if (ownerAgentPage) ownerAgentPage.classList.add("hidden");
      if (ownerAdminPage) ownerAdminPage.classList.add("hidden");
    }
    Array.prototype.forEach.call(nav.querySelectorAll("[data-role-page]"), function (item) {
      var active = item.getAttribute("data-role-page") === key;
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    if (writeHistory !== false) {
      try { history.replaceState({ cmSupportPage: key }, "", location.pathname + location.search + "#workspace-" + key); } catch (_) {}
    }
    if (key === "overview") {
      if (role === "owner") loadOwnerInsights();
      else loadOverview();
    } else if (key === "assignments") loadAssignments();
    else if (key === "followups") loadFollowUps();
    else if (key === "activity") loadActivity();
  }

  function openInboxConversation(id) {
    if (!id) return;
    showPage("inbox", true);
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        var items = document.querySelectorAll("#list [data-conversation-id]");
        for (var i = 0; i < items.length; i += 1) {
          if (items[i].getAttribute("data-conversation-id") === String(id)) {
            var target = items[i].querySelector(".item-main") || items[i];
            target.click();
            return;
          }
        }
        notice("This customer is not in the current inbox filter. Refresh the inbox and try again.", "warning");
      });
    });
  }

  function actionRow(row, label) {
    var button = node("button", "role-action-row");
    button.type = "button";
    var copy = node("span", "role-action-copy");
    copy.append(node("strong", "", row.customerName || "Customer"), node("small", "", row.followUpNote || row.lastMessagePreview || row.customerUsername || row.assignedAdminName || "Open to review the customer context."));
    var meta = node("span", "role-action-meta", label || (row.priority === "high" ? "HIGH PRIORITY" : row.status || "OPEN"));
    button.append(copy, meta);
    button.addEventListener("click", function () { openInboxConversation(row.id); });
    return button;
  }

  function renderWorkload(target, data) {
    target.innerHTML = "";
    var rows = (data && data.admins ? data.admins : []).slice().sort(function (a, b) {
      return Number(b.assignedCount || 0) - Number(a.assignedCount || 0);
    });
    if (!rows.length) {
      target.appendChild(empty("No assigned work yet", "Team workload will appear after active conversations are assigned."));
      return;
    }
    var max = Math.max.apply(Math, rows.map(function (row) { return Number(row.assignedCount || 0); }).concat([1]));
    rows.forEach(function (row) {
      var item = node("div", "role-workload-row");
      var person = node("div", "role-workload-person");
      person.append(node("strong", "", row.name || "Support staff"), node("small", "", number(row.assignedCount) + " open conversations"));
      var track = node("div", "role-workload-track");
      var fill = node("span", "role-workload-fill");
      fill.style.width = Math.max(2, Number(row.assignedCount || 0) / max * 100) + "%";
      track.appendChild(fill);
      item.append(person, track);
      target.appendChild(item);
    });
  }

  function renderActivityInto(target, rows) {
    target.innerHTML = "";
    rows = Array.isArray(rows) ? rows : [];
    if (!rows.length) {
      target.appendChild(empty("No recent activity", "New support actions will appear here."));
      return;
    }
    rows.forEach(function (row) {
      var item = node("article", "role-activity-row");
      item.appendChild(node("span", "role-activity-marker"));
      var copy = node("div", "role-activity-copy");
      copy.append(node("strong", "", row.action || "Support action"), node("small", "", [row.adminName, row.customerName, row.details].filter(Boolean).join(" · ")));
      item.append(copy, node("time", "", dateLabel(row.createdAt)));
      target.appendChild(item);
    });
  }

  function renderOverview(data) {
    var page = pages.overview;
    if (!page) return;
    page.innerHTML = "";
    var admin = role === "admin";
    var analytics = data.analytics || {};
    var title = admin ? "Operations overview" : "My work";
    var description = admin
      ? "A live view of customer demand, queue pressure and team capacity."
      : "Your assigned customers, response priorities and next commitments.";
    page.appendChild(heading(title, description, admin ? "OPERATIONS CONTROL" : "PERSONAL SERVICE DESK"));

    var grid = node("section", "role-metric-grid");
    if (admin) {
      renderMetrics(grid, [
        { label: "Open conversations", value: number(analytics.open), caption: "Active customer requests", tone: "blue" },
        { label: "Unread messages", value: number(analytics.unread), caption: "Need team attention", tone: "violet" },
        { label: "High priority", value: number(analytics.highPriority), caption: "Escalation queue", tone: "amber" },
        { label: "Unassigned", value: number(analytics.unassigned), caption: "Awaiting an Agent", tone: "rose" },
        { label: "First reply average", value: duration(analytics.averageFirstReplyMinutes), caption: number(analytics.firstReplyCount) + " measured cases", tone: "teal" }
      ]);
    } else {
      renderMetrics(grid, [
        { label: "My open cases", value: number(analytics.open), caption: "Assigned to your account", tone: "green" },
        { label: "Unread", value: number(analytics.unread), caption: "Customer messages waiting", tone: "blue" },
        { label: "Priority cases", value: number(analytics.highPriority), caption: "High-priority conversations", tone: "amber" },
        { label: "Due follow-ups", value: number(analytics.dueFollowUps), caption: "Scheduled for now or earlier", tone: "rose" },
        { label: "First reply average", value: duration(analytics.averageFirstReplyMinutes), caption: number(analytics.firstReplyCount) + " measured cases", tone: "teal" }
      ]);
    }
    page.appendChild(grid);

    var columns = node("div", "role-overview-grid");
    var needs = panel(admin ? "Queue requiring attention" : "Your next actions", admin
      ? "Unassigned and high-priority customer requests."
      : "Only conversations assigned to your Agent account.");
    var needsBody = node("div", "role-panel-body");
    var needsRows;
    if (admin) {
      needsRows = (data.assignments && data.assignments.conversations || []).filter(function (row) {
        return row.priority === "high" || !row.assignedAdminId;
      }).sort(function (a, b) {
        return (a.priority === "high" ? 0 : 1) - (b.priority === "high" ? 0 : 1);
      });
    } else {
      needsRows = (data.conversations && data.conversations.conversations || []).filter(function (row) {
        return row.priority === "high" || Number(row.unreadForAdmin || 0) > 0;
      });
    }
    if (!needsRows.length) needsBody.appendChild(empty(admin ? "Queue is under control" : "No urgent items", admin
      ? "There are no unassigned or high-priority conversations at the moment."
      : "Your assigned queue has no unread or high-priority conversations."));
    else needsRows.slice(0, 7).forEach(function (row) {
      needsBody.appendChild(actionRow(row, row.priority === "high" ? "HIGH" : (!row.assignedAdminId ? "UNASSIGNED" : "UNREAD")));
    });
    needs.appendChild(needsBody);
    columns.appendChild(needs);

    if (admin) {
      var team = panel("Agent workload", "Open customer conversations currently assigned to each staff account.");
      var teamBody = node("div", "role-panel-body");
      renderWorkload(teamBody, data.assignments || {});
      team.appendChild(teamBody);
      columns.appendChild(team);
    } else {
      var personalQueue = panel("My open queue", "Recent customer conversations assigned to your account.");
      var queueBody = node("div", "role-panel-body");
      var queueRows = data.conversations && data.conversations.conversations || [];
      if (!queueRows.length) queueBody.appendChild(empty("Your queue is clear", "New assigned conversations will appear here."));
      else queueRows.slice(0, 7).forEach(function (row) { queueBody.appendChild(actionRow(row)); });
      personalQueue.appendChild(queueBody);
      columns.appendChild(personalQueue);
    }
    page.appendChild(columns);

    var footer = node("div", "role-overview-footer");
    footer.appendChild(node("span", "", "Updated from the live support service"));
    footer.appendChild(actionButton("Open customer inbox", "role-button primary", function () { showPage("inbox", true); }));
    if (!admin) {
      var contact = document.getElementById("support-team-chat-button");
      if (contact) footer.appendChild(actionButton("Contact Owner", "role-button quiet", function () { contact.click(); }));
    } else {
      footer.appendChild(actionButton("Manage workload", "role-button quiet", function () { showPage("assignments", true); }));
    }
    page.appendChild(footer);
  }

  function loadOverview() {
    if (!role || role === "owner" || currentPage !== "overview") return;
    var sequence = ++requestSequence;
    var tasks = [api("/admin/analytics"), api("/admin/activity?limit=12")];
    if (role === "admin") tasks.push(api("/admin/assignments"));
    else tasks.push(api("/admin/conversations?status=open&limit=40"));
    Promise.all(tasks).then(function (result) {
      if (sequence !== requestSequence || dashboard.dataset.supportRole !== role) return;
      lastAnalytics = result[0];
      renderOverview({
        analytics: result[0],
        activity: result[1],
        assignments: role === "admin" ? result[2] : null,
        conversations: role === "agent" ? result[2] : null
      });
      updateNavBadge("unread", result[0].unread);
    }).catch(function (error) {
      if (sequence !== requestSequence) return;
      pages.overview.innerHTML = "";
      pages.overview.appendChild(heading(role === "admin" ? "Operations overview" : "My work", "Live data could not be loaded.", "WORKSPACE"));
      pages.overview.appendChild(empty("Workspace temporarily unavailable", error.message || "Refresh the page and try again."));
    });
  }

  function renderAssignments(data) {
    var page = pages.assignments;
    page.innerHTML = "";
    page.appendChild(heading("Team allocation", "Assign open customer requests and maintain a balanced Agent workload.", "TEAM OPERATIONS"));
    var rows = Array.isArray(data.conversations) ? data.conversations : [];
    var card = panel("Active customer queue", number(rows.length) + " open · " + number(data.unassignedCount) + " unassigned");
    var body = node("div", "role-panel-body");
    var search = node("input", "role-search");
    search.type = "search";
    search.placeholder = "Search customer or assigned Agent";
    search.setAttribute("aria-label", "Search team allocations");
    body.appendChild(search);
    var list = node("div", "role-assignment-list");
    body.appendChild(list);
    function drawRows() {
      list.innerHTML = "";
      var query = search.value.trim().toLowerCase();
      var filtered = rows.filter(function (row) {
        return !query || [row.customerName, row.customerUsername, row.assignedAdminName].join(" ").toLowerCase().indexOf(query) !== -1;
      });
      if (!filtered.length) {
        list.appendChild(empty("No matching customer requests", "Try another customer name or Agent."));
        return;
      }
      filtered.forEach(function (row) {
        var item = node("article", "role-assignment-row");
        var copy = node("div", "role-assignment-customer");
        copy.append(node("strong", "", row.customerName || "Customer"), node("small", "", (row.customerUsername || "No username") + " · " + dateLabel(row.lastMessageAt)));
        var priority = node("span", "role-priority " + (row.priority || "medium"), (row.priority || "medium").toUpperCase());
        var select = node("select", "role-assignment-select");
        select.setAttribute("aria-label", "Assign " + (row.customerName || "conversation"));
        var none = node("option", "", "Unassigned");
        none.value = "";
        select.appendChild(none);
        (data.admins || []).forEach(function (person) {
          var option = node("option", "", person.name || "Support staff");
          option.value = String(person.id);
          select.appendChild(option);
        });
        if (row.assignedAdminId && !Array.prototype.some.call(select.options, function (option) { return option.value === String(row.assignedAdminId); })) {
          var existing = node("option", "", row.assignedAdminName || "Current assignee");
          existing.value = String(row.assignedAdminId);
          select.appendChild(existing);
        }
        select.value = row.assignedAdminId ? String(row.assignedAdminId) : "";
        select.addEventListener("change", function () {
          select.disabled = true;
          api("/admin/conversations/" + encodeURIComponent(row.id) + "/assignment", {
            method: "PATCH",
            body: JSON.stringify({ adminId: select.value ? Number(select.value) : null })
          }).then(function () {
            notice("Customer assignment saved.", "success");
            loadAssignments();
          }).catch(function (error) {
            notice(error.message, "warning");
            select.disabled = false;
          });
        });
        item.append(copy, priority, select, actionButton("Open", "role-button quiet", function () { openInboxConversation(row.id); }));
        list.appendChild(item);
      });
    }
    search.addEventListener("input", drawRows);
    drawRows();
    card.appendChild(body);
    page.appendChild(card);
  }

  function loadAssignments() {
    if (role !== "admin" || currentPage !== "assignments") return;
    api("/admin/assignments").then(function (data) {
      lastAssignments = data;
      renderAssignments(data);
    }).catch(function (error) {
      pages.assignments.innerHTML = "";
      pages.assignments.appendChild(heading("Team allocation", "Assignment data could not be loaded.", "TEAM OPERATIONS"));
      pages.assignments.appendChild(empty("Unable to load assignments", error.message));
    });
  }

  function renderFollowUps(data) {
    var page = pages.followups;
    page.innerHTML = "";
    page.appendChild(heading("Follow-up schedule", "Customer commitments ordered by the next scheduled action.", role === "admin" ? "CUSTOMER OPERATIONS" : "MY CUSTOMER COMMITMENTS"));
    var rows = Array.isArray(data.followUps) ? data.followUps : [];
    updateNavBadge("followups", rows.length);
    var card = panel("Scheduled follow-ups", number(rows.length) + " active reminders");
    var list = node("div", "role-followup-list");
    if (!rows.length) list.appendChild(empty("No follow-ups scheduled", "Scheduled customer reminders will appear here."));
    rows.forEach(function (row) {
      var item = node("article", "role-followup-row");
      var copy = node("div", "role-followup-copy");
      copy.append(node("strong", "", row.customerName || "Customer"), node("small", "", row.followUpNote || row.customerUsername || "No note supplied"));
      var time = node("div", "role-followup-time");
      var due = new Date(row.followUpAt).getTime() <= Date.now();
      time.append(node("strong", "", dateLabel(row.followUpAt)), node("small", due ? "is-due" : "", due ? "Due now" : "Upcoming"));
      item.append(copy, time, actionButton("Open", "role-button quiet", function () { openInboxConversation(row.id); }));
      list.appendChild(item);
    });
    card.appendChild(list);
    page.appendChild(card);
  }

  function loadFollowUps() {
    if (!role || role === "owner" || currentPage !== "followups") return;
    api("/admin/follow-ups").then(renderFollowUps).catch(function (error) {
      pages.followups.innerHTML = "";
      pages.followups.appendChild(heading("Follow-up schedule", "Reminder data could not be loaded.", "CUSTOMER CARE"));
      pages.followups.appendChild(empty("Unable to load follow-ups", error.message));
    });
  }

  function renderActivity(data) {
    var page = pages.activity;
    page.innerHTML = "";
    page.appendChild(heading(role === "admin" ? "Activity stream" : "My activity", "Recent support actions recorded within your account scope.", "AUDIT & ACTIVITY"));
    var rows = Array.isArray(data.activities) ? data.activities : [];
    var card = panel("Recent actions", number(rows.length) + " records");
    var list = node("div", "role-activity-list");
    renderActivityInto(list, rows);
    card.appendChild(list);
    page.appendChild(card);
  }

  function loadActivity() {
    if (!role || role === "owner" || currentPage !== "activity") return;
    api("/admin/activity?limit=80").then(renderActivity).catch(function (error) {
      pages.activity.innerHTML = "";
      pages.activity.appendChild(heading("Activity", "Activity data could not be loaded.", "AUDIT & ACTIVITY"));
      pages.activity.appendChild(empty("Unable to load activity", error.message));
    });
  }

  function renderOwnerRecent(target, rows) {
    target.innerHTML = "";
    rows = Array.isArray(rows) ? rows.slice(0, 8) : [];
    if (!rows.length) {
      target.appendChild(empty("No recent conversations", "New customer activity will appear here when a customer starts a conversation."));
      return;
    }
    rows.forEach(function (row) {
      var item = node("button", "owner-recent-row");
      item.type = "button";
      item.setAttribute("data-overview-conversation-id", String(row.id || ""));
      var copy = node("span", "owner-recent-copy");
      copy.append(node("strong", "", row.customerName || "Customer"), node("small", "", row.customerUsername ? "@" + String(row.customerUsername).replace(/^@/, "") : (row.lastMessagePreview || "No message preview")));
      var status = node("span", "owner-recent-status " + (row.status === "closed" ? "closed" : "open"), row.status === "closed" ? "CLOSED" : "OPEN");
      item.append(copy, status);
      if (!row.id) item.disabled = true;
      target.appendChild(item);
    });
  }

  function renderOwnerShortcuts(target) {
    target.innerHTML = "";
    [
      { page: "inbox", code: "01", title: "Customer Inbox", subtitle: "Review conversations and customer details" },
      { page: "agent-messages", code: "02", title: "Agent Messages", subtitle: "Private team communication" },
      { page: "manage-admins", code: "03", title: "Access & Team", subtitle: "Create accounts and control access" }
    ].forEach(function (entry) {
      var button = node("button", "owner-command-shortcut");
      button.type = "button";
      button.setAttribute("data-overview-page", entry.page);
      button.append(node("span", "owner-shortcut-code", entry.code));
      var copy = node("span", "owner-shortcut-copy");
      copy.append(node("strong", "", entry.title), node("small", "", entry.subtitle));
      button.append(copy, node("span", "owner-shortcut-arrow", "›"));
      target.appendChild(button);
    });
  }

  function mountOwnerInsights() {
    if (ownerInsights) return;
    ownerInsights = node("section", "owner-executive-insights");
    var head = node("header", "owner-command-header");
    var copy = node("div", "");
    copy.append(node("div", "role-eyebrow", "OWNER CONTROL CENTER"));
    copy.append(node("h3", "", "Operations overview"));
    copy.append(node("p", "", "A live view of customer conversations, service quality, response workload and team activity."));
    var updated = node("span", "owner-command-updated", "Syncing live data");
    head.append(copy, updated);
    var primaryMetrics = node("div", "owner-command-kpis");
    var serviceMetrics = node("div", "owner-command-signals");
    var columns = node("div", "owner-command-grid");
    var team = panel("Team capacity", "Open conversations currently assigned across the support team.");
    var teamBody = node("div", "role-panel-body owner-command-team");
    team.appendChild(teamBody);
    var attention = panel("Service attention", "Signals that may need an Owner decision.");
    var attentionBody = node("div", "role-panel-body owner-command-attention");
    attention.appendChild(attentionBody);
    var activity = panel("Operational activity", "Recent actions across customer support.");
    var activityBody = node("div", "role-activity-list owner-command-activity");
    activity.appendChild(activityBody);
    var recent = panel("Recent customer conversations", "Open a conversation directly from the global queue.");
    var recentBody = node("div", "role-panel-body owner-command-recent");
    recent.appendChild(recentBody);
    columns.append(team, attention, activity, recent);
    var shortcuts = panel("Command shortcuts", "Direct access to the Owner's main control surfaces.");
    var shortcutsBody = node("div", "owner-command-shortcuts");
    renderOwnerShortcuts(shortcutsBody);
    shortcuts.appendChild(shortcutsBody);
    ownerInsights.append(head, primaryMetrics, serviceMetrics, columns, shortcuts);
    // Keep one Owner overview: remove the older static summary before rendering live insights.
    ownerOverviewPage.replaceChildren();
    ownerOverviewPage.appendChild(ownerInsights);
    ownerInsights._primary = primaryMetrics;
    ownerInsights._signals = serviceMetrics;
    ownerInsights._team = teamBody;
    ownerInsights._attention = attentionBody;
    ownerInsights._activity = activityBody;
    ownerInsights._recent = recentBody;
    ownerInsights._updated = updated;
  }

  function loadOwnerInsights() {
    if (role !== "owner") return;
    mountOwnerInsights();
    var sequence = ++requestSequence;
    Promise.all([
      api("/admin/analytics"),
      api("/admin/assignments"),
      api("/admin/activity?limit=12"),
      api("/admin/conversations?status=all&limit=100")
    ]).then(function (result) {
      if (sequence !== requestSequence || role !== "owner") return;
      var analytics = result[0] || {};
      var assignments = result[1] || {};
      var activity = result[2] || {};
      var conversations = result[3] || {};
      var stats = conversations.stats || {};
      renderMetrics(ownerInsights._primary, [
        { label: "Conversations", value: number(stats.all), caption: "All retained customer records", tone: "blue" },
        { label: "Unread", value: number(stats.unread), caption: "Awaiting a support response", tone: "violet" },
        { label: "Open", value: number(stats.open), caption: "Currently in progress", tone: "teal" },
        { label: "Online", value: number(stats.online), caption: "Customers currently active", tone: "green" },
        { label: "Closed", value: number(stats.closed), caption: "Resolved conversations", tone: "gold" }
      ]);
      renderMetrics(ownerInsights._signals, [
        { label: "Average first reply", value: duration(analytics.averageFirstReplyMinutes), caption: number(analytics.firstReplyCount) + " measured cases", tone: "gold" },
        { label: "High-priority cases", value: number(analytics.highPriority), caption: "Across active conversations", tone: "amber" },
        { label: "Unassigned queue", value: number(analytics.unassigned), caption: "Waiting for an Agent", tone: "rose" },
        { label: "Follow-ups due", value: number(analytics.dueFollowUps), caption: number(analytics.upcomingFollowUps) + " upcoming", tone: "violet" }
      ]);
      renderWorkload(ownerInsights._team, assignments);
      renderActivityInto(ownerInsights._activity, activity.activities || []);
      renderOwnerRecent(ownerInsights._recent, conversations.conversations || []);
      ownerInsights._attention.innerHTML = "";
      [
        { label: "Unassigned conversations", value: analytics.unassigned },
        { label: "High-priority cases", value: analytics.highPriority },
        { label: "Follow-ups due now", value: analytics.dueFollowUps }
      ].forEach(function (item) {
        var row = node("div", "owner-attention-row");
        row.append(node("strong", "", item.label), node("span", "", number(item.value)));
        ownerInsights._attention.appendChild(row);
      });
      ownerInsights._updated.textContent = "Updated " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      ownerInsights.classList.remove("is-error");
    }).catch(function (error) {
      ownerInsights.classList.add("is-error");
      ownerInsights._team.replaceChildren(empty("Live insights unavailable", error.message));
      ownerInsights._updated.textContent = "Live data unavailable";
    });
  }

  function restoreOwnerWorkspace() {
    dashboard.classList.remove("role-admin-shell", "role-agent-shell");
    nav.innerHTML = originalOwnerNav;
    nav.style.display = "flex";
    var ownerRoute = String(location.hash || "").replace(/^#/, "");
    currentPage = ["dashboard", "inbox", "agent-messages", "manage-admins"].indexOf(ownerRoute) >= 0 ? ownerRoute : "dashboard";
    ownerOverviewPage.classList.toggle("hidden", currentPage !== "dashboard");
    inboxPage.classList.toggle("hidden", currentPage !== "inbox");
    var ownerAgentPage = document.getElementById("support-owner-agent-page");
    var ownerAdminPage = document.getElementById("support-owner-admin-page");
    if (ownerAgentPage) ownerAgentPage.classList.toggle("hidden", currentPage !== "agent-messages");
    if (ownerAdminPage) ownerAdminPage.classList.toggle("hidden", currentPage !== "manage-admins");
    Object.keys(pages).forEach(function (key) { pages[key].classList.add("hidden"); });
    var subtitle = document.querySelector("#dashboard .topbrand p");
    if (subtitle) subtitle.textContent = "Owner Command Center · Executive oversight";
    if (ownerInsights) ownerInsights.classList.remove("hidden");
    setRoleBadge();
    loadOwnerInsights();
  }

  function mountStaffWorkspace(user, currentRole) {
    ensurePages();
    role = currentRole;
    currentUser = user;
    dashboard.classList.remove("owner-dashboard", "role-admin-shell", "role-agent-shell");
    dashboard.classList.add(currentRole === "admin" ? "role-admin-shell" : "role-agent-shell");
    var isAdmin = currentRole === "admin";
    buildNavigation(isAdmin ? [
      { key: "overview", label: "Operations overview", glyph: "OV" },
      { key: "inbox", label: "Customer inbox", glyph: "IN", badge: "unread" },
      { key: "assignments", label: "Team allocation", glyph: "TA" },
      { key: "followups", label: "Follow-ups", glyph: "FU", badge: "followups" },
      { key: "activity", label: "Activity stream", glyph: "AC" }
    ] : [
      { key: "overview", label: "My work", glyph: "MW" },
      { key: "inbox", label: "My inbox", glyph: "IN", badge: "unread" },
      { key: "followups", label: "My follow-ups", glyph: "FU", badge: "followups" },
      { key: "activity", label: "My activity", glyph: "AC" }
    ], isAdmin ? "OPERATIONS" : "MY WORK");
    setHeaderIdentity();
    setRoleBadge();
    var teamButton = document.getElementById("support-team-chat-button");
    if (teamButton) {
      var label = teamButton.querySelector("span");
      if (label) label.textContent = isAdmin ? "Team Messages" : "Contact Owner";
      teamButton.classList.toggle("role-team-contact", !isAdmin);
    }
    var page = String(location.hash || "").replace(/^#workspace-/, "").replace(/^#/, "");
    if (!pages[page] && page !== "inbox") page = "overview";
    showPage(page, false);
  }

  function verifyAndRender() {
    var nextRole = dashboard.dataset.supportRole || "";
    if (nextRole !== "owner" && nextRole !== "admin" && nextRole !== "agent") {
      if (role) {
        role = "";
        currentUser = null;
        requestSequence += 1;
        dashboard.classList.remove("role-admin-shell", "role-agent-shell");
        nav.innerHTML = originalOwnerNav;
      }
      return;
    }
    if (authCheckBusy) return;
    authCheckBusy = true;
    api("/admin/me").then(function (data) {
      if (dashboard.dataset.supportRole !== nextRole) return;
      var user = data.user || null;
      if (!user || user.role !== nextRole) return;
      var changed = role !== nextRole || !currentUser || currentUser.username !== user.username;
      role = nextRole;
      currentUser = user;
      if (nextRole === "owner") {
        if (changed) currentPage = "dashboard";
        dashboard.classList.remove("role-admin-shell", "role-agent-shell");
        setHeaderIdentity();
        restoreOwnerWorkspace();
      } else if (changed || !dashboard.classList.contains(nextRole === "admin" ? "role-admin-shell" : "role-agent-shell")) {
        mountStaffWorkspace(user, nextRole);
      } else {
        setHeaderIdentity();
      }
    }).catch(function (error) {
      if (error.status === 401) {
        role = "";
        currentUser = null;
        dashboard.classList.remove("role-admin-shell", "role-agent-shell");
      } else {
        console.error("CM Mall role workspace could not verify the active session:", error);
      }
    }).finally(function () {
      authCheckBusy = false;
    });
  }

  function installStyles() {
    if (document.getElementById("cm-role-dashboard-system")) return;
    var style = node("style");
    style.id = "cm-role-dashboard-system";
    style.textContent = [
      ".role-page{display:flex!important;flex-direction:column;gap:17px;min-width:0;min-height:0;padding:5px 3px 18px;overflow:auto;color:var(--role-text)}",
      ".role-page-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;padding:3px 2px 15px;border-bottom:1px solid var(--role-line)}",
      ".role-page-heading h2{margin:6px 0 0;color:var(--role-text);font-size:clamp(22px,2.15vw,30px);font-weight:790;letter-spacing:-.9px}",
      ".role-page-heading p{margin:7px 0 0;color:var(--role-muted);font-size:11px;line-height:1.65}",
      ".role-eyebrow{color:var(--role-accent);font-size:9px;font-weight:850;letter-spacing:1.5px}",
      ".role-page-status{display:flex;align-items:center;gap:8px;flex:0 0 auto;color:var(--role-muted);font-size:9px}",
      ".role-live-dot,.role-nav-footer-dot{width:7px;height:7px;border-radius:50%;background:#30b77e;box-shadow:0 0 0 4px rgba(48,183,126,.12)}",
      ".role-metric-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}",
      ".role-metric{display:flex;flex-direction:column;gap:7px;min-width:0;padding:16px 16px 14px;border:1px solid var(--role-line);border-radius:12px;background:var(--role-card);box-shadow:var(--role-shadow)}",
      ".role-metric-label{overflow:hidden;color:var(--role-muted);font-size:9px;font-weight:780;text-overflow:ellipsis;white-space:nowrap}",
      ".role-metric-value{overflow:hidden;color:var(--role-text);font-size:clamp(21px,2.2vw,29px);font-weight:830;letter-spacing:-1px;font-variant-numeric:tabular-nums;text-overflow:ellipsis}",
      ".role-metric-caption{color:var(--role-muted);font-size:8px;line-height:1.5}",
      ".role-metric.blue{border-top:2px solid #4b83d5}.role-metric.violet{border-top:2px solid #8a79de}.role-metric.amber{border-top:2px solid #d4a150}.role-metric.rose{border-top:2px solid #cf7180}.role-metric.teal,.role-metric.green{border-top:2px solid #419a82}.role-metric.gold{border-top:2px solid #bca474}",
      ".role-overview-grid{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(300px,.88fr);gap:13px;min-width:0}",
      ".role-panel{min-width:0;overflow:hidden;border:1px solid var(--role-line);border-radius:13px;background:var(--role-card);box-shadow:var(--role-shadow)}",
      ".role-panel-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 17px;border-bottom:1px solid var(--role-line)}",
      ".role-panel-heading h3{margin:0;color:var(--role-text);font-size:12px;font-weight:820;letter-spacing:-.1px}",
      ".role-panel-heading p{margin:4px 0 0;color:var(--role-muted);font-size:9px;line-height:1.5}",
      ".role-panel-body{display:flex;flex-direction:column;gap:9px;min-width:0;padding:13px 15px 15px}",
      ".role-empty{padding:23px 12px;color:var(--role-muted);text-align:center}.role-empty strong{display:block;color:var(--role-text);font-size:10px}.role-empty p{max-width:330px;margin:6px auto 0;font-size:9px;line-height:1.65}",
      ".role-action-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:10px 11px;border:1px solid var(--role-line);border-radius:9px;background:var(--role-row);color:var(--role-text);text-align:left;cursor:pointer}",
      ".role-action-row:hover{border-color:var(--role-accent);background:var(--role-hover)}.role-action-copy{display:flex;flex-direction:column;gap:4px;min-width:0}.role-action-copy strong{overflow:hidden;font-size:10px;text-overflow:ellipsis;white-space:nowrap}.role-action-copy small{overflow:hidden;color:var(--role-muted);font-size:8px;text-overflow:ellipsis;white-space:nowrap}.role-action-meta{flex:0 0 auto;color:var(--role-muted);font-size:8px;font-weight:850;letter-spacing:.5px}",
      ".role-workload-list{display:flex;flex-direction:column;gap:13px}.role-workload-row{display:grid;grid-template-columns:minmax(110px,145px) minmax(60px,1fr);align-items:center;gap:13px}.role-workload-person{display:flex;flex-direction:column;gap:3px;min-width:0}.role-workload-person strong{overflow:hidden;color:var(--role-text);font-size:9px;text-overflow:ellipsis;white-space:nowrap}.role-workload-person small{color:var(--role-muted);font-size:8px}.role-workload-track{height:7px;overflow:hidden;border-radius:99px;background:var(--role-track)}.role-workload-fill{display:block;height:100%;min-width:2px;border-radius:99px;background:var(--role-accent)}",
      ".role-overview-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;color:var(--role-muted);font-size:9px}",
      ".role-button{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:8px 12px;border:1px solid var(--role-line);border-radius:8px;background:var(--role-card);color:var(--role-text);font-size:9px;font-weight:780;cursor:pointer}.role-button:hover{border-color:var(--role-accent);background:var(--role-hover)}.role-button.primary{border-color:var(--role-accent);background:var(--role-accent);color:#fff}.role-button.primary:hover{filter:brightness(1.07)}",
      ".role-assignment-list,.role-followup-list,.role-activity-list{display:flex;flex-direction:column;gap:8px;min-width:0}",
      ".role-search{width:min(360px,100%);height:37px;padding:0 11px;border:1px solid var(--role-line);border-radius:8px;background:var(--role-input);color:var(--role-text);font-size:10px;outline:none}",
      ".role-assignment-row{display:grid;grid-template-columns:minmax(145px,1fr) auto minmax(125px,185px) auto;align-items:center;gap:9px;padding:10px 11px;border:1px solid var(--role-line);border-radius:9px;background:var(--role-row)}",
      ".role-assignment-customer{display:flex;flex-direction:column;gap:4px;min-width:0}.role-assignment-customer strong{overflow:hidden;color:var(--role-text);font-size:9px;text-overflow:ellipsis;white-space:nowrap}.role-assignment-customer small{color:var(--role-muted);font-size:8px}",
      ".role-priority{padding:5px 7px;border-radius:6px;font-size:7px;font-weight:900;letter-spacing:.5px}.role-priority.high{background:rgba(207,113,128,.14);color:#d77a88}.role-priority.medium{background:rgba(212,161,80,.14);color:#c8923e}.role-priority.low{background:rgba(65,154,130,.14);color:#419a82}",
      ".role-assignment-select{min-width:0;height:33px;padding:0 8px;border:1px solid var(--role-line);border-radius:7px;background:var(--role-input);color:var(--role-text);font-size:8px}",
      ".role-followup-row,.role-activity-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(145px,auto) auto;align-items:center;gap:11px;padding:11px;border:1px solid var(--role-line);border-radius:9px;background:var(--role-row)}",
      ".role-followup-copy,.role-activity-copy{display:flex;flex-direction:column;gap:4px;min-width:0}.role-followup-copy strong,.role-activity-copy strong{overflow:hidden;color:var(--role-text);font-size:9px;text-overflow:ellipsis;white-space:nowrap}.role-followup-copy small,.role-activity-copy small{overflow:hidden;color:var(--role-muted);font-size:8px;text-overflow:ellipsis;white-space:nowrap}",
      ".role-followup-time{display:flex;flex-direction:column;gap:4px;color:var(--role-text);font-size:8px}.role-followup-time small{color:var(--role-muted)}.role-followup-time small.is-due{color:#d56f7f;font-weight:850}",
      ".role-activity-row{grid-template-columns:7px minmax(0,1fr) minmax(115px,auto)}.role-activity-marker{width:6px;height:6px;border-radius:50%;background:var(--role-accent)}.role-activity-row time{color:var(--role-muted);font-size:8px;white-space:nowrap}",
      ".role-nav-brand{display:grid;place-items:center;width:39px;height:39px;margin:3px 0 22px;border:1px solid var(--role-line);border-radius:11px;background:var(--role-brand);color:#fff;font-size:12px;font-weight:950;letter-spacing:-.5px}",
      ".role-nav-caption{padding:0 10px 8px;color:var(--role-muted);font-size:8px;font-weight:900;letter-spacing:1.25px}",
      ".role-nav-button{justify-content:flex-start!important;gap:9px!important;min-height:42px!important;margin:2px 0;padding:8px 10px!important;border:1px solid transparent!important;border-radius:8px!important;background:transparent!important;color:var(--role-muted)!important;text-align:left!important}",
      ".role-nav-button.active{border-color:var(--role-line)!important;background:var(--role-active)!important;color:var(--role-text)!important;box-shadow:none!important}.role-nav-button:hover{background:var(--role-hover)!important;color:var(--role-text)!important}.role-nav-button:focus-visible,.role-button:focus-visible,.role-action-row:focus-visible,.role-search:focus-visible,.role-assignment-select:focus-visible,.owner-command-shortcut:focus-visible,.owner-recent-row:focus-visible{outline:2px solid var(--role-accent)!important;outline-offset:2px!important}",
      ".role-nav-glyph{display:grid;place-items:center;width:26px;height:26px;flex:0 0 26px;border:1px solid var(--role-line);border-radius:7px;background:var(--role-row);color:var(--role-accent);font-size:7px;font-weight:950;letter-spacing:.1px}",
      ".role-nav-label{min-width:0;flex:1;font-size:9px;font-weight:780}.role-nav-count{display:grid;place-items:center;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:var(--role-accent);color:#fff;font-size:8px;font-weight:900}.role-nav-count[hidden]{display:none!important}",
      ".role-nav-footer{display:flex;align-items:center;gap:8px;margin-top:auto;padding:12px 9px 4px;border-top:1px solid var(--role-line);color:var(--role-muted);font-size:8px}",
      ".cm-role-access-tag{display:inline-flex;align-items:center;min-height:24px;padding:5px 8px;border:1px solid var(--role-line);border-radius:7px;background:var(--role-card);color:var(--role-accent);font-size:8px;font-weight:900;letter-spacing:.55px}.role-toast{position:fixed;top:16px;right:18px;z-index:11000;max-width:min(380px,calc(100vw - 32px));padding:11px 14px;border:1px solid var(--role-line);border-radius:9px;background:var(--role-card);color:var(--role-text);font-size:10px;opacity:0;transform:translateY(-8px);pointer-events:none;transition:opacity .18s ease,transform .18s ease;box-shadow:0 14px 38px rgba(0,0,0,.17)}.role-toast.visible{opacity:1;transform:translateY(0)}.role-toast.success{border-color:#419a82}.role-toast.warning{border-color:#cf7180}",
      ".owner-executive-insights{display:flex;flex-direction:column;gap:13px;margin-top:4px;color:#e9edf3}.owner-command-header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;padding:3px 1px 14px;border-bottom:1px solid #344153}.owner-command-header h3{margin:5px 0 0;color:#f4f1e9;font-size:27px;font-weight:820;letter-spacing:-.9px}.owner-command-header p{margin:6px 0 0;color:#9aa8b9;font-size:10px;line-height:1.6}.owner-command-updated{flex:0 0 auto;color:#a9b4c2;font-size:9px}.owner-command-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}.owner-command-signals{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}.owner-command-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:11px}.owner-executive-insights .role-panel{border-color:#344153;background:#151f2d;box-shadow:none}.owner-executive-insights .role-panel-heading{border-color:#344153}.owner-executive-insights .role-panel-heading h3{color:#eff2f5}.owner-executive-insights .role-panel-heading p,.owner-executive-insights .role-metric-label,.owner-executive-insights .role-metric-caption{color:#9aa8b9}.owner-executive-insights .role-metric{border-color:#344153;background:#1a2635;box-shadow:none}.owner-executive-insights .role-metric-value{color:#f4f0e7}.owner-executive-insights .role-workload-track{background:#334050}.owner-executive-insights .role-workload-fill{background:#bda982}.owner-executive-insights .role-activity-row,.owner-executive-insights .owner-attention-row,.owner-executive-insights .owner-recent-row{border-color:#344153;background:#1a2635}.owner-executive-insights .role-activity-copy strong,.owner-executive-insights .owner-recent-copy strong{color:#ecf0f4}.owner-executive-insights .role-activity-copy small,.owner-executive-insights .role-activity-row time,.owner-executive-insights .owner-recent-copy small{color:#9aa8b9}.owner-command-shortcuts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:12px}.owner-command-shortcut{display:flex;align-items:center;gap:10px;min-width:0;padding:11px;border:1px solid #344153;border-radius:9px;background:#1a2635;color:#e9edf3;text-align:left;cursor:pointer}.owner-command-shortcut:hover,.owner-recent-row:hover{border-color:#bda982;background:#253243}.owner-shortcut-code{display:grid;place-items:center;width:29px;height:29px;flex:0 0 29px;border:1px solid #594e3d;border-radius:7px;color:#c4b28c;font-size:8px;font-weight:900}.owner-shortcut-copy{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.owner-shortcut-copy strong{font-size:9px}.owner-shortcut-copy small{color:#9aa8b9;font-size:8px;line-height:1.4}.owner-shortcut-arrow{color:#c4b28c;font-size:19px}.owner-recent-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:10px 11px;border:1px solid #344153;border-radius:8px;background:#1a2635;color:#e9edf3;text-align:left;cursor:pointer}.owner-recent-copy{display:flex;flex-direction:column;gap:4px;min-width:0}.owner-recent-copy strong{overflow:hidden;font-size:9px;text-overflow:ellipsis;white-space:nowrap}.owner-recent-copy small{overflow:hidden;color:#9aa8b9;font-size:8px;text-overflow:ellipsis;white-space:nowrap}.owner-recent-status{flex:0 0 auto;font-size:7px;font-weight:900;letter-spacing:.6px}.owner-recent-status.open{color:#64be9b}.owner-recent-status.closed{color:#9aa8b9}.owner-attention-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 11px;border:1px solid #344153;border-radius:8px;background:#1a2635;color:#e9edf3;font-size:9px}.owner-attention-row span{font-size:15px;font-weight:850;font-variant-numeric:tabular-nums}.owner-executive-insights .owner-executive-grid{display:none}#dashboard.owner-dashboard .owner-overview-header,#dashboard.owner-dashboard .owner-overview-kpis,#dashboard.owner-dashboard .owner-overview-grid{display:none!important}",
      ".owner-attention-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 11px;border:1px solid var(--role-line);border-radius:8px;background:var(--role-row);color:var(--role-text);font-size:9px}.owner-attention-row span{font-size:15px;font-weight:850;font-variant-numeric:tabular-nums}",
      "#dashboard.owner-dashboard{--role-text:#e9edf3;--role-muted:#9aa8b9;--role-line:#344153;--role-card:#151f2d;--role-row:#1a2635;--role-input:#0e1722;--role-hover:#253243;--role-active:#293444;--role-track:#334050;--role-accent:#bda982;--role-brand:#75664c;--role-shadow:none;background:#0f1722!important;color:#e9edf3!important}",
      "#dashboard.owner-dashboard #support-owner-shell{grid-template-columns:250px minmax(0,1fr)!important;gap:15px!important}",
      "#dashboard.owner-dashboard #support-owner-nav{padding:16px!important;border:1px solid #344153!important;border-radius:14px!important;background:#111b28!important}",
      "#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-heading{color:#9aa8b9!important;letter-spacing:1.4px}",
      "#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-item{min-height:43px!important;border:1px solid transparent!important;border-radius:8px!important;color:#aeb8c6!important}",
      "#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-item.active{border-color:#655b49!important;background:#2a2b2a!important;color:#f0e8d9!important}",
      "#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-item svg{stroke:#bda982!important}",
      "#dashboard.owner-dashboard .owner-overview-header h2{font-size:31px!important;letter-spacing:-1px!important;color:#f4f1e9!important}",
      "#dashboard.owner-dashboard .owner-overview-header p{color:#9aa8b9!important}",
      "#dashboard.owner-dashboard .owner-overview-kpi{border-color:#344153!important;border-radius:12px!important;background:#1a2635!important;box-shadow:none!important}",
      "#dashboard.owner-dashboard .owner-overview-kpi strong{color:#f4f1e9!important;font-size:27px!important}",
      "#dashboard.owner-dashboard .owner-overview-kpi-label{color:#a7b2c0!important}",
      "#dashboard.owner-dashboard .owner-overview-card{border-color:#344153!important;border-radius:13px!important;background:#151f2d!important;box-shadow:none!important}",
      "#dashboard.owner-dashboard .owner-overview-card h3{color:#f1f3f4!important}",
      "#dashboard.role-admin-shell,#dashboard.role-agent-shell{display:flex!important;flex-direction:column!important;width:100%!important;max-width:none!important;height:100dvh!important;min-height:100dvh!important;max-height:100dvh!important;overflow:hidden!important;margin:0!important;padding:17px 20px!important}",
      "#dashboard.role-admin-shell{--role-text:#1e2d42;--role-muted:#7d8a9b;--role-line:#e1e7ee;--role-card:#fff;--role-row:#f8fafc;--role-input:#fff;--role-hover:#eef3f9;--role-active:#eaf1fb;--role-track:#e7edf4;--role-accent:#4777bf;--role-brand:#315b91;--role-shadow:0 7px 22px rgba(30,55,88,.035);background:#f2f5f9!important;color:#1e2d42!important}",
      "#dashboard.role-agent-shell{--role-text:#203a33;--role-muted:#7d9188;--role-line:#dce8e1;--role-card:#fff;--role-row:#f8fcf9;--role-input:#fff;--role-hover:#edf5f0;--role-active:#e6f2eb;--role-track:#e5eee8;--role-accent:#438b70;--role-brand:#2f7059;--role-shadow:0 7px 22px rgba(27,69,50,.035);background:#f1f7f3!important;color:#203a33!important}",
      ":root[data-theme=dark] #dashboard.role-admin-shell{--role-text:#e8eef6;--role-muted:#92a3b8;--role-line:#2b3b51;--role-card:#152235;--role-row:#192a40;--role-input:#101c2c;--role-hover:#1e3149;--role-active:#203650;--role-track:#293e58;--role-accent:#82a9e5;--role-brand:#31557f;--role-shadow:none;background:#0f1927!important;color:#e8eef6!important}",
      ":root[data-theme=dark] #dashboard.role-agent-shell{--role-text:#e4efe9;--role-muted:#93a99e;--role-line:#2c463a;--role-card:#14261f;--role-row:#192f26;--role-input:#102019;--role-hover:#1d3a2d;--role-active:#204132;--role-track:#2a4036;--role-accent:#79c5a5;--role-brand:#28684f;--role-shadow:none;background:#0e1d16!important;color:#e4efe9!important}",
      "#dashboard.role-admin-shell>.topbar,#dashboard.role-agent-shell>.topbar{flex:0 0 auto;margin-bottom:14px;padding-bottom:13px;border-bottom:1px solid var(--role-line)!important}",
      "#dashboard.role-admin-shell .topbrand .mark,#dashboard.role-agent-shell .topbrand .mark{border-radius:10px!important;background:var(--role-brand)!important}",
      "#dashboard.role-admin-shell .topbrand h1,#dashboard.role-agent-shell .topbrand h1{color:var(--role-text)!important;font-size:18px!important}",
      "#dashboard.role-admin-shell .topbrand p,#dashboard.role-agent-shell .topbrand p{color:var(--role-muted)!important}",
      "#dashboard.role-admin-shell .top-actions,#dashboard.role-agent-shell .top-actions{gap:7px!important}",
      "#dashboard.role-admin-shell .top-actions .quiet,#dashboard.role-agent-shell .top-actions .quiet{border-color:var(--role-line)!important;background:var(--role-card)!important;color:var(--role-text)!important}",
      "#dashboard.role-admin-shell #support-owner-shell,#dashboard.role-agent-shell #support-owner-shell{display:grid!important;grid-template-columns:218px minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;gap:15px!important;flex:1 1 auto!important;min-height:0!important;overflow:hidden!important}",
      "#dashboard.role-admin-shell #support-owner-nav,#dashboard.role-agent-shell #support-owner-nav{display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:4px!important;width:100%!important;min-height:0!important;margin:0!important;padding:14px!important;border:1px solid var(--role-line)!important;border-radius:13px!important;background:var(--role-card)!important}",
      "#dashboard.role-admin-shell #support-owner-page-deck,#dashboard.role-agent-shell #support-owner-page-deck{display:flex!important;flex-direction:column!important;min-width:0!important;min-height:0!important;width:100%!important;overflow:hidden!important}",
      "#dashboard.role-admin-shell #support-owner-inbox-page,#dashboard.role-agent-shell #support-owner-inbox-page{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-width:0!important;min-height:0!important;overflow:hidden!important}",
      "#dashboard.role-admin-shell #support-owner-inbox-page.hidden,#dashboard.role-agent-shell #support-owner-inbox-page.hidden{display:none!important}",
      "#dashboard.role-admin-shell #support-owner-dashboard-page,#dashboard.role-agent-shell #support-owner-dashboard-page,#dashboard.role-admin-shell #support-owner-agent-page,#dashboard.role-agent-shell #support-owner-agent-page,#dashboard.role-admin-shell #support-owner-admin-page,#dashboard.role-agent-shell #support-owner-admin-page{display:none!important}",
      "#dashboard.role-admin-shell .role-page,#dashboard.role-agent-shell .role-page{display:flex!important}",
      "#dashboard.role-admin-shell .role-page.hidden,#dashboard.role-agent-shell .role-page.hidden{display:none!important}",
      "#dashboard.role-admin-shell .stats,#dashboard.role-agent-shell .stats{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:8px!important;margin-bottom:11px!important}",
      "#dashboard.role-admin-shell .stats .stat,#dashboard.role-agent-shell .stats .stat{border:1px solid var(--role-line)!important;border-radius:10px!important;background:var(--role-card)!important;box-shadow:none!important}",
      "#dashboard.role-admin-shell .stats .stat strong,#dashboard.role-agent-shell .stats .stat strong{color:var(--role-text)!important}",
      "#dashboard.role-admin-shell .stats .stat-label,#dashboard.role-agent-shell .stats .stat-label{color:var(--role-muted)!important}",
      "#dashboard.role-admin-shell .workspace,#dashboard.role-agent-shell .workspace{display:grid!important;grid-template-columns:minmax(240px,300px) minmax(0,1fr)!important;flex:1 1 auto!important;min-width:0!important;min-height:0!important;height:auto!important;overflow:hidden!important;border:1px solid var(--role-line)!important;border-radius:12px!important;background:var(--role-card)!important;box-shadow:none!important}",
      "#dashboard.role-admin-shell .inbox,#dashboard.role-agent-shell .inbox,#dashboard.role-admin-shell .chat,#dashboard.role-agent-shell .chat{min-width:0!important;background:var(--role-card)!important;border-color:var(--role-line)!important}",
      "#dashboard.role-admin-shell .inbox-head,#dashboard.role-agent-shell .inbox-head,#dashboard.role-admin-shell .chat-head,#dashboard.role-agent-shell .chat-head{border-color:var(--role-line)!important}",
      "#dashboard.role-admin-shell .list,#dashboard.role-agent-shell .list,#dashboard.role-admin-shell .messages,#dashboard.role-agent-shell .messages{background:var(--role-row)!important}",
      "#dashboard.role-admin-shell .item,#dashboard.role-agent-shell .item{border-bottom-color:var(--role-line)!important}",
      "#dashboard.role-admin-shell .item-name,#dashboard.role-admin-shell .customer,#dashboard.role-admin-shell .body,#dashboard.role-agent-shell .item-name,#dashboard.role-agent-shell .customer,#dashboard.role-agent-shell .body{color:var(--role-text)!important}",
      "#dashboard.role-admin-shell .item-preview,#dashboard.role-admin-shell .item-time,#dashboard.role-agent-shell .item-preview,#dashboard.role-agent-shell .item-time{color:var(--role-muted)!important}",
      "#dashboard.role-admin-shell .composer,#dashboard.role-agent-shell .composer{border-color:var(--role-line)!important;background:var(--role-card)!important}",
      "#dashboard.role-admin-shell .composer textarea,#dashboard.role-agent-shell .composer textarea{border-color:var(--role-line)!important;background:var(--role-input)!important;color:var(--role-text)!important}",
      "#dashboard.role-admin-shell .support-tools-sidebar,#dashboard.role-agent-shell .support-tools-sidebar{background:var(--role-card)!important;color:var(--role-text)!important}",
      "#dashboard.role-admin-shell .role-page .role-panel,#dashboard.role-agent-shell .role-page .role-panel{background:var(--role-card)}",
      "@media(max-width:1040px){#dashboard.role-admin-shell .role-metric-grid,#dashboard.role-agent-shell .role-metric-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.role-overview-grid,.owner-executive-grid{grid-template-columns:1fr!important}}",
      "@media(max-width:800px){#dashboard.role-admin-shell,#dashboard.role-agent-shell{padding:9px!important;height:100dvh!important}#dashboard.role-admin-shell>.topbar,#dashboard.role-agent-shell>.topbar{flex-wrap:wrap!important;gap:8px!important}#dashboard.role-admin-shell .top-actions,#dashboard.role-agent-shell .top-actions{flex-wrap:wrap!important;justify-content:flex-end!important}#dashboard.role-admin-shell #support-owner-shell,#dashboard.role-agent-shell #support-owner-shell{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto minmax(0,1fr)!important;gap:8px!important}#dashboard.role-admin-shell #support-owner-nav,#dashboard.role-agent-shell #support-owner-nav{flex-direction:row!important;align-items:center!important;overflow-x:auto!important;gap:4px!important;padding:6px!important;scrollbar-width:none}#dashboard.role-admin-shell .role-nav-brand,#dashboard.role-agent-shell .role-nav-brand,#dashboard.role-admin-shell .role-nav-caption,#dashboard.role-agent-shell .role-nav-caption,#dashboard.role-admin-shell .role-nav-footer,#dashboard.role-agent-shell .role-nav-footer{display:none!important}#dashboard.role-admin-shell .role-nav-button,#dashboard.role-agent-shell .role-nav-button{flex:0 0 auto!important;width:auto!important;min-height:37px!important;padding:6px 8px!important}#dashboard.role-admin-shell .role-nav-label,#dashboard.role-agent-shell .role-nav-label{font-size:8px!important}#dashboard.role-admin-shell .role-nav-glyph,#dashboard.role-agent-shell .role-nav-glyph{width:22px;height:22px;flex-basis:22px}#dashboard.role-admin-shell .stats,#dashboard.role-agent-shell .stats{grid-template-columns:repeat(3,minmax(0,1fr))!important}#dashboard.role-admin-shell .role-page,#dashboard.role-agent-shell .role-page{padding:4px 1px 12px}#dashboard.role-admin-shell .role-page-heading,#dashboard.role-agent-shell .role-page-heading{align-items:flex-start}#dashboard.role-admin-shell .role-page-status,#dashboard.role-agent-shell .role-page-status{display:none}#dashboard.role-admin-shell #support-owner-inbox-page,#dashboard.role-agent-shell #support-owner-inbox-page{overflow:hidden!important}#dashboard.role-admin-shell .workspace,#dashboard.role-agent-shell .workspace{grid-template-columns:minmax(0,1fr)!important;min-height:0!important;height:100%!important}#dashboard.role-admin-shell #support-owner-page-deck,#dashboard.role-agent-shell #support-owner-page-deck{min-height:0!important}}",
      "@media(max-width:900px){.owner-command-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}.owner-command-signals{grid-template-columns:repeat(2,minmax(0,1fr))}.owner-command-shortcuts{grid-template-columns:1fr}}",
      "@media(max-width:560px){#dashboard.role-admin-shell .role-metric-grid,#dashboard.role-agent-shell .role-metric-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#dashboard.role-admin-shell .stats,#dashboard.role-agent-shell .stats{grid-template-columns:repeat(2,minmax(0,1fr))!important}#dashboard.role-admin-shell .role-assignment-row{grid-template-columns:minmax(0,1fr) auto}#dashboard.role-admin-shell .role-assignment-select{grid-column:1/-1;width:100%}#dashboard.role-admin-shell .role-followup-row,#dashboard.role-agent-shell .role-followup-row{grid-template-columns:minmax(0,1fr) auto}#dashboard.role-admin-shell .role-followup-time,#dashboard.role-agent-shell .role-followup-time{grid-column:1/-1}#dashboard.role-admin-shell .role-activity-row,#dashboard.role-agent-shell .role-activity-row{grid-template-columns:7px minmax(0,1fr)}#dashboard.role-admin-shell .role-activity-row time,#dashboard.role-agent-shell .role-activity-row time{grid-column:2}.owner-command-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.owner-command-header{align-items:flex-start;flex-direction:column}.owner-command-signals{grid-template-columns:repeat(2,minmax(0,1fr))}.owner-command-grid{grid-template-columns:1fr}}",
      "@media(prefers-reduced-motion:reduce){.role-toast{transition:none!important}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  nav.addEventListener("click", function (event) {
    if (role === "owner") {
      var ownerTarget = event.target.closest("[data-owner-page]");
      if (ownerTarget) {
        currentPage = ownerTarget.getAttribute("data-owner-page") || "dashboard";
        if (currentPage === "dashboard") loadOwnerInsights();
      }
      return;
    }
    var target = event.target.closest("[data-role-page]");
    if (!target || !role) return;
    showPage(target.getAttribute("data-role-page"), true);
  });
  window.addEventListener("popstate", function () {
    if (role !== "owner") return;
    var ownerRoute = String(location.hash || "").replace(/^#/, "");
    currentPage = ["dashboard", "inbox", "agent-messages", "manage-admins"].indexOf(ownerRoute) >= 0 ? ownerRoute : "dashboard";
    if (currentPage === "dashboard") loadOwnerInsights();
  });

  function syncRole() {
    var nextRole = dashboard.dataset.supportRole || "";
    if (nextRole !== "owner" && nextRole !== "admin" && nextRole !== "agent") {
      if (role) {
        role = "";
        currentUser = null;
        requestSequence += 1;
        dashboard.classList.remove("role-admin-shell", "role-agent-shell");
        nav.innerHTML = originalOwnerNav;
      }
      return;
    }
    if (authCheckBusy) return;
    authCheckBusy = true;
    api("/admin/me").then(function (data) {
      if (dashboard.dataset.supportRole !== nextRole) return;
      var user = data.user || null;
      if (!user || user.role !== nextRole) return;
      var changed = role !== nextRole || !currentUser || currentUser.username !== user.username;
      role = nextRole;
      currentUser = user;
      if (nextRole === "owner") {
        dashboard.classList.remove("role-admin-shell", "role-agent-shell");
        setHeaderIdentity();
        restoreOwnerWorkspace();
      } else if (changed || !dashboard.classList.contains(nextRole === "admin" ? "role-admin-shell" : "role-agent-shell")) {
        mountStaffWorkspace(user, nextRole);
      } else {
        setHeaderIdentity();
      }
    }).catch(function (error) {
      if (error.status === 401) {
        role = "";
        currentUser = null;
        dashboard.classList.remove("role-admin-shell", "role-agent-shell");
      } else {
        console.error("CM Mall role workspace could not verify the active session:", error);
      }
    }).finally(function () {
      authCheckBusy = false;
      if ((dashboard.dataset.supportRole || "") !== nextRole) window.setTimeout(syncRole, 0);
    });
  }

  installStyles();
  ensurePages();
  function enforceStaffPageVisibility() {
    if (role !== "admin" && role !== "agent") return;
    inboxPage.classList.toggle("hidden", currentPage !== "inbox");
    ownerOverviewPage.classList.add("hidden");
    Object.keys(pages).forEach(function (key) {
      pages[key].classList.toggle("hidden", key !== currentPage);
    });
  }
  var pageVisibilityObserver = new MutationObserver(function () {
    if (role === "admin" || role === "agent") enforceStaffPageVisibility();
  });
  pageVisibilityObserver.observe(inboxPage, { attributes: true, attributeFilter: ["class"] });
  pageVisibilityObserver.observe(ownerOverviewPage, { attributes: true, attributeFilter: ["class"] });
  Object.keys(pages).forEach(function (key) {
    pageVisibilityObserver.observe(pages[key], { attributes: true, attributeFilter: ["class"] });
  });
  document.addEventListener("support-admin-authenticated", syncRole);
  var observer = new MutationObserver(syncRole);
  observer.observe(dashboard, { attributes: true, attributeFilter: ["data-support-role"] });
  var logout = document.getElementById("logout");
  if (logout) logout.addEventListener("click", function () {
    role = "";
    currentUser = null;
    requestSequence += 1;
    if (refreshTimer) window.clearInterval(refreshTimer);
    dashboard.classList.remove("role-admin-shell", "role-agent-shell");
    nav.innerHTML = originalOwnerNav;
  }, true);
  refreshTimer = window.setInterval(function () {
    if (!role || document.hidden) return;
    if (role === "owner") {
      if (currentPage === "dashboard" || !currentPage) loadOwnerInsights();
    } else if (currentPage === "overview") loadOverview();
    else if (currentPage === "assignments") loadAssignments();
    else if (currentPage === "followups") loadFollowUps();
    else if (currentPage === "activity") loadActivity();
  }, 30000);
})();
