(() => {
  "use strict";

  const API = "/api/telegram-scrm";
  const state = {
    accounts: [],
    activeAccountId: "",
    dialogs: [],
    activePeerId: "",
    view: "all",
    attemptId: "",
    pollTimer: null,
    refreshTimer: null,
    busy: false,
  };

  const $ = (id) => document.getElementById(id);

  async function request(path, options = {}) {
    const headers = new Headers(options.headers || {});
    headers.set("Accept", "application/json");
    if (options.body) headers.set("Content-Type", "application/json");
    const response = await fetch(API + path, {
      ...options,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || "The request could not be completed.");
      error.status = response.status;
      error.data = data;
      throw error;
    }
    return data;
  }

  function toast(message, error = false) {
    const region = $("toast-region");
    const item = document.createElement("div");
    item.className = "toast" + (error ? " error" : "");
    item.textContent = message;
    region.append(item);
    window.setTimeout(() => item.remove(), 4200);
  }

  function initials(name) {
    return String(name || "TG").trim().split(/\s+/).slice(0, 2)
      .map((part) => part[0] || "").join("").toUpperCase() || "TG";
  }

  function formatTime(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function showError(id, message) {
    $(id).textContent = message || "";
  }

  async function loadReadiness() {
    const status = await request("/status");
    $("setup-notice").hidden = status.canConnectAccounts;
    $("setup-list").replaceChildren();
    for (const key of status.missingConfiguration || []) {
      const item = document.createElement("span");
      item.className = "setup-item";
      item.textContent = "Required: " + key;
      $("setup-list").append(item);
    }
    $("environment-label").textContent = status.canConnectAccounts ? "Ready to connect" : "Setup required";
    $("setup-dot").classList.toggle("muted", !status.canConnectAccounts);
    $("runtime-dot").classList.toggle("muted", !status.runtimeInitialized);
    $("add-account").disabled = !status.canConnectAccounts;
    $("connection-label").textContent = status.canConnectAccounts ? "Ready to connect" : "Setup required";
    $("connection-copy").textContent = status.canConnectAccounts
      ? "Add an account to begin."
      : "Complete the private Render environment configuration.";
    return status;
  }

  async function checkSession() {
    try {
      const session = await request("/auth/session");
      if (session.authenticated) {
        $("login-screen").hidden = true;
        $("workspace").hidden = false;
        await loadReadiness();
        await loadAccounts();
        startRefreshLoop();
        return;
      }
    } catch {
      // Keep the password screen visible when session validation is unavailable.
    }
    $("workspace").hidden = true;
    $("login-screen").hidden = false;
  }

  async function handleWorkspaceLogin(event) {
    event.preventDefault();
    const button = $("login-submit");
    showError("login-error", "");
    button.disabled = true;
    button.textContent = "Signing in…";
    try {
      await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ password: $("workspace-password").value }),
      });
      $("workspace-password").value = "";
      $("login-screen").hidden = true;
      $("workspace").hidden = false;
      await loadReadiness();
      await loadAccounts();
      startRefreshLoop();
    } catch (error) {
      showError("login-error", error.message);
    } finally {
      button.disabled = false;
      button.textContent = "Sign in";
    }
  }

  async function logout() {
    stopRefreshLoop();
    try {
      await request("/auth/logout", { method: "POST", body: "{}" });
    } catch {
      // Clear the local view regardless; the cookie expires with its server-side response.
    }
    state.accounts = [];
    state.activeAccountId = "";
    state.dialogs = [];
    state.activePeerId = "";
    $("workspace").hidden = true;
    $("login-screen").hidden = false;
  }

  function renderAccounts() {
    const list = $("account-list");
    list.replaceChildren();
    for (const account of state.accounts) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "account-row" + (account.telegramUserId === state.activeAccountId ? " active" : "");
      button.addEventListener("click", () => selectAccount(account.telegramUserId));

      const avatar = document.createElement("span");
      avatar.className = "account-avatar";
      avatar.textContent = initials(account.displayName);
      const info = document.createElement("span");
      info.className = "account-info";
      const name = document.createElement("strong");
      name.textContent = account.displayName;
      const id = document.createElement("small");
      id.textContent = "ID " + account.telegramUserId;
      info.append(name, id);
      const dot = document.createElement("span");
      dot.className = "account-state" + (account.status === "connected" ? "" : " reauth");
      button.append(avatar, info, dot);
      list.append(button);
    }
    if (!state.accounts.length) {
      const empty = document.createElement("div");
      empty.className = "sidebar-empty";
      empty.textContent = "No accounts connected";
      list.append(empty);
    }

    $("metric-accounts").textContent = String(state.accounts.filter((account) => account.status === "connected").length);
    $("connection-label").textContent = state.accounts.length ? "Accounts linked" : "Not connected";
    $("connection-copy").textContent = state.accounts.length
      ? "Select an account to view its private conversations."
      : "Add a Telegram account to begin.";
  }

  async function loadAccounts() {
    const data = await request("/accounts");
    const previous = state.activeAccountId;
    state.accounts = data.accounts || [];
    if (!state.accounts.some((account) => account.telegramUserId === previous && account.status === "connected")) {
      state.activeAccountId = state.accounts.find((account) => account.status === "connected")?.telegramUserId || "";
    }
    renderAccounts();
    if (state.activeAccountId) await loadDialogs();
    else renderEmptyInbox();
  }

  async function selectAccount(accountId) {
    if (state.activeAccountId === accountId) return;
    state.activeAccountId = accountId;
    state.activePeerId = "";
    renderAccounts();
    await loadDialogs();
  }

  function renderEmptyInbox() {
    state.dialogs = [];
    state.activePeerId = "";
    $("chat-list").innerHTML = '<div class="empty-list"><div class="empty-symbol">▤</div><strong>No Telegram account connected</strong><p>Add an account to load its private conversations.</p></div>';
    $("conversation-empty").hidden = false;
    $("conversation-view").hidden = true;
    $("chat-list-state").textContent = "No account";
    $("metric-conversations").textContent = "0";
  }

  async function loadDialogs() {
    if (!state.activeAccountId) {
      renderEmptyInbox();
      return;
    }
    try {
      const data = await request("/accounts/" + encodeURIComponent(state.activeAccountId) + "/dialogs");
      state.dialogs = data.dialogs || [];
      $("metric-conversations").textContent = String(state.dialogs.length);
      const duplicateCount = state.dialogs.filter((item) => item.isDuplicate).length;
      $("duplicate-count").textContent = String(duplicateCount);
      $("metric-duplicates").textContent = String(duplicateCount);
      $("chat-list-state").textContent = state.dialogs.length + " chats";
      renderDialogs();
      if (state.activePeerId && state.dialogs.some((item) => item.telegramUserId === state.activePeerId)) {
        await loadHistory(false);
      } else if (state.activePeerId) {
        state.activePeerId = "";
        $("conversation-empty").hidden = false;
        $("conversation-view").hidden = true;
      }
    } catch (error) {
      if (error.status === 401) await logout();
      else {
        $("chat-list-state").textContent = "Unavailable";
        toast(error.message, true);
      }
    }
  }

  function renderDialogs() {
    const list = $("chat-list");
    list.replaceChildren();
    const rows = state.view === "duplicates"
      ? state.dialogs.filter((item) => item.isDuplicate)
      : state.dialogs;
    $("chat-list-title").textContent = state.view === "duplicates" ? "Duplicate contacts" : "Inbox";
    $("chat-list-subtitle").textContent = state.view === "duplicates"
      ? "Contacts observed through multiple accounts"
      : "Private conversations from the selected account";
    if (!rows.length) {
      const empty = document.createElement("div");
      empty.className = "empty-list";
      empty.innerHTML = '<div class="empty-symbol">◎</div><strong>' +
        (state.view === "duplicates" ? "No duplicates found" : "No conversations found") +
        '</strong><p>New private conversations will appear here.</p>';
      list.append(empty);
      return;
    }

    for (const chat of rows) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chat-row" + (chat.telegramUserId === state.activePeerId ? " active" : "");
      button.addEventListener("click", () => selectConversation(chat.telegramUserId));
      const avatar = document.createElement("span");
      avatar.className = "avatar";
      const avatarInitials = document.createElement("span");
      avatarInitials.className = "avatar-initials";
      avatarInitials.textContent = chat.initials || initials(chat.displayName);
      avatar.append(avatarInitials);
      const photo = document.createElement("img");
      photo.loading = "lazy";
      photo.alt = "";
      photo.src = API + "/accounts/" + encodeURIComponent(state.activeAccountId) +
        "/users/" + encodeURIComponent(chat.telegramUserId) + "/photo";
      photo.addEventListener("load", () => avatar.classList.add("has-photo"), { once: true });
      photo.addEventListener("error", () => photo.remove(), { once: true });
      avatar.prepend(photo);
      if (chat.isDuplicate) {
        const mark = document.createElement("span");
        mark.className = "duplicate-mark";
        mark.textContent = "2";
        mark.title = "Duplicate contact";
        avatar.append(mark);
      }
      const copy = document.createElement("span");
      copy.className = "chat-copy";
      const line = document.createElement("span");
      line.className = "chat-line";
      const name = document.createElement("strong");
      name.textContent = chat.displayName;
      const time = document.createElement("span");
      time.className = "chat-time";
      time.textContent = formatTime(chat.lastMessageAt);
      line.append(name, time);
      const preview = document.createElement("span");
      preview.className = "chat-preview";
      const text = document.createElement("span");
      text.className = "preview-text";
      text.textContent = chat.lastMessagePreview || (chat.username ? "@" + chat.username : "Telegram user");
      preview.append(text);
      if (chat.unreadCount > 0) {
        const unread = document.createElement("span");
        unread.className = "badge";
        unread.textContent = String(chat.unreadCount);
        unread.style.background = "#244d78";
        unread.style.color = "#d6e8ff";
        preview.append(unread);
      }
      copy.append(line, preview);
      button.append(avatar, copy);
      list.append(button);
    }
  }

  async function selectConversation(peerId) {
    state.activePeerId = peerId;
    renderDialogs();
    await loadHistory(true);
  }

  async function loadHistory(scrollToBottom = true) {
    const chat = state.dialogs.find((item) => item.telegramUserId === state.activePeerId);
    if (!chat) return;
    $("conversation-empty").hidden = true;
    $("conversation-view").hidden = false;
    $("active-name").textContent = chat.displayName;
    $("active-username").textContent = chat.username ? "@" + chat.username : "";
    $("active-telegram-id").textContent = "Telegram ID: " + chat.telegramUserId;
    $("active-avatar-initials").textContent = chat.initials || initials(chat.displayName);
    const activeAvatar = $("active-avatar");
    const previousPhoto = activeAvatar.querySelector("img");
    if (previousPhoto) previousPhoto.remove();
    activeAvatar.classList.remove("has-photo");
    const activePhoto = document.createElement("img");
    activePhoto.alt = "";
    activePhoto.src = API + "/accounts/" + encodeURIComponent(state.activeAccountId) +
      "/users/" + encodeURIComponent(chat.telegramUserId) + "/photo";
    activePhoto.addEventListener("load", () => activeAvatar.classList.add("has-photo"), { once: true });
    activePhoto.addEventListener("error", () => activePhoto.remove(), { once: true });
    activeAvatar.prepend(activePhoto);
    $("active-duplicate-mark").hidden = !chat.isDuplicate;
    $("active-duplicate-label").hidden = !chat.isDuplicate;
    const history = $("messages");
    history.replaceChildren();
    const loading = document.createElement("div");
    loading.className = "empty-list";
    loading.textContent = "Loading messages…";
    history.append(loading);
    try {
      const data = await request("/accounts/" + encodeURIComponent(state.activeAccountId) +
        "/dialogs/" + encodeURIComponent(state.activePeerId) + "/messages");
      history.replaceChildren();
      if (!data.messages?.length) {
        const empty = document.createElement("div");
        empty.className = "empty-list";
        empty.textContent = "No message history available.";
        history.append(empty);
      }
      for (const message of data.messages || []) {
        const bubble = document.createElement("div");
        bubble.className = "message" + (message.outgoing ? " outgoing" : "");
        bubble.textContent = message.text || "[Non-text message]";
        const time = document.createElement("span");
        time.className = "message-time";
        time.textContent = formatTime(message.date);
        bubble.append(time);
        history.append(bubble);
      }
      if (scrollToBottom) history.scrollTop = history.scrollHeight;
    } catch (error) {
      history.replaceChildren();
      const empty = document.createElement("div");
      empty.className = "empty-list";
      empty.textContent = error.message;
      history.append(empty);
    }
  }

  async function sendMessage(event) {
    event.preventDefault();
    const value = $("message-input").value.trim();
    if (!value || !state.activeAccountId || !state.activePeerId || state.busy) return;
    state.busy = true;
    $("send-button").disabled = true;
    try {
      await request("/accounts/" + encodeURIComponent(state.activeAccountId) +
        "/dialogs/" + encodeURIComponent(state.activePeerId) + "/messages", {
          method: "POST",
          body: JSON.stringify({ message: value }),
        });
      $("message-input").value = "";
      await loadHistory(true);
      await loadDialogs();
    } catch (error) {
      toast(error.message, true);
    } finally {
      state.busy = false;
      $("send-button").disabled = false;
    }
  }

  function openAccountDialog() {
    $("phone-form").hidden = false;
    $("challenge-form").hidden = true;
    $("login-progress").hidden = true;
    $("phone-number").value = "";
    $("challenge-value").value = "";
    showError("phone-error", "");
    showError("challenge-error", "");
    state.attemptId = "";
    $("account-dialog").showModal();
  }

  function closeAccountDialog() {
    if (state.attemptId) void cancelLogin();
    $("account-dialog").close();
  }

  async function beginTelegramLogin(event) {
    event.preventDefault();
    const phoneNumber = $("phone-number").value.trim();
    const button = $("phone-submit");
    showError("phone-error", "");
    button.disabled = true;
    button.textContent = "Requesting code…";
    try {
      const result = await request("/accounts/login", {
        method: "POST",
        body: JSON.stringify({ phoneNumber }),
      });
      state.attemptId = result.attemptId;
      $("phone-form").hidden = true;
      $("login-progress").hidden = false;
      $("progress-title").textContent = "Waiting for Telegram";
      $("progress-copy").textContent = "Telegram is preparing the account verification step.";
      await pollLoginAttempt();
    } catch (error) {
      showError("phone-error", error.message);
      button.disabled = false;
      button.textContent = "Continue";
    }
  }

  function showChallenge(challenge) {
    $("login-progress").hidden = true;
    $("phone-form").hidden = true;
    $("challenge-form").hidden = false;
    const definitions = {
      code: { title: "Enter Telegram code", copy: "Enter the one-time login code delivered by Telegram.", label: "Login code", type: "text", autocomplete: "one-time-code", submit: "Verify code" },
      password: { title: "Two-step verification", copy: "This Telegram account requires its two-step verification password.", label: "Telegram password", type: "password", autocomplete: "current-password", submit: "Verify password" },
      email_address: { title: "Login email required", copy: "Telegram requires an email address to continue account authorization.", label: "Email address", type: "email", autocomplete: "email", submit: "Continue" },
      email_code: { title: "Verify login email", copy: "Enter the verification code sent to the Telegram account email.", label: "Email verification code", type: "text", autocomplete: "one-time-code", submit: "Verify email" },
    };
    const definition = definitions[challenge.type] || definitions.code;
    $("challenge-title").textContent = definition.title;
    $("challenge-copy").textContent = definition.copy;
    $("challenge-label").textContent = definition.label;
    $("challenge-value").type = definition.type;
    $("challenge-value").autocomplete = definition.autocomplete;
    $("challenge-value").value = "";
    $("challenge-submit").textContent = definition.submit;
    $("challenge-hint").textContent = challenge.hint
      ? "Telegram password hint: " + challenge.hint
      : challenge.delivery ? "Code delivery: " + challenge.delivery : "";
    showError("challenge-error", "");
    $("challenge-value").focus();
  }

  async function pollLoginAttempt() {
    if (!state.attemptId) return;
    try {
      const status = await request("/accounts/login/" + encodeURIComponent(state.attemptId));
      if (status.state.startsWith("awaiting_") && status.challenge) {
        showChallenge(status.challenge);
        if (status.error) showError("challenge-error", status.error);
        return;
      }
      if (status.state === "completed") {
        state.attemptId = "";
        $("account-dialog").close();
        await loadAccounts();
        toast("Telegram account connected successfully.");
        return;
      }
      if (status.state === "failed" || status.state === "cancelled") {
        state.attemptId = "";
        $("login-progress").hidden = false;
        $("phone-form").hidden = true;
        $("challenge-form").hidden = true;
        $("progress-title").textContent = status.state === "cancelled" ? "Login cancelled" : "Could not connect account";
        $("progress-copy").textContent = "Review the message below and start again when ready.";
        showError("progress-error", status.error || "Telegram authorization did not complete.");
        $("cancel-progress").textContent = "Close";
        return;
      }
      $("login-progress").hidden = false;
      $("challenge-form").hidden = true;
      $("phone-form").hidden = true;
      $("progress-title").textContent = status.state === "processing" ? "Verifying with Telegram" : "Waiting for Telegram";
      $("progress-copy").textContent = "The verification flow is running securely. This page does not save your login code or password.";
      window.clearTimeout(state.pollTimer);
      state.pollTimer = window.setTimeout(pollLoginAttempt, 900);
    } catch (error) {
      state.attemptId = "";
      showError("progress-error", error.message);
      $("progress-title").textContent = "Login attempt unavailable";
      $("progress-copy").textContent = "The verification attempt may have expired. Close this window and start again.";
    }
  }

  async function submitChallenge(event) {
    event.preventDefault();
    if (!state.attemptId) return;
    const value = $("challenge-value").value;
    const button = $("challenge-submit");
    showError("challenge-error", "");
    button.disabled = true;
    button.textContent = "Submitting…";
    try {
      await request("/accounts/login/" + encodeURIComponent(state.attemptId) + "/submit", {
        method: "POST",
        body: JSON.stringify({ value }),
      });
      $("challenge-form").hidden = true;
      $("login-progress").hidden = false;
      $("progress-title").textContent = "Verifying with Telegram";
      $("progress-copy").textContent = "Waiting for Telegram to validate the response.";
      $("challenge-value").value = "";
      window.setTimeout(pollLoginAttempt, 650);
    } catch (error) {
      showError("challenge-error", error.message);
    } finally {
      button.disabled = false;
      button.textContent = "Verify";
    }
  }

  async function cancelLogin() {
    const attemptId = state.attemptId;
    state.attemptId = "";
    window.clearTimeout(state.pollTimer);
    if (!attemptId) return;
    try {
      await request("/accounts/login/" + encodeURIComponent(attemptId), { method: "DELETE" });
    } catch {
      // The server expires login attempts automatically.
    }
  }

  function setView(view) {
    state.view = view;
    document.querySelectorAll(".nav-link[data-view]").forEach((button) => {
      button.classList.toggle("active", button.dataset.view === view);
    });
    renderDialogs();
  }

  function startRefreshLoop() {
    stopRefreshLoop();
    state.refreshTimer = window.setInterval(() => {
      void loadReadiness().catch(() => undefined);
      void loadAccounts().catch(() => undefined);
    }, 15000);
  }

  function stopRefreshLoop() {
    if (state.refreshTimer) window.clearInterval(state.refreshTimer);
    state.refreshTimer = null;
    if (state.pollTimer) window.clearTimeout(state.pollTimer);
    state.pollTimer = null;
  }

  async function refresh() {
    try {
      await loadReadiness();
      await loadAccounts();
      toast("Workspace refreshed.");
    } catch (error) {
      toast(error.message, true);
    }
  }

  $("login-form").addEventListener("submit", handleWorkspaceLogin);
  $("logout-button").addEventListener("click", logout);
  $("add-account").addEventListener("click", openAccountDialog);
  $("phone-form").addEventListener("submit", beginTelegramLogin);
  $("challenge-form").addEventListener("submit", submitChallenge);
  $("message-form").addEventListener("submit", sendMessage);
  $("refresh-button").addEventListener("click", refresh);
  $("cancel-login").addEventListener("click", cancelLogin);
  $("cancel-progress").addEventListener("click", () => {
    if (state.attemptId) void cancelLogin();
    $("account-dialog").close();
  });
  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", closeAccountDialog);
  });
  document.querySelectorAll(".nav-link[data-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });
  $("account-dialog").addEventListener("cancel", () => {
    if (state.attemptId) void cancelLogin();
  });

  void checkSession().catch((error) => toast(error.message, true));
})();
