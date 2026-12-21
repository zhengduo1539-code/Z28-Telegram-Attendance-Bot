(function () {
  "use strict";

  var API = "https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support";
  var SESSION_KEY = "cm_mall_support_admin_session";
  var dashboard = document.getElementById("dashboard");
  if (!dashboard) return;

  var css = [
    ".cm-tools-nav{display:flex;align-items:center;gap:6px;flex:0 0 auto;min-width:0;overflow-x:auto;padding:0 0 10px;scrollbar-width:thin}",
    ".cm-tools-nav button{flex:0 0 auto;border:1px solid var(--line,#e4eaf2);border-radius:8px;background:var(--surface,#fff);color:var(--muted,#708198);padding:8px 11px;font-size:10px;font-weight:750;white-space:nowrap}",
    ".cm-tools-nav button:hover{border-color:#bfd1f0;background:#edf4ff;color:#214fb6}",
    ".cm-tools-nav button[aria-current='page']{border-color:#c6d7fa;background:#eaf1ff;color:#214fb6;box-shadow:inset 0 0 0 1px rgba(36,91,214,.035)}",
    ".cm-tools-view{flex:1 1 0;min-height:0;overflow:auto;padding:3px 2px 18px;overscroll-behavior:contain}",
    ".cm-tools-header{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin:1px 0 16px}",
    ".cm-tools-header h2{margin:0;color:var(--ink,#17283f);font-size:18px;letter-spacing:-.4px}",
    ".cm-tools-header p{margin:5px 0 0;color:var(--muted,#708198);font-size:11px;line-height:1.55}",
    ".cm-tools-subtle{color:var(--muted,#708198);font-size:10px;line-height:1.6}",
    ".cm-tools-card{min-width:0;border:1px solid var(--line,#e4eaf2);border-radius:12px;background:var(--surface,#fff);box-shadow:0 2px 8px rgba(19,39,68,.035)}",
    ".cm-tools-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:13px}",
    ".cm-tools-metric{padding:14px 15px}.cm-tools-metric span{display:block;color:var(--muted,#708198);font-size:10px;font-weight:650}.cm-tools-metric strong{display:block;margin-top:7px;color:var(--ink,#17283f);font-size:23px;letter-spacing:-.6px;font-variant-numeric:tabular-nums}",
    ".cm-tools-toolbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:9px;margin-bottom:12px}",
    ".cm-tools-toolbar input,.cm-tools-toolbar select,.cm-tools-form input,.cm-tools-form select,.cm-tools-form textarea,.cm-tools-row input,.cm-tools-row select{min-width:0;border:1px solid var(--line,#dce5ef);border-radius:8px;background:var(--surface,#fff);color:var(--ink,#17283f);padding:9px 10px;font:inherit;font-size:11px;outline:none}",
    ".cm-tools-toolbar input:focus,.cm-tools-toolbar select:focus,.cm-tools-form input:focus,.cm-tools-form select:focus,.cm-tools-form textarea:focus,.cm-tools-row input:focus,.cm-tools-row select:focus{border-color:#7da2ef;box-shadow:0 0 0 3px rgba(48,104,224,.1)}",
    ".cm-tools-btn{border:1px solid #dce5ef;border-radius:8px;background:#fff;color:#425873;padding:8px 11px;font-size:10px;font-weight:750;white-space:nowrap}.cm-tools-btn.primary{border-color:#245bd6;background:#245bd6;color:#fff}.cm-tools-btn:disabled{opacity:.5;cursor:not-allowed}",
    ".cm-tools-table-wrap{overflow-x:auto}.cm-tools-table{width:100%;border-collapse:collapse;min-width:680px}.cm-tools-table th{padding:10px 12px;background:#f7f9fc;color:#708198;text-align:left;font-size:9px;font-weight:800;letter-spacing:.35px;text-transform:uppercase}.cm-tools-table td{padding:11px 12px;border-top:1px solid #edf1f6;color:var(--ink,#17283f);font-size:11px;vertical-align:middle}.cm-tools-table td strong{display:block;font-size:11px}.cm-tools-table td small{display:block;margin-top:3px;color:var(--muted,#708198);font-size:9px;line-height:1.45}",
    ".cm-tools-pill{display:inline-flex;align-items:center;border-radius:99px;padding:4px 8px;background:#edf2f8;color:#53657b;font-size:9px;font-weight:800;white-space:nowrap}.cm-tools-pill.high{background:#fff0f0;color:#b42318}.cm-tools-pill.medium{background:#fff7e8;color:#9a6700}.cm-tools-pill.low{background:#edf8f2;color:#16794a}.cm-tools-pill.due{background:#fff0f0;color:#b42318}.cm-tools-pill.open{background:#edf4ff;color:#245bd6}.cm-tools-pill.closed{background:#edf8f2;color:#16794a}",
    ".cm-tools-form{display:grid;grid-template-columns:minmax(180px,1.2fr) minmax(190px,1fr) minmax(160px,1fr) auto;align-items:end;gap:9px;padding:14px;margin-bottom:13px}.cm-tools-field{display:flex;flex-direction:column;gap:6px;min-width:0}.cm-tools-field label{color:var(--muted,#708198);font-size:9px;font-weight:800;letter-spacing:.25px}.cm-tools-form textarea{min-height:38px;max-height:90px;resize:vertical}",
    ".cm-tools-list{display:flex;flex-direction:column}.cm-tools-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-top:1px solid #edf1f6}.cm-tools-row:first-child{border-top:0}.cm-tools-row-main{min-width:0;flex:1}.cm-tools-row-main strong{display:block;color:var(--ink,#17283f);font-size:11px}.cm-tools-row-main small{display:block;margin-top:4px;color:var(--muted,#708198);font-size:9px;line-height:1.55}.cm-tools-row-controls{display:flex;align-items:center;gap:7px;flex-wrap:wrap}",
    ".cm-tools-note{margin:0 0 12px;padding:10px 12px;border:1px solid #dce8fb;border-radius:9px;background:#f2f6ff;color:#45618a;font-size:10px;line-height:1.6}",
    ".cm-tools-empty{padding:26px 15px;text-align:center;color:var(--muted,#708198);font-size:11px}",
    ".cm-tools-bars{display:flex;flex-direction:column;gap:11px;padding:15px}.cm-tools-bar-row{display:grid;grid-template-columns:80px minmax(0,1fr) 35px;align-items:center;gap:10px;font-size:10px;color:var(--muted,#708198)}.cm-tools-bar-track{height:8px;overflow:hidden;border-radius:99px;background:#edf1f6}.cm-tools-bar-fill{height:100%;border-radius:99px;background:#3974df}",
    ".cm-tools-security-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:13px}.cm-tools-security-item{padding:14px}.cm-tools-security-item strong{display:block;color:var(--ink,#17283f);font-size:11px}.cm-tools-security-item span{display:block;margin-top:5px;color:var(--muted,#708198);font-size:10px;line-height:1.55}",
    ".cm-tools-section-title{margin:16px 0 9px;color:var(--ink,#17283f);font-size:12px;font-weight:800}",
    ":root[data-theme='dark'] .cm-tools-nav button,:root[data-theme='dark'] .cm-tools-card,:root[data-theme='dark'] .cm-tools-toolbar input,:root[data-theme='dark'] .cm-tools-toolbar select,:root[data-theme='dark'] .cm-tools-form input,:root[data-theme='dark'] .cm-tools-form select,:root[data-theme='dark'] .cm-tools-form textarea,:root[data-theme='dark'] .cm-tools-row input,:root[data-theme='dark'] .cm-tools-row select,:root[data-theme='dark'] .cm-tools-btn{background:#151f2e;border-color:#35465d;color:#e7eef8}",
    ":root[data-theme='dark'] .cm-tools-nav button[aria-current='page']{background:#203657;border-color:#49699c;color:#dce8ff}",
    ":root[data-theme='dark'] .cm-tools-table th{background:#101a29;color:#9aabc0}",
    ":root[data-theme='dark'] .cm-tools-table td,:root[data-theme='dark'] .cm-tools-row{border-color:#29384c;color:#e7eef8}",
    ":root[data-theme='dark'] .cm-tools-note{background:#172b49;border-color:#29466f;color:#b9d0fb}",
    ":root[data-theme='dark'] .cm-tools-bars .cm-tools-bar-track{background:#29384c}",
    ":root[data-theme='dark'] .cm-tools-pill{background:#27364a;color:#d1deef}",
    ":root[data-theme='dark'] .cm-tools-pill.high,:root[data-theme='dark'] .cm-tools-pill.due{background:#47242f;color:#ffc1c5}",
    ":root[data-theme='dark'] .cm-tools-pill.medium{background:#43351f;color:#f0cf85}",
    ":root[data-theme='dark'] .cm-tools-pill.low{background:#18392e;color:#9be0bd}",
    "@media(max-width:850px){.cm-tools-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.cm-tools-form{grid-template-columns:repeat(2,minmax(0,1fr))}.cm-tools-security-grid{grid-template-columns:1fr 1fr}}",
    "@media(max-width:520px){.cm-tools-nav{gap:5px;padding-bottom:8px}.cm-tools-nav button{padding:8px 9px;font-size:9px}.cm-tools-view{padding:2px 0 14px}.cm-tools-header{margin-bottom:12px}.cm-tools-header h2{font-size:16px}.cm-tools-form{grid-template-columns:1fr}.cm-tools-security-grid{grid-template-columns:1fr}.cm-tools-metric{padding:11px}.cm-tools-metric strong{font-size:20px}.cm-tools-row{align-items:flex-start;flex-direction:column}.cm-tools-row-controls{width:100%}.cm-tools-row-controls select{flex:1}}"
  ].join("\n");
  var style = document.createElement("style");
  style.id = "cm-admin-tools-style";
  style.textContent = css;
  document.head.appendChild(style);
  style.textContent += "\n.cm-tools-nav{gap:8px;padding:0 0 12px;margin-bottom:2px;border-bottom:1px solid #e5ebf3;scrollbar-width:thin;scrollbar-color:#c9d5e4 transparent}\n.cm-tools-nav button{min-height:40px;padding:9px 13px;border-radius:9px;border-color:#d9e2ed;background:#fff;color:#40536d;font-size:12px;font-weight:700;letter-spacing:0}\n.cm-tools-nav button:hover{background:#f3f7ff;border-color:#a9c2ec;color:#1f4fae}\n.cm-tools-nav button[aria-current=\"page\"]{background:#eaf1ff;border-color:#9dbaf1;color:#1649b7;box-shadow:inset 0 0 0 1px rgba(36,91,214,.08)}\n.cm-tools-view{padding:8px 3px 22px;color:#1e2d42;font-size:13px;line-height:1.55}\n.cm-tools-header{margin:3px 0 19px}\n.cm-tools-header h2{color:#172b45;font-size:22px;font-weight:780;letter-spacing:-.55px;line-height:1.25}\n.cm-tools-header p{max-width:850px;margin-top:7px;color:#536780;font-size:13px;line-height:1.65}\n.cm-tools-subtle{color:#5b6f87;font-size:12px;line-height:1.65}\n.cm-tools-card{border-color:#dce5ef;border-radius:13px;background:#fff;box-shadow:0 2px 9px rgba(21,45,77,.045)}\n.cm-tools-metrics{gap:12px;margin-bottom:16px}\n.cm-tools-metric{padding:16px 17px;min-height:86px}\n.cm-tools-metric span{color:#526780;font-size:12px;font-weight:700;line-height:1.4}\n.cm-tools-metric strong{margin-top:8px;color:#172b45;font-size:26px;font-weight:780;letter-spacing:-.65px;line-height:1.2}\n.cm-tools-toolbar{justify-content:flex-start;gap:10px;margin:0 0 14px}\n.cm-tools-toolbar input,.cm-tools-toolbar select,.cm-tools-form input,.cm-tools-form select,.cm-tools-form textarea,.cm-tools-row input,.cm-tools-row select{min-height:40px;border-color:#cbd7e5;border-radius:9px;background:#fff;color:#243951;padding:9px 12px;font-size:13px;line-height:1.4}\n.cm-tools-toolbar input::placeholder,.cm-tools-form input::placeholder,.cm-tools-row input::placeholder{color:#71839a;opacity:1}\n.cm-tools-toolbar input:focus,.cm-tools-toolbar select:focus,.cm-tools-form input:focus,.cm-tools-form select:focus,.cm-tools-form textarea:focus,.cm-tools-row input:focus,.cm-tools-row select:focus{border-color:#5f8fe8;box-shadow:0 0 0 3px rgba(48,104,224,.13);outline:none}\n.cm-tools-btn{min-height:38px;padding:9px 13px;border-color:#cbd7e5;border-radius:9px;background:#fff;color:#344b66;font-size:12px;font-weight:750}\n.cm-tools-btn:hover:not(:disabled){border-color:#9eb8e5;background:#f3f7ff;color:#1f4fae}\n.cm-tools-btn.primary{border-color:#245bd6;background:#245bd6;color:#fff}\n.cm-tools-btn.primary:hover:not(:disabled){border-color:#1c4ebd;background:#1c4ebd;color:#fff}\n.cm-tools-btn:disabled{opacity:.58;cursor:not-allowed}\n.cm-tools-table-wrap{border-radius:13px}\n.cm-tools-table{min-width:820px}\n.cm-tools-table th{padding:12px 14px;background:#f4f7fb;color:#40566f;font-size:11px;font-weight:800;letter-spacing:.35px}\n.cm-tools-table td{padding:13px 14px;border-top-color:#e8eef5;color:#263b55;font-size:13px;line-height:1.5}\n.cm-tools-table td strong{color:#1c304a;font-size:13px;font-weight:750}\n.cm-tools-table td small{color:#5f738b;font-size:11px;line-height:1.5}\n.cm-tools-table td input,.cm-tools-table td select{width:100%;min-width:115px;min-height:39px;border:1px solid #cbd7e5;border-radius:8px;background:#fff;color:#243951;padding:8px 10px;font-size:12px}\n.cm-tools-table td input::placeholder{color:#71839a;opacity:1}\n.cm-tools-table tbody tr:hover{background:#f8faff}\n.cm-tools-table td:last-child{width:1%;white-space:nowrap}\n.cm-tools-pill{padding:5px 9px;font-size:11px;font-weight:800}\n.cm-tools-pill.high,.cm-tools-pill.due{background:#fff0f0;color:#a51d2d}\n.cm-tools-pill.medium{background:#fff7e8;color:#835600}\n.cm-tools-pill.low,.cm-tools-pill.closed{background:#edf8f2;color:#126b42}\n.cm-tools-pill.open{background:#edf4ff;color:#1f4fae}\n.cm-tools-form{gap:12px;padding:17px;margin-bottom:16px}\n.cm-tools-field{gap:7px}\n.cm-tools-field label{color:#415873;font-size:12px;font-weight:750;letter-spacing:0}\n.cm-tools-field-help{color:#5f738b;font-size:11px;line-height:1.5}\n.cm-tools-form textarea{min-height:42px}\n.cm-tools-row{gap:14px;padding:14px 16px;border-top-color:#e8eef5}\n.cm-tools-row-main strong{color:#1c304a;font-size:13px;font-weight:750;line-height:1.45}\n.cm-tools-row-main small{color:#5c7189;font-size:11px;line-height:1.6}\n.cm-tools-row-controls{gap:8px}\n.cm-tools-row-controls select{min-width:160px}\n.cm-tools-note{margin:0 0 15px;padding:12px 14px;border-color:#cbdcf5;border-radius:10px;background:#f1f6ff;color:#294d7e;font-size:12px;line-height:1.65}\n.cm-tools-success{border-color:#b8dfc8!important;background:#effaf3!important;color:#17613c!important}\n.cm-tools-error{border-color:#efc2c7!important;background:#fff3f4!important;color:#9e2633!important}\n.cm-tools-empty{padding:34px 18px;color:#536981;font-size:13px;line-height:1.6}\n.cm-tools-bars{gap:14px;padding:17px}\n.cm-tools-bar-row{grid-template-columns:90px minmax(0,1fr) 40px;gap:12px;color:#40566f;font-size:12px}\n.cm-tools-bar-track{height:10px;background:#e9eef5}\n.cm-tools-bar-fill{background:#326bd8}\n.cm-tools-security-grid{gap:12px;margin-bottom:18px}\n.cm-tools-security-item{padding:16px}\n.cm-tools-security-item strong{color:#1c304a;font-size:13px;font-weight:800}\n.cm-tools-security-item span{color:#536981;font-size:12px;line-height:1.65}\n.cm-tools-section-title{margin:20px 0 10px;color:#1c304a;font-size:14px;font-weight:800}\n.cm-tools-table td[colspan]{padding:30px 16px;color:#586e86;text-align:center;font-size:13px}\n.cm-followup-toast{padding:16px;border-color:#c8d8ee;border-radius:13px;background:#fff;color:#1d334e}\n.cm-followup-toast strong{font-size:13px;font-weight:800}\n.cm-followup-toast p{margin:8px 0 13px;color:#506780;font-size:12px;line-height:1.6}\n:root[data-theme=\"dark\"] .cm-tools-nav{border-bottom-color:#2b3b51}\n:root[data-theme=\"dark\"] .cm-tools-nav button{background:#172435;border-color:#3a4b62;color:#c7d4e5}\n:root[data-theme=\"dark\"] .cm-tools-nav button:hover{background:#203552;border-color:#5b7baa;color:#fff}\n:root[data-theme=\"dark\"] .cm-tools-nav button[aria-current=\"page\"]{background:#203b64;border-color:#6186c4;color:#fff}\n:root[data-theme=\"dark\"] .cm-tools-view{color:#e4edf8}\n:root[data-theme=\"dark\"] .cm-tools-header h2{color:#f0f5fb}\n:root[data-theme=\"dark\"] .cm-tools-header p,:root[data-theme=\"dark\"] .cm-tools-subtle{color:#aebdd0}\n:root[data-theme=\"dark\"] .cm-tools-card{background:#151f2e;border-color:#35465d;box-shadow:0 2px 9px rgba(0,0,0,.18)}\n:root[data-theme=\"dark\"] .cm-tools-metric span{color:#bdcadb}\n:root[data-theme=\"dark\"] .cm-tools-metric strong{color:#f0f5fb}\n:root[data-theme=\"dark\"] .cm-tools-toolbar input,:root[data-theme=\"dark\"] .cm-tools-toolbar select,:root[data-theme=\"dark\"] .cm-tools-form input,:root[data-theme=\"dark\"] .cm-tools-form select,:root[data-theme=\"dark\"] .cm-tools-form textarea,:root[data-theme=\"dark\"] .cm-tools-row input,:root[data-theme=\"dark\"] .cm-tools-row select{background:#101a29;border-color:#465a74;color:#edf3fa}\n:root[data-theme=\"dark\"] .cm-tools-toolbar input::placeholder,:root[data-theme=\"dark\"] .cm-tools-form input::placeholder,:root[data-theme=\"dark\"] .cm-tools-row input::placeholder{color:#a3b2c5}\n:root[data-theme=\"dark\"] .cm-tools-field label,:root[data-theme=\"dark\"] .cm-tools-field-help{color:#bdcadb}\n:root[data-theme=\"dark\"] .cm-tools-btn{background:#1a2a3d;border-color:#465a74;color:#e7eef8}\n:root[data-theme=\"dark\"] .cm-tools-btn:hover:not(:disabled){background:#243a56;border-color:#6b8ab7;color:#fff}\n:root[data-theme=\"dark\"] .cm-tools-btn.primary{background:#2d64d1;border-color:#4e7ee0;color:#fff}\n:root[data-theme=\"dark\"] .cm-tools-table th{background:#101a29;color:#c5d2e2}\n:root[data-theme=\"dark\"] .cm-tools-table td{border-top-color:#2b3b51;color:#e0e9f5}\n:root[data-theme=\"dark\"] .cm-tools-table td strong,:root[data-theme=\"dark\"] .cm-tools-row-main strong{color:#f0f5fb}\n:root[data-theme=\"dark\"] .cm-tools-table td small,:root[data-theme=\"dark\"] .cm-tools-row-main small{color:#b1bfd1}\n:root[data-theme=\"dark\"] .cm-tools-table td input,:root[data-theme=\"dark\"] .cm-tools-table td select{background:#101a29;border-color:#465a74;color:#edf3fa}\n:root[data-theme=\"dark\"] .cm-tools-table tbody tr:hover{background:#1a2b40}\n:root[data-theme=\"dark\"] .cm-tools-row{border-top-color:#2b3b51}\n:root[data-theme=\"dark\"] .cm-tools-security-item strong,:root[data-theme=\"dark\"] .cm-tools-section-title{color:#edf3fa}\n:root[data-theme=\"dark\"] .cm-tools-note{background:#172c49;border-color:#3a5b8c;color:#d4e3fb}\n:root[data-theme=\"dark\"] .cm-tools-success{background:#173b30!important;border-color:#2d6a50!important;color:#b8f1d0!important}\n:root[data-theme=\"dark\"] .cm-tools-error{background:#46232d!important;border-color:#81414f!important;color:#ffd0d4!important}\n:root[data-theme=\"dark\"] .cm-tools-empty{color:#b7c5d7}\n:root[data-theme=\"dark\"] .cm-tools-bar-row{color:#bdcadb}\n:root[data-theme=\"dark\"] .cm-tools-bar-track{background:#2b3b51}\n:root[data-theme=\"dark\"] .cm-tools-security-item span{color:#b7c5d7}\n:root[data-theme=\"dark\"] .cm-tools-pill.high,:root[data-theme=\"dark\"] .cm-tools-pill.due{background:#47242f;color:#ffc1c5}\n:root[data-theme=\"dark\"] .cm-tools-pill.medium{background:#43351f;color:#f0cf85}\n:root[data-theme=\"dark\"] .cm-tools-pill.low,:root[data-theme=\"dark\"] .cm-tools-pill.closed{background:#18392e;color:#9be0bd}\n:root[data-theme=\"dark\"] .cm-tools-pill.open{background:#203b64;color:#c9dcff}\n@media(max-width:850px){.cm-tools-nav button{font-size:11px;padding:9px 11px}.cm-tools-form{grid-template-columns:repeat(2,minmax(0,1fr))}.cm-tools-table{min-width:790px}}\n@media(max-width:520px){.cm-tools-view{padding:6px 1px 16px}.cm-tools-header{margin-bottom:14px}.cm-tools-header h2{font-size:19px}.cm-tools-header p{font-size:12px}.cm-tools-metrics{gap:8px}.cm-tools-metric{min-height:78px;padding:12px}.cm-tools-metric span{font-size:11px}.cm-tools-metric strong{font-size:22px}.cm-tools-form{grid-template-columns:1fr;padding:13px}.cm-tools-security-grid{grid-template-columns:1fr}.cm-tools-row{align-items:flex-start;flex-direction:column}.cm-tools-row-controls{width:100%}.cm-tools-row-controls select{flex:1;min-width:0}.cm-tools-nav{padding-bottom:10px}.cm-tools-nav button{min-height:38px;font-size:10px}.cm-tools-note{font-size:11px;padding:11px}}\n";
  style.textContent += ".cm-followup-toast{position:fixed;right:18px;bottom:18px;z-index:1500;width:min(390px,calc(100vw - 36px));padding:14px;border:1px solid #c9d9f4;border-radius:12px;background:#fff;color:#243b59;box-shadow:0 14px 40px rgba(15,35,65,.2)}.cm-followup-toast strong{display:block;font-size:11px}.cm-followup-toast p{margin:6px 0 11px;color:#60738c;font-size:10px;line-height:1.55}.cm-followup-toast-actions{display:flex;justify-content:flex-end;gap:7px}:root[data-theme='dark'] .cm-followup-toast{background:#151f2e;border-color:#35465d;color:#e7eef8}:root[data-theme='dark'] .cm-followup-toast p{color:#a6b6ca}";


  function node(tag, className, text) {
    var item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined && text !== null) item.textContent = String(text);
    return item;
  }
  function clear(target) { while (target.firstChild) target.removeChild(target.firstChild); }
  function button(label, className, onClick) {
    var item = node("button", "cm-tools-btn" + (className ? " " + className : ""), label);
    item.type = "button";
    if (onClick) item.addEventListener("click", onClick);
    return item;
  }
  function api(path, options) {
    options = options || {};
    var headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    var session = "";
    try { session = sessionStorage.getItem(SESSION_KEY) || ""; } catch (_) {}
    if (session) headers["x-admin-session"] = session;
    return fetch(API + path, Object.assign({}, options, { headers: headers })).then(function (response) {
      var renewed = response.headers.get("x-admin-session-renewed");
      if (renewed && session) {
        try { if (sessionStorage.getItem(SESSION_KEY) === session) sessionStorage.setItem(SESSION_KEY, renewed); } catch (_) {}
      }
      return response.json().catch(function () { return {}; }).then(function (data) {
        if (!response.ok) {
          var error = new Error(data.error || "The request could not be completed.");
          error.status = response.status;
          throw error;
        }
        return data;
      });
    });
  }
  function localDate(value) {
    var date = new Date(value);
    return isNaN(date.getTime()) ? "—" : date.toLocaleString();
  }
  function toLocalInput(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return "";
    var offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }
  function showError(target, error) {
    target.querySelectorAll(".cm-tools-error").forEach(function (item) { item.remove(); });
    var notice = node("div", "cm-tools-note cm-tools-error", error && error.message ? error.message : "Unable to load this page.");
    notice.style.borderColor = "#edc9ce";
    notice.style.background = "#fff3f3";
    notice.style.color = "#a82e3b";
    target.prepend(notice);
  }
  function pill(value, className) {
    return node("span", "cm-tools-pill" + (className ? " " + className : ""), value);
  }
  function makePageHeader(title, description) {
    var header = node("div", "cm-tools-header");
    var copy = node("div");
    copy.append(node("h2", "", title), node("p", "", description));
    header.appendChild(copy);
    return header;
  }
  function makeMetric(label, value) {
    var card = node("div", "cm-tools-card cm-tools-metric");
    card.append(node("span", "", label), node("strong", "", value));
    return card;
  }

  var topbar = dashboard.querySelector(".topbar");
  var stats = dashboard.querySelector(".stats");
  var workspace = dashboard.querySelector(".workspace");
  if (!topbar || !stats || !workspace) return;
  var nav = node("nav", "cm-tools-nav");
  nav.setAttribute("aria-label", "Admin dashboard sections");
  var pageView = node("section", "cm-tools-view hidden");
  pageView.id = "cm-admin-tools-view";
  pageView.setAttribute("aria-live", "polite");
  var navItems = [
    ["inbox", "Inbox"],
    ["priority", "Priority & Labels"],
    ["followups", "Follow-up Reminders"],
    ["analytics", "Support Analytics"],
    ["assignments", "Admin Assignment"],
    ["security", "Security & Activity Log"]
  ];
  var navButtons = {};
  navItems.forEach(function (entry) {
    var item = button(entry[1], "", function () { setPage(entry[0]); });
    item.setAttribute("data-page", entry[0]);
    item.setAttribute("aria-current", entry[0] === "inbox" ? "page" : "false");
    navButtons[entry[0]] = item;
    nav.appendChild(item);
  });
  topbar.parentNode.insertBefore(nav, topbar.nextSibling);
  dashboard.insertBefore(pageView, stats.nextSibling);

  function setPage(name) {
    navItems.forEach(function (entry) {
      navButtons[entry[0]].setAttribute("aria-current", entry[0] === name ? "page" : "false");
    });
    var inbox = name === "inbox";
    stats.classList.toggle("hidden", !inbox);
    workspace.classList.toggle("hidden", !inbox);
    pageView.classList.toggle("hidden", inbox);
    if (inbox) {
      var refresh = document.getElementById("refresh");
      if (refresh && !refresh.disabled) refresh.click();
      return;
    }
    clear(pageView);
    if (name === "priority") renderPriority();
    if (name === "followups") renderFollowUps();
    if (name === "analytics") renderAnalytics();
    if (name === "assignments") renderAssignments();
    if (name === "security") renderSecurity();
  }

  function getAllConversations() {
    return api("/admin/conversations?status=all&limit=100").then(function (data) {
      return data.conversations || [];
    });
  }

  function renderPriority() {
    pageView.appendChild(makePageHeader("Priority & Labels", "Set the urgency of each conversation and group related requests with simple labels."));
    var toolbar = node("div", "cm-tools-toolbar");
    var filter = node("select");
    filter.setAttribute("aria-label", "Filter by priority");
    [["all", "All priorities"], ["high", "High priority"], ["medium", "Medium priority"], ["low", "Low priority"]].forEach(function (optionData) {
      var option = node("option", "", optionData[1]); option.value = optionData[0]; filter.appendChild(option);
    });
    var search = node("input"); search.type = "search"; search.placeholder = "Search customers or labels"; search.setAttribute("aria-label", "Search customers or labels");
    var refresh = button("Refresh", "", function () { load(); });
    toolbar.append(filter, search, refresh);
    pageView.appendChild(toolbar);
    var note = node("p", "cm-tools-note", "Priority shows how urgently the team should handle a conversation. Labels group related requests, for example Billing, Account, or Technical. Use up to 8 labels per conversation, with a maximum of 30 characters per label. Select Save changes to store your updates.");
    pageView.appendChild(note);
    var tableCard = node("div", "cm-tools-card cm-tools-table-wrap");
    var table = node("table", "cm-tools-table");
    table.innerHTML = "<thead><tr><th>Customer</th><th>Status</th><th>Priority</th><th>Labels</th><th>Action</th></tr></thead><tbody></tbody>";
    tableCard.appendChild(table);
    pageView.appendChild(tableCard);
    var tbody = table.querySelector("tbody");
    var items = [];
    function draw() {
      clear(tbody);
      var query = search.value.trim().toLocaleLowerCase();
      var selected = filter.value;
      var visible = items.filter(function (conversation) {
        var text = [conversation.customerName, conversation.customerUsername, (conversation.labels || []).join(" ")].join(" ").toLocaleLowerCase();
        return (!query || text.indexOf(query) !== -1) && (selected === "all" || (conversation.priority || "medium") === selected);
      });
      if (!visible.length) {
        var row = node("tr"); var cell = node("td", "", "No matching conversations."); cell.colSpan = 5; row.appendChild(cell); tbody.appendChild(row); return;
      }
      visible.forEach(function (conversation) {
        var row = node("tr");
        var nameCell = node("td"); nameCell.append(node("strong", "", conversation.customerName || "Customer"), node("small", "", conversation.customerUsername ? "@" + String(conversation.customerUsername).replace(/^@+/, "") : (conversation.customerId || conversation.id)));
        var statusCell = node("td"); statusCell.appendChild(pill(conversation.status === "closed" ? "Closed" : "Open", conversation.status));
        var priorityCell = node("td");
        var priority = node("select"); priority.setAttribute("aria-label", "Priority for " + (conversation.customerName || "customer"));
        [["high", "High"], ["medium", "Medium"], ["low", "Low"]].forEach(function (value) { var option = node("option", "", value[1]); option.value = value[0]; priority.appendChild(option); });
        priority.value = conversation.priority || "medium"; priorityCell.appendChild(priority);
        var labelsCell = node("td"); var labels = node("input"); labels.type = "text"; labels.maxLength = 260; labels.value = (conversation.labels || []).join(", "); labels.placeholder = "Billing, Account, Technical"; labels.title = "Separate labels with commas. Maximum 8 labels, 30 characters each."; labels.setAttribute("aria-label", "Labels for " + (conversation.customerName || "customer")); labelsCell.appendChild(labels);
        var actionCell = node("td"); var save = button("Save changes", "primary", function () {
          var rawValues = labels.value.split(",").map(function (value) { return value.trim().replace(/\s+/g, " "); }).filter(Boolean);
          if (rawValues.length > 8) { showError(pageView, new Error("Use no more than 8 labels for one conversation.")); labels.focus(); return; }
          if (rawValues.some(function (value) { return value.length > 30; })) { showError(pageView, new Error("Each label must be 30 characters or fewer.")); labels.focus(); return; }
          var unique = [];
          rawValues.forEach(function (value) { if (!unique.some(function (old) { return old.toLocaleLowerCase() === value.toLocaleLowerCase(); })) unique.push(value); });
          save.disabled = true; save.textContent = "Saving…";
          api("/admin/conversations/" + encodeURIComponent(conversation.id) + "/metadata", { method: "PATCH", body: JSON.stringify({ priority: priority.value, labels: unique }) }).then(function (result) {
            conversation.priority = result.priority; conversation.labels = result.labels; labels.value = result.labels.join(", ");
            save.textContent = "Saved"; save.classList.add("cm-tools-success");
            window.setTimeout(function () { save.textContent = "Save changes"; save.disabled = false; save.classList.remove("cm-tools-success"); }, 1400);
          }).catch(function (error) { save.textContent = "Save changes"; save.disabled = false; showError(pageView, error); });
        });
        actionCell.appendChild(save);
        row.append(nameCell, statusCell, priorityCell, labelsCell, actionCell);
        tbody.appendChild(row);
      });
    }
    function load() { refresh.disabled = true; api("/admin/conversations?status=all&limit=100").then(function (data) { items = data.conversations || []; draw(); }).catch(function (error) { showError(pageView, error); }).finally(function () { refresh.disabled = false; }); }
    filter.addEventListener("change", draw); search.addEventListener("input", draw);
    load();
  }

  function renderFollowUps() {
    pageView.appendChild(makePageHeader("Follow-up Reminders", "Schedule a reminder for an open customer conversation and keep upcoming actions visible."));
    pageView.appendChild(node("p", "cm-tools-note", "Choose an open conversation and schedule a future reminder before its 24-hour expiry. Times use your browser’s local time zone. A new reminder replaces the existing reminder for that conversation. Due reminders are checked while this Dashboard is open; browser notifications also require permission in your browser settings."));
    var form = node("form", "cm-tools-card cm-tools-form");
    var conversationField = node("div", "cm-tools-field"); conversationField.appendChild(node("label", "", "Conversation"));
    var conversationSelect = node("select"); conversationSelect.required = true; conversationSelect.setAttribute("aria-label", "Choose a conversation");
    var dateField = node("div", "cm-tools-field"); dateField.appendChild(node("label", "", "Reminder time"));
    var dateInput = node("input"); dateInput.type = "datetime-local"; dateInput.required = true; dateField.appendChild(dateInput);
    var timeZone = "your browser time zone";
    try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || timeZone; } catch (_) {}
    dateField.appendChild(node("small", "cm-tools-field-help", "Local time · " + timeZone + " · Must be before conversation expiry."));
    var noteField = node("div", "cm-tools-field"); noteField.appendChild(node("label", "", "Note (optional)"));
    var noteInput = node("input"); noteInput.type = "text"; noteInput.maxLength = 200; noteInput.placeholder = "What should be followed up?"; noteField.appendChild(noteInput);
    var saveButton = button("Schedule reminder", "primary");
    saveButton.type = "submit";
    conversationField.appendChild(conversationSelect); form.append(conversationField, dateField, noteField, saveButton); pageView.appendChild(form);
    var listCard = node("div", "cm-tools-card"); var listHeading = node("div", "cm-tools-row");
    listHeading.append(node("strong", "", "Scheduled reminders"), node("span", "cm-tools-subtle", "Due and upcoming · One per conversation"));
    listCard.appendChild(listHeading); var list = node("div", "cm-tools-list"); listCard.appendChild(list); pageView.appendChild(listCard);
    var conversations = [];
    function updateDateLimits() {
      var current = conversations.find(function (item) { return item.id === conversationSelect.value; });
      if (!current || !current.expiresAt) { dateInput.removeAttribute("max"); return; }
      dateInput.max = toLocalInput(current.expiresAt);
      if (dateInput.value && new Date(dateInput.value).getTime() >= new Date(current.expiresAt).getTime()) {
        dateInput.value = toLocalInput(new Date(new Date(current.expiresAt).getTime() - 60000));
      }
    }
    conversationSelect.addEventListener("change", updateDateLimits);
    function load() {
      saveButton.disabled = true;
      Promise.all([getAllConversations(), api("/admin/follow-ups")]).then(function (results) {
        conversations = (results[0] || []).filter(function (item) { return item.status === "open" && item.firstMessageAt && (!item.expiresAt || new Date(item.expiresAt).getTime() > Date.now() + 120000); });
        conversationSelect.innerHTML = "";
        var placeholder = node("option", "", "Choose an open conversation…"); placeholder.value = ""; conversationSelect.appendChild(placeholder);
        conversations.forEach(function (item) { var optionLabel = (item.customerName || "Customer") + (item.customerUsername ? " · @" + String(item.customerUsername).replace(/^@+/, "") : "") + " · " + (item.customerId || item.id.slice(-6)); if (item.followUpAt) optionLabel += " · Reminder scheduled"; var option = node("option", "", optionLabel); option.value = item.id; conversationSelect.appendChild(option); });
        var items = results[1].followUps || [];
        clear(list);
        if (!items.length) list.appendChild(node("div", "cm-tools-empty", "There are no scheduled follow-up reminders."));
        items.forEach(function (item) {
          var row = node("div", "cm-tools-row"); var main = node("div", "cm-tools-row-main");
          var due = new Date(item.followUpAt).getTime() <= Date.now();
          main.append(node("strong", "", item.customerName || "Customer"), node("small", "", "Reminder: " + localDate(item.followUpAt) + (item.followUpNote ? " · " + item.followUpNote : "") + (item.expiresAt ? " · Conversation expires: " + localDate(item.expiresAt) : "")));
          var controls = node("div", "cm-tools-row-controls");
          controls.appendChild(pill(due ? "Due now" : "Upcoming", due ? "due" : "open"));
          controls.appendChild(button("Mark completed", "", function () {
            var action = this; action.disabled = true;
            api("/admin/conversations/" + encodeURIComponent(item.id) + "/follow-up", { method: "PATCH", body: JSON.stringify({ followUpAt: null }) }).then(load).catch(function (error) { action.disabled = false; showError(pageView, error); });
          }));
          row.append(main, controls); list.appendChild(row);
        });
        if (conversations.length) {
          var defaultDate = new Date(Date.now() + 60 * 60 * 1000);
          var chosen = conversations[0];
          var expiry = chosen.expiresAt ? new Date(chosen.expiresAt).getTime() : defaultDate.getTime();
          if (chosen.followUpAt && new Date(chosen.followUpAt).getTime() > Date.now()) defaultDate = new Date(chosen.followUpAt);
          if (defaultDate.getTime() >= expiry) defaultDate = new Date(expiry - 60000);
          conversationSelect.value = chosen.id;
          dateInput.min = toLocalInput(new Date(Date.now() + 60000));
          dateInput.value = toLocalInput(defaultDate);
          noteInput.value = chosen.followUpNote || "";
          updateDateLimits();
        } else {
          dateInput.value = ""; dateInput.min = toLocalInput(new Date(Date.now() + 60000));
          conversationSelect.disabled = true;
          pageView.appendChild(node("p", "cm-tools-subtle", "No eligible open conversations are available. A reminder must be scheduled before the conversation’s 24-hour expiry."));
        }
      }).catch(function (error) { showError(pageView, error); }).finally(function () { saveButton.disabled = !conversations.length; });
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var conversationId = conversationSelect.value;
      var current = conversations.find(function (item) { return item.id === conversationId; });
      if (!current || !dateInput.value) return;
      var dueAt = new Date(dateInput.value);
      if (isNaN(dueAt.getTime()) || dueAt.getTime() <= Date.now() || (current.expiresAt && dueAt.getTime() >= new Date(current.expiresAt).getTime())) {
        showError(pageView, new Error("Choose a future time before the conversation expires."));
        return;
      }
      saveButton.disabled = true;
      api("/admin/conversations/" + encodeURIComponent(conversationId) + "/follow-up", { method: "PATCH", body: JSON.stringify({ followUpAt: dueAt.toISOString(), note: noteInput.value.trim() }) }).then(function () {
        noteInput.value = ""; load();
      }).catch(function (error) { showError(pageView, error); }).finally(function () { saveButton.disabled = !conversations.length; });
    });
    load();
  }

  function renderAnalytics() {
    pageView.appendChild(makePageHeader("Support Analytics", "A live snapshot of conversations, response speed, workload, and follow-up activity."));
    var note = node("p", "cm-tools-note", "Historical totals are limited to the conversations currently retained by the support system. Conversations and messages are automatically deleted after 24 hours.");
    pageView.appendChild(note);
    var metrics = node("div", "cm-tools-metrics"); pageView.appendChild(metrics);
    var priorityCard = node("div", "cm-tools-card"); var title = node("div", "cm-tools-row"); title.appendChild(node("strong", "", "Conversation priority")); priorityCard.appendChild(title);
    var bars = node("div", "cm-tools-bars"); priorityCard.appendChild(bars); pageView.appendChild(priorityCard);
    var refresh = button("Refresh analytics", "", function () { load(); }); refresh.style.marginTop = "12px"; pageView.appendChild(refresh);
    var replyNote = node("p", "cm-tools-note"); replyNote.style.marginTop = "12px"; pageView.appendChild(replyNote);
    var updated = node("p", "cm-tools-subtle"); pageView.appendChild(updated);
    function load() {
      refresh.disabled = true;
      api("/admin/analytics").then(function (data) {
        clear(metrics);
        [
          ["Retained conversations", data.total],
          ["Open", data.open],
          ["Closed", data.closed],
          ["Unread messages", data.unread],
          ["High priority", data.highPriority],
          ["Unassigned", data.unassigned],
          ["Follow-ups due", data.dueFollowUps],
          ["Upcoming follow-ups", data.upcomingFollowUps]
        ].forEach(function (entry) { metrics.appendChild(makeMetric(entry[0], entry[1])); });
        clear(bars);
        var levels = [["High", data.byPriority.high || 0], ["Medium", data.byPriority.medium || 0], ["Low", data.byPriority.low || 0]];
        var max = Math.max(1, data.total || 0);
        levels.forEach(function (entry) {
          var row = node("div", "cm-tools-bar-row"); row.appendChild(node("span", "", entry[0]));
          var track = node("div", "cm-tools-bar-track"); var fill = node("div", "cm-tools-bar-fill"); fill.style.width = Math.min(100, entry[1] / max * 100) + "%"; track.appendChild(fill);
          row.append(track, node("strong", "", entry[1])); bars.appendChild(row);
        });
        var replyText = data.averageFirstReplyMinutes === null ? "Average first response time is not available yet. It will appear after customers receive their first admin reply." : "Average first response: " + data.averageFirstReplyMinutes + " minutes, based on " + data.firstReplyCount + " conversations with a recorded first reply.";
        replyNote.textContent = replyText;
        updated.textContent = "Last updated " + localDate(data.generatedAt) + " · Reporting window: " + data.window;
      }).catch(function (error) { showError(pageView, error); }).finally(function () { refresh.disabled = false; });
    }
    load();
  }

  function renderAssignments() {
    pageView.appendChild(makePageHeader("Admin Assignment", "Review open support requests, balance the team workload, and assign each conversation to the right administrator."));
    var filter = node("select"); filter.setAttribute("aria-label", "Filter by administrator");
    var toolbar = node("div", "cm-tools-toolbar"); toolbar.appendChild(filter);
    var reload = button("Refresh", "", function () { load(); }); toolbar.appendChild(reload); pageView.appendChild(toolbar);
    pageView.appendChild(node("p", "cm-tools-note", "This page lists the 100 most recently updated open conversations. Choose an administrator to assign responsibility. Assignments are saved immediately and recorded in the activity log."));
    var summary = node("div", "cm-tools-metrics"); pageView.appendChild(summary);
    var card = node("div", "cm-tools-card"); var list = node("div", "cm-tools-list"); card.appendChild(list); pageView.appendChild(card);
    var dataState = { admins: [], conversations: [], unassignedCount: 0 };
    function draw() {
      clear(summary);
      summary.appendChild(makeMetric("Open conversations", dataState.conversations.length));
      summary.appendChild(makeMetric("Unassigned", dataState.unassignedCount));
      dataState.admins.forEach(function (admin) { summary.appendChild(makeMetric(admin.name, admin.assignedCount)); });
      clear(list);
      var rows = dataState.conversations.filter(function (item) { return filter.value === "all" || (filter.value === "unassigned" ? !item.assignedAdminId : String(item.assignedAdminId || "") === filter.value); });
      if (!rows.length) { list.appendChild(node("div", "cm-tools-empty", "No conversations match this assignment filter.")); return; }
      rows.forEach(function (item) {
        var row = node("div", "cm-tools-row"); var main = node("div", "cm-tools-row-main");
        main.append(node("strong", "", item.customerName || "Customer"), node("small", "", (item.customerUsername ? "@" + String(item.customerUsername).replace(/^@+/, "") + " · " : "") + item.status + " · " + item.priority + " priority"));
        var controls = node("div", "cm-tools-row-controls");
        var select = node("select"); select.setAttribute("aria-label", "Assign " + (item.customerName || "customer"));
        var unassigned = node("option", "", "Unassigned"); unassigned.value = ""; select.appendChild(unassigned);
        dataState.admins.forEach(function (admin) { var option = node("option", "", admin.name); option.value = String(admin.id); select.appendChild(option); });
        select.value = item.assignedAdminId ? String(item.assignedAdminId) : "";
        select.addEventListener("change", function () {
          select.disabled = true;
          api("/admin/conversations/" + encodeURIComponent(item.id) + "/assignment", { method: "PATCH", body: JSON.stringify({ adminId: select.value ? Number(select.value) : null }) }).then(function (result) {
            item.assignedAdminId = result.assignedAdminId; item.assignedAdminName = result.assignedAdminName; load();
          }).catch(function (error) { select.disabled = false; showError(pageView, error); });
        });
        controls.appendChild(select);
        controls.appendChild(button("Open in Inbox", "", function () {
          setPage("inbox");
          var attempts = 0;
          function openWhenReady() {
            var rows = document.querySelectorAll(".item-main");
            for (var rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
              if (rows[rowIndex].getAttribute("data-conversation-id") === item.id) {
                rows[rowIndex].click();
                return;
              }
            }
            attempts += 1;
            if (attempts < 15) window.setTimeout(openWhenReady, 150);
          }
          window.setTimeout(openWhenReady, 150);
        }));
        row.append(main, controls); list.appendChild(row);
      });
    }
    function load() {
      reload.disabled = true;
      api("/admin/assignments").then(function (data) {
        dataState = data;
        var previousFilter = filter.value || "all";
        filter.innerHTML = "";
        [["all", "All administrators"], ["unassigned", "Unassigned"]].concat((data.admins || []).map(function (admin) { return [String(admin.id), admin.name]; })).forEach(function (entry) {
          var option = node("option", "", entry[1]); option.value = entry[0]; filter.appendChild(option);
        });
        filter.value = Array.from(filter.options).some(function (option) { return option.value === previousFilter; }) ? previousFilter : "all";
        draw();
      }).catch(function (error) { showError(pageView, error); }).finally(function () { reload.disabled = false; });
    }
    filter.addEventListener("change", draw);
    load();
  }

  function renderSecurity() {
    pageView.appendChild(makePageHeader("Security & Activity", "Review administrator access, service health, and the authenticated activity trail."));
    var metrics = node("div", "cm-tools-metrics"); pageView.appendChild(metrics);
    var security = node("div", "cm-tools-security-grid"); pageView.appendChild(security);
    var adminTitle = node("h3", "cm-tools-section-title", "Configured administrators"); pageView.appendChild(adminTitle);
    var adminsCard = node("div", "cm-tools-card"); var adminsList = node("div", "cm-tools-list"); adminsCard.appendChild(adminsList); pageView.appendChild(adminsCard);
    var activityTitle = node("h3", "cm-tools-section-title", "Admin activity log"); pageView.appendChild(activityTitle);
    pageView.appendChild(node("p", "cm-tools-note", "Recorded events include admin replies, assignment changes, priority and label updates, follow-up scheduling or completion, conversation status changes, and deletions. Sign-in attempts and browser or device telemetry are not currently included in this log."));
    var activityCard = node("div", "cm-tools-card"); var activityList = node("div", "cm-tools-list"); activityCard.appendChild(activityList); pageView.appendChild(activityCard);
    var reload = button("Refresh security information", "", function () { load(); }); reload.style.marginTop = "12px"; pageView.appendChild(reload);
    function load() {
      reload.disabled = true;
      Promise.all([api("/admin/health"), api("/admin/admins"), api("/admin/activity?limit=100")]).then(function (results) {
        var health = results[0], admins = results[1].admins || [], activities = results[2].activities || [];
        clear(metrics);
        metrics.appendChild(makeMetric("Database", health.database === "connected" ? "Connected" : "Unavailable"));
        metrics.appendChild(makeMetric("Database response", health.databaseLatencyMs + " ms"));
        metrics.appendChild(makeMetric("Authorized admins", admins.length));
        metrics.appendChild(makeMetric("Recent log entries", activities.length));
        clear(security);
        [
          ["Admin access", "Only the bot owner and administrator IDs configured for this service can access the support dashboard."],
          ["Session protection", "The signed admin session is stored for the current browser tab and renewed after authenticated requests."],
          ["Conversation retention", "Each conversation and its messages are automatically removed 24 hours after the customer’s first message."],
          ["Activity retention", "Support admin activity records are retained for up to 90 days, then automatically deleted."]
        ].forEach(function (entry) { var item = node("div", "cm-tools-card cm-tools-security-item"); item.append(node("strong", "", entry[0]), node("span", "", entry[1])); security.appendChild(item); });
        clear(adminsList);
        admins.forEach(function (admin) {
          var row = node("div", "cm-tools-row"); var main = node("div", "cm-tools-row-main");
          main.append(node("strong", "", admin.name), node("small", "", "Administrator ID: " + admin.id));
          row.appendChild(main); row.appendChild(pill("Authorized", "low")); adminsList.appendChild(row);
        });
        if (!admins.length) adminsList.appendChild(node("div", "cm-tools-empty", "No configured administrators were returned."));
        clear(activityList);
        if (!activities.length) activityList.appendChild(node("div", "cm-tools-empty", "No activity has been recorded yet."));
        activities.forEach(function (activity) {
          var row = node("div", "cm-tools-row"); var main = node("div", "cm-tools-row-main");
          main.append(node("strong", "", activity.action + " · " + (activity.adminName || "Administrator")), node("small", "", (activity.customerName || "No customer") + (activity.details ? " · " + activity.details : "") + " · " + localDate(activity.createdAt)));
          row.appendChild(main); activityList.appendChild(row);
        });
      }).catch(function (error) { showError(pageView, error); }).finally(function () { reload.disabled = false; });
    }
    load();
  }


  var followUpToast = node("div", "cm-followup-toast hidden");
  followUpToast.setAttribute("role", "status");
  followUpToast.setAttribute("aria-live", "polite");
  var followUpToastTitle = node("strong", "", "Follow-up reminder");
  var followUpToastText = node("p");
  var followUpToastActions = node("div", "cm-followup-toast-actions");
  var followUpToastView = button("View reminders", "primary", function () {
    followUpToast.classList.add("hidden");
    setPage("followups");
  });
  var followUpToastDismiss = button("Dismiss", "", function () { followUpToast.classList.add("hidden"); });
  followUpToastActions.append(followUpToastView, followUpToastDismiss);
  followUpToast.append(followUpToastTitle, followUpToastText, followUpToastActions);
  document.body.appendChild(followUpToast);
  var followUpNotifiedKey = "cm-support-followups-notified-v1";
  var notifiedFollowUps = [];
  try {
    var savedFollowUps = JSON.parse(sessionStorage.getItem(followUpNotifiedKey) || "[]");
    if (Array.isArray(savedFollowUps)) notifiedFollowUps = savedFollowUps.filter(function (id) { return typeof id === "string"; });
  } catch (_) {}
  var followUpToastTimer = null;
  function checkDueFollowUps() {
    if (dashboard.classList.contains("hidden")) return;
    api("/admin/follow-ups").then(function (data) {
      var due = (data.followUps || []).filter(function (item) {
        return item.followUpAt && new Date(item.followUpAt).getTime() <= Date.now();
      });
      var dueIds = due.map(function (item) { return item.id; });
      var fresh = due.filter(function (item) { return notifiedFollowUps.indexOf(item.id) === -1; });
      notifiedFollowUps = dueIds;
      try { sessionStorage.setItem(followUpNotifiedKey, JSON.stringify(notifiedFollowUps)); } catch (_) {}
      if (!fresh.length) return;
      var names = fresh.slice(0, 3).map(function (item) { return item.customerName || "Customer"; });
      var summary = fresh.length === 1
        ? "Follow up with " + names[0] + (fresh[0].followUpNote ? ": " + fresh[0].followUpNote : "") + "."
        : fresh.length + " follow-up reminders are due: " + names.join(", ") + (fresh.length > 3 ? " and more." : ".");
      followUpToastText.textContent = summary;
      followUpToast.classList.remove("hidden");
      if (followUpToastTimer) window.clearTimeout(followUpToastTimer);
      if (!document.hidden) {
        followUpToastTimer = window.setTimeout(function () { followUpToast.classList.add("hidden"); }, 15000);
      } else if ("Notification" in window && Notification.permission === "granted") {
        new Notification("CM Mall · Follow-up reminder", { body: summary });
      }
    }).catch(function () {});
  }
  checkDueFollowUps();
  window.setInterval(checkDueFollowUps, 30000);
  window.addEventListener("focus", checkDueFollowUps);

  setPage("inbox");
  window.cmMallAdminTools = { navigate: setPage };
})();