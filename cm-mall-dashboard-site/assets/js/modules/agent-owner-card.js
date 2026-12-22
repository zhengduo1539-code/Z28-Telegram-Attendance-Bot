import { request, requestId } from "../core/api.js";
import { el, actionButton, initials, formatDate, showToast } from "../core/dom.js";

const POLL_MS = 3000;

export function mountAgentOwnerCard(button) {
  if (!button) return () => {};

  const state = {
    open: false,
    busy: false,
    refreshing: false,
    disposed: false,
    threadId: null,
    ownerName: "Workspace Owner",
    ownerOnline: false,
    messages: [],
    lastSignature: "",
    pollTimer: null,
  };

  const card = el("section", "agent-owner-popover");
  card.hidden = true;
  card.id = "agent-owner-message-card";
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "false");
  card.setAttribute("aria-label", "Private conversation with the Owner");

  const header = el("header", "agent-owner-card-header");
  const ownerAvatar = el("span", "agent-owner-card-avatar", "OW");
  const headingCopy = el("div", "agent-owner-card-heading");
  const ownerTitle = el("strong", "", state.ownerName);
  const ownerStatus = el("small", "", "Private channel");
  headingCopy.append(ownerTitle, ownerStatus);
  const close = actionButton("×", "agent-owner-card-close", () => closeCard(true));
  close.setAttribute("aria-label", "Close Contact Owner card");
  header.append(ownerAvatar, headingCopy, close);

  const privacy = el("div", "agent-owner-card-privacy");
  privacy.append(el("span", "agent-owner-card-lock", "●"), el("span", "", "Private conversation · Only you and the Owner can read these messages."));

  const thread = el("div", "agent-owner-card-thread");
  thread.setAttribute("aria-live", "polite");
  thread.setAttribute("aria-relevant", "additions text");
  const composerHost = el("div", "agent-owner-card-composer-host");

  card.append(header, privacy, thread, composerHost);
  document.body.appendChild(card);

  function setOwnerStatus(online) {
    state.ownerOnline = Boolean(online);
    ownerStatus.textContent = state.ownerOnline ? "Online" : "Away";
    ownerStatus.classList.toggle("is-online", state.ownerOnline);
    ownerAvatar.classList.toggle("is-online", state.ownerOnline);
  }

  function renderMessages(forceBottom = false) {
    const nearBottom = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 70;
    thread.replaceChildren();

    if (!state.threadId) {
      thread.appendChild(el("div", "agent-owner-card-state", "Connecting to the Owner…"));
      return;
    }

    if (!state.messages.length) {
      const empty = el("div", "agent-owner-card-state");
      empty.append(el("strong", "", "Start a private conversation"), el("small", "", "Send a message directly to the workspace Owner."));
      thread.appendChild(empty);
      return;
    }

    for (const message of state.messages) {
      const mine = Boolean(message.isMine);
      const row = el("div", "agent-owner-message-row" + (mine ? " is-outgoing" : " is-incoming"));
      const bubble = el("article", "agent-owner-message-bubble");
      bubble.append(
        el("p", "agent-owner-message-body", message.body),
        el("span", "agent-owner-message-meta",
          formatDate(message.createdAt) + (mine ? (message.seenByRecipient ? " · Seen" : " · Sent") : "")
        )
      );
      row.appendChild(bubble);
      thread.appendChild(row);
    }

    if (forceBottom || nearBottom) thread.scrollTop = thread.scrollHeight;
  }

  function setComposerEnabled(enabled) {
    const input = composerHost.querySelector(".agent-owner-card-input");
    const send = composerHost.querySelector(".agent-owner-card-send");
    if (input) {
      input.disabled = !enabled;
      input.placeholder = enabled ? "Message the Owner…" : "Owner contact is unavailable";
    }
    if (send) send.disabled = !enabled || !input?.value.trim();
  }

  let pendingMessageId = requestId();

  function renderComposer() {
    composerHost.replaceChildren();
    const form = el("form", "agent-owner-card-composer");
    const input = el("textarea", "agent-owner-card-input");
    input.rows = 2;
    input.maxLength = 3000;
    input.placeholder = state.threadId ? "Message the Owner…" : "Connecting to Owner…";
    input.disabled = !state.threadId;
    input.setAttribute("aria-label", "Private message to the Owner");
    const send = actionButton("Send", "agent-owner-card-send", null, "submit");
    send.disabled = !state.threadId;

    input.addEventListener("input", () => {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 108) + "px";
      send.disabled = !input.value.trim() || !state.threadId;
    });
    input.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault();
        if (input.value.trim() && !send.disabled) form.requestSubmit();
      }
    });

    form.append(input, send);
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const body = input.value.trim();
      if (!body || !state.threadId || state.busy || send.disabled) return;
      state.busy = true;
      input.disabled = true;
      send.disabled = true;
      send.textContent = "Sending…";
      let sent = false;
      try {
        const result = await request("/admin/team-chat/messages", {
          method: "POST",
          body: {
            agentId: state.threadId,
            message: body,
            clientMessageId: pendingMessageId,
          },
        });
        if (result.message && !state.messages.some(item => String(item.id) === String(result.message.id))) {
          state.messages.push(result.message);
        }
        input.value = "";
        input.style.height = "auto";
        pendingMessageId = requestId();
        renderMessages(true);
        showToast("Private message sent.");
        send.textContent = "Send";
        send.disabled = true;
        sent = true;
      } catch (error) {
        showToast(error.message || "Message could not be sent. Your draft is still available.", "error");
        send.textContent = "Retry";
        send.disabled = !input.value.trim();
      } finally {
        input.disabled = false;
        state.busy = false;
        if (sent) refresh({ silent: true }).catch(() => {});
      }
    });

    composerHost.appendChild(form);
  }

  async function refresh({ silent = false } = {}) {
    if (state.disposed || state.busy || state.refreshing) return;
    state.refreshing = true;
    try {
      const threadResult = await request("/admin/team-chat/threads", { timeoutMs: 8000 });
      const ownerThread = (threadResult.threads || [])[0];
      if (!ownerThread) {
        state.threadId = null;
        state.ownerName = "Workspace Owner";
        setOwnerStatus(false);
        ownerTitle.textContent = state.ownerName;
        thread.replaceChildren(el("div", "agent-owner-card-state", "The Owner account is currently unavailable."));
        setComposerEnabled(false);
        return;
      }

      const requestedId = Number(ownerThread.agentId);
      const changedThread = state.threadId !== requestedId;
      state.threadId = requestedId;
      state.ownerName = ownerThread.displayName || "Workspace Owner";
      ownerTitle.textContent = state.ownerName;
      setOwnerStatus(ownerThread.peerOnline);

      const result = await request("/admin/team-chat/messages?agentId=" + encodeURIComponent(String(requestedId)), { timeoutMs: 8000 });
      if (state.disposed || !state.open || state.threadId !== requestedId) return;

      const nextMessages = result.messages || [];
      const nextSignature = nextMessages.map(item => String(item.id)).join("|");
      const incoming = nextMessages.filter(item => !item.isMine && !state.messages.some(previous => String(previous.id) === String(item.id)));
      const changed = changedThread || nextSignature !== state.lastSignature;
      state.messages = nextMessages;
      state.lastSignature = nextSignature;

      if (changed) renderMessages(incoming.length > 0 || changedThread);
      if (incoming.length && !silent) {
        showToast(incoming.length === 1 ? "New private message from the Owner." : incoming.length + " new private messages from the Owner.");
      }
      setComposerEnabled(true);
    } finally {
      state.refreshing = false;
    }
  }

  function placeCard() {
    const rect = button.getBoundingClientRect();
    const width = Math.min(390, window.innerWidth - 24);
    const rightGap = Math.max(12, window.innerWidth - rect.right);
    card.style.width = width + "px";
    card.style.right = Math.min(rightGap, Math.max(12, window.innerWidth - width - 12)) + "px";
    card.style.top = Math.max(58, rect.bottom + 8) + "px";
    card.style.maxHeight = Math.max(160, window.innerHeight - rect.bottom - 16) + "px";
  }

  async function openCard() {
    if (state.disposed) return;
    state.open = true;
    card.hidden = false;
    button.classList.add("is-open");
    button.setAttribute("aria-expanded", "true");
    placeCard();
    renderComposer();
    renderMessages();
    try {
      await refresh({ silent: true });
    } catch (error) {
      thread.replaceChildren(
        el("div", "agent-owner-card-state", error.message || "Could not connect to the Owner."),
        actionButton("Try again", "agent-owner-card-retry", () => void openCardRefresh())
      );
      setComposerEnabled(false);
    }
    if (state.open) {
      const input = composerHost.querySelector(".agent-owner-card-input");
      input?.focus({ preventScroll: true });
      state.pollTimer = window.setInterval(() => {
        if (!state.open || state.disposed || document.hidden) return;
        refresh({ silent: false }).catch(() => {});
      }, POLL_MS);
    }
  }

  async function openCardRefresh() {
    try {
      await refresh();
      renderComposer();
    } catch (error) {
      thread.replaceChildren(el("div", "agent-owner-card-state", error.message || "Could not connect to the Owner."));
    }
  }

  function closeCard(restoreFocus = false) {
    state.open = false;
    card.hidden = true;
    button.classList.remove("is-open");
    button.setAttribute("aria-expanded", "false");
    if (state.pollTimer) window.clearInterval(state.pollTimer);
    state.pollTimer = null;
    if (restoreFocus) button.focus({ preventScroll: true });
  }

  function onButtonClick(event) {
    event.preventDefault();
    if (state.open) closeCard(false);
    else void openCard();
  }

  function onDocumentClick(event) {
    if (!state.open) return;
    if (card.contains(event.target) || button.contains(event.target)) return;
    closeCard(false);
  }

  function onKeyDown(event) {
    if (event.key === "Escape" && state.open) {
      event.preventDefault();
      closeCard(true);
    }
  }

  function onResize() {
    if (state.open) placeCard();
  }

  function onVisibility() {
    if (state.open && !document.hidden) refresh({ silent: true }).catch(() => {});
  }

  function cleanup() {
    if (state.disposed) return;
    state.disposed = true;
    closeCard(false);
    button.removeEventListener("click", onButtonClick);
    document.removeEventListener("click", onDocumentClick);
    document.removeEventListener("keydown", onKeyDown, true);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pagehide", cleanup);
    document.querySelector("#topbar-signout")?.removeEventListener("click", cleanup);
    card.remove();
  }

  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-expanded", "false");
  button.addEventListener("click", onButtonClick);
  document.addEventListener("click", onDocumentClick);
  document.addEventListener("keydown", onKeyDown, true);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("resize", onResize);
  window.addEventListener("pagehide", cleanup, { once: true });
  document.querySelector("#topbar-signout")?.addEventListener("click", cleanup, { once: true });

  return cleanup;
}
