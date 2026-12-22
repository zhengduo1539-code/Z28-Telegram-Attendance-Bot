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

export async function renderOverview(user, navigate) {
  const [inboxResult, healthResult, activityResult] = await Promise.allSettled([
    request("/admin/conversations?status=all&limit=100"),
    request("/admin/health"),
    request("/admin/activity?limit=6")
  ]);
  if (inboxResult.status === "rejected") throw inboxResult.reason;

  const inbox = inboxResult.value;
  const health = healthResult.status === "fulfilled" ? healthResult.value : null;
  const activities = activityResult.status === "fulfilled" ? (activityResult.value.activities || []) : [];
  const stats = inbox.stats || {};
  const root = el("div");
  root.appendChild(pageHeading(
    user.role === "agent" ? "My overview" : user.role === "admin" ? "Operations overview" : "Owner overview",
    user.role === "agent" ? "A focused view of your assigned customer work." : "A live view of customer support and service operations.",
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
