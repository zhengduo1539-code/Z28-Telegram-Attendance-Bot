(function () {
  "use strict";
  var API = "https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support";
  var STORAGE_KEY = "cm_mall_support_session_v1";
  var MESSAGE_POLL_INTERVAL_MS = 1000;
  var host = document.createElement("div");
  host.id = "cm-mall-customer-support";
  document.body.appendChild(host);
  var shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host{all:initial;font-family:Inter,Arial,sans-serif}
      *{box-sizing:border-box}
      .launcher{position:fixed;right:22px;bottom:22px;z-index:2147483000;width:60px;height:60px;border:0;border-radius:50%;background:#2563eb;color:#fff;box-shadow:0 9px 28px rgba(37,99,235,.32);display:grid;place-items:center;cursor:pointer}
      .launcher svg{width:27px;height:27px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
      .panel{position:fixed;right:22px;bottom:94px;z-index:2147483000;width:360px;max-width:calc(100vw - 28px);height:520px;max-height:calc(100vh - 125px);display:none;flex-direction:column;overflow:hidden;border:1px solid #dbe5f2;border-radius:18px;background:#fff;box-shadow:0 18px 60px rgba(15,35,65,.22);color:#1f344d}
      .panel.open{display:flex}
      .head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 18px;background:#2563eb;color:#fff}
      .brand{font-size:15px;font-weight:800;letter-spacing:-.2px}.tagline{margin-top:4px;font-size:11px;color:rgba(255,255,255,.8)}
      .close{width:30px;height:30px;border:0;border-radius:8px;background:rgba(255,255,255,.13);color:#fff;font-size:20px;cursor:pointer}
      .body{display:flex;flex:1;min-height:0;flex-direction:column;background:#f7f9fc}
      .status{padding:9px 14px;border-bottom:1px solid #e9eef5;color:#74859b;font-size:11px}
      .messages{display:flex;flex:1;flex-direction:column;gap:10px;overflow:auto;padding:14px}
      .message{max-width:86%;padding:10px 12px;border:1px solid #e4eaf2;border-radius:12px;background:#fff;color:#253b55;font-size:12px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
      .message.customer{align-self:flex-end;border-color:#d4e3ff;background:#edf4ff}
      .meta{margin-bottom:4px;color:#71839a;font-size:10px;font-weight:750}
      .time{margin-top:5px;color:#9aa8b8;font-size:9px;text-align:right}
      .empty{margin:auto;padding:24px;color:#8392a5;text-align:center;font-size:12px;line-height:1.6}
      .form{display:flex;flex-direction:column;gap:10px;padding:15px;background:#fff;border-top:1px solid #e8edf4}
      .field{width:100%;min-height:42px;padding:10px 12px;border:1px solid #dce5ef;border-radius:9px;background:#fff;color:#20364f;font:13px Arial,sans-serif;outline:none}
      .field:focus{border-color:#8ab1ff;box-shadow:0 0 0 3px rgba(37,99,235,.09)}
      textarea.field{min-height:82px;resize:vertical;line-height:1.5}
      .send{min-height:42px;border:0;border-radius:9px;background:#2563eb;color:#fff;font-size:12px;font-weight:750;cursor:pointer}
      .send:disabled{opacity:.55;cursor:not-allowed}
      .hint{color:#8998aa;font-size:10px;line-height:1.5}
      .closed{padding:12px 14px;background:#fff8e8;color:#8a5b10;font-size:11px;line-height:1.5}
      @media(max-width:480px){.launcher{right:16px;bottom:16px;width:56px;height:56px}.panel{right:10px;bottom:82px;width:calc(100vw - 20px);height:min(570px,calc(100vh - 100px));max-height:calc(100vh - 100px)}}
    </style>
    <button class="launcher" type="button" aria-label="Open Customer Support" aria-expanded="false">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-3 2v-5.5A7.5 7.5 0 1 1 20 11.5Z"></path><path d="M8 10h8M8 14h5"></path></svg>
    </button>
    <section class="panel" aria-label="CM Mall Customer Support" aria-live="polite">
      <header class="head"><div><div class="brand">CM Mall Customer Support</div><div class="tagline">How can we help you today?</div></div><button class="close" type="button" aria-label="Close chat">×</button></header>
      <div class="body"><div class="status">Send us a message and our support team will reply here.</div><div class="messages"><div class="empty">Start a conversation with our support team.</div></div><form class="form"></form></div>
    </section>`;
  var launcher = shadow.querySelector(".launcher");
  var panel = shadow.querySelector(".panel");
  var closeButton = shadow.querySelector(".close");
  var statusNode = shadow.querySelector(".status");
  var messagesNode = shadow.querySelector(".messages");
  var formNode = shadow.querySelector(".form");
  var session = null;
  var pollTimer = null;
  var busy = false;
  try { session = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); } catch (_) { session = null; }
  function saveSession() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(session)); } catch (_) {}
  }
  function setStatus(text) { statusNode.textContent = text; }
  function setBusy(value) {
    busy = value;
    var button = formNode.querySelector(".send");
    if (button) button.disabled = value;
  }
  function api(path, options) {
    options = options || {};
    options.headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    return fetch(API + path, options).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) {
          var error = new Error(data.error || "Unable to contact Customer Support.");
          error.status = response.status;
          throw error;
        }
        return data;
      });
    });
  }
  function formatTime(value) {
    var date = new Date(value);
    return isNaN(date.getTime()) ? "" : date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  function renderMessages(items) {
    messagesNode.innerHTML = "";
    if (!items.length) {
      var empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "Your messages will appear here.";
      messagesNode.appendChild(empty);
      return;
    }
    items.forEach(function (item) {
      var bubble = document.createElement("div");
      bubble.className = "message" + (item.senderType === "customer" ? " customer" : "");
      var name = document.createElement("div");
      name.className = "meta";
      name.textContent = item.senderType === "customer" ? "You" : "CM Mall Customer Support";
      var body = document.createElement("div");
      body.textContent = item.body;
      var time = document.createElement("div");
      time.className = "time";
      time.textContent = formatTime(item.createdAt);
      bubble.appendChild(name);
      bubble.appendChild(body);
      bubble.appendChild(time);
      messagesNode.appendChild(bubble);
    });
    messagesNode.scrollTop = messagesNode.scrollHeight;
  }
  function showStartForm() {
    formNode.dataset.mode = "start";
    formNode.innerHTML = '<input class="field" name="name" maxlength="80" placeholder="Your name" autocomplete="name" aria-label="Your name" required><button class="send" type="submit" hidden>Start Chat</button><div class="hint">Enter your name to start a conversation with our support team.</div>';
    var nameInput = formNode.querySelector('[name="name"]');
    var startButton = formNode.querySelector(".send");
    function updateStartButton() { startButton.hidden = !nameInput.value.trim(); }
    nameInput.addEventListener("input", updateStartButton);
    updateStartButton();
    formNode.onsubmit = function (event) {
      event.preventDefault();
      if (busy) return;
      var name = nameInput.value.trim();
      if (!name) return;
      setBusy(true);
      api("/conversations", { method: "POST", body: JSON.stringify({ name: name }) })
        .then(function (data) {
          session = { conversationId: data.conversationId, visitorToken: data.visitorToken };
          saveSession();
          renderMessages(data.messages || []);
          showReplyForm();
          setStatus("Chat started. Send your message and our team will reply here.");
          var messageInput = formNode.querySelector('[name="message"]');
          if (messageInput) messageInput.focus();
          startPolling();
        })
        .catch(function (error) { setStatus(error.message); })
        .finally(function () { setBusy(false); });
    };
  }
  function showReplyForm() {
    formNode.dataset.mode = "reply";
    formNode.innerHTML = '<textarea class="field" name="message" maxlength="2000" placeholder="Write your message…" required></textarea><button class="send" type="submit">Send Message</button><div class="hint">Press Enter to send · Shift + Enter for a new line. Press Esc to close chat.</div>';
    var messageInput = formNode.querySelector('[name="message"]');
    messageInput.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
      event.preventDefault();
      if (busy || !messageInput.value.trim()) return;
      if (typeof formNode.requestSubmit === "function") formNode.requestSubmit();
      else formNode.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    formNode.onsubmit = function (event) {
      event.preventDefault();
      if (busy || !session) return;
      var message = formNode.querySelector('[name="message"]').value.trim();
      if (!message) return;
      setBusy(true);
      api("/conversations/" + encodeURIComponent(session.conversationId) + "/messages", {
        method: "POST",
        headers: { "x-support-visitor-token": session.visitorToken },
        body: JSON.stringify({ message: message })
      }).then(function () {
        formNode.querySelector('[name="message"]').value = "";
        return refreshConversation();
      }).catch(function (error) {
        setStatus(error.message);
        if (error.status === 403 || error.status === 401) resetConversation();
      }).finally(function () { setBusy(false); });
    };
  }
  function showClosedForm() {
    formNode.dataset.mode = "closed";
    formNode.innerHTML = '<div class="closed">This conversation has been closed by our support team.</div><button class="send" type="button">Start a New Conversation</button>';
    formNode.querySelector("button").addEventListener("click", function () {
      resetConversation();
      refreshConversation();
    });
  }
  function resetConversation() {
    session = null;
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    showStartForm();
  }
  function refreshConversation() {
    if (!session) {
      showStartForm();
      return Promise.resolve();
    }
    return api("/conversations/" + encodeURIComponent(session.conversationId) + "/messages", {
      headers: { "x-support-visitor-token": session.visitorToken }
    }).then(function (data) {
      renderMessages(data.messages || []);
      if (data.conversation.status === "closed") {
        setStatus("This conversation is closed.");
        if (formNode.dataset.mode !== "closed") showClosedForm();
      } else {
        setStatus("You are connected to CM Mall Customer Support.");
        if (formNode.dataset.mode !== "reply") showReplyForm();
      }
    }).catch(function (error) {
      setStatus(error.message);
      if (error.status === 401 || error.status === 403 || error.status === 404) {
        resetConversation();
        messagesNode.innerHTML = '<div class="empty">Please start a new conversation.</div>';
      }
    });
  }
  function startPolling() {
    if (pollTimer) window.clearInterval(pollTimer);
    if (session && panel.classList.contains("open")) {
      pollTimer = window.setInterval(refreshConversation, MESSAGE_POLL_INTERVAL_MS);
    }
  }
  function openPanel() {
    panel.classList.add("open");
    launcher.setAttribute("aria-expanded", "true");
    refreshConversation().then(startPolling);
  }
  function closePanel() {
    panel.classList.remove("open");
    launcher.setAttribute("aria-expanded", "false");
    if (pollTimer) window.clearInterval(pollTimer);
    pollTimer = null;
  }
  launcher.addEventListener("click", function () {
    if (panel.classList.contains("open")) closePanel();
    else openPanel();
  });
  closeButton.addEventListener("click", closePanel);
  shadow.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && panel.classList.contains("open")) {
      event.preventDefault();
      closePanel();
      launcher.focus();
    }
  });
  if (session) {
    setStatus("Welcome back. Loading your conversation…");
    showReplyForm();
  } else {
    showStartForm();
  }
})();