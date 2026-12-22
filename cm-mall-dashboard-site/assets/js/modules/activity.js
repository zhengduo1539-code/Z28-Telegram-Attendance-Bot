import { request } from "../core/api.js";
import { el, pageHeading, surface, emptyState, formatDate } from "../core/dom.js";

export async function renderActivity() {
  const result = await request("/admin/activity?limit=100");
  const root = el("div");
  root.appendChild(pageHeading("Activity history", "A chronological record of support and account-management actions."));
  const panel = surface("Recent activity", "The API returns the activity visible to your account role.");
  const items = result.activities || [];
  if (!items.length) panel.body.appendChild(emptyState("No activity recorded", "New workspace actions will appear here."));
  else items.forEach(item => {
    const row = el("div", "activity-row");
    row.append(el("span", "activity-marker"));
    const copy = el("div", "activity-copy");
    copy.append(el("strong", "", item.action || "Activity recorded"));
    copy.append(el("small", "", [item.adminName, item.customerName, item.details].filter(Boolean).join(" · ")));
    row.append(copy, el("time", "", formatDate(item.createdAt)));
    panel.body.appendChild(row);
  });
  root.appendChild(panel.root);
  return root;
}
