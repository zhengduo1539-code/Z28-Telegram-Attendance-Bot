const glyphs = {
  overview: "⌂", conversations: "▤", workload: "▦", followups: "◷",
  team: "◌", accounts: "♙", activity: "≋", refresh: "↻"
};

export function el(tag, className = "", text = undefined) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

export function actionButton(label, className = "button button-secondary", onClick = null, type = "button") {
  const node = el("button", className, label);
  node.type = type;
  if (onClick) node.addEventListener("click", onClick);
  return node;
}

export function navGlyph(key) { return glyphs[key] || "·"; }

export function statePill(label, tone = "neutral") {
  const safeTone = ["success", "warning", "danger", "info"].includes(tone) ? tone : "";
  return el("span", "state-pill" + (safeTone ? " " + safeTone : ""), label);
}

export function initials(name) {
  return String(name || "CM").trim().split(/\s+/).slice(0, 2)
    .map(part => part.charAt(0)).join("").toUpperCase() || "CM";
}

export function formatCount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? new Intl.NumberFormat().format(number) : "0";
}

export function formatDate(value, options = {}) {
  if (!value) return "—";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, Object.assign({
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
  }, options)).format(date);
}

export function pageHeading(title, description, action = null) {
  const root = el("section", "page-heading");
  const copy = el("div");
  copy.append(el("h2", "", title), el("p", "", description));
  root.appendChild(copy);
  if (action) root.appendChild(action);
  return root;
}

export function surface(title, subtitle = "", actions = null) {
  const root = el("section", "surface");
  const header = el("header", "surface-header");
  const copy = el("div");
  copy.append(el("h3", "", title));
  if (subtitle) copy.append(el("p", "", subtitle));
  header.appendChild(copy);
  if (actions) header.appendChild(actions);
  const body = el("div", "surface-body");
  root.append(header, body);
  return { root, body, header };
}

export function emptyState(title, description) {
  const root = el("div", "empty-state");
  root.append(el("strong", "", title), el("p", "", description));
  return root;
}

export function loadingState(label = "Loading workspace data") {
  const root = el("div", "loading-state");
  const spinner = el("span", "loader");
  root.append(spinner, el("span", "", label));
  return root;
}

export function errorState(error, retry) {
  const root = el("div", "error-state");
  root.append(el("strong", "", "This section could not be loaded"), el("p", "", error?.message || "An unexpected error occurred."));
  root.append(actionButton("Try again", "button button-secondary", retry));
  return root;
}

export function showToast(message, tone = "success") {
  const region = document.querySelector("#toast-stack");
  if (!region) return;
  const toast = el("div", "toast" + (tone === "error" ? " error" : tone === "warning" ? " warning" : ""), message);
  region.appendChild(toast);
  window.setTimeout(() => toast.remove(), 4200);
}

export function openDialog(title, description, content, actions = []) {
  const dialog = document.querySelector("#app-dialog");
  document.querySelector("#dialog-title").textContent = title;
  document.querySelector("#dialog-description").textContent = description || "";
  const body = document.querySelector("#dialog-body");
  const footer = document.querySelector("#dialog-actions");
  body.replaceChildren(content);
  footer.replaceChildren(...actions);
  if (!dialog.open) dialog.showModal();
}

export function closeDialog() {
  const dialog = document.querySelector("#app-dialog");
  if (dialog?.open) dialog.close();
}

export function textField(labelText, options = {}) {
  const label = el("label", "field" + (options.full ? " full" : ""));
  label.appendChild(el("span", "", labelText));
  const input = el(options.multiline ? "textarea" : "input", options.multiline ? "control-textarea" : "control-input");
  input.name = options.name || "";
  if (!options.multiline) input.type = options.type || "text";
  input.value = options.value || "";
  input.placeholder = options.placeholder || "";
  input.required = Boolean(options.required);
  if (options.maxLength) input.maxLength = options.maxLength;
  if (options.minLength) input.minLength = options.minLength;
  if (options.multiline) input.rows = options.rows || 3;
  label.appendChild(input);
  return { label, input };
}

export function selectField(labelText, options, currentValue = "") {
  const label = el("label", "field");
  label.appendChild(el("span", "", labelText));
  const select = el("select", "control-select");
  for (const option of options) {
    const item = el("option", "", option.label);
    item.value = option.value;
    select.appendChild(item);
  }
  select.value = currentValue;
  label.appendChild(select);
  return { label, select };
}

export function setBusy(value) {
  const page = document.querySelector("#page-content");
  if (page) page.setAttribute("aria-busy", String(Boolean(value)));
}
