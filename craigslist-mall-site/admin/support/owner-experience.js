
/* CM Mall Owner Workspace — role-scoped presentation controller */
(function () {
  "use strict";

  var dashboard = document.getElementById("dashboard");
  var nav = document.getElementById("support-owner-nav");
  var deck = document.getElementById("support-owner-page-deck");
  var styleLink = document.querySelector('link[data-owner-experience-style]');
  if (!dashboard || !nav || !deck || !styleLink) return;

  var routes = ["dashboard", "inbox", "agent-messages", "manage-admins"];
  var baseTitle = document.title;
  var baseSubtitle = "Operations Desk · Secure access";
  var subtitle = document.querySelector("#dashboard .topbrand p");
  var ownerSubtitle = "Owner workspace · Secure operations";
  if (subtitle) {
    var subtitleObserver = new MutationObserver(function () {
      if (isOwner() && subtitle.textContent !== ownerSubtitle) subtitle.textContent = ownerSubtitle;
    });
    subtitleObserver.observe(subtitle, { childList: true, characterData: true, subtree: true });
  }

  function isOwner() {
    return dashboard.classList.contains("owner-dashboard") &&
      dashboard.dataset.adminRole === "owner";
  }

  function activeRoute() {
    var hash = String(window.location.hash || "").replace(/^#/, "");
    if (hash.indexOf("workspace-") === 0) hash = hash.slice("workspace-".length);
    return routes.indexOf(hash) >= 0 ? hash : "dashboard";
  }

  function syncNavigation() {
    if (!isOwner()) return;
    var selected = activeRoute();
    Array.prototype.forEach.call(nav.querySelectorAll("[data-owner-page]"), function (button) {
      var active = button.getAttribute("data-owner-page") === selected;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  }

  function applyOwnerExperience() {
    if (!isOwner()) {
      document.title = baseTitle;
      if (subtitle) subtitle.textContent = baseSubtitle;
      return;
    }

    /* The dedicated Owner stylesheet must follow runtime-injected legacy CSS. */
    if (styleLink.parentNode === document.head && document.head.lastElementChild !== styleLink) {
      document.head.appendChild(styleLink);
    }

    document.title = "CM Mall | Owner Workspace";
    if (subtitle) subtitle.textContent = "Owner workspace · Secure operations";
    nav.setAttribute("aria-label", "Owner workspace navigation");
    nav.setAttribute("aria-hidden", "false");
    nav.removeAttribute("inert");
    deck.setAttribute("aria-label", "Owner workspace content");

    var menuButton = document.getElementById("operations-nav-toggle");
    if (menuButton) menuButton.hidden = true;
    var backdrop = document.getElementById("operations-nav-backdrop");
    if (backdrop) backdrop.hidden = true;

    var inbox = document.getElementById("support-owner-inbox-page");
    var messages = document.getElementById("support-owner-agent-page");
    var admins = document.getElementById("support-owner-admin-page");
    if (inbox) inbox.setAttribute("aria-label", "Customer inbox");
    if (messages) messages.setAttribute("aria-label", "Agent messages");
    if (admins) admins.setAttribute("aria-label", "Account management");

    syncNavigation();
  }

  nav.addEventListener("click", function (event) {
    var item = event.target && event.target.closest ? event.target.closest("[data-owner-page]") : null;
    if (item) window.setTimeout(syncNavigation, 0);
  }, true);

  deck.addEventListener("click", function (event) {
    var shortcut = event.target && event.target.closest ? event.target.closest("[data-overview-page]") : null;
    if (shortcut) window.setTimeout(syncNavigation, 0);
  });

  window.addEventListener("hashchange", syncNavigation);
  window.addEventListener("popstate", syncNavigation);
  document.addEventListener("support-admin-authenticated", applyOwnerExperience);
  window.addEventListener("pageshow", applyOwnerExperience);

  var observer = new MutationObserver(applyOwnerExperience);
  observer.observe(dashboard, {
    attributes: true,
    attributeFilter: ["class", "data-admin-role", "data-support-role"]
  });

  applyOwnerExperience();

  window.CMOwnerWorkspace = {
    refresh: applyOwnerExperience,
    getState: function () {
      return {
        role: dashboard.dataset.adminRole || "",
        page: activeRoute(),
        theme: document.documentElement.dataset.theme || "dark"
      };
    }
  };
})();
