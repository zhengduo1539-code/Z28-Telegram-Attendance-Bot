import { request } from "../core/api.js";
import { el, actionButton, statePill, pageHeading, surface, emptyState, formatCount, formatDate } from "../core/dom.js";

function metric(label, value, note, glyph, tone) {
  const card = el("article", "metric-card");
  const top = el("div", "metric-top");
  top.append(el("span", "", label), el("span", "metric-glyph " + tone, glyph));
  card.append(top, el("strong", "metric-value", formatCount(value)), el("small", "metric-note", note));
  return card;
}

function activityRow(item) {
  const row = el("div", "activity-row");
  row.append(el("span", "activity-marker"));
  const copy = el("div", "activity-copy");
  copy.append(el("strong", "", item.action || "Activity recorded"));
  copy.append(el("small", "", [item.adminName, item.customerName, item.details].filter(Boolean).join(" · ")));
  row.append(copy, el("time", "", formatDate(item.createdAt)));
  return row;
}

function renderStaffOverview(user, inbox, navigate) {
  const stats = inbox.stats || {};
  const rows = (inbox.conversations || [])
    .filter(item => item.status === "open")
    .slice()
    .sort((a, b) => {
      const unreadDifference = Number(b.unreadForAdmin || 0) - Number(a.unreadForAdmin || 0);
      if (unreadDifference) return unreadDifference;
      return new Date(b.lastMessageAt || b.createdAt || 0) - new Date(a.lastMessageAt || a.createdAt || 0);
    })
    .slice(0, 7);

  const root = el("div", "staff-overview");
  const isAgent = user.role === "agent";
  root.appendChild(pageHeading(
    isAgent ? "My workbench" : "Operations desk",
    isAgent
      ? "Your assigned customer cases and the next actions that need attention."
      : "A focused view of the customer queue and your team's immediate priorities.",
    actionButton("Open conversations", "button button-primary", () => navigate("conversations"))
  ));

  const metrics = el("section", "metric-grid staff-metric-grid");
  if (isAgent) {
    metrics.append(
      metric("My cases", stats.all, "Assigned to your account", "C", "blue"),
      metric("Open cases", stats.open, "Ready for your response", "O", "green"),
      metric("Unread messages", stats.unread, "New customer replies", "U", "amber"),
      metric("Customers online", stats.online, "Active sessions in your queue", "A", "slate")
    );
  } else {
    metrics.append(
      metric("Open cases", stats.open, "Currently in progress", "O", "green"),
      metric("Unread messages", stats.unread, "Waiting for a team response", "U", "amber"),
      metric("Customers online", stats.online, "Active customer sessions", "A", "blue"),
      metric("Closed cases", stats.closed, "Completed conversations", "✓", "slate")
    );
  }
  root.appendChild(metrics);

  const layout = el("div", "staff-overview-layout");
  const queue = surface(
    isAgent ? "My priority queue" : "Priority queue",
    isAgent ? "Open cases assigned to your account, with unread replies first." : "Open customer cases, prioritised by unread replies and latest activity.",
    actionButton("View all", "button button-subtle", () => navigate("conversations"))
  );
  queue.root.classList.add("staff-panel");
  if (!rows.length) {
    queue.body.appendChild(emptyState(
      isAgent ? "Your queue is clear" : "No open cases",
      isAgent ? "New cases assigned to you will appear here." : "New open customer cases will appear here."
    ));
  } else {
    const list = el("div", "staff-queue-list");
    rows.forEach(item => {
      const row = actionButton("", "staff-queue-row", () => navigate("conversations"));
      const avatar = el("span", "avatar staff-queue-avatar", String(item.customerName || "C").trim().slice(0, 1).toUpperCase());
      const copy = el("span", "staff-queue-copy");
      copy.append(
        el("strong", "", item.customerName || "Customer"),
        el("small", "", item.lastMessagePreview || "No message preview")
      );
      const meta = el("span", "staff-queue-meta");
      meta.append(
        statePill(item.status === "open" ? "Open" : "Closed", item.status === "open" ? "success" : "neutral"),
        el("time", "", formatDate(item.lastMessageAt))
      );
      row.append(avatar, copy, meta);
      if (Number(item.unreadForAdmin) > 0) row.appendChild(el("span", "unread-count", String(item.unreadForAdmin)));
      list.appendChild(row);
    });
    queue.body.appendChild(list);
  }

  const actions = surface(
    "Quick access",
    isAgent ? "Your everyday workspace shortcuts." : "The tools used to keep service operations moving."
  );
  actions.root.classList.add("staff-panel", "staff-shortcuts-panel");
  const shortcuts = isAgent
    ? [
        ["conversations", "My conversations", "Review and reply to assigned cases"],
        ["followups", "My follow-ups", "Check customer commitments"],
        ["team", "Contact the Owner", "Send a private message to the Owner"]
      ]
    : [
        ["conversations", "Conversations", "Review and respond to customers"],
        ["workload", "Work allocation", "Balance cases across the team"],
        ["followups", "Follow-ups", "Review scheduled customer commitments"],
        ["team", "Contact the Owner", "Send a private message to the Owner"]
      ];
  const shortcutList = el("div", "staff-shortcut-list");
  shortcuts.forEach(([page, title, description]) => {
    const item = actionButton("", "staff-shortcut", () => navigate(page));
    const copy = el("span", "staff-shortcut-copy");
    copy.append(el("strong", "", title), el("small", "", description));
    item.append(copy, el("span", "staff-shortcut-arrow", "›"));
    shortcutList.appendChild(item);
  });
  actions.body.appendChild(shortcutList);

  layout.append(queue.root, actions.root);
  root.appendChild(layout);
  return root;
}

