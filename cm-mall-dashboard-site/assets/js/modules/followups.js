import { request } from "../core/api.js";
import { el, actionButton, pageHeading, surface, emptyState, statePill, formatDate, showToast } from "../core/dom.js";

export async function renderFollowups(user) {
  const result = await request("/admin/follow-ups");
  const root = el("div");
  root.appendChild(pageHeading(
    user.role === "agent" ? "My follow-ups" : "Follow-ups",
    user.role === "agent"
      ? "Review reminders on conversations assigned to your account."
      : "Keep promised customer callbacks visible and complete them when resolved."
  ));
  const panel = surface("Scheduled reminders", "Reminders are retained within the support conversation lifecycle.");
  const items = result.followUps || [];
  if (!items.length) panel.body.appendChild(emptyState("No scheduled follow-ups", "Follow-up reminders created from conversations will appear here."));
  else {
    items.forEach(item => {
      const row = el("div", "list-card");
      const marker = el("span", "avatar", String(item.customerName || "C").slice(0, 1).toUpperCase());
      const copy = el("div", "list-card-main");
      copy.append(el("strong", "", item.customerName || "Customer"));
      copy.append(el("small", "", [item.customerUsername ? "@" + item.customerUsername.replace(/^@/, "") : "", item.followUpNote || ""].filter(Boolean).join(" · ") || "No reminder note"));
      const meta = el("div", "row-meta");
      meta.append(statePill(item.status === "open" ? "Open" : "Closed", item.status === "open" ? "success" : "neutral"), el("time", "", formatDate(item.followUpAt)));
      row.append(marker, copy, meta);
      if (["owner", "admin"].includes(user.role)) {
        const complete = actionButton("Complete", "button button-secondary", async () => {
          complete.disabled = true;
          try {
            await request("/admin/conversations/" + encodeURIComponent(item.id) + "/follow-up", {
              method: "PATCH", body: { followUpAt: null }
            });
            showToast("Follow-up marked complete.");
            row.remove();
            if (!panel.body.children.length) panel.body.appendChild(emptyState("No scheduled follow-ups", "All reminders have been completed."));
          } catch (error) {
            showToast(error.message || "The follow-up could not be completed.", "error");
            complete.disabled = false;
          }
        });
        row.appendChild(complete);
      } else {
        row.appendChild(statePill("View only", "info"));
      }
      panel.body.appendChild(row);
    });
  }
  root.appendChild(panel.root);
  return root;
}
