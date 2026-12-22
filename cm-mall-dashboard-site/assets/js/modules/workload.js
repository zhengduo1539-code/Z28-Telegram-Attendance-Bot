import { request } from "../core/api.js";
import { el, actionButton, pageHeading, surface, emptyState, selectField, statePill, formatCount, formatDate, showToast } from "../core/dom.js";

export async function renderWorkload(user) {
  if (!["owner", "admin"].includes(user.role)) throw new Error("Work allocation is available to Owner and Admin accounts.");
  const [result, accountResult] = await Promise.all([
    request("/admin/assignments"),
    request("/admin/admins")
  ]);
  const root = el("div");
  root.appendChild(pageHeading("Work allocation", "Assign open customer conversations and monitor team workload."));
  const overview = surface("Team workload", "Current distribution of open conversations");
  const totals = el("div", "metric-grid");
  totals.append(
    metric("Open conversations", (result.conversations || []).length, "In the current queue", "O", "blue"),
    metric("Unassigned", result.unassignedCount || 0, "Waiting for an owner", "—", "amber"),
    metric("Available team members", (accountResult.admins || []).filter(item => item.active !== false).length, "Active accounts", "T", "green")
  );
  overview.body.appendChild(totals);
  root.appendChild(overview.root);

  const queue = surface("Open conversation assignments", "Changes apply to the existing support conversation and customer record.");
  const accounts = (accountResult.admins || []).filter(item => item.active !== false);
  if (!result.conversations?.length) queue.body.appendChild(emptyState("No open conversations", "There are currently no open conversations to assign."));
  else {
    const tableWrap = el("div", "table-wrap");
    const table = el("table", "data-table");
    const head = el("thead");
    const header = el("tr");
    ["Customer", "Priority", "Assigned to", "Last message"].forEach(label => header.appendChild(el("th", "", label)));
    head.appendChild(header);
    const body = el("tbody");
    result.conversations.forEach(item => {
      const row = el("tr");
      const person = el("td");
      const identity = el("div", "table-person");
      identity.append(el("span", "avatar", String(item.customerName || "C").slice(0, 1).toUpperCase()), el("strong", "", item.customerName || "Customer"));
      person.appendChild(identity);
      row.appendChild(person);
      row.appendChild(el("td", "", String(item.priority || "medium").toUpperCase()));
      const assigned = el("td");
      const select = el("select", "control-select");
      select.setAttribute("aria-label", "Assign " + (item.customerName || "conversation"));
      const unassigned = el("option", "", "Unassigned");
      unassigned.value = "";
      select.appendChild(unassigned);
      accounts.forEach(account => {
        const option = el("option", "", account.name + " · " + account.role);
        option.value = String(account.id);
        select.appendChild(option);
      });
      select.value = item.assignedAdminId ? String(item.assignedAdminId) : "";
      select.addEventListener("change", async () => {
        select.disabled = true;
        try {
          await request("/admin/conversations/" + encodeURIComponent(item.id) + "/assignment", {
            method: "PATCH",
            body: { adminId: select.value ? Number(select.value) : null }
          });
          showToast("Conversation assignment updated.");
        } catch (error) {
          showToast(error.message || "Assignment could not be saved.", "error");
          select.value = item.assignedAdminId ? String(item.assignedAdminId) : "";
        } finally {
          select.disabled = false;
        }
      });
      assigned.appendChild(select);
      row.append(assigned, el("td", "", formatDate(item.lastMessageAt)));
      body.appendChild(row);
    });
    table.append(head, body);
    tableWrap.appendChild(table);
    queue.body.appendChild(tableWrap);
  }
  root.appendChild(queue.root);
  return root;
}

function metric(label, value, note, glyph, tone) {
  const card = el("article", "metric-card");
  const top = el("div", "metric-top");
  top.append(el("span", "", label), el("span", "metric-glyph " + tone, glyph));
  card.append(top, el("strong", "metric-value", formatCount(value)), el("small", "metric-note", note));
  return card;
}
