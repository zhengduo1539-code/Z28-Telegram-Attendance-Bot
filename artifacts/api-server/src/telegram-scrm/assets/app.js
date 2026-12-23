(() => {
  "use strict";

  const statusLabel = document.getElementById("environment-label");
  const connectionLabel = document.getElementById("connection-label");
  const connectionCopy = document.getElementById("connection-copy");
  const setupList = document.getElementById("setup-list");
  const addAccount = document.getElementById("add-account");

  const labels = {
    MONGODB_URI: "MongoDB connection",
    TELEGRAM_SCRM_API_ID: "Telegram API ID",
    TELEGRAM_SCRM_API_HASH: "Telegram API hash",
    TELEGRAM_SCRM_SESSION_KEY: "Session encryption key",
  };

  function renderStatus(status) {
    const configured = [
      ["MONGODB_URI", status.databaseConfigured],
      ["TELEGRAM_SCRM_API_ID", status.apiIdConfigured],
      ["TELEGRAM_SCRM_API_HASH", status.apiHashConfigured],
      ["TELEGRAM_SCRM_SESSION_KEY", status.sessionEncryptionKeyConfigured],
    ];

    setupList.replaceChildren();
    for (const [key, ready] of configured) {
      const item = document.createElement("span");
      item.className = "setup-item" + (ready ? " ready" : "");
      item.textContent = (ready ? "Ready: " : "Required: ") + labels[key];
      setupList.append(item);
    }

    statusLabel.textContent = "Setup required";
    connectionLabel.textContent = "Not connected";
    connectionCopy.textContent = status.clientEngineReady
      ? "Telegram client engine is ready for account authorization."
      : "Telegram account authorization is disabled until the client engine and protected session flow are completed.";
    addAccount.disabled = true;
    addAccount.setAttribute("aria-disabled", "true");
  }

  async function loadStatus() {
    try {
      const response = await fetch("/api/telegram-scrm/status", {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!response.ok) throw new Error("Status request failed.");
      renderStatus(await response.json());
    } catch {
      statusLabel.textContent = "Status unavailable";
      connectionLabel.textContent = "Unable to check setup";
      connectionCopy.textContent = "The SCRM status service could not be reached. Refresh this page to try again.";
    }
  }

  void loadStatus();
})();
