/* Official Information Centre — Operations Desk UI state coordinator */
(function () {
  "use strict";

  var root = document.documentElement;
  var dashboard = document.getElementById("dashboard");
  var shell = document.getElementById("support-owner-shell");
  var nav = document.getElementById("support-owner-nav");
  var topActions = document.querySelector("#dashboard .top-actions");
  var navButton = null;
  var backdrop = null;
  var mobileNavOpen = false;
  var viewport = window.visualViewport || null;
  var lastRole = "";

  if (!dashboard || !shell || !nav || !topActions) return;

  function syncTheme() {
    var theme = "dark";
    try {
      var stored = localStorage.getItem("theme");
      if (stored === "light" || stored === "dark") theme = stored;
      else localStorage.setItem("theme", "dark");
    } catch (_) {}
    root.dataset.theme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#11151b" : "#f2f4f7");
    Array.prototype.forEach.call(document.querySelectorAll(".theme-toggle"), function (button) {
      var next = theme === "dark" ? "light" : "dark";
      button.textContent = next === "light" ? "Light mode" : "Dark mode";
      button.setAttribute("aria-label", "Switch to " + next + " theme");
      button.setAttribute("title", "Switch to " + next + " theme");
      button.setAttribute("aria-pressed", String(theme === "dark"));
    });
  }

  function isMobile() {
    return !!(window.matchMedia && window.matchMedia("(max-width: 767px)").matches);
  }

  function closeMobileNav(restoreFocus) {
    if (!mobileNavOpen) return false;
    mobileNavOpen = false;
    document.body.classList.remove("ops-nav-open");
    if (backdrop) backdrop.classList.remove("is-open");
    if (navButton) navButton.setAttribute("aria-expanded", "false");
    if (nav) nav.setAttribute("aria-hidden", String(isMobile()));
    if (restoreFocus && navButton && !navButton.hidden) navButton.focus();
    return true;
  }

  function setMobileNav(open) {
    if (!isMobile() && open) return false;
    if (!open) return closeMobileNav(true);
    mobileNavOpen = true;
    document.body.classList.add("ops-nav-open");
    if (backdrop) backdrop.classList.add("is-open");
    if (navButton) navButton.setAttribute("aria-expanded", "true");
    if (nav) {
      nav.setAttribute("aria-hidden", "false");
      var first = nav.querySelector("button:not(:disabled):not([hidden])");
      if (first) window.requestAnimationFrame(function () { first.focus(); });
    }
    return true;
  }

  window.__cmOperationsDeskCloseMobileNav = function () {
    return closeMobileNav(true);
  };

  function createMobileNavigation() {
    navButton = document.createElement("button");
    navButton.type = "button";
    navButton.id = "operations-nav-toggle";
    navButton.className = "ops-mobile-nav-toggle";
    navButton.setAttribute("aria-label", "Open workspace navigation");
    navButton.setAttribute("aria-controls", "support-owner-nav");
    navButton.setAttribute("aria-expanded", "false");
    navButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg><span>Menu</span>';
    topActions.insertBefore(navButton, topActions.firstChild);

    backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.id = "operations-nav-backdrop";
    backdrop.className = "ops-mobile-nav-backdrop";
    backdrop.setAttribute("aria-label", "Close workspace navigation");
    backdrop.setAttribute("tabindex", "-1");
    backdrop.setAttribute("aria-hidden", "true");
    dashboard.appendChild(backdrop);

    navButton.addEventListener("click", function () {
      setMobileNav(!mobileNavOpen);
    });
    backdrop.addEventListener("click", function () {
      closeMobileNav(true);
    });
    nav.addEventListener("click", function (event) {
      var item = event.target && event.target.closest && event.target.closest("button");
      if (item) closeMobileNav(true);
    });
    var logout = document.getElementById("logout");
    if (logout) logout.addEventListener("click", function () {
      closeMobileNav(false);
    }, true);
  }

  function syncRole() {
    var nextRole = dashboard.dataset.supportRole || "";
    if (!nextRole && dashboard.classList.contains("hidden")) {
      closeMobileNav(false);
      return;
    }
    if (nextRole !== lastRole) {
      closeMobileNav(false);
      lastRole = nextRole;
    }
    nav.setAttribute("aria-label",
      nextRole === "owner" ? "Owner workspace navigation" :
      nextRole === "admin" ? "Admin operations navigation" :
      nextRole === "agent" ? "Agent workspace navigation" : "Workspace navigation");
  }

  function updateViewportHeight() {
    if (!isMobile() || !viewport) {
      root.style.removeProperty("--ops-viewport-height");
      return;
    }
    var height = Math.max(320, Math.round(viewport.height));
    root.style.setProperty("--ops-viewport-height", height + "px");
  }

  // The role script injects its legacy tokens at runtime. Move the new stylesheet
  // after those styles so this utility layer remains the final visual authority.
  var styleLink = document.querySelector("link[data-ops-stylesheet]");
  if (styleLink && styleLink.parentNode) styleLink.parentNode.appendChild(styleLink);

  createMobileNavigation();
  syncTheme();
  syncRole();
  updateViewportHeight();

  Array.prototype.forEach.call(document.querySelectorAll(".theme-toggle"), function (button) {
    button.addEventListener("click", syncTheme);
  });
  window.addEventListener("storage", function (event) {
    if (event.key === "theme") syncTheme();
  });
  window.addEventListener("resize", function () {
    updateViewportHeight();
    if (!isMobile()) {
      closeMobileNav(false);
      nav.setAttribute("aria-hidden", "false");
    } else {
      nav.setAttribute("aria-hidden", String(!mobileNavOpen));
    }
  }, { passive: true });
  if (viewport) {
    viewport.addEventListener("resize", updateViewportHeight, { passive: true });
    viewport.addEventListener("scroll", updateViewportHeight, { passive: true });
  }

  var observer = new MutationObserver(syncRole);
  observer.observe(dashboard, { attributes: true, attributeFilter: ["class", "data-support-role"] });
  document.addEventListener("support-admin-authenticated", syncRole);
  window.addEventListener("pageshow", function () {
    syncTheme();
    syncRole();
    updateViewportHeight();
  });
  window.CMOperationsDesk = {
    getState: function () {
      return {
        role: dashboard.dataset.supportRole || "",
        mobileNavOpen: mobileNavOpen,
        theme: root.dataset.theme || "dark",
        conversationOpen: dashboard.classList.contains("conversation-open"),
        detailsOpen: dashboard.classList.contains("details-open")
      };
    },
    setMobileNav: setMobileNav,
    syncTheme: syncTheme
  };
})();