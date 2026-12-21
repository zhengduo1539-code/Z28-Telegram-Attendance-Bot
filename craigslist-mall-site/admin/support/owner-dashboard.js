(function () {
  "use strict";

  var API = "https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support";
  var SESSION_KEY = "cm_mall_support_admin_session";
  var dashboard = document.getElementById("dashboard");
  var shell = document.getElementById("support-owner-shell");
  var nav = document.getElementById("support-owner-nav");
  var deck = document.getElementById("support-owner-page-deck");
  var inboxPage = document.getElementById("support-owner-inbox-page");
  var agentPage = document.getElementById("support-owner-agent-page");
  var adminPage = document.getElementById("support-owner-admin-page");

  if (!dashboard || !shell || !nav || !deck || !inboxPage || !agentPage || !adminPage) {
    console.error("CM Mall Owner dashboard: required static layout elements are missing.");
    return;
  }

  var style = document.createElement("style");
  style.id = "cm-support-owner-layout-guard";
  style.textContent = [
    "#dashboard.owner-dashboard{display:flex!important;flex-direction:column!important;height:100dvh;min-height:100vh;max-height:100vh;overflow:hidden}",
    "#dashboard.owner-dashboard>.topbar{flex:0 0 auto;margin-bottom:12px}",
    "#dashboard.owner-dashboard>#support-owner-shell{display:grid!important;grid-template-columns:218px minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr);gap:15px;flex:1 1 auto;min-height:0;min-width:0;width:100%;overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-nav{display:flex!important;flex-direction:column!important;align-items:stretch;gap:5px;width:100%;min-height:0;margin:0;padding:12px;border:1px solid var(--line,#304157);border-radius:14px;background:var(--surface,#142133);overflow:auto}",
    "#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-heading{display:block;padding:3px 9px 9px;color:var(--muted,#8796a9);font-size:9px;font-weight:850;letter-spacing:1px}",
    "#dashboard.owner-dashboard .support-owner-nav-item{display:flex;align-items:center;justify-content:flex-start;width:100%;min-height:42px;padding:10px 12px;border:1px solid transparent;border-radius:9px;background:transparent;color:var(--muted,#a9bad0);font:inherit;font-size:11px;font-weight:750;text-align:left;cursor:pointer}",
    "#dashboard.owner-dashboard .support-owner-nav-item:hover{background:rgba(100,140,200,.12);color:var(--ink,#edf3fb)}",
    "#dashboard.owner-dashboard .support-owner-nav-item.active{border-color:#3a5680;background:#1d3555;color:#dce9ff}",
    "#dashboard.owner-dashboard #support-owner-page-deck{display:flex!important;flex-direction:column;min-width:0;min-height:0;width:100%;overflow:hidden}",
    "#dashboard.owner-dashboard .support-owner-page{display:flex;flex:1 1 auto;flex-direction:column;min-width:0;min-height:0}",
    "#dashboard.owner-dashboard .support-owner-page.hidden{display:none!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page{overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats{flex:0 0 auto}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace{flex:1 1 auto;min-height:0;height:auto}",
    "#dashboard.owner-dashboard #support-owner-agent-page,#dashboard.owner-dashboard #support-owner-admin-page{overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-grid{flex:1 1 auto;min-height:0;overflow:auto}",
    "#dashboard:not(.owner-dashboard) #support-owner-shell{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr);overflow:visible}",
    "#dashboard:not(.owner-dashboard) #support-owner-nav{display:none!important}",
    "#dashboard:not(.owner-dashboard) #support-owner-page-deck{display:block!important;overflow:visible}",
    "#dashboard:not(.owner-dashboard) #support-owner-inbox-page{display:flex!important;overflow:visible}",
    "#dashboard:not(.owner-dashboard) #support-owner-agent-page,#dashboard:not(.owner-dashboard) #support-owner-admin-page{display:none!important}",
    ":root[data-theme=dark] #dashboard.owner-dashboard #support-owner-nav{border-color:#304157;background:#142133}",
    "@media(max-width:1000px) and (min-width:701px){#dashboard.owner-dashboard>#support-owner-shell{grid-template-columns:190px minmax(0,1fr)!important;gap:10px}}",
    "@media(max-width:700px){#dashboard.owner-dashboard{height:auto;min-height:100vh;max-height:none;overflow:visible}#dashboard.owner-dashboard>#support-owner-shell{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto minmax(0,1fr);gap:10px;min-height:calc(100vh - 120px);overflow:visible}#dashboard.owner-dashboard #support-owner-nav{flex-direction:row!important;align-items:center;gap:5px;overflow-x:auto;padding:6px}#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-heading{display:none}#dashboard.owner-dashboard .support-owner-nav-item{width:auto;flex:0 0 auto;white-space:nowrap;min-height:38px;padding:8px 10px}#dashboard.owner-dashboard #support-owner-page-deck{min-height:65vh;overflow:visible}#dashboard.owner-dashboard #support-owner-inbox-page{overflow:visible}#dashboard.owner-dashboard #support-owner-inbox-page .workspace{min-height:65vh;height:auto}#dashboard.owner-dashboard #support-owner-agent-page,#dashboard.owner-dashboard #support-owner-admin-page{overflow:visible}#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-grid{overflow:visible}}"
  ].join("\n");
  document.head.appendChild(style);

  function setPage(page, updateHistory) {
    if (["inbox", "agent-messages", "manage-admins"].indexOf(page) < 0) page = "inbox";
    inboxPage.classList.toggle("hidden", page !== "inbox");
    agentPage.classList.toggle("hidden", page !== "agent-messages");
    adminPage.classList.toggle("hidden", page !== "manage-admins");
    var overlay = document.getElementById("support-team-chat-overlay");
    if (overlay && overlay.parentNode !== agentPage && page === "agent-messages") {
      agentPage.appendChild(overlay);
    }
    if (overlay) {
      overlay.classList.toggle("hidden", page !== "agent-messages");
      overlay.classList.toggle("owner-team-chat-page", page === "agent-messages");
      if (page === "agent-messages") {
        var title = document.getElementById("team-chat-title");
        var close = document.getElementById("team-chat-close");
        if (title) title.textContent = "Agent Messages";
        if (close) close.textContent = "Back to Inbox";
      }
    }
    Array.prototype.forEach.call(nav.querySelectorAll("[data-owner-page]"), function (button) {
      var active = button.getAttribute("data-owner-page") === page;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (updateHistory !== false) {
      var hash = "#" + page;
      if (window.location.hash !== hash) window.history.pushState({ supportOwnerPage: page }, "", hash);
    }
  }

  function attachPageContent() {
    var overlay = document.getElementById("support-team-chat-overlay");
    if (overlay && overlay.parentNode !== agentPage) agentPage.appendChild(overlay);
    var adminGrid = adminPage.querySelector(".support-admin-page-grid");
    if (adminGrid) {
      ["support-admin-create-panel", "support-admin-accounts-panel"].forEach(function (id) {
        var panel = document.getElementById(id);
        if (panel && panel.parentNode !== adminGrid) adminGrid.appendChild(panel);
      });
    }
  }

  function applyRole(user) {
    var authenticated = !!user;
    var isOwner = authenticated && user.role === "owner";
    shell.classList.toggle("hidden", !authenticated);
    shell.style.display = authenticated ? "grid" : "none";
    nav.style.display = isOwner ? "flex" : "none";
    dashboard.classList.toggle("owner-dashboard", isOwner);
    dashboard.dataset.adminRole = isOwner ? "owner" : (authenticated ? "admin" : "signed-out");
    if (isOwner) {
      attachPageContent();
      var hashPage = String(window.location.hash || "").replace(/^#/, "");
      setPage(hashPage, false);
    } else {
      setPage("inbox", false);
    }
  }

  var checking = false;
  function syncRoleFromServer() {
    if (checking) return;
    var session = "";
    try { session = window.sessionStorage.getItem(SESSION_KEY) || ""; } catch (_) {}
    if (!session) {
      applyRole(null);
      return;
    }
    checking = true;
    fetch(API + "/admin/me", {
      method: "GET",
      headers: { "x-admin-session": session },
      cache: "no-store"
    }).then(function (response) {
      if (!response.ok) return null;
      return response.json();
    }).then(function (data) {
      if (data && data.user) applyRole(data.user);
    }).catch(function (error) {
      console.error("CM Mall Owner role check failed:", error);
    }).finally(function () {
      checking = false;
    });
  }

  nav.addEventListener("click", function (event) {
    var button = event.target.closest("[data-owner-page]");
    if (!button) return;
    var page = button.getAttribute("data-owner-page");
    setPage(page, true);
    if (page === "agent-messages") {
      var teamButton = document.getElementById("support-team-chat-button");
      if (teamButton) teamButton.click();
    } else if (page === "manage-admins") {
      var manageButton = document.getElementById("support-manage-admins");
      if (manageButton) manageButton.click();
      attachPageContent();
    }
  }, true);

  window.addEventListener("popstate", function () {
    if (dashboard.dataset.adminRole === "owner") {
      setPage(String(window.location.hash || "").replace(/^#/, ""), false);
    }
  });

  document.addEventListener("support-admin-authenticated", syncRoleFromServer);
  var logout = document.getElementById("logout");
  if (logout) logout.addEventListener("click", function () { applyRole(null); }, true);
  syncRoleFromServer();
})();
