(function () {
  var tg = window.Telegram && window.Telegram.WebApp;
  var initData = tg && tg.initData ? tg.initData : "";
  var connection = document.getElementById("connection");
  var notice = document.getElementById("notice");
  var list = document.getElementById("list");
  var messages = document.getElementById("messages");
  var customer = document.getElementById("customer");
  var customerMeta = document.getElementById("customer-meta");
  var reply = document.getElementById("reply");
  var send = document.getElementById("send");
  var toggle = document.getElementById("toggle-status");
  var activeId = "";
  var activeStatus = "open";
  var filter = "open";
  if (tg) {
    tg.ready();
    if (typeof tg.expand === "function") tg.expand();
    if (typeof tg.setHeaderColor === "function") {
      try { tg.setHeaderColor("#f4f7fb"); } catch (_) {}
    }
  }
  var adminSession = "";
  function headers() {
    return { "Content-Type": "application/json", "x-admin-session": adminSession };
  }
  function establishSession() {
    return fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-telegram-init-data": initData },
      body: "{}"
    }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) throw new Error(data.error || "Administrator verification failed.");
        adminSession = data.session;
        return data;
      });
    });
  }
  function request(path, options) {
    options = options || {};
    options.headers = Object.assign(headers(), options.headers || {});
    return fetch("/api/support" + path, options).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) throw new Error(data.error || "Request failed.");
        return data;
      });
    });
  }
  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }
  function formatTime(value) {
    var date = new Date(value);
    return isNaN(date.getTime()) ? "" : date.toLocaleString();
  }
  function setNotice(text, error) {
    notice.textContent = text;
    notice.className = "notice" + (error ? " error" : "");
  }
  function renderList(items) {
    if (!items.length) {
      list.innerHTML = '<div class="empty">No conversations found.</div>';
      return;
    }
    list.innerHTML = items.map(function (conversation) {
      return '<button class="item' + (conversation.id === activeId ? " active" : "") + '" data-id="' + escapeHtml(conversation.id) + '">' +
        '<div class="item-top"><span class="item-name">' + escapeHtml(conversation.customerName) + '</span><span class="item-time">' + escapeHtml(formatTime(conversation.lastMessageAt)) + '</span></div>' +
        '<div class="item-top" style="margin-top:5px"><span class="item-preview">' + escapeHtml(conversation.lastMessagePreview) + '</span>' +
        (conversation.unreadForAdmin ? '<span class="unread">' + escapeHtml(conversation.unreadForAdmin) + '</span>' : "") + '</div></button>';
    }).join("");
    Array.prototype.forEach.call(list.querySelectorAll("[data-id]"), function (button) {
      button.addEventListener("click", function () {
        openConversation(button.getAttribute("data-id"));
      });
    });
  }
  function loadList() {
    return request("/admin/conversations?status=" + encodeURIComponent(filter)).then(function (data) {
      renderList(data.conversations || []);
      connection.textContent = "Secure connection";
    }).catch(function (error) {
      setNotice(error.message, true);
      connection.textContent = "Access unavailable";
    });
  }
  function renderMessages(items) {
    messages.innerHTML = items.map(function (message) {
      return '<div class="bubble ' + (message.senderType === "admin" ? "admin" : "") + '">' +
        '<div class="sender">' + escapeHtml(message.senderName) + '</div>' +
        '<div class="body">' + escapeHtml(message.body) + '</div>' +
        '<div class="time">' + escapeHtml(formatTime(message.createdAt)) + '</div></div>';
    }).join("");
    messages.scrollTop = messages.scrollHeight;
  }
  function openConversation(id) {
    activeId = id;
    return request("/admin/conversations/" + encodeURIComponent(id) + "/messages").then(function (data) {
      activeStatus = data.conversation.status;
      customer.textContent = data.conversation.customerName;
      customerMeta.textContent = (data.conversation.customerEmail || "No email provided") + " · " + activeStatus.toUpperCase();
      renderMessages(data.messages || []);
      reply.disabled = activeStatus !== "open";
      send.disabled = activeStatus !== "open";
      toggle.hidden = false;
      toggle.textContent = activeStatus === "open" ? "Close conversation" : "Reopen conversation";
      setNotice("Conversation loaded.", false);
      return loadList();
    }).catch(function (error) {
      setNotice(error.message, true);
    });
  }
  document.querySelectorAll("[data-status]").forEach(function (button) {
    button.addEventListener("click", function () {
      filter = button.getAttribute("data-status");
      document.querySelectorAll("[data-status]").forEach(function (item) {
        item.classList.toggle("active", item === button);
      });
      loadList();
    });
  });
  document.getElementById("refresh").addEventListener("click", function () {
    loadList();
    if (activeId) openConversation(activeId);
  });
  document.getElementById("reply-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var body = reply.value.trim();
    if (!body || !activeId) return;
    send.disabled = true;
    request("/admin/conversations/" + encodeURIComponent(activeId) + "/messages", {
      method: "POST",
      body: JSON.stringify({ message: body })
    }).then(function () {
      reply.value = "";
      return openConversation(activeId);
    }).catch(function (error) {
      setNotice(error.message, true);
    }).finally(function () {
      send.disabled = activeStatus !== "open";
    });
  });
  toggle.addEventListener("click", function () {
    if (!activeId) return;
    var nextStatus = activeStatus === "open" ? "closed" : "open";
    toggle.disabled = true;
    request("/admin/conversations/" + encodeURIComponent(activeId), {
      method: "PATCH",
      body: JSON.stringify({ status: nextStatus })
    }).then(function () {
      return openConversation(activeId);
    }).catch(function (error) {
      setNotice(error.message, true);
    }).finally(function () {
      toggle.disabled = false;
    });
  });
  if (!initData) {
    connection.textContent = "Telegram login required";
    setNotice("Open this page from the Customer Support link inside your Telegram Admin Panel.", true);
    list.innerHTML = '<div class="empty">Telegram administrator login is required.</div>';
    return;
  }
  establishSession().then(function () {
    connection.textContent = "Secure connection";
    setNotice("Administrator access verified.", false);
    return loadList();
  }).catch(function (error) {
    connection.textContent = "Access unavailable";
    setNotice(error.message, true);
    list.innerHTML = '<div class="empty">Unable to verify administrator access.</div>';
  });
  window.setInterval(function () {
    if (!adminSession) return;
    loadList();
    if (activeId) openConversation(activeId);
  }, 5000);
})();