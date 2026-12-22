import { request, requestId } from "../core/api.js";
import {
  el, actionButton, statePill, pageHeading, emptyState, formatDate,
  initials, showToast, openDialog, closeDialog, textField
} from "../core/dom.js";

export async function renderConversations(user, app) {
  const root = el("div");
  const state = {
    items: [],
    admins: [],
    filter: "all",
    search: "",
    selectedId: "",
    conversation: null,
    messages: [],
    loadingDetail: false,
    detailSequence: 0,
    detailError: null
  };

  async function loadList() {
    const requests = [request("/admin/conversations?status=all&limit=100")];
    if (["owner", "admin"].includes(user.role)) requests.push(request("/admin/admins"));
    const results = await Promise.all(requests);
    state.items = results[0].conversations || [];
    state.admins = results[1]?.admins || [];
  }

  async function loadDetail(id) {
    const sequence = ++state.detailSequence;
    state.selectedId = String(id);
    state.loadingDetail = true;
    state.detailError = null;
    state.conversation = null;
    state.messages = [];
    render();
    try {
      const result = await request("/admin/conversations/" + encodeURIComponent(id) + "/messages?markRead=1");
      if (sequence !== state.detailSequence || state.selectedId !== String(id)) return;
      state.conversation = result.conversation;
      state.messages = result.messages || [];
      const item = state.items.find(entry => String(entry.id) === String(id));
      if (item) item.unreadForAdmin = 0;
    } catch (error) {
      if (sequence === state.detailSequence) state.detailError = error;
      throw error;
    } finally {
      if (sequence === state.detailSequence) {
        state.loadingDetail = false;
        render();
      }
    }
  }

  function openFollowupDialog(conversation) {
    const form = el("div", "form-stack");
    const dateField = textField("Reminder date and time", { type: "datetime-local", required: true, full: true });
    const noteField = textField("Reminder note", { multiline: true, rows: 3, maxLength: 200, full: true, placeholder: "What needs to happen next?" });
    const initial = new Date(Date.now() + 60 * 60 * 1000);
    dateField.input.value = toLocalInput(initial);
    if (conversation.expiresAt) dateField.input.max = toLocalInput(new Date(conversation.expiresAt));
    form.append(dateField.label, noteField.label);
    const cancel = actionButton("Cancel", "button button-secondary", closeDialog);
    const save = actionButton("Save reminder", "button button-primary", async () => {
      const date = new Date(dateField.input.value);
      if (!Number.isFinite(date.getTime()) || date.getTime() <= Date.now()) {
        showToast("Choose a future reminder time.", "error");
        return;
      }
      save.disabled = true;
      try {
        await request("/admin/conversations/" + encodeURIComponent(conversation.id) + "/follow-up", {
          method: "PATCH",
          body: { followUpAt: date.toISOString(), note: noteField.input.value.trim() }
        });
        closeDialog();
        showToast("Follow-up reminder saved.");
        try {
          await loadList();
          await loadDetail(conversation.id);
        } catch {
          showToast("Reminder saved, but the conversation view could not refresh yet.", "warning");
        }
      } catch (error) {
        showToast(error.message || "The reminder could not be saved.", "error");
        save.disabled = false;
      }
    });
    openDialog("Schedule a follow-up", "Choose a reminder time before the conversation retention period ends.", form, [cancel, save]);
  }

  function toLocalInput(date) {
    const value = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return value.toISOString().slice(0, 16);
  }

  function renderList() {
    const panel = el("section", "inbox-list");
    const heading = el("div", "inbox-panel-head");
    heading.append(el("strong", "", "Customer queue"), el("span", "", String(visibleItems().length) + " shown"));
    panel.appendChild(heading);
    const list = el("div", "data-list");
    const items = visibleItems();
    if (!items.length) list.appendChild(emptyState("No matching conversations", "Try a different status filter or search term."));
    items.forEach(item => {
      const row = actionButton("", "conversation-item" + (String(item.id) === state.selectedId ? " is-selected" : ""), () => {
        loadDetail(item.id).catch(error => showToast(error.message || "Conversation could not be opened.", "error"));
      });
      const top = el("div", "conversation-item-top");
      top.append(el("strong", "", item.customerName || "Customer"), el("time", "", formatDate(item.lastMessageAt)));
      const middle = el("div", "conversation-item-middle");
      middle.append(el("small", "", item.customerUsername ? "@" + item.customerUsername.replace(/^@/, "") : "Guest customer"));
      middle.append(statePill(item.status === "open" ? "Open" : "Closed", item.status === "open" ? "success" : "neutral"));
      const bottom = el("div", "conversation-item-bottom");
      bottom.append(el("small", "", item.lastMessagePreview || "No message yet"));
      if (Number(item.unreadForAdmin) > 0) bottom.append(el("span", "unread-count", String(item.unreadForAdmin)));
      row.append(top, middle, bottom);
      list.appendChild(row);
    });
    panel.appendChild(list);
    return panel;
  }

  function visibleItems() {
    const search = state.search.trim().toLowerCase();
    return state.items.filter(item => {
      const statusMatches = state.filter === "all" || item.status === state.filter;
      const searchMatches = !search || [
        item.customerName, item.customerUsername, item.customerEmail, item.lastMessagePreview
      ].some(value => String(value || "").toLowerCase().includes(search));
      return statusMatches && searchMatches;
    });
  }

  function renderToolbar() {
    const toolbar = el("div", "toolbar");
    const tabs = el("div", "filter-tabs");
    [["all", "All"], ["open", "Open"], ["closed", "Closed"]].forEach(([value, label]) => {
      const tab = actionButton(label, "filter-tab" + (state.filter === value ? " is-active" : ""), () => {
        state.filter = value;
        render();
      });
      tab.setAttribute("aria-pressed", String(state.filter === value));
      tabs.appendChild(tab);
    });
    const search = el("input", "control-input search-box");
    search.type = "search";
    search.placeholder = "Search customer or message";
    search.setAttribute("aria-label", "Search conversations");
    search.value = state.search;
    search.addEventListener("input", () => {
      state.search = search.value;
      const current = root.querySelector(".inbox-list");
      if (current) current.replaceWith(renderList());
    });
    toolbar.append(tabs, search);
    return toolbar;
  }

  function renderMessages(conversation) {
    const thread = el("div", "message-thread");
    if (!state.messages.length) thread.appendChild(emptyState("No messages yet", "The conversation has not received a customer message."));
    state.messages.forEach(message => {
      const row = el("div", "message-row " + (message.senderType === "admin" ? "from-team" : "from-customer"));
      const bubble = el("article", "message-bubble");
      bubble.append(
        el("div", "message-meta", (message.senderType === "admin" ? "TEAM" : "CUSTOMER") + " · " + (message.senderName || "Member")),
        el("p", "message-body", message.body),
        el("time", "", formatDate(message.createdAt))
      );
      row.appendChild(bubble);
      thread.appendChild(row);
    });
    return thread;
  }

  function renderCustomerPanel(conversation) {
    const panel = el("aside", "customer-panel");
    const profile = el("section", "context-section");
    profile.append(el("div", "context-title", "Customer profile"));
    addContext(profile, "Full name", conversation.customerName);
    addContext(profile, "Username", conversation.customerUsername ? "@" + conversation.customerUsername.replace(/^@/, "") : "Not provided");
    addContext(profile, "Email", conversation.customerEmail || "Not provided");
    addContext(profile, "Language", conversation.customerLanguage || "Not specified");
    panel.appendChild(profile);

    const caseInfo = el("section", "context-section");
    caseInfo.append(el("div", "context-title", "Case details"));
    addContext(caseInfo, "Status", conversation.status);
    addContext(caseInfo, "Priority", conversation.priority || "medium");
    addContext(caseInfo, "Assigned to", conversation.assignedAdminName || "Unassigned");
    addContext(caseInfo, "Retention expiry", formatDate(conversation.expiresAt));
    if (conversation.followUpAt) addContext(caseInfo, "Follow-up", formatDate(conversation.followUpAt));
    panel.appendChild(caseInfo);

    if (["owner", "admin"].includes(user.role)) {
      const controls = el("section", "context-section");
      controls.append(el("div", "context-title", "Manage case"));
      const priority = el("select", "control-select");
      [["low","Low"],["medium","Medium"],["high","High"]].forEach(([value,label]) => {
        const option = el("option", "", label);
        option.value = value;
        priority.appendChild(option);
      });
      priority.value = conversation.priority || "medium";
      priority.addEventListener("change", async () => {
        priority.disabled = true;
        try {
          await request("/admin/conversations/" + encodeURIComponent(conversation.id) + "/metadata", {
            method: "PATCH", body: { priority: priority.value }
          });
          showToast("Case priority updated.");
          try { await loadDetail(conversation.id); }
          catch { showToast("Priority saved, but the case view could not refresh yet.", "warning"); }
        } catch (error) {
          showToast(error.message || "Priority could not be updated.", "error");
          priority.value = conversation.priority || "medium";
        } finally { priority.disabled = false; }
      });
      controls.append(el("label", "field", "Priority"), priority);
      const follow = actionButton(conversation.followUpAt ? "Change follow-up" : "Schedule follow-up", "button button-secondary", () => openFollowupDialog(conversation));
      follow.style.width = "100%";
      follow.style.marginTop = "10px";
      controls.appendChild(follow);
      if (state.admins.length) {
        const assign = el("select", "control-select");
        const blank = el("option", "", "Unassigned");
        blank.value = "";
        assign.appendChild(blank);
        state.admins.filter(account => account.active !== false).forEach(account => {
          const option = el("option", "", account.name + " · " + account.role);
          option.value = String(account.id);
          assign.appendChild(option);
        });
        assign.value = conversation.assignedAdminId ? String(conversation.assignedAdminId) : "";
        assign.setAttribute("aria-label", "Assign conversation");
        assign.style.marginTop = "10px";
        assign.addEventListener("change", async () => {
          assign.disabled = true;
          try {
            await request("/admin/conversations/" + encodeURIComponent(conversation.id) + "/assignment", {
              method: "PATCH", body: { adminId: assign.value ? Number(assign.value) : null }
            });
            showToast("Conversation assignment updated.");
            try {
              await loadList();
              await loadDetail(conversation.id);
            } catch {
              showToast("Assignment saved, but the conversation view could not refresh yet.", "warning");
            }
          } catch (error) {
            showToast(error.message || "Assignment could not be updated.", "error");
            assign.value = conversation.assignedAdminId ? String(conversation.assignedAdminId) : "";
          } finally { assign.disabled = false; }
        });
        controls.appendChild(assign);
      }
      panel.appendChild(controls);
    }
    return panel;
  }

  function addContext(section, label, value) {
    const row = el("div", "context-line");
    row.append(el("span", "", label), el("strong", "", value || "—"));
    section.appendChild(row);
  }

  function closeSelectedConversation() {
    state.detailSequence += 1;
    state.selectedId = "";
    state.conversation = null;
    state.messages = [];
    state.loadingDetail = false;
    state.detailError = null;
    render();
  }

  function renderDetail() {
    const panel = el("section", "inbox-detail");
    if (!state.selectedId) {
      panel.appendChild(emptyState("Select a conversation", "Choose a customer from the queue to review the conversation and respond."));
      return panel;
    }
    if (state.loadingDetail) {
      panel.appendChild(emptyState("Loading conversation", "Retrieving the latest messages and customer details."));
      return panel;
    }
    if (state.detailError) {
      panel.appendChild(emptyState("Conversation could not be loaded", state.detailError.message || "The service could not retrieve this conversation."));
      panel.appendChild(actionButton("Retry", "button button-secondary", () => {
        loadDetail(state.selectedId).catch(error => showToast(error.message || "Conversation could not be opened.", "error"));
      }));
      return panel;
    }
    if (!state.conversation) {
      panel.appendChild(emptyState("Select a conversation", "Choose a customer from the queue to review the conversation and respond."));
      return panel;
    }
    const conversation = state.conversation;
    const header = el("header", "conversation-header");
    const identity = el("div", "conversation-person");
    identity.append(el("span", "avatar", initials(conversation.customerName)));
    const copy = el("div");
    copy.append(el("strong", "", conversation.customerName || "Customer"));
    copy.append(el("small", "", conversation.customerUsername ? "@" + conversation.customerUsername.replace(/^@/, "") : "Guest customer"));
    identity.appendChild(copy);
    header.appendChild(identity);
    const actions = el("div", "conversation-actions");
    actions.appendChild(statePill(conversation.status === "open" ? "Open" : "Closed", conversation.status === "open" ? "success" : "neutral"));
    actions.appendChild(actionButton("Back to list", "button button-secondary conversation-back-button", closeSelectedConversation));
    if (["owner", "admin"].includes(user.role)) {
      actions.appendChild(actionButton(conversation.status === "open" ? "Close" : "Reopen", "button button-secondary", async () => {
        try {
          await request("/admin/conversations/" + encodeURIComponent(conversation.id), {
            method: "PATCH", body: { status: conversation.status === "open" ? "closed" : "open" }
          });
          showToast(conversation.status === "open" ? "Conversation closed." : "Conversation reopened.");
          await loadList();
          await loadDetail(conversation.id);
        } catch (error) { showToast(error.message || "Status could not be changed.", "error"); }
      }));
    }
    header.appendChild(actions);
    const thread = renderMessages(conversation);
    const composer = el("form", "reply-composer");
    const input = el("textarea", "control-textarea");
    input.rows = 3;
    input.maxLength = 3000;
    input.placeholder = conversation.status === "open" ? "Write a reply to the customer…" : "Reopen this conversation before replying.";
    input.disabled = conversation.status !== "open";
    input.setAttribute("aria-label", "Customer reply");
    let pendingMessageId = requestId();
    const foot = el("div", "composer-foot");
    foot.append(el("small", "", "Enter to send · Shift + Enter for a new line"));
    const send = actionButton("Send reply", "button button-primary", null, "submit");
    send.disabled = conversation.status !== "open";
    foot.appendChild(send);
    composer.append(input, foot);
    input.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault();
        if (input.value.trim()) composer.requestSubmit();
      }
    });
    composer.addEventListener("submit", async event => {
      event.preventDefault();
      const message = input.value.trim();
      if (!message || send.disabled) return;
      send.disabled = true;
      send.textContent = "Sending…";
      try {
        await request("/admin/conversations/" + encodeURIComponent(conversation.id) + "/messages", {
          method: "POST", body: { message, clientMessageId: pendingMessageId }
        });
      } catch (error) {
        showToast(error.message || "The reply could not be sent. Your message remains in the composer.", "error");
        send.disabled = false;
        send.textContent = "Retry reply";
        return;
      }

      // The server confirmed the send. Clear the draft and rotate the idempotency key
      // before any secondary refresh request can fail.
      input.value = "";
      pendingMessageId = requestId();
      showToast("Reply sent.");
      send.disabled = false;
      send.textContent = "Send reply";
      try {
        await loadList();
        await loadDetail(conversation.id);
      } catch {
        showToast("Reply sent, but the conversation view could not refresh yet.", "warning");
      }
    });
    panel.append(header, thread, composer);
    return panel;
  }

  function render() {
    root.replaceChildren();
    root.appendChild(pageHeading(
      user.role === "agent" ? "My conversations" : "Conversations",
      user.role === "agent" ? "Review and respond to conversations assigned to your account." : "Review customer messages, manage case details and keep responses moving."
    ));
    const toolbar = el("div", "toolbar");
    const tabs = el("div", "filter-tabs");
    [["all","All"],["open","Open"],["closed","Closed"]].forEach(([value,label]) => {
      const tab = actionButton(label, "filter-tab" + (state.filter === value ? " is-active" : ""), () => {
        state.filter = value;
        const list = root.querySelector(".inbox-list");
        if (list) list.replaceWith(renderList());
      });
      tabs.appendChild(tab);
    });
    const search = el("input", "control-input search-box");
    search.type = "search";
    search.placeholder = "Search customer, username or message";
    search.value = state.search;
    search.setAttribute("aria-label", "Search conversations");
    search.addEventListener("input", () => {
      state.search = search.value;
      const list = root.querySelector(".inbox-list");
      if (list) list.replaceWith(renderList());
    });
    toolbar.append(tabs, search);

    const board = el("div", "inbox-board");
    board.append(renderList(), renderDetail());
    if (state.conversation && state.conversation.id === state.selectedId) board.appendChild(renderCustomerPanel(state.conversation));
    else {
      const aside = el("aside", "customer-panel");
      aside.appendChild(emptyState("Customer details", "Customer context appears when you select a conversation."));
      board.appendChild(aside);
    }
    root.append(toolbar, board);
  }

  await loadList();
  render();
  return root;
}
