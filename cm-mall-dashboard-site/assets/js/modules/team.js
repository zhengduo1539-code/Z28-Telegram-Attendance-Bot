import { request, requestId } from "../core/api.js";
import { el, actionButton, statePill, pageHeading, emptyState, initials, formatDate, showToast } from "../core/dom.js";

export async function renderTeam(user) {
  const result = await request("/admin/team-chat/threads");
  const threads = result.threads || [];
  let selectedId = threads.length ? Number(threads[0].agentId) : null;
  let messages = [];
  let peerStatus = {};
  const root = el("div");

  async function loadThread() {
    if (selectedId === null) { messages = []; return; }
    const data = await request("/admin/team-chat/messages?agentId=" + encodeURIComponent(String(selectedId)));
    messages = data.messages || [];
    peerStatus = data.peerStatus || {};
  }

  function render() {
    root.replaceChildren();
    root.appendChild(pageHeading(
      user.role === "agent" ? "Owner messages" : user.role === "admin" ? "Agent messages" : "Team messages",
      user.role === "agent" ? "A private channel for updates and support from the workspace owner." : "Private conversations with the team, kept separate from customer messages."
    ));
    const board = el("div", "team-board");
    const roster = el("section", "team-roster");
    const rosterHead = el("div", "inbox-panel-head");
    rosterHead.append(el("strong", "", user.role === "agent" ? "Workspace owner" : "Team members"), el("span", "", String(threads.length)));
    roster.appendChild(rosterHead);
    if (!threads.length) roster.appendChild(emptyState("No team conversations", "A team conversation will appear here when the relevant account is available."));
    threads.forEach(thread => {
      const row = actionButton("", "team-roster-item" + (Number(thread.agentId) === Number(selectedId) ? " is-selected" : ""), async () => {
        selectedId = Number(thread.agentId);
        try { await loadThread(); render(); }
        catch (error) { showToast(error.message || "Team thread could not be loaded.", "error"); }
      });
      row.append(el("span", "avatar", initials(thread.displayName)));
      const copy = el("span", "team-roster-copy");
      copy.append(el("strong", "", thread.displayName), el("small", "", "@" + thread.username));
      row.append(copy, statePill(thread.peerOnline ? "Online" : "Offline", thread.peerOnline ? "success" : "neutral"));
      if (Number(thread.unread) > 0) row.append(el("span", "unread-count", String(thread.unread)));
      roster.appendChild(row);
    });

    const chat = el("section", "team-chat");
    const active = threads.find(thread => Number(thread.agentId) === Number(selectedId));
    if (!active) {
      chat.appendChild(emptyState("Select a team member", "Choose a name to open the private conversation."));
    } else {
      const header = el("div", "team-chat-head");
      header.append(el("span", "avatar", initials(active.displayName)), el("strong", "", active.displayName));
      header.append(statePill(peerStatus.online || active.peerOnline ? "Online" : "Offline", peerStatus.online || active.peerOnline ? "success" : "neutral"));
      header.append(el("small", "", "Private team thread"));
      const thread = el("div", "message-thread");
      if (!messages.length) thread.appendChild(emptyState("Start the conversation", "Use this private thread for team coordination."));
      messages.forEach(message => {
        const row = el("div", "message-row " + (message.isMine ? "from-team" : "from-customer"));
        const bubble = el("article", "message-bubble");
        bubble.append(
          el("div", "message-meta", (message.senderName || "Team member") + " · " + String(message.senderRole || "").toUpperCase()),
          el("p", "message-body", message.body),
          el("time", "", formatDate(message.createdAt))
        );
        row.appendChild(bubble);
        thread.appendChild(row);
      });
      const composer = el("form", "reply-composer");
      const input = el("textarea", "control-textarea");
      input.rows = 3;
      input.maxLength = 3000;
      input.placeholder = "Write a private team message…";
      input.setAttribute("aria-label", "Team message");
      let pendingMessageId = requestId();
      const foot = el("div", "composer-foot");
      foot.append(el("small", "", "Private message"));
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
        const message = input.value.trim();
        if (!message) return;
        send.disabled = true;
        send.textContent = "Sending…";
        try {
          await request("/admin/team-chat/messages", {
            method: "POST",
            body: { agentId: selectedId, message, clientMessageId: pendingMessageId }
          });
        } catch (error) {
          showToast(error.message || "Message could not be sent.", "error");
          send.disabled = false;
          send.textContent = "Retry message";
          return;
        }

        // Do not resend a confirmed message just because the subsequent refresh failed.
        input.value = "";
        pendingMessageId = requestId();
        showToast("Team message sent.");
        send.disabled = true;
        send.textContent = "Sent";
        try {
          await loadThread();
          render();
        } catch {
          showToast("Team message sent, but this thread could not refresh. Reopen the thread to verify it.", "warning");
        }
      });
      chat.append(header, thread, composer);
    }
    board.append(roster, chat);
    root.appendChild(board);
  }

  await loadThread();
  render();
  return root;
}
