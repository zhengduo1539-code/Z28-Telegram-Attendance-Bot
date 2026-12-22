
/* CM Mall — Owner-only console bootstrap */
(function () {
  "use strict";
  var dashboard = document.getElementById("dashboard");
  var nav = document.getElementById("support-owner-nav");
  var brandCaption = document.querySelector("#dashboard .topbrand p");
  if (!dashboard || !nav) return;

  var baseTitle = "CM Mall | Operations Desk";
  var baseCaption = brandCaption ? brandCaption.textContent : "Operations Desk · Secure access";
  var stylesheet = document.querySelector('link[data-owner-redesign-stylesheet]');

  // All older role styles are inserted at runtime. Put the Owner layer last so
  // it wins only inside .owner-dashboard and never changes Admin/Agent workspaces.
  if (stylesheet && stylesheet.parentNode) stylesheet.parentNode.appendChild(stylesheet);

  function syncOwnerIdentity() {
    var isOwner = dashboard.classList.contains("owner-dashboard") &&
      dashboard.dataset.adminRole === "owner";
    if (isOwner) {
      document.title = "CM Mall | Owner Control Center";
      if (brandCaption) brandCaption.textContent = "Owner Control Center · Secure access";
      nav.setAttribute("aria-label", "Owner Control Center navigation");
      nav.setAttribute("aria-hidden", "false");
      var navToggle = document.getElementById("operations-nav-toggle");
      if (navToggle) navToggle.hidden = true;
    } else {
      document.title = baseTitle;
      if (brandCaption) brandCaption.textContent = baseCaption;
      nav.setAttribute("aria-hidden", "false");
    }
  }

  var observer = new MutationObserver(syncOwnerIdentity);
  observer.observe(dashboard, { attributes: true, attributeFilter: ["class", "data-admin-role", "data-support-role"] });
  document.addEventListener("support-admin-authenticated", syncOwnerIdentity);
  window.addEventListener("pageshow", syncOwnerIdentity);
  window.addEventListener("resize", syncOwnerIdentity, { passive: true });
  syncOwnerIdentity();

  // The Owner navigation is a permanent mobile tab bar, not the staff drawer.
  // Keep it exposed to assistive technology when the breakpoint changes.
  function syncOwnerMobileNavigation() {
    if (!dashboard.classList.contains("owner-dashboard")) return;
    nav.setAttribute("aria-hidden", "false");
    nav.removeAttribute("inert");
    var toggle = document.getElementById("operations-nav-toggle");
    if (toggle) toggle.hidden = true;
  }
  window.addEventListener("resize", syncOwnerMobileNavigation, { passive: true });
  syncOwnerMobileNavigation();
})();
