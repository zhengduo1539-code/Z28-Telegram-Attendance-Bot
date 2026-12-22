import { request } from "../core/api.js";
import {
  el, actionButton, statePill, pageHeading, surface, emptyState, formatDate,
  initials, showToast, openDialog, closeDialog, textField
} from "../core/dom.js";

export async function renderAccounts() {
  const data = await request("/admin/accounts");
  const accounts = data.accounts || [];
  const root = el("div");
  const create = actionButton("Create account", "button button-primary", () => accountDialog(null, refresh));
  root.appendChild(pageHeading("Team access", "Create staff accounts and manage role-based workspace access.", create));
  const panel = surface("Agent accounts", String(accounts.filter(account => account.role !== "owner").length) + " Agent accounts");
  if (!accounts.length) panel.body.appendChild(emptyState("No staff accounts", "Create an Agent account to provide customer support access."));
  else {
    const wrap = el("div", "table-wrap");
    const table = el("table", "data-table");
    const head = el("thead");
    const header = el("tr");
    ["Team member", "Username", "Role", "Status", "Created", "Actions"].forEach(label => header.appendChild(el("th", "", label)));
    head.appendChild(header);
    const body = el("tbody");
    accounts.forEach(account => {
      const row = el("tr");
      const member = el("td");
      const person = el("div", "table-person");
      person.append(el("span", "avatar", initials(account.displayName)), el("strong", "", account.displayName || "Team member"));
      member.appendChild(person);
      row.append(member, el("td", "", "@" + account.username), el("td", "", (account.role === "owner" ? "OWNER" : "AGENT")));
      const status = el("td");
      status.appendChild(statePill(account.active ? "Active" : "Inactive", account.active ? "success" : "danger"));
      row.appendChild(status);
      row.appendChild(el("td", "", formatDate(account.createdAt, { year: "numeric", month: "short", day: "numeric" })));
      const actions = el("td");
      const actionGroup = el("div", "inline-actions");
      if (account.role === "owner") actionGroup.appendChild(statePill("Protected owner"));
      else {
        actionGroup.appendChild(actionButton("Edit", "button button-secondary", () => accountDialog(account, refresh)));
        actionGroup.appendChild(actionButton(account.active ? "Disable" : "Enable", "button button-subtle", () => toggleAccount(account, refresh)));
      }
      actions.appendChild(actionGroup);
      row.appendChild(actions);
      body.appendChild(row);
    });
    table.append(head, body);
    wrap.appendChild(table);
    panel.body.appendChild(wrap);
  }
  root.appendChild(panel.root);
  return root;

  async function refresh() {
    const next = await renderAccounts();
    root.replaceWith(next);
  }
}

function accountDialog(account, onSaved) {
  const form = el("div", "form-stack");
  const name = textField("Full name", { value: account?.displayName || "", required: true, maxLength: 80 });
  const username = textField("Username", { value: account?.username || "", required: true, minLength: 3, maxLength: 32 });
  const email = textField("Email address (optional)", { type: "email", value: account?.email || "", maxLength: 254 });
  const role = selectField("Workspace role", [
    { value: "admin", label: "Admin" },
    { value: "agent", label: "Agent" }
  ], account?.role === "agent" ? "agent" : "admin");
  const password = textField(account ? "New password (leave blank to keep current)" : "Temporary password", {
    type: "password", required: !account, minLength: 6, maxLength: 128
  });
  if (account) username.input.disabled = true;
  form.append(name.label, username.label, email.label, password.label);

  const cancel = actionButton("Cancel", "button button-secondary", closeDialog);
  const save = actionButton(account ? "Save changes" : "Create Agent account", "button button-primary", async () => {
    const payload = {
      displayName: name.input.value.trim(),
      username: username.input.value.trim(),
      email: email.input.value.trim(),
      role: "agent"
    };
    if (password.input.value) payload.password = password.input.value;
    if (!payload.displayName || (!account && !payload.username) || (!account && (!payload.password || payload.password.length < 6)) || (account && payload.password && payload.password.length < 6)) {
      showToast("Enter a name, a valid username and a password of at least 6 characters when setting one.", "error");
      return;
    }
    save.disabled = true;
    try {
      if (account) {
        delete payload.username;
        if (!payload.password) delete payload.password;
        await request("/admin/accounts/" + encodeURIComponent(String(account.id)), { method: "PATCH", body: payload });
      } else {
        await request("/admin/accounts", { method: "POST", body: payload });
      }
      closeDialog();
      showToast(account ? "Account updated." : "Account created.");
      await onSaved();
    } catch (error) {
      showToast(error.message || "The account could not be saved.", "error");
      save.disabled = false;
    }
  });
  openDialog(account ? "Edit Agent account" : "Create Agent account", "Only the Owner can create and manage Agent accounts.", form, [cancel, save]);
}

function toggleAccount(account, onSaved) {
  const form = el("div", "form-stack");
  const note = el("p", "", account.active
    ? "Disabling this account removes its access. Open customer assignments are returned to the active Owner."
    : "Enabling this account restores its workspace access.");
  form.appendChild(note);
  const cancel = actionButton("Cancel", "button button-secondary", closeDialog);
  const save = actionButton(account.active ? "Disable account" : "Enable account", account.active ? "button button-danger" : "button button-primary", async () => {
    save.disabled = true;
    try {
      await request("/admin/accounts/" + encodeURIComponent(String(account.id)), {
        method: "PATCH", body: { active: !account.active }
      });
      closeDialog();
      showToast(account.active ? "Account disabled." : "Account enabled.");
      await onSaved();
    } catch (error) {
      showToast(error.message || "Account status could not be changed.", "error");
      save.disabled = false;
    }
  });
  openDialog(account.active ? "Disable this account?" : "Enable this account?", "Review the access change before continuing.", form, [cancel, save]);
}
