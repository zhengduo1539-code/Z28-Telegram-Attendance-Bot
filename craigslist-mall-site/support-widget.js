(function (window, document) {
  "use strict";

  /*
   * Craigslist Mall — Floating Support Widget
   * - No API calls, no third-party libraries and no browser storage.
   * - Chat transcript and context exist in memory only.
   * - Closing the widget clears the current conversation.
   * - Replies display a typing indicator, then a typewriter effect.
   */

  if (window.__CM_SUPPORT_WIDGET_INITIALIZED) return;
  if (!window.CM_SUPPORT_ENGINE || !window.CM_SUPPORT_KNOWLEDGE) return;
  window.__CM_SUPPORT_WIDGET_INITIALIZED = true;

  var KB = window.CM_SUPPORT_KNOWLEDGE;
  var ENGINE = window.CM_SUPPORT_ENGINE;
  var root = null;
  var panel = null;
  var launcher = null;
  var messages = null;
  var body = null;
  var input = null;
  var form = null;
  var quickArea = null;
  var welcome = null;
  var safetyBar = null;
  var sendButton = null;
  var activeTimers = [];
  var generation = 0;
  var busy = false;
  var context = { lastIntent: null, lastLanguage: null };

  function currentLanguage() {
    return ENGINE.getLanguage();
  }

  function copy() {
    var code = currentLanguage();
    return KB.ui[code] || KB.ui.en;
  }

  function create(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function schedule(callback, delay, token) {
    var id = window.setTimeout(function () {
      activeTimers = activeTimers.filter(function (timer) {
        return timer !== id;
      });
      if (token !== generation) return;
      callback();
    }, delay);
    activeTimers.push(id);
    return id;
  }

  function clearTimers() {
    activeTimers.forEach(function (id) {
      window.clearTimeout(id);
    });
    activeTimers = [];
    generation += 1;
    busy = false;
  }

  function scrollToBottom() {
    if (body) body.scrollTop = body.scrollHeight;
  }

  function makeSvg(markup, className) {
    var holder = create("span", className || "");
    holder.innerHTML = markup;
    return holder;
  }

  function appendWelcome() {
    var c = copy();
    welcome.textContent = "";
    welcome.appendChild(create("strong", "cm-support-welcome-title", c.greeting));
    welcome.appendChild(create("p", "cm-support-welcome-copy", c.intro));
  }

  function renderQuickReplies() {
    var c = copy();
    quickArea.textContent = "";

    var heading = create("span", "cm-support-section-label",
      currentLanguage() === "ar" ? "أسئلة شائعة" :
      currentLanguage() === "es" ? "Preguntas frecuentes" :
      currentLanguage() === "fr" ? "Questions fréquentes" :
      currentLanguage() === "am" ? "ተደጋጋሚ ጥያቄዎች" :
      currentLanguage() === "om" ? "Gaaffilee yeroo baay’ee gaafataman" :
      "Popular questions");
    quickArea.appendChild(heading);

    var mainRow = create("div", "cm-support-quick-row");
    c.quick.forEach(function (item) {
      var button = create("button", "cm-support-quick-button", item[0]);
      button.type = "button";
      button.setAttribute("data-cm-topic", item[1]);
      mainRow.appendChild(button);
    });
    quickArea.appendChild(mainRow);

    var more = create("details", "cm-support-more");
    var moreSummary = create("summary", "", currentLanguage() === "es" ? "Más temas" :
      currentLanguage() === "fr" ? "Autres sujets" :
      currentLanguage() === "am" ? "ተጨማሪ ርዕሶች" :
      currentLanguage() === "om" ? "Mata-dureewwan dabalataa" :
      currentLanguage() === "ar" ? "موضوعات إضافية" :
      "More topics");
    var moreGrid = create("div", "cm-support-more-grid");
    c.suggestions.forEach(function (item) {
      var button = create("button", "cm-support-topic-button", item[0]);
      button.type = "button";
      button.setAttribute("data-cm-topic", item[1]);
      moreGrid.appendChild(button);
    });
    more.appendChild(moreSummary);
    more.appendChild(moreGrid);
    quickArea.appendChild(more);
  }

  function addMessage(role, text, link) {
    var c = copy();
    var wrap = create("div", "cm-support-message cm-support-message-" + role);
    var label = create("span", "cm-support-message-label",
      role === "user" ? c.you : c.assistant);
    var bubble = create("div", "cm-support-message-bubble");
    bubble.setAttribute("dir", "auto");
    bubble.textContent = text;
    wrap.appendChild(label);
    wrap.appendChild(bubble);

    if (link && link.href) {
      var anchor = create("a", "cm-support-answer-link", link.label || link.href);
      anchor.href = link.href;
      anchor.setAttribute("dir", "auto");
      wrap.appendChild(anchor);
    }

    messages.appendChild(wrap);
    scrollToBottom();
    return { wrap: wrap, bubble: bubble };
  }

  function addTypingIndicator() {
    var c = copy();
    var wrap = create("div", "cm-support-message cm-support-message-assistant");
    var label = create("span", "cm-support-message-label", c.assistant);
    var bubble = create("div", "cm-support-typing");
    bubble.setAttribute("role", "status");
    bubble.setAttribute("aria-label", c.typing);
    for (var i = 0; i < 3; i += 1) {
      bubble.appendChild(create("span", "cm-support-typing-dot"));
    }
    wrap.appendChild(label);
    wrap.appendChild(bubble);
    messages.appendChild(wrap);
    scrollToBottom();
    return wrap;
  }

  function typeIntoBubble(bubble, text, token, done) {
    var chars = Array.from(String(text || ""));
    var index = 0;
    var output = create("span", "cm-support-typed-text");
    var cursor = create("span", "cm-support-cursor", "▋");
    cursor.setAttribute("aria-hidden", "true");
    bubble.textContent = "";
    bubble.appendChild(output);
    bubble.appendChild(cursor);

    var speed = chars.length > 420 ? 7 : chars.length > 240 ? 9 : 13;

    function step() {
      if (token !== generation) return;
      if (index >= chars.length) {
        cursor.remove();
        if (done) done();
        return;
      }

      var chunk = chars.slice(index, index + (chars.length > 500 ? 3 : 2)).join("");
      output.appendChild(document.createTextNode(chunk));
      index += chars.length > 500 ? 3 : 2;
      scrollToBottom();

      var last = chars[Math.min(index - 1, chars.length - 1)];
      var pause = /[.!?؟።。]/.test(last) ? 95 : /[,;:،]/.test(last) ? 55 : speed;
      schedule(step, pause, token);
    }

    step();
  }

  function showAnswers(results, token, index) {
    if (token !== generation) return;
    if (!results || index >= results.length) {
      busy = false;
      input.disabled = false;
      scrollToBottom();
      input.focus();
      return;
    }

    var result = results[index];
    var indicator = addTypingIndicator();

    schedule(function () {
      indicator.remove();
      var message = addMessage("assistant", "", null);
      typeIntoBubble(message.bubble, result.answer, token, function () {
        if (result.link && result.link.href) {
          var anchor = create("a", "cm-support-answer-link", result.link.label || result.link.href);
          anchor.href = result.link.href;
          anchor.setAttribute("dir", "auto");
          message.wrap.appendChild(anchor);
        }
        scrollToBottom();
        schedule(function () {
          showAnswers(results, token, index + 1);
        }, 170, token);
      });
    }, 520, token);
  }

  function setBusy(value) {
    busy = value;
    input.disabled = value;
    var send = form.querySelector(".cm-support-send");
    if (send) send.disabled = value;
    root.classList.toggle("cm-support-is-busy", value);
  }

  function answerTopic(id, visibleLabel) {
    if (busy) return;
    var entry = KB.entries.find(function (item) {
      return item.id === id;
    });
    if (!entry) return;

    if (visibleLabel) addMessage("user", visibleLabel, null);

    var language = context.lastLanguage || currentLanguage();
    context.lastIntent = id;
    context.lastLanguage = language;
    setBusy(true);
    var token = generation;
    input.value = "";
    var translated = KB.localizedAnswers && KB.localizedAnswers[language] &&
      KB.localizedAnswers[language][id];
    var result = {
      answer: translated || (entry.answers && (entry.answers[language] || entry.answers.en)) ||
        (KB.fallback[language] || KB.fallback.en),
      link: entry.link || null
    };
    showAnswers([result], token, 0);
  }

  function sendQuestion(question) {
    var text = String(question || "").trim();
    if (!text || busy) return;

    if (text.length > 600) text = text.slice(0, 600);
    addMessage("user", text, null);

    var result = ENGINE.resolve(text, context);
    context.lastLanguage = result.language || ENGINE.detectQuestionLanguage(text) || currentLanguage();

    if (result.type === "answer" && result.answers && result.answers.length) {
      var last = result.answers[result.answers.length - 1];
      if (last.id) context.lastIntent = last.id;
      else if (result.answers[0].id) context.lastIntent = result.answers[0].id;
    }

    setBusy(true);
    var token = generation;
    showAnswers(result.answers || [{
      answer: KB.fallback[currentLanguage()] || KB.fallback.en,
      link: null
    }], token, 0);
  }

  function clearConversation(showNotice) {
    clearTimers();
    messages.textContent = "";
    context = { lastIntent: null, lastLanguage: null };
    input.value = "";
    input.disabled = false;
    var send = form.querySelector(".cm-support-send");
    if (send) send.disabled = false;
    root.classList.remove("cm-support-is-busy");
    if (showNotice) {
      addMessage("assistant", copy().cleared, null);
    } else {
      appendWelcome();
      renderQuickReplies();
    }
  }

  function applyLanguage() {
    if (!root) return;
    var c = copy();
    var lang = currentLanguage();
    root.setAttribute("lang", lang);
    root.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    launcher.setAttribute("aria-label", c.open);
    panel.setAttribute("aria-label", c.title);
    title.textContent = c.title;
    subtitle.textContent = c.subtitle;
    closeButton.setAttribute("aria-label", c.close);
    input.placeholder = c.placeholder;
    input.setAttribute("aria-label", c.placeholder);
    sendButton.setAttribute("aria-label", c.send);
    footer.textContent = c.footer;
    safetyBar.textContent = c.safety;
    clearButton.setAttribute("aria-label", c.clear);
    clearButton.title = c.clear;
    appendWelcome();
    renderQuickReplies();
    messages.textContent = "";
    context = { lastIntent: null };
    if (!panel.hidden) {
      addMessage("assistant", c.intro, null);
    }
  }

  function closePanel() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    clearConversation(false);
    launcher.focus();
  }

  function createWidget() {
    if (document.getElementById("cm-support-root")) return;

    root = create("div", "cm-support-root");
    root.id = "cm-support-root";
    root.setAttribute("data-no-translate", "");
    root.setAttribute("data-cm-support-widget", "");

    launcher = create("button", "cm-support-launcher");
    launcher.type = "button";
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "cm-support-panel");
    launcher.appendChild(makeSvg(
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8 8.5 8.5 0 0 1-3.2-.65L4 20l1.15-4.15A8 8 0 1 1 20 11.5Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 10h8M8 14h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
      "cm-support-launcher-icon"
    ));

    panel = create("section", "cm-support-panel");
    panel.id = "cm-support-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");

    var header = create("header", "cm-support-header");
    var avatar = create("div", "cm-support-avatar");
    avatar.appendChild(makeSvg(
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5 19 7v5.2c0 4.2-2.8 7-7 8.3-4.2-1.3-7-4.1-7-8.3V7l7-3.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 11h6M9 14h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
      "cm-support-avatar-icon"
    ));
    var heading = create("div", "cm-support-heading");
    title = create("strong", "cm-support-title", "");
    subtitle = create("span", "cm-support-subtitle", "");
    heading.appendChild(title);
    heading.appendChild(subtitle);

    clearButton = create("button", "cm-support-clear", "↻");
    clearButton.type = "button";
    clearButton.textContent = "↻";
    closeButton = create("button", "cm-support-close", "×");
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close chat");
    header.appendChild(avatar);
    header.appendChild(heading);
    header.appendChild(clearButton);
    header.appendChild(closeButton);

    body = create("div", "cm-support-body");
    body.setAttribute("aria-live", "polite");
    welcome = create("div", "cm-support-welcome");
    quickArea = create("div", "cm-support-quick-area");
    messages = create("div", "cm-support-messages");
    body.appendChild(welcome);
    body.appendChild(quickArea);
    body.appendChild(messages);

    safetyBar = create("div", "cm-support-safety-bar", "");
    var formWrap = create("div", "cm-support-form-wrap");
    form = create("form", "cm-support-form");
    input = create("input", "cm-support-input");
    input.type = "text";
    input.maxLength = 600;
    input.autocomplete = "off";
    input.spellcheck = true;
    input.setAttribute("dir", "auto");
    sendButton = create("button", "cm-support-send");
    sendButton.type = "submit";
    sendButton.appendChild(makeSvg(
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 11 16-7-5.5 16-2.8-6.2L4 11Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m11.7 13.8 4.5-4.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      "cm-support-send-icon"
    ));
    form.appendChild(input);
    form.appendChild(sendButton);
    formWrap.appendChild(form);

    footer = create("div", "cm-support-footer", "");
    panel.appendChild(header);
    panel.appendChild(body);
    panel.appendChild(safetyBar);
    panel.appendChild(formWrap);
    panel.appendChild(footer);

    root.appendChild(launcher);
    root.appendChild(panel);
    document.body.appendChild(root);

    launcher.addEventListener("click", function () {
      var willOpen = panel.hidden;
      panel.hidden = !willOpen;
      launcher.setAttribute("aria-expanded", willOpen ? "true" : "false");
      if (willOpen) {
        clearConversation(false);
        input.focus();
      }
    });

    closeButton.addEventListener("click", closePanel);
    clearButton.addEventListener("click", function () {
      clearConversation(true);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = input.value;
      input.value = "";
      sendQuestion(value);
    });

    quickArea.addEventListener("click", function (event) {
      var button = event.target.closest("[data-cm-topic]");
      if (!button || busy) return;
      var id = button.getAttribute("data-cm-topic");
      var label = button.textContent.trim();
      answerTopic(id, label);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && panel && !panel.hidden) {
        closePanel();
      }
    });

    applyLanguage();
  }

  function injectStyles() {
    if (document.getElementById("cm-support-styles")) return;
    var style = create("style");
    style.id = "cm-support-styles";
    style.textContent = [
      ".cm-support-root,.cm-support-root *{box-sizing:border-box}",
      ".cm-support-root{--cms-blue:#0066e6;--cms-blue-dark:#0b5ed7;--cms-ink:#243b53;--cms-muted:#718096;position:fixed;right:22px;bottom:22px;z-index:2147483000;direction:ltr;color:var(--cms-ink);font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:14px;line-height:1.5}",
      ".cm-support-launcher{appearance:none;-webkit-appearance:none;display:grid;place-items:center;width:60px;height:60px;margin:0;padding:0;border:0;border-radius:50%;background:linear-gradient(145deg,var(--cms-blue),var(--cms-blue-dark));color:#fff;box-shadow:0 9px 26px rgba(0,102,230,.30);cursor:pointer;transition:transform .2s ease,box-shadow .2s ease}",
      ".cm-support-launcher:hover{transform:translateY(-3px);box-shadow:0 13px 32px rgba(0,102,230,.36)}",
      ".cm-support-launcher-icon,.cm-support-launcher-icon svg{display:block;width:27px;height:27px}",
      ".cm-support-panel{position:absolute;right:0;bottom:74px;display:flex;flex-direction:column;width:min(390px,calc(100vw - 28px));height:min(610px,calc(100dvh - 112px));min-height:390px;overflow:hidden;border:1px solid #dce7f2;border-radius:19px;background:#fff;box-shadow:0 22px 65px rgba(24,52,81,.22);transform-origin:bottom right;animation:cm-support-enter .2s ease-out}",
      ".cm-support-panel[hidden]{display:none!important}",
      "@keyframes cm-support-enter{from{opacity:0;transform:translateY(9px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}",
      ".cm-support-header{display:flex;align-items:center;gap:10px;min-height:74px;margin:0;padding:14px 15px;border:0;border-radius:0;background:linear-gradient(112deg,#0b5ed7,#0066e6);color:#fff}",
      ".cm-support-avatar{display:grid;place-items:center;width:40px;height:40px;flex:0 0 40px;border:1px solid rgba(255,255,255,.32);border-radius:12px;background:rgba(255,255,255,.13)}",
      ".cm-support-avatar-icon,.cm-support-avatar-icon svg{display:block;width:23px;height:23px}",
      ".cm-support-heading{display:flex;flex:1;min-width:0;flex-direction:column;gap:3px}",
      ".cm-support-title{display:block;margin:0;color:#fff;font-size:14px;font-weight:800;line-height:1.35}",
      ".cm-support-subtitle{display:block;color:rgba(255,255,255,.82);font-size:10px;font-weight:500;line-height:1.4}",
      ".cm-support-close,.cm-support-clear{appearance:none;-webkit-appearance:none;display:grid;place-items:center;width:32px;height:32px;flex:0 0 32px;margin:0;padding:0;border:1px solid rgba(255,255,255,.16);border-radius:9px;background:rgba(255,255,255,.12);color:#fff;cursor:pointer}",
      ".cm-support-close{font-size:23px;line-height:1}",
      ".cm-support-clear{font-size:17px;line-height:1}",
      ".cm-support-close:hover,.cm-support-clear:hover{background:rgba(255,255,255,.24)}",
      ".cm-support-body{display:flex;flex:1;min-height:0;flex-direction:column;gap:12px;overflow-y:auto;padding:14px;background:linear-gradient(180deg,#f7faff 0%,#fff 100%);overscroll-behavior:contain}",
      ".cm-support-welcome{padding:13px;border:1px solid #e0eaf4;border-radius:13px;background:#fff;box-shadow:0 4px 14px rgba(27,67,103,.035)}",
      ".cm-support-welcome-title{display:block;margin:0 0 5px;color:#20394f;font-size:12px;font-weight:800;line-height:1.5}",
      ".cm-support-welcome-copy{margin:0;color:#677f95;font-size:11px;line-height:1.75}",
      ".cm-support-section-label{display:block;margin:0 0 7px;color:#748ba0;font-size:9px;font-weight:800;letter-spacing:.7px;text-transform:uppercase}",
      ".cm-support-quick-row{display:flex;flex-wrap:wrap;gap:7px}",
      ".cm-support-quick-button,.cm-support-topic-button{appearance:none;-webkit-appearance:none;min-height:34px;margin:0;padding:7px 10px;border:1px solid #cfe1f5;border-radius:999px;background:#fff;color:#155ca8;font-family:inherit;font-size:10px;font-weight:700;line-height:1.35;text-align:left;cursor:pointer;transition:background .15s ease,border-color .15s ease,transform .15s ease}",
      ".cm-support-quick-button:hover,.cm-support-topic-button:hover{transform:translateY(-1px);border-color:#8bbcf0;background:#eff7ff}",
      ".cm-support-more{padding:0 1px}",
      ".cm-support-more summary{width:max-content;max-width:100%;color:#637f95;font-size:10px;font-weight:700;cursor:pointer;list-style-position:inside}",
      ".cm-support-more-grid{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}",
      ".cm-support-topic-button{min-height:30px;padding:6px 9px;border-color:#e0eaf4;color:#45627c;font-size:9px}",
      ".cm-support-messages{display:flex;flex-direction:column;gap:11px;margin-top:2px}",
      ".cm-support-message{display:flex;max-width:94%;flex-direction:column;gap:4px}",
      ".cm-support-message-user{align-self:flex-end;align-items:flex-end}",
      ".cm-support-message-assistant{align-self:flex-start;align-items:flex-start}",
      ".cm-support-message-label{padding:0 4px;color:#8799aa;font-size:9px;font-weight:750;line-height:1.3}",
      ".cm-support-message-bubble{padding:10px 12px;border:1px solid #e0e9f3;border-radius:12px;background:#fff;color:#344f68;font-size:11px;font-weight:450;line-height:1.8;overflow-wrap:anywhere;white-space:pre-wrap;unicode-bidi:plaintext}",
      ".cm-support-message-user .cm-support-message-bubble{border-color:#c9def5;background:#eaf4ff;color:#244d77}",
      ".cm-support-answer-link{display:inline-block;margin:2px 4px 0;color:#0066e6;font-size:10px;font-weight:800;text-decoration:underline;text-underline-offset:3px}",
      ".cm-support-typing{display:flex;align-items:center;gap:5px;min-width:58px;min-height:37px;padding:10px 12px;border:1px solid #e0e9f3;border-radius:12px;background:#fff}",
      ".cm-support-typing-dot{width:6px;height:6px;border-radius:50%;background:#829bb4;animation:cm-support-dot 1s infinite ease-in-out}",
      ".cm-support-typing-dot:nth-child(2){animation-delay:.15s}.cm-support-typing-dot:nth-child(3){animation-delay:.3s}",
      "@keyframes cm-support-dot{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-4px)}}",
      ".cm-support-cursor{display:inline-block;margin-inline-start:2px;color:#0066e6;font-size:11px;animation:cm-support-cursor-blink .72s steps(2,start) infinite}",
      "@keyframes cm-support-cursor-blink{to{visibility:hidden}}",
      ".cm-support-safety-bar{padding:8px 13px;border-top:1px solid #edf2f7;background:#fbfdff;color:#71869a;font-size:9px;line-height:1.55}",
      ".cm-support-form-wrap{padding:10px 12px;border-top:1px solid #e6eef6;background:#fff}",
      ".cm-support-form{display:flex;align-items:center;gap:8px;margin:0;padding:0;border:0;background:transparent}",
      ".cm-support-input{appearance:none;-webkit-appearance:none;display:block;flex:1;min-width:0;height:43px;margin:0;padding:0 13px;border:1px solid #d8e5f0;border-radius:10px;outline:none;background:#f9fbfe;color:#20394f;font-family:inherit;font-size:12px;font-weight:450;line-height:normal;box-shadow:none}",
      ".cm-support-input:focus{border-color:#86bdf0;box-shadow:0 0 0 3px rgba(0,102,230,.09)}",
      ".cm-support-input:disabled{opacity:.68;cursor:wait}",
      ".cm-support-send{appearance:none;-webkit-appearance:none;display:grid;place-items:center;width:43px;height:43px;flex:0 0 43px;margin:0;padding:0;border:0;border-radius:10px;background:#0066e6;color:#fff;cursor:pointer;transition:background .15s ease}",
      ".cm-support-send:hover{background:#0b5ed7}.cm-support-send:disabled{opacity:.5;cursor:wait}",
      ".cm-support-send-icon,.cm-support-send-icon svg{display:block;width:19px;height:19px}",
      ".cm-support-footer{padding:0 13px 10px;background:#fff;color:#97a7b5;font-size:8px;line-height:1.45;text-align:center}",
      ".cm-support-root button:focus-visible,.cm-support-root a:focus-visible,.cm-support-root input:focus-visible{outline:2px solid #0066e6;outline-offset:3px}",
      ".cm-support-root[dir='rtl'] .cm-support-header,.cm-support-root[dir='rtl'] .cm-support-heading{direction:rtl}",
      ".cm-support-root[dir='rtl'] .cm-support-welcome,.cm-support-root[dir='rtl'] .cm-support-section-label,.cm-support-root[dir='rtl'] .cm-support-more summary,.cm-support-root[dir='rtl'] .cm-support-message-bubble,.cm-support-root[dir='rtl'] .cm-support-quick-button,.cm-support-root[dir='rtl'] .cm-support-topic-button,.cm-support-root[dir='rtl'] .cm-support-input,.cm-support-root[dir='rtl'] .cm-support-safety-bar{direction:rtl;text-align:right}",
      ".cm-support-root[dir='rtl'] .cm-support-message-user{align-self:flex-start;align-items:flex-start}",
      ".cm-support-root[dir='rtl'] .cm-support-message-assistant{align-self:flex-end;align-items:flex-end}",
      ".cm-support-root[dir='rtl'] .cm-support-answer-link{direction:rtl}",
      "@media(max-width:520px){.cm-support-root{right:14px;bottom:14px}.cm-support-launcher{width:56px;height:56px}.cm-support-panel{right:0;bottom:67px;width:min(390px,calc(100vw - 22px));height:min(620px,calc(100dvh - 96px));min-height:350px;border-radius:17px}.cm-support-body{padding:12px}.cm-support-header{min-height:68px;padding:12px}}",
      "@media(prefers-reduced-motion:reduce){.cm-support-root *, .cm-support-root *::before,.cm-support-root *::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}"
    ].join("");
    document.head.appendChild(style);
  }

  function init() {
    if (!document.body || document.getElementById("cm-support-root")) return;
    injectStyles();
    createWidget();

    var observer = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i += 1) {
        if (records[i].attributeName === "data-site-language" ||
            records[i].attributeName === "lang" ||
            records[i].attributeName === "dir") {
          applyLanguage();
          return;
        }
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-site-language", "lang", "dir"]
    });
  }

  var title;
  var subtitle;
  var closeButton;
  var clearButton;
  var sendButton;
  var footer;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})(window, document);