function renderOwnerOverview(inbox, health, activities, navigate) {
  const stats = inbox.stats || {};
  const root = el("div");
  root.appendChild(pageHeading(
    "Owner overview",
    "A live view of customer support and service operations.",
    actionButton("Open conversations", "button button-primary", () => navigate("conversations"))
  ));

  const metrics = el("section", "metric-grid");
  metrics.append(
    metric("Conversations", stats.all, "Visible to your role", "C", "blue"),
    metric("Unread", stats.unread, "Awaiting a team response", "U", "amber"),
    metric("Open", stats.open, "Currently in progress", "O", "green"),
    metric("Online", stats.online, "Active customer sessions", "A", "blue"),
    metric("Closed", stats.closed, "Completed conversations", "✓", "slate")
  );
  root.appendChild(metrics);

  const grid = el("div", "content-grid");
  const healthPanel = surface("Service health", "Connection to the support API and database");
  healthPanel.header.appendChild(statePill(
    health?.status === "healthy" ? "Operational" : "Unavailable",
    health?.status === "healthy" ? "success" : "warning"
  ));
  if (health) {
    const healthList = el("div", "health-list");
    [
      ["Support API", "Connected", "success"],
      ["Database", health.database === "connected" ? "Connected" : "Unavailable", health.database === "connected" ? "success" : "danger"],
      ["Database response", String(health.databaseLatencyMs ?? "—") + " ms", "info"],
      ["Last checked", formatDate(health.serverTime), "info"]
    ].forEach(([label, value, tone]) => {
      const row = el("div", "health-row");
      row.append(el("span", "", label), el("strong", "", value), statePill(tone === "success" ? "Healthy" : tone === "danger" ? "Unavailable" : value, tone));
      healthList.appendChild(row);
    });
    healthPanel.body.appendChild(healthList);
  } else {
    healthPanel.body.appendChild(emptyState("Health data unavailable", "The health check did not return a response."));
  }

  const activityPanel = surface("Recent activity", "Latest recorded workspace actions", actionButton("View history", "button button-subtle", () => navigate("activity")));
  if (!activities.length) activityPanel.body.appendChild(emptyState("No recent activity", "New operational events will appear here."));
  else activities.forEach(item => activityPanel.body.appendChild(activityRow(item)));
  grid.append(healthPanel.root, activityPanel.root);
  root.appendChild(grid);

  const recentPanel = surface("Recently updated conversations", "Latest customer conversations", actionButton("View all", "button button-subtle", () => navigate("conversations")));
  const recent = (inbox.conversations || []).slice(0, 7);
  if (!recent.length) recentPanel.body.appendChild(emptyState("No conversations yet", "New customer conversations will appear here."));
  else {
    const list = el("div", "data-list");
    recent.forEach(item => {
      const row = actionButton("", "data-row", () => navigate("conversations"));
      row.append(el("span", "avatar", String(item.customerName || "C").trim().slice(0, 1).toUpperCase()));
      const copy = el("span", "data-row-copy");
      copy.append(el("strong", "", item.customerName || "Customer"), el("small", "", item.lastMessagePreview || "No message preview"));
      row.append(copy);
      const meta = el("span", "row-meta");
      meta.append(statePill(item.status === "open" ? "Open" : "Closed", item.status === "open" ? "success" : "neutral"), el("time", "", formatDate(item.lastMessageAt)));
      row.append(meta);
      list.appendChild(row);
    });
    recentPanel.body.appendChild(list);
  }
  root.appendChild(recentPanel.root);
  return root;
}

export async function renderOverview(user, navigate) {
  if (user.role !== "owner") {
    const inbox = await request("/admin/conversations?status=all&limit=100");
    return renderStaffOverview(user, inbox, navigate);
  }

  const [inboxResult, healthResult, activityResult] = await Promise.allSettled([
    request("/admin/conversations?status=all&limit=100"),
    request("/admin/health"),
    request("/admin/activity?limit=6")
  ]);
  if (inboxResult.status === "rejected") throw inboxResult.reason;
  const health = healthResult.status === "fulfilled" ? healthResult.value : null;
  const activities = activityResult.status === "fulfilled" ? (activityResult.value.activities || []) : [];
  return renderOwnerOverview(inboxResult.value, health, activities, navigate);
}
