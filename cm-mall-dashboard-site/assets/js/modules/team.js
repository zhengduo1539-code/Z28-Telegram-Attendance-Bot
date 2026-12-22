import { request, requestId } from "../core/api.js";
import { el, actionButton, statePill, pageHeading, emptyState, initials, formatDate, showToast } from "../core/dom.js";

const LIVE_REFRESH_MS = 2500;

export async function renderTeam(user) {
  const result = await request("/admin/team-chat/threads");
  let threads = result.threads || [];
  let selectedId = threads.length ? Number(threads[0].agentId) : null;
  let messages = [];
  let peerStatus = {};
  let pollInFlight = false;
  let lastPollFailureAt = 0;
  const root = el("div");
  let rosterNode = null;
  let chatNode = null;
  let messageThreadNode = null;
  let peerPillNode = null;
  let liveStatusNode = null;
  let liveTimer = null;
  let knownMessageIds = new Set();
  let loadSequence = 0;

  async function loadThread() {
    const sequence = ++loadSequence;
    const requestedThreadId = selectedId;
    if (requestedThreadId === null) {
      messages = [];
      peerStatus = {};
      knownMessageIds = new Set();
      return;
    }
    const data = await request("/admin/team-chat/messages?agentId=" + encodeURIComponent(String(requestedThreadId)));
    if (sequence !== loadSequence || requestedThreadId !== selectedId) return;
    messages = data.messages || [];
    peerStatus = data.peerStatus || {};
    knownMessageIds = new Set(messages.map(message => String(message.id)));
  }

  function roleLabel(value) {
    if (value === "owner") return "OWNER";
    if (value === "agent") return "AGENT";
    return "ADMIN";
  }

  function messageList() {
    const thread = el("div", "message-thread");
    if (!messages.length) {
      thread.appendChild(emptyState(
        "Start a private conversation",
        user.role === "owner"
          ? "Only you and this team member can access this conversation."
          : "Only you and the workspace Owner can access this conversation."
      ));
      return thread;
    }
    messages.forEach(message => {
      const row = el("div", "message-row " + (message.isMine ? "from-team" : "from-customer"));
      const bubble = el("article", "message-bubble");
      const meta = el("div", "message-meta", (message.senderName || "Team member") + " · " + roleLabel(message.senderRole));
      const body = el("p", "message-body", message.body);
      const stamp = el("div", "team-message-stamp");
      stamp.appendChild(el("time", "", formatDate(message.createdAt)));
      if (message.isMine) {
        stamp.appendChild(el("small", "team-message-receipt", message.seenByRecipient ? "Seen" : "Sent"));
      }
      bubble.append(meta, body, stamp);
      row.appendChild(bubble);
      thread.appendChild(row);
    });
    return thread;
  }

  function buildRoster() {
    const panel = el("section", "team-roster");
    const heading = el("div", "inbox-panel-head");
    heading.append(
      el("strong", "", user.role === "owner" ? "Team members" : "Workspace Owner"),
      el("span", "", String(threads.length))
    );
    panel.appendChild(heading);
    if (!threads.length) {
      panel.appendChild(emptyState(
        user.role === "owner" ? "No active team members" : "Owner contact unavailable",
        user.role === "owner"
          ? "Active Admin and Agent accounts will appear here."
          : "The Owner account is not currently available. Contact your workspace administrator."
      ));
    }
    threads.forEach(item => {
      const id = Number(item.agentId);
      const row = actionButton("", "team-roster-item" + (id === Number(selectedId) ? " is-selected" : ""), async () => {
        if (id === Number(selectedId)) return;
        const previousId = selectedId;
        selectedId = id;
        row.disabled = true;
        try {
          await loadThread();
          if (selectedId !== id) return;
          refreshRoster();
          replaceChat();
        } catch (error) {
          selectedId = previousId;
          showToast(error.message || "Private conversation could not be loaded.", "error");
          refreshRoster();
        } finally {
          row.disabled = false;
        }
      });
      row.dataset.threadId = String(id);
      row.appendChild(el("span", "avatar", initials(item.displayName)));
      const copy = el("span", "team-roster-copy");
      copy.appendChild(el("strong", "", item.displayName || "Team member"));
      copy.appendChild(el(
        "small",
        "",
        user.role === "owner"
          ? (item.roleLabel || "Staff") + " · @" + String(item.username || "").replace(/^@/, "")
          : "Private one-to-one channel"
      ));
      row.appendChild(copy);
      row.appendChild(statePill(item.peerOnline ? "Online" : "Offline", item.peerOnline ? "success" : "neutral"));
      if (Number(item.unread) > 0) row.appendChild(el("span", "unread-count", String(item.unread)));
      panel.appendChild(row);
    });
    return panel;
  }

  function renderChat() {
    const panel = el("section", "team-chat");
    const active = threads.find(item => Number(item.agentId) === Number(selectedId));
    messageThreadNode = null;
    peerPillNode = null;
    liveStatusNode = null;
    if (!active) {
      panel.appendChild(emptyState(
        user.role === "owner" ? "Select a team member" : "Owner contact unavailable",
        user.role === "owner"
          ? "Choose an Admin or Agent to open a private conversation."
          : "The Owner account is not currently available."
      ));
      return panel;
    }

    const header = el("div", "team-chat-head");
    header.appendChild(el("span", "avatar", initials(active.displayName)));
    header.appendChild(el("strong", "", active.displayName));
    peerPillNode = statePill(peerStatus.online || active.peerOnline ? "Online" : "Offline", peerStatus.online || active.peerOnline ? "success" : "neutral");
    header.appendChild(peerPillNode);
    header.appendChild(el("small", "", "Private one-to-one conversation"));

    liveStatusNode = el("small", "team-live-status", "Live updates active · refreshes automatically");
    messageThreadNode = messageList();

    const composer = el("form", "reply-composer");
    const input = el("textarea", "control-textarea");
    input.rows = 3;
    input.maxLength = 3000;
    input.placeholder = user.role === "owner"
      ? "Write a private message to this team member…"
      : "Message the workspace Owner privately…";
    input.setAttribute("aria-label", user.role === "owner" ? "Private team message" : "Private message to Owner");
    let pendingMessageId = requestId();

    const foot = el("div", "composer-foot");
    foot.appendChild(el(
      "small",
      "",
      "Private one-to-one conversation · Enter to send · Shift + Enter for a new line"
    ));
    const send = actionButton("Send message", "button button-primary", null, "submit");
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
      const body = input.value.trim();
      if (!body || send.disabled) return;
      send.disabled = true;
      send.textContent = "Sending…";
      try {
        const response = await request("/admin/team-chat/messages", {
          method: "POST",
          body: { agentId: selectedId, message: body, clientMessageId: pendingMessageId }
        });
        if (response.message && !knownMessageIds.has(String(response.message.id))) {
          messages.push(response.message);
          knownMessageIds.add(String(response.message.id));
        }
        input.value = "";
        pendingMessageId = requestId();
        showToast("Private message sent.");
        send.disabled = false;
        send.textContent = "Send message";
        renderMessageList(true);
        refreshRoster();
        poll();
      } catch (error) {
        showToast(error.message || "Message could not be sent. Your draft is still available.", "error");
        send.disabled = false;
        send.textContent = "Retry message";
      }
    });

    panel.append(header, liveStatusNode, messageThreadNode, composer);
    return panel;
  }

  function renderMessageList(forceToBottom = false) {
    if (!messageThreadNode) return;
    const wasNearBottom = messageThreadNode.scrollHeight - messageThreadNode.scrollTop - messageThreadNode.clientHeight < 80;
    const next = messageList();
    messageThreadNode.replaceChildren(...next.childNodes);
    if (forceToBottom || wasNearBottom) messageThreadNode.scrollTop = messageThreadNode.scrollHeight;
  }

  function refreshRoster() {
    if (!rosterNode) return;
    const focused = rosterNode.contains(document.activeElement)
      ? document.activeElement?.getAttribute("data-thread-id")
      : null;
    const next = buildRoster();
    rosterNode.replaceWith(next);
    rosterNode = next;
    if (focused) {
      const focusTarget = Array.from(rosterNode.querySelectorAll("[data-thread-id]"))
        .find(node => node.getAttribute("data-thread-id") === focused);
      focusTarget?.focus({ preventScroll: true });
    }
  }

  function replaceChat() {
    if (!chatNode) return;
    const next = renderChat();
    chatNode.replaceWith(next);
    chatNode = next;
  }

  function setLiveState(connected) {
    if (!liveStatusNode) return;
    liveStatusNode.textContent = connected
      ? "Live updates active · new messages appear automatically"
      : "Reconnecting to live messages…";
    liveStatusNode.classList.toggle("is-disconnected", !connected);
  }

  async function poll() {
    if (pollInFlight || document.hidden || !root.isConnected) return;
    pollInFlight = true;
    const activeId = selectedId;
    try {
      const [threadResult, messageResult] = await Promise.all([
        request("/admin/team-chat/threads", { timeoutMs: 8000 }),
        activeId === null
          ? Promise.resolve({ messages: [], peerStatus: {} })
          : request("/admin/team-chat/messages?agentId=" + encodeURIComponent(String(activeId)), { timeoutMs: 8000 })
      ]);
      if (!root.isConnected || activeId !== selectedId) return;

      const nextThreads = threadResult.threads || [];
      const previousIds = new Set(messages.map(message => String(message.id)));
      threads = nextThreads;

      if (selectedId === null && threads.length) {
        selectedId = Number(threads[0].agentId);
        await loadThread();
        refreshRoster();
        replaceChat();
        setLiveState(true);
        return;
      }

      const nextMessages = messageResult.messages || [];
      const incoming = nextMessages.filter(message => !message.isMine && !previousIds.has(String(message.id)));
      messages = nextMessages;
      peerStatus = messageResult.peerStatus || {};
      messages.forEach(message => knownMessageIds.add(String(message.id)));
      renderMessageList(incoming.length > 0);
      refreshRoster();

      if (peerPillNode) {
        const active = threads.find(item => Number(item.agentId) === Number(selectedId));
        const online = peerStatus.online || active?.peerOnline;
        const nextPill = statePill(online ? "Online" : "Offline", online ? "success" : "neutral");
        peerPillNode.replaceWith(nextPill);
        peerPillNode = nextPill;
      }
      setLiveState(true);

      if (incoming.length) {
        const sender = incoming[incoming.length - 1].senderName || (user.role === "owner" ? "Team member" : "Owner");
        showToast(incoming.length === 1
          ? "New private message from " + sender + "."
          : incoming.length + " new private messages from " + sender + "."
        );
      }
    } catch (error) {
      if (error?.status === 401) return;
      setLiveState(false);
      const now = Date.now();
      if (now - lastPollFailureAt > 30000) {
        lastPollFailureAt = now;
        showToast("Live message updates are reconnecting. Your messages remain saved.", "warning");
      }
    } finally {
      pollInFlight = false;
    }
  }

  function render() {
    root.replaceChildren();
    root.appendChild(pageHeading(
      user.role === "owner" ? "Agent Messages" : "Contact to Owner",
      user.role === "owner"
        ? "Private one-to-one conversations with each Admin and Agent. Team members cannot see one another’s messages."
        : "Send a private message directly to the workspace Owner. Other Admins and Agents cannot see this conversation."
    ));
    const board = el("div", "team-board");
    rosterNode = buildRoster();
    chatNode = renderChat();
    board.append(rosterNode, chatNode);
    root.appendChild(board);
  }

  await loadThread();
  render();

  const handleVisibility = () => {
    if (!root.isConnected) {
      cleanup();
      return;
    }
    if (!document.hidden) poll();
  };
  function cleanup() {
    if (liveTimer) window.clearInterval(liveTimer);
    liveTimer = null;
    document.removeEventListener("visibilitychange", handleVisibility);
  }
  document.addEventListener("visibilitychange", handleVisibility);
  liveTimer = window.setInterval(() => {
    if (!root.isConnected) {
      cleanup();
      return;
    }
    poll();
  }, LIVE_REFRESH_MS);

  return root;
}
