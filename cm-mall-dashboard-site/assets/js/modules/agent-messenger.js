import { request, requestId } from "../core/api.js";
import { el, actionButton, initials, formatDate, showToast } from "../core/dom.js";
import { mountAgentOwnerCard } from "./agent-owner-card.js";

const POLL_INTERVAL_MS = 3000;

export async function renderAgentMessenger(user) {
  const state = {
    conversations: [],
    filter: "all",
    search: "",
    selectedId: "",
    conversation: null,
    messages: [],
    detailsOpen: false,
    detailSequence: 0,
    lastUnread: new Map(),
    hasListSnapshot: false,
    polling: false,
    disposed: false,
  };
  let cleanupOwnerCard = () => {};

  const root = el("section", "agent-messenger");
  const sidebar = el("aside", "messenger-sidebar");
  const sidebarHeader = el("header", "messenger-sidebar-header");
  const sidebarTitle = el("div", "messenger-sidebar-title");
  sidebarTitle.append(el("strong", "", "Chats"), el("small", "", "Customer conversations"));
  const live = el("span", "messenger-live");
  live.append(el("span", "messenger-live-dot"), el("span", "", "Live"));
  sidebarHeader.append(sidebarTitle, live);

  const searchWrap = el("label", "messenger-search");
  const searchIcon = el("span", "messenger-search-icon", "⌕");
  const searchInput = el("input", "messenger-search-input");
  searchInput.type = "search";
  searchInput.placeholder = "Search customers";
  searchInput.autocomplete = "off";
  searchInput.setAttribute("aria-label", "Search customers");
  searchWrap.append(searchIcon, searchInput);

  const filterBar = el("div", "messenger-filters");
  const listHost = el("div", "messenger-chat-list");
  listHost.setAttribute("role", "list");
  const sidebarFooter = el("footer", "messenger-sidebar-footer");
  sidebarFooter.append(el("span", "messenger-secure-dot"), el("span", "", "Private customer support inbox"));

  const chat = el("section", "messenger-chat");
  const emptyChat = el("div", "messenger-empty");
  const emptyMark = el("div", "messenger-empty-mark", "CM");
  const emptyTitle = el("strong", "", "Your customer inbox");
  const emptyCopy = el("p", "", "Select a conversation to read the customer's message and reply.");
  emptyChat.append(emptyMark, emptyTitle, emptyCopy);

  const chatContent = el("div", "messenger-chat-content");
  const chatHeader = el("header", "messenger-chat-header");
  const threadHost = el("div", "messenger-thread");
  threadHost.setAttribute("aria-live", "polite");
  threadHost.setAttribute("aria-relevant", "additions text");
  const composerHost = el("div", "messenger-composer-host");
  chatContent.append(chatHeader, threadHost, composerHost);

  const detailsPanel = el("aside", "messenger-details");
  const detailsHeader = el("header", "messenger-details-header");
  detailsHeader.append(el("strong", "", "Customer details"));
  const closeDetails = actionButton("×", "messenger-details-close", () => toggleDetails(false));
  closeDetails.setAttribute("aria-label", "Close customer details");
  detailsHeader.appendChild(closeDetails);
  const detailsBody = el("div", "messenger-details-body");
  detailsPanel.append(detailsHeader, detailsBody);

  sidebar.append(sidebarHeader, searchWrap, filterBar, listHost, sidebarFooter);
  chat.append(emptyChat, chatContent);
  root.append(sidebar, chat, detailsPanel);

  searchInput.addEventListener("input", () => {
    state.search = searchInput.value.trim().toLocaleLowerCase();
    renderList();
  });

  function visibleConversations() {
    return state.conversations.filter(item => {
      const unread = Number(item.unreadForAdmin || 0) > 0;
      if (state.filter === "unread" && !unread) return false;
      if (state.filter === "open" && item.status !== "open") return false;
      if (state.filter === "closed" && item.status !== "closed") return false;
      if (!state.search) return true;
      return [
        item.customerName,
        item.customerUsername,
        item.customerEmail,
        item.lastMessagePreview,
      ].some(value => String(value || "").toLocaleLowerCase().includes(state.search));
    });
  }

  function renderFilters() {
    filterBar.replaceChildren();
    const counts = [
      ["all", "All"],
      ["unread", "Unread"],
      ["open", "Open"],
      ["closed", "Closed"],
    ];
    for (const [value, label] of counts) {
      const button = actionButton(label, "messenger-filter" + (state.filter === value ? " is-active" : ""), () => {
        state.filter = value;
        renderFilters();
        renderList();
      });
      button.setAttribute("aria-pressed", String(state.filter === value));
      filterBar.appendChild(button);
    }
  }

  function renderList() {
    const items = visibleConversations();
    listHost.replaceChildren();
    if (!items.length) {
      const empty = el("div", "messenger-list-empty");
      empty.append(
        el("strong", "", state.search ? "No results found" : state.filter === "unread" ? "You're all caught up" : "No conversations yet"),
        el("p", "", state.search ? "Try another customer name or username." : "New customer messages assigned to you will appear here.")
      );
      listHost.appendChild(empty);
    } else {
      for (const item of items) {
        const selected = String(item.id) === state.selectedId;
        const row = actionButton("", "messenger-chat-item" + (selected ? " is-selected" : ""), () => {
          void selectConversation(item.id);
        });
        row.setAttribute("aria-current", selected ? "true" : "false");
        row.setAttribute("aria-label", "Open chat with " + (item.customerName || "Customer"));

        const avatar = el("span", "messenger-avatar", initials(item.customerName || "Customer"));
        const copy = el("span", "messenger-chat-copy");
        const top = el("span", "messenger-chat-item-top");
        top.append(
          el("strong", "messenger-customer-name", item.customerName || "Customer"),
          el("time", "messenger-chat-time", formatDate(item.lastMessageAt))
        );
        const bottom = el("span", "messenger-chat-item-bottom");
        const preview = item.lastMessagePreview || "No message yet";
        bottom.append(el("span", "messenger-chat-preview", preview));
        const unread = Number(item.unreadForAdmin || 0);
        const meta = el("span", "messenger-chat-item-meta");
        if (unread > 0) meta.appendChild(el("span", "messenger-unread-badge", unread > 99 ? "99+" : String(unread)));
        else if (item.status === "closed") meta.appendChild(el("span", "messenger-closed-label", "Closed"));
        else if (item.customerOnline) meta.appendChild(el("span", "messenger-online-label", "Online"));
        bottom.appendChild(meta);
        copy.append(top, bottom);
        row.append(avatar, copy);
        listHost.appendChild(row);
      }
    }
    const visibleCount = items.length;
    sidebarTitle.querySelector("small").textContent = visibleCount + (visibleCount === 1 ? " conversation" : " conversations");
  }

  function setChatEmpty(title, message) {
    emptyChat.replaceChildren(
      el("div", "messenger-empty-mark", "CM"),
      el("strong", "", title),
      el("p", "", message)
    );
    emptyChat.hidden = false;
    chatContent.hidden = true;
  }

  function closeSelectedConversation() {
    state.detailSequence += 1;
    state.selectedId = "";
    state.conversation = null;
    state.messages = [];
    state.detailsOpen = false;
    root.classList.remove("has-active-chat", "details-open");
    setChatEmpty("Your customer inbox", "Select a conversation to read the customer's message and reply.");
    chatHeader.replaceChildren();
    threadHost.replaceChildren();
    composerHost.replaceChildren();
    detailsBody.replaceChildren();
    renderList();
  }

  async function toggleConversationStatus(conversation, button) {
    const nextStatus = conversation.status === "open" ? "closed" : "open";
    button.disabled = true;
    try {
      await request("/admin/conversations/" + encodeURIComponent(conversation.id), {
        method: "PATCH",
        body: { status: nextStatus },
      });
    } catch (error) {
      showToast(error.message || "Conversation status could not be changed.", "error");
      if (button.isConnected) button.disabled = false;
      return;
    }

    showToast(nextStatus === "closed" ? "Conversation closed." : "Conversation reopened.");
    try {
      await loadList({ silent: true });
      await refreshSelected({ silent: true });
      renderList();
    } catch {
      showToast("Status saved, but the inbox could not refresh yet.", "warning");
    } finally {
      if (button.isConnected) button.disabled = false;
    }
  }

  function updateHeader() {
    const conversation = state.conversation || state.conversations.find(item => String(item.id) === state.selectedId);
    if (!conversation) {
      chatHeader.replaceChildren();
      return;
    }
    chatHeader.replaceChildren();
    const identity = el("div", "messenger-chat-identity");
    const back = actionButton("‹", "messenger-back-button", closeSelectedConversation);
    back.setAttribute("aria-label", "Back to conversations");
    back.title = "Back to conversations";
    const avatar = el("span", "messenger-avatar messenger-avatar-large", initials(conversation.customerName || "Customer"));
    const copy = el("div", "messenger-chat-identity-copy");
    copy.append(el("strong", "", conversation.customerName || "Customer"));
    const username = conversation.customerUsername
      ? "@" + String(conversation.customerUsername).replace(/^@/, "")
      : "Customer";
    const status = el("small", "", conversation.customerOnline ? "Online" : username);
    if (conversation.customerOnline) status.classList.add("is-online");
    copy.appendChild(status);
    identity.append(back, avatar, copy);

    const actions = el("div", "messenger-chat-actions");
    const stateLabel = el("span", "messenger-conversation-state " + (conversation.status === "open" ? "is-open" : "is-closed"), conversation.status === "open" ? "Open" : "Closed");
    const statusAction = actionButton(
      conversation.status === "open" ? "Close" : "Reopen",
      "messenger-status-button",
      () => void toggleConversationStatus(conversation, statusAction)
    );
    const info = actionButton("Details", "messenger-info-button" + (state.detailsOpen ? " is-active" : ""), () => toggleDetails(!state.detailsOpen));
    info.setAttribute("aria-expanded", String(state.detailsOpen));
    actions.append(stateLabel, statusAction, info);
    chatHeader.append(identity, actions);
  }

  function appendDetail(label, value) {
    const row = el("div", "messenger-detail-row");
    row.append(el("span", "", label), el("strong", "", value || "—"));
    detailsBody.appendChild(row);
  }

  function renderDetails() {
    const conversation = state.conversation;
    detailsBody.replaceChildren();
    if (!conversation) return;
    const avatar = el("div", "messenger-details-profile");
    avatar.append(
      el("span", "messenger-avatar messenger-avatar-profile", initials(conversation.customerName || "Customer")),
      el("strong", "", conversation.customerName || "Customer"),
      el("small", "", conversation.customerUsername ? "@" + String(conversation.customerUsername).replace(/^@/, "") : "Customer")
    );
    detailsBody.appendChild(avatar);
    const section = el("section", "messenger-detail-section");
    section.append(el("span", "messenger-detail-section-title", "CONTACT"));
    appendDetailTo(section, "Customer ID", conversation.customerId);
    appendDetailTo(section, "Email", conversation.customerEmail);
    appendDetailTo(section, "Language", conversation.customerLanguage);
    detailsBody.append(section);
    const status = el("section", "messenger-detail-section");
    status.append(el("span", "messenger-detail-section-title", "CONVERSATION"));
    appendDetailTo(status, "Status", conversation.status === "open" ? "Open" : "Closed");
    appendDetailTo(status, "Assigned to", conversation.assignedAdminName || user.displayName || user.username);
    appendDetailTo(status, "Expires", formatDate(conversation.expiresAt));
    detailsBody.append(status);
  }

  function appendDetailTo(section, label, value) {
    const row = el("div", "messenger-detail-row");
    row.append(el("span", "", label), el("strong", "", value || "—"));
    section.appendChild(row);
  }

  function toggleDetails(open) {
    state.detailsOpen = Boolean(open);
    root.classList.toggle("details-open", state.detailsOpen);
    if (state.detailsOpen) renderDetails();
    const button = chatHeader.querySelector(".messenger-info-button");
    if (button) button.setAttribute("aria-expanded", String(state.detailsOpen));
    if (button) button.classList.toggle("is-active", state.detailsOpen);
  }

  function renderMessages() {
    const wasNearBottom = threadHost.scrollHeight - threadHost.scrollTop - threadHost.clientHeight < 100;
    threadHost.replaceChildren();
    if (!state.messages.length) {
      const empty = el("div", "messenger-thread-empty");
      empty.append(el("span", "", "No messages yet"), el("small", "", "The customer's first message will appear here."));
      threadHost.appendChild(empty);
      return;
    }
    for (const message of state.messages) {
      const outgoing = message.senderType === "admin";
      const row = el("div", "messenger-message-row " + (outgoing ? "is-outgoing" : "is-incoming"));
      const bubble = el("article", "messenger-message-bubble");
      bubble.append(
        el("p", "messenger-message-body", message.body),
        el("time", "messenger-message-time", formatDate(message.createdAt))
      );
      row.appendChild(bubble);
      threadHost.appendChild(row);
    }
    if (wasNearBottom) threadHost.scrollTop = threadHost.scrollHeight;
  }

  function renderComposer() {
    composerHost.replaceChildren();
    const conversation = state.conversation;
    const composer = el("form", "messenger-composer");
    const input = el("textarea", "messenger-message-input");
    input.rows = 1;
    input.maxLength = 3000;
    input.placeholder = conversation?.status === "open" ? "Message customer…" : "This conversation is closed";
    input.disabled = conversation?.status !== "open";
    input.setAttribute("aria-label", "Write a customer reply");
    const send = actionButton("Send", "messenger-send-button", null, "submit");
    send.disabled = true;
    let pendingMessageId = requestId();
    input.addEventListener("input", () => {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 132) + "px";
      send.disabled = !input.value.trim() || conversation?.status !== "open";
    });
    input.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault();
        if (input.value.trim() && !send.disabled) composer.requestSubmit();
      }
    });
    composer.append(input, send);
    composer.addEventListener("submit", async event => {
      event.preventDefault();
      const message = input.value.trim();
      if (!message || send.disabled || !state.selectedId) return;
      send.disabled = true;
      send.textContent = "Sending…";
      try {
        await request("/admin/conversations/" + encodeURIComponent(state.selectedId) + "/messages", {
          method: "POST",
          body: { message, clientMessageId: pendingMessageId },
        });
      } catch (error) {
        showToast(error.message || "Your reply could not be sent. The draft has been kept.", "error");
        send.disabled = false;
        send.textContent = "Retry";
        return;
      }
      input.value = "";
      input.style.height = "auto";
      pendingMessageId = requestId();
      send.textContent = "Send";
      send.disabled = true;
      showToast("Reply sent.");
      await refreshAfterReply();
    });
    composerHost.appendChild(composer);
    if (conversation?.status !== "open") {
      const notice = el("div", "messenger-closed-notice", "This conversation is closed. Contact the Owner if it needs to be reopened.");
      composerHost.appendChild(notice);
    }
  }

  async function refreshAfterReply() {
    try {
      await Promise.all([loadList({ silent: true }), refreshSelected({ silent: true })]);
    } catch {
      showToast("Reply sent, but the inbox could not refresh yet.", "warning");
    }
  }

  async function refreshSelected({ silent = false } = {}) {
    if (!state.selectedId) return;
    const sequence = state.detailSequence;
    const id = state.selectedId;
    const result = await request("/admin/conversations/" + encodeURIComponent(id) + "/messages?markRead=1", { timeoutMs: 9000 });
    if (sequence !== state.detailSequence || id !== state.selectedId || state.disposed) return;
    const previousSignature = state.messages.map(item => item.id).join("|");
    const listItem = state.conversations.find(item => String(item.id) === id);
    if (listItem) result.conversation.customerOnline = listItem.customerOnline;
    state.conversation = result.conversation;
    state.messages = result.messages || [];
    updateHeader();
    if (previousSignature !== state.messages.map(item => item.id).join("|")) renderMessages();
    if (state.detailsOpen) renderDetails();
    const input = composerHost.querySelector(".messenger-message-input");
    const send = composerHost.querySelector(".messenger-send-button");
    if (input && result.conversation.status !== "open") {
      input.disabled = true;
      input.placeholder = "This conversation is closed";
      if (send) send.disabled = true;
      if (!composerHost.querySelector(".messenger-closed-notice")) {
        composerHost.appendChild(el("div", "messenger-closed-notice", "This conversation is closed. Contact the Owner if it needs to be reopened."));
      }
    } else if (input) {
      input.disabled = false;
      input.placeholder = "Message customer…";
      if (send) send.disabled = !input.value.trim();
      composerHost.querySelector(".messenger-closed-notice")?.remove();
    }
  }

  async function selectConversation(id) {
    state.selectedId = String(id);
    state.conversation = state.conversations.find(item => String(item.id) === state.selectedId) || null;
    state.messages = [];
    state.detailSequence += 1;
    const sequence = state.detailSequence;
    root.classList.add("has-active-chat");
    root.classList.remove("details-open");
    state.detailsOpen = false;
    emptyChat.hidden = true;
    chatContent.hidden = false;
    updateHeader();
    threadHost.replaceChildren(el("div", "messenger-loading", "Loading conversation…"));
    renderComposer();
    renderList();
    try {
      const result = await request("/admin/conversations/" + encodeURIComponent(id) + "/messages?markRead=1");
      if (sequence !== state.detailSequence || state.selectedId !== String(id) || state.disposed) return;
      const listItem = state.conversations.find(item => String(item.id) === String(id));
      if (listItem) result.conversation.customerOnline = listItem.customerOnline;
      state.conversation = result.conversation;
      state.messages = result.messages || [];
      renderChatReady();
    } catch (error) {
      if (sequence !== state.detailSequence || state.disposed) return;
      threadHost.replaceChildren(
        el("div", "messenger-thread-error", error.message || "Conversation could not be loaded."),
        actionButton("Try again", "messenger-retry-button", () => void selectConversation(id))
      );
    }
  }

  function renderChatReady() {
    updateHeader();
    renderMessages();
    renderComposer();
    if (state.detailsOpen) renderDetails();
  }

  async function loadList({ silent = false } = {}) {
    const result = await request("/admin/conversations?status=all&limit=100", { timeoutMs: 9000 });
    const next = result.conversations || [];
    const nextUnread = new Map(next.map(item => [String(item.id), Number(item.unreadForAdmin || 0)]));
    if (state.hasListSnapshot && !silent) {
      for (const item of next) {
        const id = String(item.id);
        const increased = (nextUnread.get(id) || 0) > (state.lastUnread.get(id) || 0);
        if (increased && id !== state.selectedId) showToast("New customer message from " + (item.customerName || "a customer") + ".");
      }
    }
    state.lastUnread = nextUnread;
    state.hasListSnapshot = true;
    state.conversations = next.sort((a, b) => new Date(b.lastMessageAt || b.createdAt || 0) - new Date(a.lastMessageAt || a.createdAt || 0));
    renderList();
    if (state.selectedId) updateHeader();
  }

  function poll() {
    if (state.polling || state.disposed || document.hidden) return;
    if (!root.isConnected) { cleanup(); return; }
    state.polling = true;
    Promise.allSettled([
      loadList(),
      state.selectedId ? refreshSelected({ silent: true }) : Promise.resolve(),
    ]).finally(() => { state.polling = false; });
  }

  renderFilters();
  setChatEmpty("Your customer inbox", "Select a conversation to read the customer's message and reply.");
  await loadList();
  if (!state.selectedId) renderList();

  cleanupOwnerCard = mountAgentOwnerCard(document.querySelector("#agent-owner-contact"));
  const timer = window.setInterval(poll, POLL_INTERVAL_MS);
  const onVisibility = () => { if (!document.hidden) poll(); };
  const cleanup = () => {
    state.disposed = true;
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", cleanup);
    cleanupOwnerCard();
  };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", cleanup, { once: true });

  return root;
}
