(function () {
  "use strict";

  var API = "https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support";
  var SESSION_KEY = "cm_mall_support_admin_session";
  var dashboard = document.getElementById("dashboard");
  var shell = document.getElementById("support-owner-shell");
  var nav = document.getElementById("support-owner-nav");
  var overviewPage = document.getElementById("support-owner-dashboard-page");
  var inboxPage = document.getElementById("support-owner-inbox-page");
  var agentPage = document.getElementById("support-owner-agent-page");
  var adminPage = document.getElementById("support-owner-admin-page");

  if (!dashboard || !shell || !nav || !overviewPage || !inboxPage || !agentPage || !adminPage) {
    console.error("CM Mall dashboard: required page containers are missing.");
    return;
  }

  var currentUser = null;
  var currentPage = "dashboard";
  var agentThreads = [];
  var selectedAgentId = null;
  var messagesBusy = false;
  var threadsBusy = false;
  var sendBusy = false;
  var accounts = [];
  var accountsBusy = false;
  var accountsLoaded = false;
  var accountsRequestSeq = 0;
  var activeRowId = null;
  var isSubmittingAction = false;
  var pagePoll = null;

  function sessionToken() {
    try { return window.sessionStorage.getItem(SESSION_KEY) || ""; } catch (_) { return ""; }
  }

  function request(path, options) {
    options = options || {};
    var token = sessionToken();
    var headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    if (token) headers["x-admin-session"] = token;
    var method = String(options.method || "GET").toUpperCase();
    return fetch(API + path, Object.assign({}, options, { headers: headers, cache: "no-store" })).then(function (response) {
      var renewed = response.headers.get("x-admin-session-renewed");
      if (renewed && sessionToken() === token) {
        try { window.sessionStorage.setItem(SESSION_KEY, renewed); } catch (_) {}
      }
      return response.text().then(function (raw) {
        var data = {};
        try { data = raw ? JSON.parse(raw) : {}; } catch (_) { data = { error: raw || "Non-JSON response." }; }
        if (!response.ok) {
          if (path.indexOf("/admin/accounts") === 0) console.error("[CM Mall Admin API]", method, path, "HTTP", response.status, "Response:", raw);
          var error = new Error(data.error || "The request could not be completed.");
          error.status = response.status;
          error.responseBody = raw;
          throw error;
        }
        return data;
      });
    });
  }

  function make(tag, className, textValue) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (textValue !== undefined) node.textContent = textValue;
    return node;
  }

  function formatDate(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return "—";
    return date.toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" });
  }

  function escapeSvgIcon(kind) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", kind === "message"
      ? "M21 11.5a8.4 8.4 0 0 1-8.9 8.4 8.7 8.7 0 0 1-3.8-.9L3 20l1.4-4.8a8.4 8.4 0 1 1 16.6-3.7Z"
      : "M4 5.5h16v13H4zM8 10h8M8 14h5");
    svg.appendChild(path);
    return svg;
  }

  var style = document.createElement("style");
  style.id = "cm-support-owner-saas-style";
  style.textContent = [
    "#dashboard.owner-dashboard{display:flex!important;flex-direction:column!important;height:100dvh;min-height:100vh;max-height:100vh;overflow:hidden;background:#0d1726;color:#e8eef8}",
    "#dashboard.owner-dashboard>.topbar{flex:0 0 auto;margin-bottom:12px;border-color:#27374b}",
    "#dashboard.owner-dashboard>#support-owner-shell{display:grid!important;grid-template-columns:214px minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr);gap:14px;flex:1 1 auto;min-height:0;min-width:0;width:100%;overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-nav{display:flex!important;flex-direction:column!important;align-items:stretch;justify-content:flex-start;gap:6px;width:100%;min-height:0;margin:0;padding:12px;border:1px solid #2b3b50;border-radius:14px;background:#121f30;overflow:auto}",
    "#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-heading{display:block;padding:3px 9px 9px;color:#8598b2;font-size:9px;font-weight:850;letter-spacing:1.1px}",
    "#dashboard.owner-dashboard .support-owner-nav-item{display:flex;align-items:center;justify-content:flex-start;width:100%;min-height:42px;padding:10px 12px;border:1px solid transparent;border-radius:9px;background:transparent;color:#bdcadd;opacity:1;font:inherit;font-size:11px;font-weight:750;text-align:left;cursor:pointer;filter:none}",
    "#dashboard.owner-dashboard .support-owner-nav-item:hover{background:#1b2d43;color:#f1f6ff}",
    "#dashboard.owner-dashboard .support-owner-nav-item.active{border-color:#3b5a86;background:#1e3658;color:#e4efff}",
    "#dashboard.owner-dashboard .support-owner-nav-item:disabled{opacity:.45;cursor:not-allowed}",
    "#dashboard.owner-dashboard #support-owner-page-deck{display:flex!important;flex-direction:column;min-width:0;min-height:0;width:100%;overflow:hidden}",
    "#dashboard.owner-dashboard .support-owner-page{display:flex;flex:1 1 auto;flex-direction:column;min-width:0;min-height:0}",
    "#dashboard.owner-dashboard .support-owner-page.hidden{display:none!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page{overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;flex:0 0 auto;margin:0 0 12px;min-width:0}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat{position:relative;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;min-width:0;min-height:68px;padding:11px 12px;border:1px solid #2b3c52;border-radius:13px;background:linear-gradient(145deg,#172538,#121e2d);box-shadow:0 5px 15px rgba(0,0,0,.14)}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat:before{display:none}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-copy{order:1;display:flex;flex-direction:column;justify-content:center;gap:4px;min-width:0}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-label{display:block;overflow:hidden;color:#9cacc1;font-size:10px;font-weight:700;line-height:1.2;letter-spacing:.12px;text-overflow:ellipsis;white-space:nowrap}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat strong{display:block;margin:0;color:#f1f5fb;font-size:23px;font-weight:850;line-height:1.05;letter-spacing:-.45px;font-variant-numeric:tabular-nums}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-icon{order:2;display:grid;place-items:center;flex:0 0 34px;width:34px;height:34px;margin:0 0 0 auto;border:1px solid #334b6b;border-radius:10px;background:#1b2d47;color:#8fb7ff}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-icon svg{display:block!important;width:21px!important;height:21px!important;min-width:21px;min-height:21px;max-width:21px;max-height:21px;fill:none!important;stroke:currentColor!important;stroke-width:1.7!important;stroke-linecap:round;stroke-linejoin:round;overflow:visible}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-unread .stat-icon{border-color:#3b4f82;background:#222e55;color:#a9baff}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-open .stat-icon,#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-online .stat-icon{border-color:#2e6650;background:#17382e;color:#83d6ae}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-closed .stat-icon{border-color:#3d4b60;background:#202c3d;color:#afbdce}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace{flex:1 1 auto;min-height:0;height:auto}",
    "#dashboard.owner-dashboard #support-owner-agent-page,#dashboard.owner-dashboard #support-owner-admin-page{overflow:hidden}",
    "#dashboard.owner-dashboard #support-team-chat-overlay{display:none!important}",
    ".owner-agent-view{display:flex;flex:1;flex-direction:column;gap:12px;min-height:0;min-width:0;color:#e8eef8}",
    ".owner-agent-toolbar{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:2px 2px 12px;border-bottom:1px solid #29394e}",
    ".owner-agent-heading h2,.owner-admin-heading h2{margin:0;color:#eef4fc;font-size:18px;font-weight:800;letter-spacing:-.35px}",
    ".owner-agent-heading p,.owner-admin-heading p{margin:5px 0 0;color:#92a4bb;font-size:11px;line-height:1.5}",
    ".owner-agent-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".owner-agent-search{width:min(260px,48vw);height:36px;padding:0 11px;border:1px solid #34475f;border-radius:9px;background:#111e2e;color:#e8eef8;font:inherit;font-size:11px;outline:none}",
    ".owner-agent-search:focus,.owner-compose-panel select:focus,.owner-admin-form input:focus,.owner-admin-form select:focus,.owner-admin-inline input:focus,.owner-admin-inline select:focus{border-color:#7097d8;box-shadow:0 0 0 3px rgba(76,127,210,.15)}",
    ".owner-ui-primary,.owner-ui-quiet,.owner-ui-danger{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:36px;padding:8px 12px;border:1px solid #3e66a0;border-radius:9px;background:#2858a1;color:#f7faff;font:inherit;font-size:10px;font-weight:750;cursor:pointer}",
    ".owner-ui-primary:hover{background:#326ab9}",
    ".owner-ui-quiet{border-color:#3a4d65;background:#19283b;color:#c4d0e0}",
    ".owner-ui-quiet:hover{border-color:#56739a;background:#223650;color:#f2f6fc}",
    ".owner-ui-danger{border-color:#71404b;background:#3b222d;color:#ffc5cb}",
    ".owner-ui-primary:disabled,.owner-ui-quiet:disabled,.owner-ui-danger:disabled{opacity:.48;cursor:not-allowed}",
    ".owner-compose-panel{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap;padding:12px;border:1px solid #344961;border-radius:12px;background:#142439}",
    ".owner-compose-panel.hidden{display:none!important}",
    ".owner-compose-panel label,.owner-admin-form label{display:flex;flex-direction:column;gap:6px;min-width:0;color:#aebdd0;font-size:10px;font-weight:700}",
    ".owner-compose-panel select,.owner-admin-form input,.owner-admin-form select,.owner-admin-inline input,.owner-admin-inline select{min-width:0;min-height:37px;padding:8px 10px;border:1px solid #364a63;border-radius:8px;background:#101c2b;color:#e8eef8;font:inherit;font-size:11px;outline:none}",
    ".owner-compose-panel select{width:min(280px,70vw)}",
    ".owner-agent-layout{display:grid;grid-template-columns:280px minmax(0,1fr);flex:1 1 auto;min-height:0;min-width:0;overflow:hidden;border:1px solid #2b3b50;border-radius:14px;background:#111d2b}",
    ".owner-agent-back{display:none;align-items:center;gap:6px;min-height:34px;padding:7px 10px;border:1px solid #3a4d65;border-radius:8px;background:#19283b;color:#d5e1f0;font:inherit;font-size:10px;font-weight:750;cursor:pointer}",
    ".owner-agent-list-pane{display:flex;flex-direction:column;min-width:0;min-height:0;border-right:1px solid #2b3b50;background:#121f30}",
    ".owner-agent-list-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:13px 14px;border-bottom:1px solid #29394e;color:#c5d1e0;font-size:11px;font-weight:800}",
    ".owner-agent-thread-list{flex:1;min-height:0;overflow:auto}",
    ".owner-agent-thread{display:flex;flex-direction:column;gap:5px;width:100%;padding:13px 14px;border:0;border-bottom:1px solid #26364a;background:transparent;color:#e7eef8;text-align:left;cursor:pointer}",
    ".owner-agent-thread:hover{background:#192a40}",
    ".owner-agent-thread.active{background:#1c3351;box-shadow:inset 3px 0 #6e9de8}",
    ".owner-agent-thread-top{display:flex;align-items:center;justify-content:space-between;gap:8px}",
    ".owner-agent-thread-name{overflow:hidden;color:#edf3fb;font-size:11px;font-weight:800;text-overflow:ellipsis;white-space:nowrap}",
    ".owner-agent-thread-user{overflow:hidden;color:#8fa3bc;font-size:9px;text-overflow:ellipsis;white-space:nowrap}",
    ".owner-agent-thread-preview{overflow:hidden;color:#a4b2c4;font-size:9px;line-height:1.45;text-overflow:ellipsis;white-space:nowrap}",
    ".owner-agent-presence{display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;color:#91a4ba;font-size:9px}",
    ".owner-presence-dot{width:7px;height:7px;border-radius:50%;background:#7b8797}",
    ".owner-presence-dot.online{background:#37c68b;box-shadow:0 0 0 3px rgba(55,198,139,.12)}",
    ".owner-agent-unread{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#b83248;color:#fff;font-size:9px;font-weight:800}",
    ".owner-agent-conversation{display:flex;flex-direction:column;min-width:0;min-height:0}",
    ".owner-agent-chat-header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 16px;border-bottom:1px solid #29394e;background:#142235}",
    ".owner-agent-chat-title{color:#edf3fb;font-size:12px;font-weight:800}",
    ".owner-agent-chat-subtitle{margin-top:4px;color:#91a4bb;font-size:9px}",
    ".owner-agent-messages{display:flex;flex:1;flex-direction:column;gap:10px;min-height:0;overflow:auto;padding:16px;background:#0f1a28}",
    ".owner-agent-bubble{max-width:min(80%,640px);padding:10px 12px;border:1px solid #34475e;border-radius:12px;background:#18283b;color:#e4ebf5;overflow-wrap:anywhere}",
    ".owner-agent-bubble.mine{align-self:flex-end;border-color:#3d5f91;background:#1c3454}",
    ".owner-agent-bubble strong{display:block;margin-bottom:5px;color:#b9cae0;font-size:9px}",
    ".owner-agent-bubble p{margin:0;font-size:11px;line-height:1.6;white-space:pre-wrap}",
    ".owner-agent-bubble time{display:block;margin-top:6px;color:#90a1b6;font-size:8px;text-align:right}",
    ".owner-agent-receipt{margin-left:7px;color:#83aef0;font-size:8px;font-weight:800}",
    ".owner-agent-compose{display:flex;align-items:flex-end;gap:9px;padding:12px;border-top:1px solid #29394e;background:#142235}",
    ".owner-agent-compose textarea{flex:1;min-width:0;min-height:42px;max-height:120px;resize:vertical;padding:10px;border:1px solid #384b63;border-radius:9px;background:#0e1a29;color:#e9f0f8;font:inherit;font-size:11px;outline:none}",
    ".owner-agent-compose textarea:focus{border-color:#7097d8;box-shadow:0 0 0 3px rgba(76,127,210,.15)}",
    ".owner-agent-compose textarea:disabled{opacity:.48;cursor:not-allowed}",
    ".owner-agent-empty{display:flex;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:9px;min-height:160px;padding:25px;color:#8fa2ba;text-align:center}",
    ".owner-agent-empty-icon{display:grid;place-items:center;width:48px;height:48px;border:1px solid #354c69;border-radius:14px;background:#1a2b42;color:#9dbdf0}",
    ".owner-agent-empty strong{color:#cfdae9;font-size:12px}",
    ".owner-agent-empty span{max-width:320px;color:#8fa2ba;font-size:10px;line-height:1.55}",
    ".owner-agent-status,.owner-admin-status{min-height:16px;color:#9aacc1;font-size:10px}",
    ".owner-admin-view{display:flex;flex:1;flex-direction:column;gap:12px;min-width:0;min-height:0;color:#e8eef8}",
    ".owner-admin-heading{padding:2px 2px 12px;border-bottom:1px solid #29394e}",
    ".owner-admin-grid{display:grid;grid-template-columns:minmax(270px,.72fr) minmax(0,1.28fr);align-items:start;gap:14px;min-height:0;overflow:auto;padding:1px 2px 14px}",
    ".owner-admin-card{min-width:0;padding:16px;border:1px solid #2d3e54;border-radius:14px;background:linear-gradient(145deg,#162538,#121f30);box-shadow:0 5px 18px rgba(0,0,0,.12)}",
    ".owner-admin-card h3{margin:0;color:#eaf1fa;font-size:13px;font-weight:800}",
    ".owner-admin-card-description{margin:5px 0 13px;color:#91a4bb;font-size:10px;line-height:1.5}",
    ".owner-admin-form{display:grid;gap:11px}",
    ".owner-admin-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
    ".owner-admin-form .owner-admin-field-full{grid-column:1/-1}",
    ".owner-admin-form input,.owner-admin-form select{width:100%}",
    ".owner-admin-form select:disabled{opacity:.55;cursor:not-allowed}",
    ".owner-admin-hint{margin:0;color:#8499b2;font-size:9px;line-height:1.5}",
    ".owner-admin-form-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}",
    ".owner-admin-table-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}",
    ".owner-admin-count{color:#9badc2;font-size:10px;font-weight:700}",
    ".owner-admin-table-wrap{width:100%;overflow:auto;border:1px solid #2b3b50;border-radius:10px}",
    ".owner-admin-table{width:100%;min-width:780px;border-collapse:collapse;background:#111e2d}",
    ".owner-admin-table th{padding:10px 11px;border-bottom:1px solid #304157;background:#192a3f;color:#a9bad0;font-size:9px;font-weight:800;letter-spacing:.35px;text-align:left;white-space:nowrap}",
    ".owner-admin-table td{padding:11px;border-bottom:1px solid #27384d;color:#dce6f2;font-size:10px;vertical-align:middle}",
    ".owner-admin-table tr:last-child td{border-bottom:0}",
    ".owner-admin-name{color:#eff4fb;font-size:11px;font-weight:800}",
    ".owner-admin-sub{display:block;margin-top:4px;color:#8fa2ba;font-size:9px}",
    ".owner-admin-role,.owner-admin-status-badge{display:inline-flex;align-items:center;justify-content:center;min-height:21px;padding:3px 8px;border:1px solid #3b5270;border-radius:99px;background:#1b304c;color:#b8d0f4;font-size:9px;font-weight:800;white-space:nowrap}",
    ".owner-admin-role.owner{border-color:#665a88;background:#2b2743;color:#d3c5ff}",
    ".owner-admin-role.agent{border-color:#37664f;background:#1a382c;color:#93dfb6}",
    ".owner-admin-status-badge.active{border-color:#2f694f;background:#193b2e;color:#91dfb6}",
    ".owner-admin-status-badge.disabled{border-color:#775d39;background:#392d1f;color:#e2c28e}",
    ".owner-admin-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:220px}",
    ".owner-admin-actions .owner-ui-quiet,.owner-admin-actions .owner-ui-danger{min-height:29px;padding:6px 8px;font-size:9px}",
    ".owner-admin-inline{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:7px}",
    ".owner-admin-inline input,.owner-admin-inline select{min-height:30px;width:150px;padding:6px 8px;font-size:9px}",
    ".owner-admin-inline .owner-ui-primary,.owner-admin-inline .owner-ui-quiet{min-height:29px;padding:6px 8px;font-size:9px}",
    ".owner-admin-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:150px;padding:22px;color:#8fa2ba;text-align:center}",
    ".owner-admin-empty strong{color:#cfdae9;font-size:11px}",
    ".owner-admin-empty span{font-size:9px;line-height:1.5}",
    "@media(max-width:1050px){.owner-admin-grid{grid-template-columns:minmax(0,1fr)}.owner-admin-card{width:100%}}",
    "@media(max-width:900px){#dashboard.owner-dashboard>#support-owner-shell{grid-template-columns:180px minmax(0,1fr)!important;gap:10px}.owner-agent-layout{grid-template-columns:235px minmax(0,1fr)}}",
    "@media(max-width:700px){#dashboard.owner-dashboard{height:auto;min-height:100vh;max-height:none;overflow:visible}#dashboard.owner-dashboard>#support-owner-shell{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto minmax(0,1fr);gap:9px;min-height:calc(100vh - 120px);overflow:visible}#dashboard.owner-dashboard #support-owner-nav{flex-direction:row!important;align-items:center;gap:5px;overflow-x:auto;padding:6px}#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-heading{display:none}#dashboard.owner-dashboard .support-owner-nav-item{width:auto;flex:0 0 auto;min-height:37px;padding:8px 10px;white-space:nowrap}#dashboard.owner-dashboard #support-owner-page-deck{min-height:70vh;overflow:visible}#dashboard.owner-dashboard #support-owner-inbox-page{overflow:visible}#dashboard.owner-dashboard #support-owner-inbox-page .stats{grid-template-columns:repeat(5,minmax(116px,1fr));overflow-x:auto;padding-bottom:3px}#dashboard.owner-dashboard #support-owner-inbox-page .workspace{min-height:65vh;height:auto}#dashboard.owner-dashboard #support-owner-agent-page,#dashboard.owner-dashboard #support-owner-admin-page{overflow:visible}.owner-agent-layout{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(165px,34%) minmax(340px,1fr);min-height:620px;overflow:visible}.owner-agent-list-pane{border-right:0;border-bottom:1px solid #2b3b50}.owner-agent-thread-list{max-height:220px}.owner-agent-conversation{min-height:340px}.owner-agent-search{width:min(100%,230px)}.owner-admin-grid{overflow:visible}.owner-admin-form-grid{grid-template-columns:minmax(0,1fr)}.owner-admin-form .owner-admin-field-full{grid-column:auto}}",
    "@media(max-width:767px){html,body{overflow-x:hidden}#dashboard.owner-dashboard{height:100dvh;min-height:100dvh;max-height:100dvh;overflow:hidden}#dashboard.owner-dashboard #support-owner-page-deck{min-height:0;height:100%;overflow:hidden}#dashboard.owner-dashboard #support-owner-agent-page{height:100%;min-height:0;overflow:hidden}.owner-agent-view{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden}.owner-agent-toolbar{flex:0 0 auto;min-width:0}.owner-compose-panel{flex:0 0 auto}.owner-agent-layout{display:flex;flex:1 1 auto;min-height:0;height:auto;grid-template-columns:none;grid-template-rows:none;overflow:hidden}.owner-agent-list-pane{display:flex;flex:1 1 100%;width:100%;min-width:0;min-height:0;border:0}.owner-agent-thread-list{max-height:none;min-height:0;overflow-y:auto;overflow-x:hidden}.owner-agent-conversation{display:none;flex:1 1 100%;width:100%;min-width:0;min-height:0;overflow:hidden}.owner-agent-page.thread-selected .owner-agent-list-pane{display:none}.owner-agent-page.thread-selected .owner-agent-conversation{display:flex}.owner-agent-back{display:none}.owner-agent-page.thread-selected .owner-agent-back{display:inline-flex}.owner-agent-chat-header{flex:0 0 auto;min-width:0}.owner-agent-messages{flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}.owner-agent-compose{position:sticky;bottom:0;z-index:2;flex:0 0 auto;min-width:0;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#142235}.owner-agent-compose textarea{min-width:0;max-height:28dvh}.owner-agent-bubble{max-width:92%;overflow-wrap:anywhere}.owner-agent-tools{min-width:0;flex-wrap:wrap}.owner-agent-search{width:min(100%,230px)}}",
    "@media(min-width:768px){.owner-agent-back{display:none!important}.owner-agent-layout{display:grid;grid-template-columns:280px minmax(0,1fr)}.owner-agent-list-pane{display:flex}.owner-agent-conversation{display:flex}}",
    "@media(prefers-reduced-motion:reduce){.owner-agent-thread,.owner-ui-primary,.owner-ui-quiet,.owner-ui-danger{transition:none!important}}"
  ].join("\n");

  style.textContent += [
    "#dashboard.owner-dashboard{height:100dvh;min-height:100dvh;max-height:100dvh;overflow:hidden}",
    "#dashboard.owner-dashboard>#support-owner-shell{min-height:0;height:calc(100dvh - 78px);overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-page-deck{min-height:0;height:100%;overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-admin-page{display:flex;flex-direction:column;min-height:0;height:100%;overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-admin-page.hidden{display:none!important}",
    "#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-grid{display:flex;flex:1 1 auto;flex-direction:column;gap:16px;min-width:0;min-height:0;height:100%;overflow-y:auto;overflow-x:hidden;padding:0 4px 48px;overscroll-behavior:contain;scrollbar-gutter:stable}",
    ".owner-admin-toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px;flex:0 0 auto;padding:3px 2px 12px;border-bottom:1px solid #29394e}",
    ".owner-admin-heading{padding:0;border:0}.owner-admin-toolbar-actions,.owner-admin-summary-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".owner-admin-accounts-card{order:0;flex:0 0 auto;padding:14px;border-radius:12px}",
    ".owner-admin-summary{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:10px}",
    ".owner-admin-summary .owner-admin-card-description{margin:4px 0 0}.owner-admin-summary-count{color:#9badc2;font-size:10px;font-weight:750;white-space:nowrap}",
    ".owner-admin-search{width:min(220px,38vw);height:34px;padding:0 10px;border:1px solid #34475f;border-radius:8px;background:#101d2c;color:#e8eef8;font:inherit;font-size:10px;outline:none}",
    ".owner-admin-table{min-width:760px}.owner-admin-table th{padding:9px 10px}.owner-admin-table td{padding:9px 10px}",
    ".owner-admin-modal{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(3,9,18,.72);backdrop-filter:blur(5px)}",
    ".owner-admin-modal.hidden{display:none!important}.owner-admin-modal-panel{width:min(620px,100%);max-height:min(88dvh,760px);overflow:auto;padding:20px;border:1px solid #34475f;border-radius:14px;background:#132236;box-shadow:0 24px 80px rgba(0,0,0,.42)}",
    ".owner-admin-permissions-panel{width:min(850px,100%)}.owner-admin-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:18px}",
    ".owner-admin-modal-head h3{margin:0;color:#eef4fc;font-size:16px;font-weight:800}.owner-admin-modal-head p{margin:5px 0 0;color:#91a4bb;font-size:10px;line-height:1.5}",
    ".owner-admin-modal-close{display:grid;place-items:center;flex:0 0 32px;width:32px;height:32px;border:1px solid #3a4d65;border-radius:9px;background:#1a2a3f;color:#dce7f5;font-size:22px;line-height:1;cursor:pointer}",
    "@media(max-width:767px){#dashboard.owner-dashboard>#support-owner-shell{height:calc(100dvh - 112px);min-height:0;overflow:hidden}#dashboard.owner-dashboard #support-owner-page-deck{height:100%;min-height:0;overflow:hidden}#dashboard.owner-dashboard #support-owner-admin-page{height:100%;min-height:0;overflow:hidden}#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-grid{min-height:0;height:100%;overflow-y:auto;overflow-x:hidden;padding:0 2px calc(48px + env(safe-area-inset-bottom))}.owner-admin-toolbar{align-items:flex-start;flex-direction:column;gap:10px}.owner-admin-toolbar-actions{width:100%}.owner-admin-toolbar-actions button{flex:1}.owner-admin-summary{align-items:flex-start;flex-direction:column}.owner-admin-summary-tools{width:100%;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}.owner-admin-summary-count{grid-column:1/-1}.owner-admin-search{width:100%;min-width:0}.owner-admin-accounts-card{padding:11px}.owner-admin-table-wrap{max-width:100%;overflow-x:auto}.owner-admin-modal{padding:12px}.owner-admin-modal-panel{max-height:calc(100dvh - 24px);padding:16px}.owner-admin-form-grid{grid-template-columns:minmax(0,1fr)}.owner-admin-form .owner-admin-field-full{grid-column:auto}}"
  ].join("\n");
  style.textContent += [
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:9px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat{appearance:none;-webkit-appearance:none;display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:10px!important;width:100%;min-width:0;min-height:64px!important;padding:10px 12px!important;border:1px solid #2b3b50!important;border-radius:12px!important;background:linear-gradient(145deg,#17263a,#121e2e)!important;box-shadow:0 2px 8px rgba(0,0,0,.16)!important;color:#e7eef8!important;font:inherit;text-align:left;cursor:pointer}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat:before{display:none!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat:hover{border-color:#466184!important;background:#1a2d45!important;box-shadow:0 7px 16px rgba(0,0,0,.2)!important;transform:translateY(-1px)}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat.is-selected,#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat[aria-pressed=true]{border-color:#5378b2!important;background:linear-gradient(145deg,#1e3655,#172b45)!important;box-shadow:inset 0 0 0 1px rgba(135,174,245,.12),0 5px 14px rgba(0,0,0,.18)!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-icon{flex:0 0 34px!important;width:34px!important;height:34px!important;border:1px solid #3b5270!important;border-radius:10px!important;background:#20324b!important;color:#a9c5ef!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-icon svg{width:19px!important;height:19px!important;min-width:19px;min-height:19px;fill:none!important;stroke:currentColor!important;stroke-width:1.65!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-copy{display:flex!important;flex-direction:column;gap:4px;min-width:0}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-label{color:#9aabc1!important;font-size:9px!important;font-weight:700!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat strong{color:#edf3fb!important;font-size:20px!important;font-variant-numeric:tabular-nums}",
    "@media(max-width:800px){#dashboard.owner-dashboard #support-owner-inbox-page .stats{grid-template-columns:repeat(5,minmax(105px,1fr))!important;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat{min-height:56px!important;padding:7px 8px!important;gap:7px!important}#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-icon{flex-basis:28px!important;width:28px!important;height:28px!important}#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-icon svg{width:18px!important;height:18px!important}#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat strong{font-size:17px!important}}",
    ":root:not([data-theme=dark]) #dashboard.owner-dashboard #support-owner-inbox-page .stats .stat{border-color:#e4eaf2!important;background:linear-gradient(180deg,#fff,#fbfcfe)!important;color:#203751!important;box-shadow:0 2px 7px rgba(19,39,68,.035)!important}",
    ":root:not([data-theme=dark]) #dashboard.owner-dashboard #support-owner-inbox-page .stats .stat:hover{border-color:#d2def0!important;background:#fff!important}",
    ":root:not([data-theme=dark]) #dashboard.owner-dashboard #support-owner-inbox-page .stats .stat.is-selected,:root:not([data-theme=dark]) #dashboard.owner-dashboard #support-owner-inbox-page .stats .stat[aria-pressed=true]{border-color:#9db9ec!important;background:#edf3ff!important}",
    ":root:not([data-theme=dark]) #dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-label{color:#728198!important}",
    ":root:not([data-theme=dark]) #dashboard.owner-dashboard #support-owner-inbox-page .stats .stat strong{color:#203751!important}",
    ":root:not([data-theme=dark]) #dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-icon{border-color:#e0e8f5!important;background:#f1f5fc!important;color:#607da9!important}"
  ].join("\n");
  document.head.appendChild(style);

  function agentEmpty(title, description) {
    var box = make("div", "owner-agent-empty");
    var icon = make("div", "owner-agent-empty-icon");
    icon.appendChild(escapeSvgIcon("message"));
    box.append(icon, make("strong", "", title), make("span", "", description));
    return box;
  }

  agentPage.innerHTML = [
    '<div class="owner-agent-view">',
      '<header class="owner-agent-toolbar">',
        '<div class="owner-agent-heading"><h2>Agent Messages</h2><p>Private internal conversations between the Owner and support team.</p></div>',
        '<div class="owner-agent-tools"><input class="owner-agent-search" id="owner-agent-search" type="search" placeholder="Search agents or messages…" aria-label="Search Agent Messages"><button class="owner-ui-primary" id="owner-agent-new" type="button">New Internal Message</button></div>',
      '</header>',
      '<section class="owner-compose-panel hidden" id="owner-compose-panel" aria-label="New internal message">',
        '<label>Send to<select id="owner-compose-recipient"><option value="">Choose an active Agent…</option></select></label>',
        '<button class="owner-ui-primary" id="owner-compose-start" type="button">Start conversation</button>',
        '<button class="owner-ui-quiet" id="owner-compose-cancel" type="button">Cancel</button>',
      '</section>',
      '<div class="owner-agent-layout">',
        '<aside class="owner-agent-list-pane"><div class="owner-agent-list-heading"><span>Agents</span><span id="owner-agent-count">0</span></div><div class="owner-agent-thread-list" id="owner-agent-thread-list"></div></aside>',
        '<section class="owner-agent-conversation">',
          '<header class="owner-agent-chat-header"><button class="owner-agent-back" id="owner-agent-back" type="button" aria-label="Back to Agent conversations">← Back</button><div><div class="owner-agent-chat-title" id="owner-agent-chat-title">Select an Agent</div><div class="owner-agent-chat-subtitle" id="owner-agent-chat-subtitle">Choose an Agent to view the private conversation.</div></div><span class="owner-agent-presence" id="owner-agent-peer-status"></span></header>',
          '<div class="owner-agent-messages" id="owner-agent-messages"></div>',
          '<form class="owner-agent-compose" id="owner-agent-form"><textarea id="owner-agent-input" maxlength="3000" placeholder="Write an internal message…" aria-label="Write an internal message" disabled required></textarea><button class="owner-ui-primary" id="owner-agent-send" type="submit" disabled>Send</button></form>',
        '</section>',
      '</div>',
      '<div class="owner-agent-status" id="owner-agent-status" role="status" aria-live="polite"></div>',
    '</div>'
  ].join("");

  var adminGrid = adminPage.querySelector(".support-admin-page-grid");
  if (!adminGrid) {
    console.error("CM Mall dashboard: administrator page grid is missing.");
    return;
  }
  adminGrid.innerHTML = [
    '<div class="owner-admin-toolbar"><div class="owner-admin-heading"><h2>Manage administrators</h2><p>Create accounts and manage access for your support team.</p></div><div class="owner-admin-toolbar-actions"><button class="owner-ui-primary" id="owner-admin-open-create" type="button">+ Create Account</button><button class="owner-ui-quiet" id="owner-admin-open-permissions" type="button">Role Permissions</button></div></div>',
    '<section class="owner-admin-card owner-admin-accounts-card"><div class="owner-admin-summary"><div><h3>Support Accounts</h3><p class="owner-admin-card-description">View roles, account status and access controls.</p></div><div class="owner-admin-summary-tools"><span class="owner-admin-summary-count" id="owner-admin-count">Loading accounts…</span><input class="owner-admin-search" id="owner-admin-search" type="search" placeholder="Search accounts" aria-label="Search support accounts"><button class="owner-ui-quiet" id="owner-admin-refresh" type="button">Refresh</button></div></div><div class="owner-admin-status" id="owner-admin-list-status" role="status" aria-live="polite">Loading administrator accounts…</div><div class="owner-admin-table-wrap"><table class="owner-admin-table"><thead><tr><th>Name</th><th>Username / Email</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody id="owner-admin-table-body"><tr><td colspan="6">Loading administrator accounts…</td></tr></tbody></table></div><p class="owner-admin-hint">Accounts are disabled rather than permanently deleted so existing customer assignments and internal message history remain intact.</p></section>',
    '<div class="owner-admin-modal hidden" id="owner-admin-create-modal" role="presentation"><section class="owner-admin-modal-panel" role="dialog" aria-modal="true" aria-labelledby="owner-admin-create-title"><header class="owner-admin-modal-head"><div><h3 id="owner-admin-create-title">Create Support Account</h3><p>Create a secure dashboard login for a team member.</p></div><button class="owner-admin-modal-close" type="button" data-admin-modal-close aria-label="Close">×</button></header><form class="owner-admin-form" id="owner-admin-form"><div class="owner-admin-form-grid"><label>Username<input name="username" type="text" minlength="3" maxlength="32" pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,31}" autocomplete="off" placeholder="e.g. agent01" required></label><label>Email (optional)<input name="email" type="email" maxlength="254" autocomplete="off" placeholder="agent@example.com"></label><label>Full Name<input name="displayName" type="text" maxlength="80" placeholder="Full name" required></label><label>Role<select name="role"><option value="owner" disabled>Owner · protected</option><option value="admin">Admin</option><option value="agent" selected>Agent</option></select></label><label class="owner-admin-field-full">Temporary Password<input name="password" type="password" minlength="6" maxlength="128" autocomplete="new-password" placeholder="At least 6 characters" required></label></div><p class="owner-admin-hint">Owner access is protected. Admins can view the team inbox, assign customers to Agents and access Agent Messages. Agents can only view and reply to conversations assigned to them.</p><div class="owner-admin-form-footer"><span class="owner-admin-status" id="owner-admin-create-status" role="status" aria-live="polite"></span><div><button class="owner-ui-quiet" type="button" data-admin-modal-close>Cancel</button> <button class="owner-ui-primary" id="owner-admin-create-submit" type="submit">Create Account</button></div></div></form></section></div>',
    '<div class="owner-admin-modal hidden" id="owner-admin-permissions-modal" role="presentation"><section class="owner-admin-modal-panel owner-admin-permissions-panel" role="dialog" aria-modal="true" aria-labelledby="owner-admin-permissions-title"><header class="owner-admin-modal-head"><div><h3 id="owner-admin-permissions-title">Role Permissions</h3><p>Access is enforced by the API, not only by dashboard visibility.</p></div><button class="owner-admin-modal-close" type="button" data-admin-modal-close aria-label="Close">×</button></header><div class="owner-admin-table-wrap"><table class="owner-admin-table"><thead><tr><th>Permission</th><th>Owner</th><th>Admin</th><th>Agent</th></tr></thead><tbody><tr><td>View all Customer Inbox conversations</td><td>Yes</td><td>Yes</td><td>No</td></tr><tr><td>View and reply to assigned conversations</td><td>Yes</td><td>Yes</td><td>Yes</td></tr><tr><td>Assign or reassign customers to Agents</td><td>Yes</td><td>Yes</td><td>No</td></tr><tr><td>Agent Messages</td><td>All Agents</td><td>All Agents</td><td>Own thread</td></tr><tr><td>Manage accounts / Owner Dashboard</td><td>Yes</td><td>No</td><td>No</td></tr></tbody></table></div></section></div>'
  ].join("");

  var agentSearch = document.getElementById("owner-agent-search");
  var agentNewButton = document.getElementById("owner-agent-new");
  var composePanel = document.getElementById("owner-compose-panel");
  var composeRecipient = document.getElementById("owner-compose-recipient");
  var composeStart = document.getElementById("owner-compose-start");
  var composeCancel = document.getElementById("owner-compose-cancel");
  var threadList = document.getElementById("owner-agent-thread-list");
  var threadCount = document.getElementById("owner-agent-count");
  var agentChatTitle = document.getElementById("owner-agent-chat-title");
  var agentChatSubtitle = document.getElementById("owner-agent-chat-subtitle");
  var peerStatus = document.getElementById("owner-agent-peer-status");
  var messageList = document.getElementById("owner-agent-messages");
  var agentForm = document.getElementById("owner-agent-form");
  var agentInput = document.getElementById("owner-agent-input");
  var agentSend = document.getElementById("owner-agent-send");
  var agentStatus = document.getElementById("owner-agent-status");
  var agentBack = document.getElementById("owner-agent-back");
  function syncAgentMobileView(){agentPage.classList.add("owner-agent-page");agentPage.classList.toggle("thread-selected",selectedAgentId!==null);}
  function clearAgentSelection(returnFocus){selectedAgentId=null;agentInput.value="";agentInput.disabled=true;agentSend.disabled=true;agentChatTitle.textContent="Select an Agent";agentChatSubtitle.textContent="Choose an Agent to view the private conversation.";peerStatus.textContent="";setAgentStatus("");renderMessageEmpty(agentThreads.length?"Select an Agent":"No internal agent messages yet",agentThreads.length?"Choose a conversation from the list or use New Internal Message.":"Create an Agent account in Manage admins to start a private team conversation.");renderThreads();syncAgentMobileView();if(returnFocus){var first=threadList.querySelector("button");if(first)first.focus();else agentBack.focus();}}

  function setAgentStatus(message, isError) {
    agentStatus.textContent = message || "";
    agentStatus.style.color = isError ? "#f0a2aa" : "#9aacc1";
  }

  function updateThreadCount() {
    var totalUnread = agentThreads.reduce(function (sum, thread) { return sum + Number(thread.unread || 0); }, 0);
    threadCount.textContent = agentThreads.length + (agentThreads.length === 1 ? " Agent" : " Agents");
    var badge = document.getElementById("support-owner-agent-unread");
    if (badge) {
      badge.textContent = totalUnread > 99 ? "99+" : String(totalUnread);
      badge.hidden = totalUnread === 0;
    }
  }

  function visibleThreads() {
    var query = String(agentSearch.value || "").trim().toLowerCase();
    if (!query) return agentThreads;
    return agentThreads.filter(function (thread) {
      return [thread.displayName, thread.username, thread.latestMessage].some(function (value) {
        return String(value || "").toLowerCase().indexOf(query) !== -1;
      });
    });
  }

  function renderThreads() {
    threadList.textContent = "";
    updateThreadCount();
    var list = visibleThreads();
    if (!agentThreads.length) {
      threadList.appendChild(agentEmpty("No internal agent messages yet", "Create an Agent account in Manage admins to start a private team conversation."));
      return;
    }
    if (!list.length) {
      threadList.appendChild(agentEmpty("No matching Agents", "Try a different search term."));
      return;
    }
    list.forEach(function (thread) {
      var button = make("button", "owner-agent-thread" + (Number(thread.agentId) === Number(selectedAgentId) ? " active" : ""));
      button.type = "button";
      button.setAttribute("data-agent-id", String(thread.agentId));
      var top = make("span", "owner-agent-thread-top");
      top.appendChild(make("strong", "owner-agent-thread-name", thread.displayName || "Agent"));
      var presence = make("span", "owner-agent-presence");
      var dot = make("span", "owner-presence-dot" + (thread.peerOnline ? " online" : ""));
      presence.append(dot, make("span", "", thread.peerTyping ? "Typing…" : (thread.peerOnline ? "Online" : "Offline")));
      top.appendChild(presence);
      var user = make("small", "owner-agent-thread-user", "@" + (thread.username || "unknown"));
      var preview = make("span", "owner-agent-thread-preview", thread.latestMessage || "No messages yet");
      button.append(top, user, preview);
      if (Number(thread.unread || 0) > 0) button.appendChild(make("span", "owner-agent-unread", String(thread.unread) + " unread"));
      button.addEventListener("click", function () { selectAgent(Number(thread.agentId)); });
      threadList.appendChild(button);
    });
  }

  function renderMessageEmpty(title, description) {
    messageList.textContent = "";
    messageList.appendChild(agentEmpty(title, description));
  }

  function renderMessages(messages) {
    messageList.textContent = "";
    if (!messages || !messages.length) {
      renderMessageEmpty("No internal agent messages yet", "This conversation is ready. Send the first internal message.");
      return;
    }
    messages.forEach(function (message) {
      var bubble = make("article", "owner-agent-bubble" + (message.isMine ? " mine" : ""));
      bubble.appendChild(make("strong", "", (message.senderName || "Team member") + (message.senderRole === "owner" ? " · Owner" : " · Agent")));
      bubble.appendChild(make("p", "", message.body || ""));
      var time = make("time", "", new Date(message.createdAt).toLocaleString());
      if (message.isMine) time.appendChild(make("span", "owner-agent-receipt", message.seenByRecipient ? "✓✓ Seen" : "✓ Unseen"));
      bubble.appendChild(time);
      messageList.appendChild(bubble);
    });
    messageList.scrollTop = messageList.scrollHeight;
  }

  function updateRecipientOptions() {
    var selected = composeRecipient.value;
    composeRecipient.textContent = "";
    composeRecipient.appendChild(new Option("Choose an active Agent…", ""));
    agentThreads.filter(function (thread) { return thread.active !== false; }).forEach(function (thread) {
      composeRecipient.appendChild(new Option((thread.displayName || "Agent") + " · @" + (thread.username || ""), String(thread.agentId)));
    });
    if (selected && agentThreads.some(function (thread) { return String(thread.agentId) === selected && thread.active !== false; })) {
      composeRecipient.value = selected;
    }
  }

  function loadThreads(refreshSelected) {
    if (!currentUser || currentUser.role !== "owner" || threadsBusy) return Promise.resolve();
    threadsBusy = true;
    return request("/admin/team-chat/threads").then(function (data) {
      agentThreads = Array.isArray(data.threads) ? data.threads : [];
      if (selectedAgentId !== null && !agentThreads.some(function (thread) { return Number(thread.agentId) === Number(selectedAgentId); })) {
        selectedAgentId = null;
      }
      renderThreads();
      updateRecipientOptions();
      if (refreshSelected && selectedAgentId !== null) return loadMessages(false);
      syncAgentMobileView();
      if (selectedAgentId === null) {
        agentChatTitle.textContent = "Select an Agent";
        agentChatSubtitle.textContent = "Choose an Agent to view the private conversation.";
        peerStatus.textContent = "";
        agentInput.disabled = true;
        agentSend.disabled = true;
        renderMessageEmpty(agentThreads.length ? "Select an Agent" : "No internal agent messages yet",
          agentThreads.length ? "Choose a conversation from the list or use New Internal Message." : "Create an Agent account in Manage admins to start a private team conversation.");
      }
    }).catch(function (error) {
      setAgentStatus(error.message || "Agent conversations could not be loaded.", true);
      threadList.textContent = "";
      threadList.appendChild(agentEmpty("Unable to load Agents", "Check the connection and refresh this page."));
    }).finally(function () {
      threadsBusy = false;
    });
  }

  function loadMessages(alsoRefreshThreads) {
    if (!currentUser || currentUser.role !== "owner" || selectedAgentId === null || messagesBusy) return Promise.resolve();
    messagesBusy = true;
    return request("/admin/team-chat/messages?agentId=" + encodeURIComponent(selectedAgentId)).then(function (data) {
      agentChatTitle.textContent = data.agent && data.agent.displayName ? data.agent.displayName : "Agent conversation";
      agentChatSubtitle.textContent = data.agent && data.agent.username ? "Private conversation · @" + data.agent.username : "Private team conversation";
      var status = data.peerStatus && data.peerStatus.online ? "Online" : "Offline";
      if (data.peerStatus && data.peerStatus.typing) status = "Typing…";
      peerStatus.textContent = status;
      agentInput.disabled = false;
      agentSend.disabled = sendBusy;
      renderMessages(data.messages || []);
      if (alsoRefreshThreads) return loadThreads(false);
    }).catch(function (error) {
      setAgentStatus(error.message || "Messages could not be loaded.", true);
    }).finally(function () {
      messagesBusy = false;
    });
  }

  function selectAgent(agentId) {
    if (!Number.isSafeInteger(agentId) || agentId <= 0) return;
    selectedAgentId = agentId;
    syncAgentMobileView();
    agentInput.disabled = false;
    agentSend.disabled = sendBusy;
    renderThreads();
    setAgentStatus("");
    loadMessages(false).then(function () { agentInput.focus(); });
  }

  agentBack.addEventListener("click",function(){clearAgentSelection(true);});
  agentSearch.addEventListener("input", renderThreads);
  agentNewButton.addEventListener("click", function () {
    composePanel.classList.toggle("hidden");
    updateRecipientOptions();
    if (!composePanel.classList.contains("hidden")) composeRecipient.focus();
  });
  composeCancel.addEventListener("click", function () { composePanel.classList.add("hidden");agentNewButton.focus(); });
  composeStart.addEventListener("click", function () {
    var id = Number(composeRecipient.value);
    if (!Number.isSafeInteger(id) || id <= 0) {
      setAgentStatus("Choose an active Agent before starting a message.", true);
      composeRecipient.focus();
      return;
    }
    composePanel.classList.add("hidden");
    selectAgent(id);
  });

  agentForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var message = agentInput.value.trim();
    if (!message || selectedAgentId === null || sendBusy) return;
    sendBusy = true;
    agentSend.disabled = true;
    setAgentStatus("Sending internal message…");
    request("/admin/team-chat/messages", {
      method: "POST",
      body: JSON.stringify({ agentId: selectedAgentId, message: message })
    }).then(function () {
      agentInput.value = "";
      setAgentStatus("Internal message sent.");
      return loadMessages(true);
    }).catch(function (error) {
      setAgentStatus(error.message || "The message could not be sent.", true);
    }).finally(function () {
      sendBusy = false;
      agentSend.disabled = selectedAgentId === null;
      agentInput.focus();
    });
  });
  agentInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing && !event.defaultPrevented) {
      event.preventDefault();
      agentForm.requestSubmit();
    }
  });

  function ownerAgentEscapeHandler(event){
    var phase=event.detail&&event.detail.phase;
    if(phase==="overlay"){
      if(currentPage==="manage-admins"&&activeRowId!==null){
        var inlineEditor=adminPage.querySelector(".owner-admin-inline");
        var inlineButtons=inlineEditor?inlineEditor.querySelectorAll("button"):[];
        for(var inlineIndex=0;inlineIndex<inlineButtons.length;inlineIndex++){
          if(inlineButtons[inlineIndex].textContent.trim()==="Cancel"){event.preventDefault();inlineButtons[inlineIndex].click();return;}
        }
      }
      if(currentPage==="agent-messages"&&!composePanel.classList.contains("hidden")){event.preventDefault();composePanel.classList.add("hidden");agentNewButton.focus();return;}
    }
    if(phase==="search"){
      if(currentPage==="agent-messages"&&agentSearch.value){
        event.preventDefault();agentSearch.value="";renderThreads();agentSearch.focus();return;
      }
      if(currentPage==="manage-admins"&&adminSearch&&adminSearch.value){
        event.preventDefault();adminSearch.value="";adminSearch.dispatchEvent(new Event("input"));adminSearch.focus();return;
      }
    }
    if(phase==="thread"&&currentPage==="agent-messages"&&selectedAgentId!==null){event.preventDefault();clearAgentSelection(true);}
  }
  document.addEventListener("cm-support-dashboard-escape",ownerAgentEscapeHandler);
  window.addEventListener("pagehide",function(){document.removeEventListener("cm-support-dashboard-escape",ownerAgentEscapeHandler);});

  var adminForm = document.getElementById("owner-admin-form");
  var adminTableBody = document.getElementById("owner-admin-table-body");
  var adminCount = document.getElementById("owner-admin-count");
  var adminListStatus = document.getElementById("owner-admin-list-status");
  var adminCreateStatus = document.getElementById("owner-admin-create-status");
  var adminCreateButton = document.getElementById("owner-admin-create-submit");
  var adminRefreshButton = document.getElementById("owner-admin-refresh");

  function adminStatus(message, error) {
    adminListStatus.textContent = message || "";
    adminListStatus.style.color = error ? "#f0a2aa" : "#9aacc1";
  }

  function renderAdminRows() {
    adminTableBody.textContent = "";
    if (!accounts.length) {
      var row = make("tr");
      var cell = make("td");
      cell.colSpan = 6;
      var empty = make("div", "owner-admin-empty");
      empty.appendChild(make("strong", "", "No support accounts yet"));
      empty.appendChild(make("span", "", "Create an Admin or Agent account using the form."));
      cell.appendChild(empty);
      row.appendChild(cell);
      adminTableBody.appendChild(row);
      return;
    }
    accounts.forEach(function (account) {
      var row = make("tr");
      var nameCell = make("td");
      nameCell.appendChild(make("span", "owner-admin-name", account.displayName || "—"));
      nameCell.appendChild(make("small", "owner-admin-sub", account.role === "owner" ? "Protected owner account" : (account.role === "agent" ? "Assigned-conversation access" : "Team inbox and assignment access")));
      var identityCell = make("td");
      identityCell.appendChild(make("span", "", "@" + (account.username || "—")));
      if (account.email) identityCell.appendChild(make("small", "owner-admin-sub", account.email));
      var roleCell = make("td");
      roleCell.appendChild(make("span", "owner-admin-role " + (account.role || "admin"), account.role === "owner" ? "Owner" : (account.role === "agent" ? "Agent" : "Admin")));
      var statusCell = make("td");
      statusCell.appendChild(make("span", "owner-admin-status-badge " + (account.active ? "active" : "disabled"), account.active ? "Active" : "Disabled"));
      var createdCell = make("td", "", formatDate(account.createdAt));
      var actionsCell = make("td");
      var actions = make("div", "owner-admin-actions");
      if (account.role === "owner") {
        actions.appendChild(make("span", "owner-admin-hint", "Protected"));
      } else {
        var editRole = make("button", "owner-ui-quiet", "Edit Role");
        editRole.type = "button";
        editRole.addEventListener("click", function (event) {
          event.preventDefault(); event.stopPropagation();
          activeRowId = String(account.id);
          actionsCell.textContent = "";
          var container = make("div", "owner-admin-inline");
          var roleSelect = make("select");
          roleSelect.setAttribute("aria-label", "Select role for " + account.username);
          roleSelect.appendChild(new Option("Admin", "admin"));
          roleSelect.appendChild(new Option("Agent", "agent"));
          roleSelect.value = account.role === "agent" ? "agent" : "admin";
          var save = make("button", "owner-ui-primary", "Save");
          save.type = "button";
          var cancel = make("button", "owner-ui-quiet", "Cancel");
          cancel.type = "button";
          cancel.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); activeRowId = null; renderAdminRows(); });
          save.addEventListener("click", function (event) {
            event.preventDefault(); event.stopPropagation();
            if (isSubmittingAction) return;
            isSubmittingAction = true;
            save.disabled = true;
            request("/admin/accounts/" + encodeURIComponent(account.id), {
              method: "PATCH", body: JSON.stringify({ role: roleSelect.value })
            }).then(function () {
              activeRowId = null;
              isSubmittingAction = false;
              adminStatus("Role updated for " + account.username + ".");
              return loadAccounts(true);
            }).catch(function (error) {
              adminStatus("Could not update role (HTTP " + (error.status || "network") + "): " + error.message, true);
              save.disabled = false;
            }).finally(function () { isSubmittingAction = false; });
          });
          container.append(roleSelect, save, cancel);
          actionsCell.appendChild(container);
        });
        actions.appendChild(editRole);

        var reset = make("button", "owner-ui-quiet", "Reset Password");
        reset.type = "button";
        reset.addEventListener("click", function (event) {
          event.preventDefault(); event.stopPropagation();
          activeRowId = String(account.id);
          actionsCell.textContent = "";
          var container = make("div", "owner-admin-inline");
          var input = make("input");
          input.type = "password";
          input.minLength = 6;
          input.maxLength = 128;
          input.autocomplete = "new-password";
          input.placeholder = "New password (6+)";
          input.setAttribute("aria-label", "New password for " + account.username);
          var save = make("button", "owner-ui-primary", "Save");
          save.type = "button";
          var cancel = make("button", "owner-ui-quiet", "Cancel");
          cancel.type = "button";
          cancel.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); activeRowId = null; renderAdminRows(); });
          save.addEventListener("click", function (event) {
            event.preventDefault(); event.stopPropagation();
            if (isSubmittingAction) return;
            if (input.value.length < 6) {
              input.setCustomValidity("Use at least 6 characters.");
              input.reportValidity();
              return;
            }
            isSubmittingAction = true;
            save.disabled = true;
            request("/admin/accounts/" + encodeURIComponent(account.id), {
              method: "PATCH", body: JSON.stringify({ password: input.value })
            }).then(function () {
              activeRowId = null;
              isSubmittingAction = false;
              adminStatus("Password reset for " + account.username + ".");
              return loadAccounts(true);
            }).catch(function (error) {
              adminStatus("Could not reset password (HTTP " + (error.status || "network") + "): " + error.message, true);
              save.disabled = false;
              input.focus();
            }).finally(function () { isSubmittingAction = false; });
          });
          container.append(input, save, cancel);
          actionsCell.appendChild(container);
          input.focus();
        });
        actions.appendChild(reset);

        var toggle = make("button", account.active ? "owner-ui-danger" : "owner-ui-quiet", account.active ? "Disable" : "Enable");
        toggle.type = "button";
        toggle.addEventListener("click", function (event) {
          event.preventDefault(); event.stopPropagation();
          if (isSubmittingAction) return;
          isSubmittingAction = true;
          toggle.disabled = true;
          request("/admin/accounts/" + encodeURIComponent(account.id), {
            method: "PATCH", body: JSON.stringify({ active: !account.active })
          }).then(function () {
            activeRowId = null;
            isSubmittingAction = false;
            adminStatus(account.username + (account.active ? " disabled." : " enabled."));
            return loadAccounts(true);
          }).catch(function (error) {
            adminStatus("Account status update failed (HTTP " + (error.status || "network") + "): " + error.message, true);
            toggle.disabled = false;
          }).finally(function () { isSubmittingAction = false; });
        });
        actions.appendChild(toggle);

        var deleteButton = make("button", "owner-ui-quiet", "Delete");
        deleteButton.type = "button";
        deleteButton.disabled = true;
        deleteButton.title = "Permanent deletion is disabled to preserve assigned customer and internal message history. Disable this account instead.";
        actions.appendChild(deleteButton);
      }
      actionsCell.appendChild(actions);
      row.append(nameCell, identityCell, roleCell, statusCell, createdCell, actionsCell);
      adminTableBody.appendChild(row);
    });
  }

  function loadAccounts(force) {
    if (!currentUser || currentUser.role !== "owner" || accountsBusy) return Promise.resolve();
    accountsBusy = true;
    var requestId = ++accountsRequestSeq;
    if (!accountsLoaded) adminStatus("Loading administrator accounts…");
    else if (force) adminStatus("Refreshing administrator accounts…");
    return request("/admin/accounts").then(function (data) {
      if (requestId !== accountsRequestSeq || !currentUser || currentUser.role !== "owner") return;
      accounts = Array.isArray(data.accounts) ? data.accounts : [];
      accountsLoaded = true;
      var active = accounts.filter(function (account) { return account.active; }).length;
      var ownerCount = accounts.filter(function (account) { return account.role === "owner"; }).length;
      adminCount.textContent = active + " Active · " + ownerCount + " Owner · " + Math.max(0, accounts.length - ownerCount) + " Staff";
      if (activeRowId === null && !isSubmittingAction) renderAdminRows();
      adminStatus("");
    }).catch(function (error) {
      if (requestId !== accountsRequestSeq) return;
      adminStatus("Administrator accounts could not be refreshed (HTTP " + (error.status || "network") + "): " + error.message, true);
      if (!accountsLoaded) {
        adminCount.textContent = "Unavailable";
        adminTableBody.textContent = "";
        var row = make("tr");
        var cell = make("td");
        cell.colSpan = 6;
        var empty = make("div", "owner-admin-empty");
        empty.appendChild(make("strong", "", "Administrator list unavailable"));
        empty.appendChild(make("span", "", error.message || "Refresh to try again."));
        var retry = make("button", "owner-ui-quiet", "Try again");
        retry.type = "button";
        retry.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); loadAccounts(true); });
        empty.appendChild(retry);
        cell.appendChild(empty);
        row.appendChild(cell);
        adminTableBody.appendChild(row);
      }
    }).finally(function () { if (requestId === accountsRequestSeq) accountsBusy = false; });
  }


  var adminCreateModal = document.getElementById("owner-admin-create-modal");
  var adminPermissionsModal = document.getElementById("owner-admin-permissions-modal");
  var adminSearch = document.getElementById("owner-admin-search");
  var lastAdminModalTrigger = null;
  function closeAdminModal(modal) {
    if (!modal) return;
    modal.classList.add("hidden");
    if (lastAdminModalTrigger && typeof lastAdminModalTrigger.focus === "function") lastAdminModalTrigger.focus();
    lastAdminModalTrigger = null;
  }
  function openAdminModal(modal, trigger) {
    if (!modal) return;
    lastAdminModalTrigger = trigger || document.activeElement;
    modal.classList.remove("hidden");
    var target = modal.querySelector("input:not([type=hidden]),select,button");
    if (target) target.focus();
  }
  document.getElementById("owner-admin-open-create").addEventListener("click", function () { openAdminModal(adminCreateModal, this); });
  document.getElementById("owner-admin-open-permissions").addEventListener("click", function () { openAdminModal(adminPermissionsModal, this); });
  adminPage.querySelectorAll("[data-admin-modal-close]").forEach(function (button) {
    button.addEventListener("click", function () { closeAdminModal(button.closest(".owner-admin-modal")); });
  });
  [adminCreateModal, adminPermissionsModal].forEach(function (modal) {
    modal.addEventListener("click", function (event) { if (event.target === modal) closeAdminModal(modal); });
  });
  if (adminSearch) adminSearch.addEventListener("input", function () {
    var query = String(adminSearch.value || "").trim().toLowerCase();
    Array.prototype.forEach.call(adminTableBody.querySelectorAll("tr"), function (row) {
      row.hidden = !!query && row.textContent.toLowerCase().indexOf(query) === -1;
    });
  });

  adminRefreshButton.type = "button";
  adminRefreshButton.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); loadAccounts(true); });
  adminForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!currentUser || currentUser.role !== "owner") return;
    var data = new FormData(adminForm);
    var payload = {
      username: data.get("username"),
      email: data.get("email"),
      displayName: data.get("displayName"),
      role: data.get("role"),
      password: data.get("password")
    };
    adminCreateButton.disabled = true;
    adminCreateStatus.textContent = "Creating account…";
    request("/admin/accounts", { method: "POST", body: JSON.stringify(payload) }).then(function () {
      adminForm.reset();
      adminForm.querySelector('select[name="role"]').value = "agent";
      adminCreateStatus.textContent = "Account created successfully.";
      return loadAccounts(true);
    }).catch(function (error) {
      adminCreateStatus.textContent = "Could not create this account (HTTP " + (error.status || "network") + "): " + (error.message || "Request failed.");
      adminCreateStatus.style.color = "#f0a2aa";
    }).finally(function () {
      adminCreateButton.disabled = false;
    });
  });

  function setPage(page, updateHistory) {
    if (["dashboard", "inbox", "agent-messages", "manage-admins"].indexOf(page) < 0) page = "dashboard";
    currentPage = page;
    overviewPage.classList.toggle("hidden", page !== "dashboard");
    inboxPage.classList.toggle("hidden", page !== "inbox");
    agentPage.classList.toggle("hidden", page !== "agent-messages");
    adminPage.classList.toggle("hidden", page !== "manage-admins");
    var legacyOverlay = document.getElementById("support-team-chat-overlay");
    if (legacyOverlay) {
      legacyOverlay.classList.add("hidden");
      legacyOverlay.classList.remove("owner-team-chat-page");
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
    if (page === "agent-messages") {
      loadThreads(selectedAgentId !== null);
    } else if (page === "manage-admins") {
      if (!accountsLoaded) loadAccounts(false);
    }
  }

  // Single entry point for all programmatic Owner page navigation.
  window.CMMallOwnerDashboard = window.CMMallOwnerDashboard || {};
  window.CMMallOwnerDashboard.navigate = setPage;

  function applyRole(user) {
    var nextUser = user && user.role ? user : null;
    var identityChanged = !nextUser || !currentUser || nextUser.username !== currentUser.username;
    currentUser = nextUser;
    if (identityChanged) {
      accountsLoaded = false;
      accounts = [];
      activeRowId = null;
      isSubmittingAction = false;
      accountsRequestSeq += 1;
      accountsBusy = false;
    }
    var authenticated = !!currentUser;
    var isOwner = authenticated && currentUser.role === "owner";
    shell.classList.toggle("hidden", !authenticated);
    shell.style.display = authenticated ? "grid" : "none";
    nav.style.display = isOwner ? "flex" : "none";
    dashboard.classList.toggle("owner-dashboard", isOwner);
    dashboard.dataset.adminRole = isOwner ? "owner" : (authenticated ? "staff" : "signed-out");
    if (isOwner) {
      var page = String(window.location.hash || "").replace(/^#/, "");
      setPage(page, false);
    } else {
      setPage("inbox", false);
      if (!authenticated) {
        agentThreads = [];
        selectedAgentId = null;
        accounts = [];
      }
    }
  }

  var authCheckBusy = false;
  function syncRoleFromServer() {
    if (authCheckBusy) return;
    var token = sessionToken();
    if (!token) {
      applyRole(null);
      return;
    }
    authCheckBusy = true;
    request("/admin/me").then(function (data) {
      applyRole(data.user || null);
    }).catch(function (error) {
      if (error.status === 401) applyRole(null);
      else console.error("CM Mall dashboard account check failed (HTTP " + (error.status || "network") + "):", error.responseBody || error);
    }).finally(function () {
      authCheckBusy = false;
    });
  }

  nav.addEventListener("click", function (event) {
    var button = event.target.closest("[data-owner-page]");
    if (!button || !currentUser || currentUser.role !== "owner") return;
    setPage(button.getAttribute("data-owner-page"), true);
  });

  window.addEventListener("popstate", function () {
    if (currentUser && currentUser.role === "owner") {
      setPage(String(window.location.hash || "").replace(/^#/, ""), false);
    }
  });

  document.addEventListener("support-admin-authenticated", syncRoleFromServer);
  var logout = document.getElementById("logout");
  if (logout) logout.addEventListener("click", function () {
    applyRole(null);
  }, true);

  if (pagePoll) clearInterval(pagePoll);
  pagePoll = window.setInterval(function () {
    if (!currentUser || currentUser.role !== "owner" || document.hidden) return;
    if (currentPage === "agent-messages") {
      loadThreads(false);
      if (selectedAgentId !== null) loadMessages(false);
    }
    // Admin accounts refresh only on first tab entry, explicit Refresh, or a successful mutation.
  }, 5000);

  syncRoleFromServer();
  /* Final theme-token and scroll overrides for Owner-only pages. Tokens live in index.html. */
  var cmOwnerThemeStyle=document.createElement("style");
  cmOwnerThemeStyle.id="cm-owner-theme-scroll-overrides";
  cmOwnerThemeStyle.textContent=[
    ":root[data-theme] #dashboard{color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .workspace,:root[data-theme] #dashboard .inbox,:root[data-theme] #dashboard .inbox-head,:root[data-theme] #dashboard .chat,:root[data-theme] #dashboard .chat-head,:root[data-theme] #dashboard .support-tools-sidebar{background:var(--bg-panel)!important;border-color:var(--border-subtle)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .list,:root[data-theme] #dashboard .messages{background:var(--bg-app)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .item{border-bottom-color:var(--border-control)!important;background:transparent!important}",
    ":root[data-theme] #dashboard .item:hover,:root[data-theme] #dashboard .item.active{border-color:var(--accent)!important;background:var(--accent-soft)!important}",
    ":root[data-theme] #dashboard .item:before{background:var(--accent)!important}",
    ":root[data-theme] #dashboard .item-name,:root[data-theme] #dashboard .customer,:root[data-theme] #dashboard .chat-customer-heading .customer,:root[data-theme] #dashboard .body{color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .muted,:root[data-theme] #dashboard .customer-meta,:root[data-theme] #dashboard .item-time,:root[data-theme] #dashboard .item-preview,:root[data-theme] #dashboard .item-handle{color:var(--text-muted)!important}",
    ":root[data-theme] #dashboard .bubble{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .bubble.admin{border-color:var(--border-subtle)!important;background:var(--accent-soft)!important}",
    ":root[data-theme] #dashboard .quiet,:root[data-theme] #dashboard .theme-toggle,:root[data-theme] #dashboard .chat-header-tool,:root[data-theme] #dashboard .support-tool-btn{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .quiet:hover:not(:disabled),:root[data-theme] #dashboard .theme-toggle:hover:not(:disabled),:root[data-theme] #dashboard .chat-header-tool:hover:not(:disabled),:root[data-theme] #dashboard .support-tool-btn:hover:not(:disabled){border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important;box-shadow:0 0 0 1px var(--accent-ring)!important;transform:none}",
    ":root[data-theme] #dashboard .primary,:root[data-theme] #dashboard .owner-ui-primary,:root[data-theme] #dashboard .owner-ui-danger,:root[data-theme] #dashboard .danger-solid{border-color:var(--accent)!important;background:var(--accent)!important;color:#fff!important}",
    ":root[data-theme] #dashboard .primary:hover:not(:disabled),:root[data-theme] #dashboard .owner-ui-primary:hover:not(:disabled),:root[data-theme] #dashboard .owner-ui-danger:hover:not(:disabled),:root[data-theme] #dashboard .danger-solid:hover:not(:disabled){border-color:var(--accent-hover)!important;background:var(--accent-hover)!important;color:#fff!important}",
    ":root[data-theme] #dashboard .filter.active,:root[data-theme] #dashboard .quick-filter.active,:root[data-theme] #dashboard .details-toggle.active,:root[data-theme] #dashboard .stat.is-selected,:root[data-theme] #dashboard .stat[aria-pressed=true]{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important;box-shadow:inset 0 0 0 1px var(--accent-ring)!important}",
    ":root[data-theme] #dashboard .filter:hover,:root[data-theme] #dashboard .quick-filter:hover,:root[data-theme] #dashboard .item-menu-trigger:hover,:root[data-theme] #dashboard .item-menu-trigger[aria-expanded=true]{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .unread,:root[data-theme] #dashboard .owner-agent-unread,:root[data-theme] #dashboard .support-owner-nav-badge{background:var(--accent)!important;color:#fff!important;box-shadow:none!important}",
    ":root[data-theme] #dashboard .search-control:focus-within,:root[data-theme] #dashboard .search:focus,:root[data-theme] #dashboard .support-assignment-select:focus,:root[data-theme] #dashboard .support-quick-replies input:focus,:root[data-theme] #dashboard .support-quick-replies select:focus{border-color:var(--accent)!important;box-shadow:0 0 0 3px var(--accent-ring)!important}",
    ":root[data-theme] #dashboard button:focus-visible,:root[data-theme] #dashboard input:focus-visible,:root[data-theme] #dashboard textarea:focus-visible,:root[data-theme] #dashboard select:focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px;box-shadow:0 0 0 3px var(--accent-ring)!important}",
    ":root[data-theme] #dashboard .stat .stat-icon,:root[data-theme] #dashboard .conversation-state-icon{border-color:var(--border-subtle)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    ":root[data-theme] #dashboard .inbox-activity-button{border:1px solid var(--border-control)!important;background:transparent!important;color:var(--text-muted)!important}",
    ":root[data-theme] #dashboard .inbox-activity-button:hover{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-assignment-select,:root[data-theme] #dashboard .support-quick-replies select,:root[data-theme] #dashboard .support-quick-replies input{border-color:var(--border-control)!important;background:var(--bg-input)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-tools-sidebar:not(.hidden){position:absolute!important;top:0!important;right:0!important;bottom:0!important;left:auto!important;z-index:30!important;width:min(320px,92vw)!important;max-width:320px!important;height:100%!important;box-shadow:-8px 0 24px rgba(0,0,0,.4)!important}",
    ":root[data-theme] #dashboard .team-chat-window{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .team-chat-header,:root[data-theme] #dashboard .team-chat-composer{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important}",
    ":root[data-theme] #dashboard .team-chat-threads,:root[data-theme] #dashboard .team-chat-messages{border-color:var(--border-subtle)!important;background:var(--bg-app)!important}",
    ":root[data-theme] #dashboard .team-chat-thread.active,:root[data-theme] #dashboard .team-chat-bubble.mine,:root[data-theme] #dashboard .team-contact-button.has-unread{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .team-chat-bubble{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .team-chat-back{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-toast,:root[data-theme] #dashboard .support-modal-card{border-color:var(--border-subtle)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-profile-expiry{border-color:var(--border-subtle)!important;background:transparent!important}",
    ":root[data-theme] #dashboard .support-profile-expiry>span,:root[data-theme] #dashboard .support-profile-expiry>strong{color:var(--text-muted)!important}",
    ":root[data-theme] #dashboard input:focus,:root[data-theme] #dashboard select:focus,:root[data-theme] #dashboard textarea:focus{border-color:var(--accent)!important;outline-color:var(--accent)!important;box-shadow:0 0 0 3px var(--accent-ring)!important}",
    ":root[data-theme] #dashboard .search-clear:hover,:root[data-theme] #dashboard .search-clear:focus-visible{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    ":root[data-theme] #dashboard .search-clear:focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px}",
    ":root[data-theme] #dashboard .conversation-menu button.menu-danger,:root[data-theme] #dashboard .chat-more-delete{color:var(--accent-hover)!important}",
    ":root[data-theme] #dashboard .conversation-menu button.menu-danger:hover,:root[data-theme] #dashboard .chat-more-delete:hover{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    ":root[data-theme] #dashboard .notification-button:hover:not(:disabled){border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important;box-shadow:none!important;transform:none!important}",
    ":root[data-theme] #dashboard .notification-button:focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px;box-shadow:0 0 0 3px var(--accent-ring)!important}",
    ":root[data-theme] #dashboard .support-tool-btn:focus-visible,:root[data-theme] #dashboard .support-sidebar-close:focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px;box-shadow:0 0 0 3px var(--accent-ring)!important}",
    ":root[data-theme] #dashboard .list,:root[data-theme] #dashboard .messages{scrollbar-color:var(--scroll-thumb) transparent}",
    ":root[data-theme] #dashboard .chat-status-pill.is-loading{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-muted)!important}",
    ":root[data-theme] #dashboard .chat-more-panel,:root[data-theme] .conversation-menu{border-color:var(--border-subtle)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .chat-more-panel button:hover,:root[data-theme] .conversation-menu button:hover:not(:disabled){border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-customer-id-copy{border-color:var(--border-control)!important;background:transparent!important;color:var(--text-muted)!important}",
    ":root[data-theme] #dashboard .support-customer-id-copy:hover{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-admin-identity{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-muted)!important}",
    ":root[data-theme] #dashboard .support-admin-account-row,:root[data-theme] #dashboard .support-admin-create-form{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-admin-account-primary strong,:root[data-theme] #dashboard .support-admin-modal-head h2{color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-admin-account-primary small,:root[data-theme] #dashboard .support-admin-modal-head p{color:var(--text-muted)!important}",
    ":root[data-theme] .support-toast,:root[data-theme] .support-modal-card{border-color:var(--border-subtle)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .support-toast-icon{border-color:var(--border-subtle)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    ":root[data-theme] #support-team-chat-overlay{background:rgba(0,0,0,.64)!important}",
    ":root[data-theme] .team-chat-window{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-header,:root[data-theme] .team-chat-composer{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important}",
    ":root[data-theme] .team-chat-threads,:root[data-theme] .team-chat-messages{border-color:var(--border-subtle)!important;background:var(--bg-app)!important}",
    ":root[data-theme] .team-chat-thread{border-color:var(--border-control)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-thread:hover,:root[data-theme] .team-chat-thread.active,:root[data-theme] .team-chat-thread.has-unread{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-bubble{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-bubble.mine{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-composer textarea:focus{border-color:var(--accent)!important;outline:2px solid var(--accent-ring)!important;box-shadow:0 0 0 2px var(--accent-ring)!important}",
    ":root[data-theme] .team-chat-back{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-back:hover,:root[data-theme] .team-chat-back:focus-visible{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-contact-button.has-unread{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    "#dashboard.owner-dashboard .owner-agent-thread.active{border-color:var(--accent)!important;background:var(--accent-soft)!important;box-shadow:inset 3px 0 var(--accent)!important}",
    "#dashboard.owner-dashboard .owner-agent-empty-icon{border-color:var(--border-subtle)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    ":root[data-theme] #dashboard .list,:root[data-theme] #dashboard .messages{scrollbar-color:var(--scroll-thumb) transparent}",
    ":root[data-theme] #dashboard .chat-status-pill.is-loading{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-muted)!important}",
    ":root[data-theme] #dashboard .chat-more-panel,:root[data-theme] .conversation-menu{border-color:var(--border-subtle)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .chat-more-panel button:hover,:root[data-theme] .conversation-menu button:hover:not(:disabled){border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-customer-id-copy{border-color:var(--border-control)!important;background:transparent!important;color:var(--text-muted)!important}",
    ":root[data-theme] #dashboard .support-customer-id-copy:hover{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-admin-identity{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-muted)!important}",
    ":root[data-theme] #dashboard .support-admin-account-row,:root[data-theme] #dashboard .support-admin-create-form{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important;color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-admin-account-primary strong,:root[data-theme] #dashboard .support-admin-modal-head h2{color:var(--text-primary)!important}",
    ":root[data-theme] #dashboard .support-admin-account-primary small,:root[data-theme] #dashboard .support-admin-modal-head p{color:var(--text-muted)!important}",
    ":root[data-theme] .support-toast,:root[data-theme] .support-modal-card{border-color:var(--border-subtle)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .support-toast-icon{border-color:var(--border-subtle)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    ":root[data-theme] .support-toast.is-message .support-toast-icon,:root[data-theme] .support-toast.is-message .support-toast-title{border-color:var(--border-subtle)!important;color:var(--accent-hover)!important}",
    ":root[data-theme] #support-team-chat-overlay{background:rgba(0,0,0,.64)!important}",
    ":root[data-theme] .team-chat-window{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-header,:root[data-theme] .team-chat-composer{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important}",
    ":root[data-theme] .team-chat-threads,:root[data-theme] .team-chat-messages{border-color:var(--border-subtle)!important;background:var(--bg-app)!important}",
    ":root[data-theme] .team-chat-thread{border-color:var(--border-control)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-thread:hover,:root[data-theme] .team-chat-thread.active,:root[data-theme] .team-chat-thread.has-unread{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-bubble{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-bubble.mine{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-composer textarea:focus{border-color:var(--accent)!important;outline:2px solid var(--accent-ring)!important;box-shadow:0 0 0 2px var(--accent-ring)!important}",
    ":root[data-theme] .team-chat-back{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-chat-back:hover,:root[data-theme] .team-chat-back:focus-visible{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    ":root[data-theme] .team-contact-button.has-unread{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    "#dashboard.owner-dashboard .owner-agent-thread.active{border-color:var(--accent)!important;background:var(--accent-soft)!important;box-shadow:inset 3px 0 var(--accent)!important}",
    "#dashboard.owner-dashboard .owner-agent-empty-icon{border-color:var(--border-subtle)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    "#dashboard.owner-dashboard .owner-agent-thread:focus-visible,#dashboard.owner-dashboard .owner-agent-back:focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px}",
    ":root[data-theme] #dashboard .support-owner-page-deck,:root[data-theme] #dashboard .owner-agent-layout,:root[data-theme] #dashboard .owner-admin-card{scrollbar-color:var(--scroll-thumb) transparent}",
    "#dashboard.owner-dashboard{background:var(--bg-app)!important;color:var(--text-primary)!important;height:100dvh;min-height:100dvh;max-height:none;overflow:hidden}",
    "#dashboard.owner-dashboard>#support-owner-shell{flex:1 1 auto;min-width:0;min-height:0;height:auto!important;overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-nav{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .support-owner-nav-heading{color:var(--text-muted)!important}",
    "#dashboard.owner-dashboard .support-owner-nav-item{border-color:transparent!important;background:transparent!important;color:var(--text-muted)!important}",
    "#dashboard.owner-dashboard .support-owner-nav-item:hover,#dashboard.owner-dashboard .support-owner-nav-item.active{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard #support-owner-page-deck{display:flex!important;flex-direction:column;min-width:0;min-height:0;height:100%;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain;scrollbar-gutter:stable}",
    "#dashboard.owner-dashboard .support-owner-page{display:flex;flex:1 0 auto;flex-direction:column;min-width:0;min-height:0;overflow:visible!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page{min-height:100%;overflow:visible!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace{flex:1 1 auto;min-width:0;min-height:320px;height:auto!important;overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-agent-page,#dashboard.owner-dashboard #support-owner-admin-page{min-height:0;height:auto!important;overflow:visible!important}",
    "#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-grid{display:flex;flex:1 1 auto;flex-direction:column;gap:16px;min-width:0;min-height:0;height:auto!important;max-height:none;overflow:visible!important;padding:0 4px calc(28px + env(safe-area-inset-bottom))}",
    "#dashboard.owner-dashboard #support-owner-admin-page .owner-admin-accounts-card{flex:0 0 auto;min-width:0}",
    "#dashboard.owner-dashboard #support-owner-admin-page .owner-admin-table-wrap{width:100%;max-width:100%;overflow-x:auto;overflow-y:visible;overscroll-behavior-x:contain}",
    "#dashboard.owner-dashboard #support-owner-admin-page .owner-admin-table{min-width:760px}",
    "#dashboard.owner-dashboard .owner-agent-view,#dashboard.owner-dashboard .owner-admin-view{min-width:0;min-height:0;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-agent-toolbar,#dashboard.owner-dashboard .owner-admin-heading,#dashboard.owner-dashboard .owner-admin-toolbar{border-color:var(--border-subtle)!important}",
    "#dashboard.owner-dashboard .owner-agent-heading h2,#dashboard.owner-dashboard .owner-admin-heading h2,#dashboard.owner-dashboard .owner-admin-card h3{color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-agent-heading p,#dashboard.owner-dashboard .owner-admin-heading p,#dashboard.owner-dashboard .owner-admin-card-description,#dashboard.owner-dashboard .owner-admin-hint{color:var(--text-muted)!important}",
    "#dashboard.owner-dashboard .owner-ui-primary{border-color:var(--accent)!important;background:var(--accent)!important;color:#fff!important}",
    "#dashboard.owner-dashboard .owner-ui-primary:hover:not(:disabled){border-color:var(--accent-hover)!important;background:var(--accent-hover)!important;color:#fff!important}",
    "#dashboard.owner-dashboard .owner-ui-quiet{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-ui-quiet:hover:not(:disabled){border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-ui-danger{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    "#dashboard.owner-dashboard .owner-ui-danger:hover:not(:disabled){background:var(--accent)!important;color:#fff!important}",
    "#dashboard.owner-dashboard .owner-agent-search,#dashboard.owner-dashboard .owner-compose-panel select,#dashboard.owner-dashboard .owner-admin-form input,#dashboard.owner-dashboard .owner-admin-form select,#dashboard.owner-dashboard .owner-admin-inline input,#dashboard.owner-dashboard .owner-admin-inline select,#dashboard.owner-dashboard .owner-admin-search{border-color:var(--border-control)!important;background:var(--bg-input)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-agent-search:focus,#dashboard.owner-dashboard .owner-compose-panel select:focus,#dashboard.owner-dashboard .owner-admin-form input:focus,#dashboard.owner-dashboard .owner-admin-form select:focus,#dashboard.owner-dashboard .owner-admin-inline input:focus,#dashboard.owner-dashboard .owner-admin-inline select:focus,#dashboard.owner-dashboard .owner-admin-search:focus{border-color:var(--accent)!important;box-shadow:0 0 0 3px var(--accent-ring)!important;outline:0}",
    "#dashboard.owner-dashboard .owner-agent-layout,#dashboard.owner-dashboard .owner-admin-card,#dashboard.owner-dashboard .owner-admin-table-wrap{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important}",
    "#dashboard.owner-dashboard .owner-agent-list-pane,#dashboard.owner-dashboard .owner-agent-conversation,#dashboard.owner-dashboard .owner-agent-messages{background:var(--bg-panel)!important}",
    "#dashboard.owner-dashboard .owner-agent-chat-header,#dashboard.owner-dashboard .owner-agent-compose{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important}",
    "#dashboard.owner-dashboard .owner-agent-thread.active,#dashboard.owner-dashboard .owner-admin-role:not(.agent),#dashboard.owner-dashboard .owner-admin-status-badge:not(.active):not(.disabled){border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-agent-thread:hover{background:var(--bg-hover)!important}",
    "#dashboard.owner-dashboard .owner-agent-unread{background:var(--accent)!important;color:#fff!important}",
    "#dashboard.owner-dashboard .owner-admin-table th{border-color:var(--border-subtle)!important;background:var(--bg-elevated)!important;color:var(--text-muted)!important}",
    "#dashboard.owner-dashboard .owner-admin-table td{border-color:var(--border-control)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-admin-name,#dashboard.owner-dashboard .owner-admin-empty strong{color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-admin-sub,#dashboard.owner-dashboard .owner-admin-count,#dashboard.owner-dashboard .owner-admin-empty{color:var(--text-muted)!important}",
    "#dashboard.owner-dashboard .support-owner-nav-item:focus-visible,#dashboard.owner-dashboard button:focus-visible,#dashboard.owner-dashboard input:focus-visible,#dashboard.owner-dashboard textarea:focus-visible,#dashboard.owner-dashboard select:focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px;box-shadow:0 0 0 3px var(--accent-ring)!important}",
    "#dashboard.owner-dashboard .stat.is-selected,#dashboard.owner-dashboard .stat[aria-pressed=true]{border-color:var(--accent)!important;background:var(--accent-soft)!important}",
    "#dashboard.owner-dashboard .stats .stat-icon{border-color:var(--border-subtle)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important}",
    "#dashboard.owner-dashboard .owner-admin-modal-panel{border-color:var(--border-subtle)!important;background:var(--bg-panel)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-admin-modal-close{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-muted)!important}",
    "#dashboard.owner-dashboard .owner-admin-modal-close:hover{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-agent-back{border-color:var(--border-control)!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard .owner-agent-back:hover{border-color:var(--accent)!important;background:var(--accent-soft)!important}",
    "#dashboard.owner-dashboard .owner-admin-table-wrap,#dashboard.owner-dashboard .owner-agent-thread-list,#dashboard.owner-dashboard .owner-agent-messages{scrollbar-color:var(--scroll-thumb) transparent}",
    "@media(max-width:767px){#dashboard.owner-dashboard{height:100dvh;min-height:100dvh;max-height:100dvh;overflow:hidden}#dashboard.owner-dashboard>#support-owner-shell{height:auto!important;min-height:0;overflow:hidden}#dashboard.owner-dashboard #support-owner-page-deck{height:100%;min-height:0;overflow-x:hidden!important;overflow-y:auto!important}#dashboard.owner-dashboard #support-owner-admin-page{height:auto!important;min-height:100%;overflow:visible!important}#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-grid{height:auto!important;min-height:0;overflow:visible!important;padding-bottom:calc(40px + env(safe-area-inset-bottom))}#dashboard.owner-dashboard #support-owner-admin-page .owner-admin-table-wrap{max-width:100%;overflow-x:auto;overflow-y:visible}.owner-agent-view{height:100%;min-height:0;overflow:hidden}.owner-agent-layout{flex:1 1 auto;min-height:0;overflow:hidden}.owner-agent-thread-list,.owner-agent-messages{min-height:0;overflow-y:auto;overflow-x:hidden}.owner-agent-compose{position:sticky;bottom:0;z-index:3;flex:0 0 auto;padding-bottom:calc(10px + env(safe-area-inset-bottom))}}",
  ].join("\n");
  cmOwnerThemeStyle.textContent += "\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-layout{background:#fff!important;border-color:#d4d4d8!important;color:#18181b!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-list-pane,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-conversation,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-chat-header,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-compose{background:#fff!important;border-color:#e4e4e7!important;color:#18181b!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-list-heading{background:#fafafa!important;color:#27272a!important;border-color:#e4e4e7!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-thread{background:#fff!important;color:#27272a!important;border-bottom:1px solid #e4e4e7!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-thread:hover,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-thread.active{background:#fef2f2!important;color:#18181b!important;border-color:#fecaca!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-thread-name,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-chat-title,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-bubble,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-bubble p{color:#18181b!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-thread-user,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-thread-preview,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-chat-subtitle,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-empty,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-empty span,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-status{color:#52525b!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-presence{color:#3f3f46!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-messages{background:#f8fafc!important;border-color:#e4e4e7!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-bubble{background:#fff!important;border-color:#d4d4d8!important;box-shadow:0 1px 3px rgba(24,24,27,.06)!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-bubble.mine{background:#fff1f2!important;border-color:#fecaca!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-bubble strong,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-bubble time{color:#52525b!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-receipt{color:#b91c1c!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-compose textarea{background:#fff!important;border-color:#d4d4d8!important;color:#18181b!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-agent-compose textarea::placeholder{color:#71717a!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-table-wrap,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-table{background:#fff!important;border-color:#d4d4d8!important;color:#18181b!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-table thead th{background:#f4f4f5!important;color:#3f3f46!important;border-color:#d4d4d8!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-table tbody tr,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-table tbody td{background:#fff!important;color:#27272a!important;border-color:#e4e4e7!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-table tbody tr:hover td{background:#fafafa!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-name{color:#18181b!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-sub,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-count,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-hint,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-status{color:#52525b!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-role,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-status-badge{background:#f4f4f5!important;border-color:#d4d4d8!important;color:#3f3f46!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-role.owner{background:#f5f3ff!important;border-color:#ddd6fe!important;color:#6d28d9!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-role.agent,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-status-badge.active{background:#ecfdf5!important;border-color:#a7f3d0!important;color:#047857!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-status-badge.disabled{background:#fffbeb!important;border-color:#fde68a!important;color:#92400e!important}\n";
cmOwnerThemeStyle.textContent += "\n  /* Responsive Owner shell: move workspace navigation above the page on compact screens. */\n  #dashboard.owner-dashboard #support-owner-shell{min-width:0!important;max-width:100%!important}\n  #dashboard.owner-dashboard #support-owner-page-deck,\n  #dashboard.owner-dashboard .support-owner-page{min-width:0!important;max-width:100%!important}\n  #dashboard.owner-dashboard #support-owner-inbox-page .workspace{min-width:0!important;max-width:100%!important}\n  @media(min-width:801px) and (max-width:1100px){\n    #dashboard.owner-dashboard>#support-owner-shell{grid-template-columns:164px minmax(0,1fr)!important;gap:9px!important}\n    #dashboard.owner-dashboard #support-owner-nav{padding:8px!important}\n    #dashboard.owner-dashboard .support-owner-nav-item{min-height:38px!important;padding:8px 9px!important;font-size:10px!important}\n  }\n  @media(max-width:800px){\n    #dashboard.owner-dashboard{\n      position:fixed!important;inset:0!important;width:100%!important;height:100dvh!important;\n      min-height:100dvh!important;max-height:100dvh!important;overflow:hidden!important;\n      display:flex!important;flex-direction:column!important;padding:8px!important;\n    }\n    #dashboard.owner-dashboard>.topbar{flex:0 0 auto!important;min-width:0!important;gap:7px!important;margin:0 0 8px!important;padding-bottom:8px!important}\n    #dashboard.owner-dashboard>#support-owner-shell{\n      display:flex!important;flex:1 1 0!important;flex-direction:column!important;gap:8px!important;\n      width:100%!important;height:auto!important;min-width:0!important;min-height:0!important;\n      max-width:100%!important;overflow:hidden!important;\n    }\n    #dashboard.owner-dashboard #support-owner-nav{\n      display:flex!important;flex:0 0 auto!important;flex-direction:row!important;align-items:center!important;\n      gap:5px!important;width:100%!important;min-width:0!important;max-width:100%!important;\n      min-height:0!important;margin:0!important;padding:5px!important;overflow-x:auto!important;overflow-y:hidden!important;\n      white-space:nowrap!important;scrollbar-width:thin;\n    }\n    #dashboard.owner-dashboard #support-owner-nav .support-owner-nav-heading{display:none!important}\n    #dashboard.owner-dashboard .support-owner-nav-item{\n      display:inline-flex!important;flex:0 0 auto!important;width:auto!important;min-width:max-content!important;\n      min-height:34px!important;padding:7px 10px!important;white-space:nowrap!important;font-size:9px!important;\n    }\n    #dashboard.owner-dashboard #support-owner-page-deck{\n      display:flex!important;flex:1 1 0!important;width:100%!important;height:auto!important;\n      min-width:0!important;min-height:0!important;max-width:100%!important;overflow:hidden!important;\n    }\n    #dashboard.owner-dashboard .support-owner-page{\n      display:flex!important;flex:1 1 0!important;width:100%!important;height:100%!important;\n      min-width:0!important;min-height:0!important;overflow:hidden!important;\n    }\n    #dashboard.owner-dashboard .support-owner-page.hidden{display:none!important}\n    #dashboard.owner-dashboard #support-owner-inbox-page{min-height:0!important;overflow:hidden!important}\n    #dashboard.owner-dashboard #support-owner-inbox-page .stats{\n      flex:0 0 auto!important;grid-template-columns:repeat(5,minmax(100px,1fr))!important;\n      min-width:0!important;max-width:100%!important;overflow-x:auto!important;\n    }\n    #dashboard.owner-dashboard #support-owner-inbox-page .workspace{\n      display:grid!important;grid-template-columns:minmax(0,1fr)!important;\n      grid-template-rows:minmax(0,1fr)!important;flex:1 1 0!important;\n      width:100%!important;height:auto!important;min-width:0!important;min-height:0!important;\n      max-width:100%!important;overflow:hidden!important;\n    }\n    #dashboard.owner-dashboard #support-owner-inbox-page .workspace>.inbox,\n    #dashboard.owner-dashboard #support-owner-inbox-page .workspace>.chat{\n      grid-column:1!important;grid-row:1!important;width:100%!important;\n      min-width:0!important;max-width:100%!important;min-height:0!important;height:100%!important;\n    }\n    #dashboard.owner-dashboard #support-owner-inbox-page .workspace>.support-tools-sidebar:not(.hidden){display:none!important}\n    #dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace{\n      grid-template-rows:minmax(0,1fr) minmax(145px,34dvh)!important;overflow:auto!important;\n    }\n    #dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace>.chat{grid-row:1!important}\n    #dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace>.support-tools-sidebar:not(.hidden){\n      display:flex!important;position:relative!important;inset:auto!important;grid-column:1!important;grid-row:2!important;\n      width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;\n      min-height:145px!important;max-height:34dvh!important;overflow:auto!important;\n      border:0!important;border-top:1px solid var(--border-subtle)!important;border-radius:0!important;box-shadow:none!important;\n    }\n    #dashboard.owner-dashboard #support-owner-agent-page .owner-agent-view{min-width:0!important;min-height:0!important}\n    #dashboard.owner-dashboard #support-owner-agent-page .owner-agent-layout{\n      display:grid!important;grid-template-columns:minmax(145px,34%) minmax(0,1fr)!important;\n      width:100%!important;min-width:0!important;min-height:0!important;overflow:hidden!important;\n    }\n    #dashboard.owner-dashboard #support-owner-agent-page .owner-agent-list-pane,\n    #dashboard.owner-dashboard #support-owner-agent-page .owner-agent-conversation{min-width:0!important}\n    #dashboard.owner-dashboard #support-owner-agent-page.thread-selected .owner-agent-list-pane{display:none!important}\n    #dashboard.owner-dashboard #support-owner-agent-page.thread-selected .owner-agent-conversation{grid-column:1/-1!important}\n    #dashboard.owner-dashboard #support-owner-agent-page.thread-selected .owner-agent-back{display:inline-flex!important}\n    #dashboard.owner-dashboard #support-owner-agent-page .owner-agent-chat-header{min-width:0!important;flex-wrap:wrap!important}\n    #dashboard.owner-dashboard #support-owner-agent-page .owner-agent-chat-header>div{min-width:0!important;flex:1 1 auto!important}\n    #dashboard.owner-dashboard #support-owner-admin-page{min-height:0!important;overflow:hidden!important}\n    #dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-grid{\n      display:flex!important;flex:1 1 0!important;flex-direction:column!important;min-height:0!important;\n      height:100%!important;overflow-y:auto!important;overflow-x:hidden!important;\n    }\n  }\n  @media(max-width:520px){\n    #dashboard.owner-dashboard #support-owner-agent-page .owner-agent-layout{grid-template-columns:minmax(0,1fr)!important}\n    #dashboard.owner-dashboard #support-owner-agent-page .owner-agent-list-pane{grid-column:1!important}\n    #dashboard.owner-dashboard #support-owner-agent-page .owner-agent-conversation{display:none!important}\n    #dashboard.owner-dashboard #support-owner-agent-page.thread-selected .owner-agent-list-pane{display:none!important}\n    #dashboard.owner-dashboard #support-owner-agent-page.thread-selected .owner-agent-conversation{display:flex!important;grid-column:1!important}\n  }\n\n  /* High-contrast light-theme dialogs: Create Support Account and Role Permissions. */\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal{background:rgba(24,24,27,.48)!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-panel{\n    background:#fff!important;border-color:#d4d4d8!important;color:#18181b!important;\n    box-shadow:0 24px 72px rgba(24,24,27,.2)!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-head{\n    border-bottom-color:#e4e4e7!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-head h3,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-panel h3{\n    color:#18181b!important;opacity:1!important;filter:none!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-head p,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-panel p{\n    color:#52525b!important;opacity:1!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-form label{\n    color:#3f3f46!important;opacity:1!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-form input,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-form select{\n    background:#fff!important;border-color:#d4d4d8!important;color:#18181b!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-form input::placeholder{color:#71717a!important}\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-panel .owner-admin-hint,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-panel .owner-admin-status{\n    color:#52525b!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard #owner-admin-permissions-modal .owner-admin-table-wrap,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard #owner-admin-permissions-modal .owner-admin-table{\n    background:#fff!important;border-color:#d4d4d8!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard #owner-admin-permissions-modal .owner-admin-table th{\n    background:#f4f4f5!important;color:#27272a!important;border-color:#d4d4d8!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard #owner-admin-permissions-modal .owner-admin-table td{\n    background:#fff!important;color:#27272a!important;border-color:#e4e4e7!important;opacity:1!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard #owner-admin-permissions-modal .owner-admin-modal-close{\n    background:#f4f4f5!important;border-color:#d4d4d8!important;color:#27272a!important;\n  }\n";
cmOwnerThemeStyle.textContent += "\n  @media(max-width:800px){\n    #dashboard.owner-dashboard #support-owner-inbox-page .workspace>.inbox{display:flex!important}\n    #dashboard.owner-dashboard.conversation-open #support-owner-inbox-page .workspace>.inbox{display:none!important}\n    #dashboard.owner-dashboard #support-owner-inbox-page .workspace>.chat{display:none!important}\n    #dashboard.owner-dashboard.conversation-open #support-owner-inbox-page .workspace>.chat{display:flex!important}\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-panel{\n    opacity:1!important;filter:none!important;background:#fff!important;color:#18181b!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-panel h3,\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-head h3{\n    opacity:1!important;filter:none!important;color:#18181b!important;\n  }\n  :root[data-theme=\"light\"] #dashboard.owner-dashboard .owner-admin-modal-head p{opacity:1!important;color:#52525b!important}\n";
document.head.appendChild(cmOwnerThemeStyle);
  /* Design A: Crimson Enterprise SaaS shell. */
  var cmDesignAStyle=document.createElement("style");
  cmDesignAStyle.id="cm-dashboard-design-a";
  cmDesignAStyle.textContent=[
    "#dashboard.owner-dashboard{width:100%;max-width:none;margin:0;padding:22px 26px 24px;background:var(--bg-app)!important;color:var(--text-primary)!important}",
    "#dashboard.owner-dashboard>.topbar{align-items:center;margin:0 0 18px;padding:0 0 16px;border-bottom:1px solid var(--border-subtle)!important}",
    "#dashboard.owner-dashboard .topbrand{gap:13px;min-width:0}#dashboard.owner-dashboard .topbrand .mark{width:44px;height:44px;border-radius:13px;background:var(--accent)!important;box-shadow:0 8px 20px var(--accent-ring)}",
    "#dashboard.owner-dashboard .topbrand h1{font-size:19px;font-weight:850;letter-spacing:-.55px;color:var(--text-primary)!important}#dashboard.owner-dashboard .topbrand p{margin-top:4px;color:var(--text-muted)!important;font-size:10px}",
    "#dashboard.owner-dashboard>#support-owner-shell{display:grid!important;grid-template-columns:236px minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr);gap:18px!important;flex:1 1 0;min-height:0;min-width:0;width:100%;overflow:hidden}",
    "#dashboard.owner-dashboard #support-owner-nav{display:flex!important;flex-direction:column!important;align-items:stretch;gap:6px;width:100%;min-height:0;margin:0;padding:15px 12px;border:1px solid var(--border-subtle)!important;border-radius:16px;background:var(--bg-panel)!important;overflow:auto;box-shadow:0 8px 28px rgba(0,0,0,.06)}",
    "#dashboard.owner-dashboard #support-owner-nav:before{display:none!important}#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-heading{display:block;padding:5px 11px 10px;color:var(--text-muted)!important;font-size:9px;font-weight:850;letter-spacing:1.25px}",
    "#dashboard.owner-dashboard .support-owner-nav-item{display:flex;align-items:center;justify-content:flex-start;gap:12px;width:100%;min-width:0;min-height:46px;padding:10px 12px;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--text-muted)!important;font:inherit;font-size:11px;font-weight:760;text-align:left;white-space:nowrap}",
    "#dashboard.owner-dashboard .support-owner-nav-item svg{display:block;flex:0 0 19px;width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}#dashboard.owner-dashboard .support-owner-nav-item span:not(.support-owner-nav-badge){min-width:0;overflow:hidden;text-overflow:ellipsis}",
    "#dashboard.owner-dashboard .support-owner-nav-item:hover{background:var(--bg-hover)!important;color:var(--text-primary)!important}#dashboard.owner-dashboard .support-owner-nav-item.active{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--accent-hover)!important;box-shadow:inset 3px 0 0 var(--accent)!important}",
    "#dashboard.owner-dashboard .support-owner-nav-badge{margin-left:auto}#dashboard.owner-dashboard #support-owner-page-deck{display:flex!important;flex-direction:column;min-width:0;min-height:0;width:100%;overflow:hidden}#dashboard.owner-dashboard .support-owner-page{display:flex;flex:1 1 auto;flex-direction:column;min-width:0;min-height:0}#dashboard.owner-dashboard .support-owner-page.hidden{display:none!important}",
    "#dashboard.owner-dashboard #support-owner-dashboard-page{gap:18px;overflow:auto;padding:1px 2px 18px;scrollbar-gutter:stable}",
    "#dashboard.owner-dashboard .owner-overview-header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex:0 0 auto;padding:2px 2px 0}",
    "#dashboard.owner-dashboard .owner-overview-eyebrow{display:block;margin-bottom:7px;color:var(--accent-hover);font-size:9px;font-weight:900;letter-spacing:1.45px}#dashboard.owner-dashboard .owner-overview-header h2{margin:0;color:var(--text-primary);font-size:25px;font-weight:850;letter-spacing:-.8px;line-height:1.15}#dashboard.owner-dashboard .owner-overview-header p{margin:7px 0 0;color:var(--text-muted);font-size:11px;line-height:1.55}",
    "#dashboard.owner-dashboard .owner-overview-updated{flex:0 0 auto;padding:7px 10px;border:1px solid var(--border-control);border-radius:999px;background:var(--bg-panel);color:var(--text-muted);font-size:9px;font-weight:700}",
    "#dashboard.owner-dashboard .owner-overview-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;flex:0 0 auto}",
    "#dashboard.owner-dashboard .owner-overview-kpi{position:relative;display:flex;flex-direction:column;gap:7px;min-width:0;min-height:120px;padding:17px 16px;border:1px solid var(--border-subtle);border-radius:14px;background:linear-gradient(145deg,var(--bg-panel),var(--bg-elevated));box-shadow:0 5px 16px rgba(0,0,0,.045)}#dashboard.owner-dashboard .owner-overview-kpi:before{content:'';position:absolute;inset:0 auto 0 0;width:3px;border-radius:14px 0 0 14px;background:var(--accent)}",
    "#dashboard.owner-dashboard .owner-overview-kpi-label{overflow:hidden;color:var(--text-muted);font-size:10px;font-weight:750;text-overflow:ellipsis;white-space:nowrap}#dashboard.owner-dashboard .owner-overview-kpi strong{color:var(--text-primary);font-size:29px;font-weight:880;line-height:1.1;letter-spacing:-.9px;font-variant-numeric:tabular-nums}#dashboard.owner-dashboard .owner-overview-kpi small{color:var(--text-muted);font-size:9px;line-height:1.4}",
    "#dashboard.owner-dashboard .owner-overview-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(270px,.85fr);gap:14px;min-width:0;align-items:stretch}#dashboard.owner-dashboard .owner-overview-card{min-width:0;padding:17px;border:1px solid var(--border-subtle);border-radius:15px;background:var(--bg-panel);box-shadow:0 6px 24px rgba(0,0,0,.045)}",
    "#dashboard.owner-dashboard .owner-overview-card-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}#dashboard.owner-dashboard .owner-overview-card-heading h3{margin:0;color:var(--text-primary);font-size:13px;font-weight:820}#dashboard.owner-dashboard .owner-overview-card-heading p{margin:5px 0 0;color:var(--text-muted);font-size:9px}",
    "#dashboard.owner-dashboard .owner-overview-link{min-height:32px;padding:7px 10px;border:1px solid var(--border-control);border-radius:8px;background:var(--bg-elevated);color:var(--accent-hover);font-size:9px;font-weight:800}#dashboard.owner-dashboard .owner-overview-link:hover{border-color:var(--accent);background:var(--accent-soft)}",
    "#dashboard.owner-dashboard .owner-overview-activity-list{display:flex;flex-direction:column;min-width:0}#dashboard.owner-dashboard .owner-overview-activity-row{display:flex;align-items:center;gap:11px;width:100%;min-width:0;padding:12px 2px;border:0;border-bottom:1px solid var(--border-control);background:transparent;color:var(--text-primary);text-align:left;cursor:pointer}#dashboard.owner-dashboard .owner-overview-activity-row:last-child{border-bottom:0}#dashboard.owner-dashboard .owner-overview-activity-row:hover{background:var(--bg-hover);border-radius:9px}",
    "#dashboard.owner-dashboard .owner-overview-avatar{display:grid;place-items:center;flex:0 0 36px;width:36px;height:36px;border:1px solid var(--border-subtle);border-radius:11px;background:var(--accent-soft);color:var(--accent-hover);font-size:11px;font-weight:850}#dashboard.owner-dashboard .owner-overview-activity-copy{display:flex;flex:1;flex-direction:column;gap:5px;min-width:0}",
    "#dashboard.owner-dashboard .owner-overview-activity-top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}#dashboard.owner-dashboard .owner-overview-activity-top strong{overflow:hidden;color:var(--text-primary);font-size:10px;font-weight:780;text-overflow:ellipsis;white-space:nowrap}#dashboard.owner-dashboard .owner-overview-activity-top time{flex:0 0 auto;color:var(--text-muted);font-size:8px}#dashboard.owner-dashboard .owner-overview-activity-preview{overflow:hidden;color:var(--text-muted);font-size:9px;text-overflow:ellipsis;white-space:nowrap}",
    "#dashboard.owner-dashboard .owner-overview-state{flex:0 0 auto;padding:4px 7px;border:1px solid var(--border-subtle);border-radius:999px;background:var(--accent-soft);color:var(--accent-hover);font-size:8px;font-weight:800}#dashboard.owner-dashboard .owner-overview-state.is-closed{border-color:var(--border-control);background:var(--bg-elevated);color:var(--text-muted)}#dashboard.owner-dashboard .owner-overview-empty{padding:26px 12px;color:var(--text-muted);font-size:10px;line-height:1.6;text-align:center}",
    "#dashboard.owner-dashboard .owner-overview-actions{display:flex;flex-direction:column;gap:3px}#dashboard.owner-dashboard .owner-overview-actions .owner-overview-card-heading{margin-bottom:7px}#dashboard.owner-dashboard .owner-overview-action{display:flex;align-items:center;gap:10px;width:100%;min-width:0;padding:11px 4px;border:0;border-bottom:1px solid var(--border-control);background:transparent;color:var(--text-primary);text-align:left;cursor:pointer}#dashboard.owner-dashboard .owner-overview-action:hover{background:var(--bg-hover);border-radius:9px}",
    "#dashboard.owner-dashboard .owner-overview-action-icon{display:grid;place-items:center;flex:0 0 31px;width:31px;height:31px;border:1px solid var(--border-subtle);border-radius:9px;background:var(--accent-soft);color:var(--accent-hover);font-size:9px;font-weight:850}#dashboard.owner-dashboard .owner-overview-action>span:nth-child(2){display:flex;flex:1;flex-direction:column;gap:4px;min-width:0}#dashboard.owner-dashboard .owner-overview-action strong{color:var(--text-primary);font-size:9px;font-weight:800}#dashboard.owner-dashboard .owner-overview-action small{color:var(--text-muted);font-size:8px;line-height:1.45}#dashboard.owner-dashboard .owner-overview-arrow{color:var(--accent-hover);font-size:15px}",
    "#dashboard.owner-dashboard .owner-overview-security{display:flex;align-items:flex-start;gap:9px;margin-top:12px;padding:11px;border:1px solid var(--border-control);border-radius:10px;background:var(--bg-elevated)}#dashboard.owner-dashboard .owner-overview-security-dot{flex:0 0 7px;width:7px;height:7px;margin-top:4px;border-radius:50%;background:#16a34a;box-shadow:0 0 0 4px rgba(22,163,74,.12)}#dashboard.owner-dashboard .owner-overview-security>span:last-child{display:flex;flex-direction:column;gap:4px;min-width:0}#dashboard.owner-dashboard .owner-overview-security strong{color:var(--text-primary);font-size:9px;font-weight:800}#dashboard.owner-dashboard .owner-overview-security small{color:var(--text-muted);font-size:8px;line-height:1.45}",
    "@media(min-width:801px) and (max-width:1200px){#dashboard.owner-dashboard{padding:17px!important}#dashboard.owner-dashboard>#support-owner-shell{grid-template-columns:174px minmax(0,1fr)!important;gap:12px!important}#dashboard.owner-dashboard #support-owner-nav{padding:11px 8px}#dashboard.owner-dashboard .support-owner-nav-item{gap:9px;padding:9px 8px;font-size:10px}#dashboard.owner-dashboard #support-owner-dashboard-page{gap:14px}#dashboard.owner-dashboard .owner-overview-kpis{grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}#dashboard.owner-dashboard .owner-overview-kpi{min-height:105px;padding:13px}#dashboard.owner-dashboard .owner-overview-grid{grid-template-columns:minmax(0,1fr)}#dashboard.owner-dashboard .owner-overview-card{padding:15px}}",
    "@media(max-width:800px){#dashboard.owner-dashboard{position:fixed!important;inset:0!important;width:100%!important;height:100dvh!important;min-height:100dvh!important;max-height:100dvh!important;overflow:hidden!important;padding:8px 8px calc(8px + env(safe-area-inset-bottom))!important}#dashboard.owner-dashboard>.topbar{flex:0 0 auto!important;min-width:0!important;gap:8px!important;margin:0 0 9px!important;padding:0 1px 9px!important}#dashboard.owner-dashboard .topbrand{gap:8px}#dashboard.owner-dashboard .topbrand .mark{width:36px;height:36px;border-radius:10px}#dashboard.owner-dashboard .topbrand h1{font-size:16px}#dashboard.owner-dashboard .topbrand p{font-size:8px}#dashboard.owner-dashboard .top-actions{gap:5px}#dashboard.owner-dashboard .top-actions .muted{display:none}#dashboard.owner-dashboard .top-actions button{min-height:32px;padding:7px 8px;font-size:9px}#dashboard.owner-dashboard>#support-owner-shell{display:flex!important;flex:1 1 0!important;flex-direction:column!important;gap:8px!important;width:100%!important;height:auto!important;min-width:0!important;min-height:0!important;max-width:100%!important;overflow:hidden!important}#dashboard.owner-dashboard #support-owner-page-deck{order:1;display:flex!important;flex:1 1 0!important;width:100%!important;height:auto!important;min-width:0!important;min-height:0!important;overflow:hidden!important}#dashboard.owner-dashboard #support-owner-nav{order:2;display:flex!important;flex:0 0 auto!important;flex-direction:row!important;align-items:stretch!important;gap:4px!important;width:100%!important;min-width:0!important;max-width:100%!important;min-height:0!important;margin:0!important;padding:5px!important;overflow:hidden!important;border:1px solid var(--border-subtle)!important;border-radius:13px!important;background:var(--bg-panel)!important;box-shadow:0 4px 16px rgba(0,0,0,.08)}#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-heading{display:none!important}#dashboard.owner-dashboard .support-owner-nav-item{display:flex!important;position:relative;flex:1 1 0!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;width:auto!important;min-width:0!important;min-height:54px!important;padding:6px 2px!important;border:1px solid transparent!important;border-radius:9px!important;font-size:8px!important;line-height:1.2!important;text-align:center!important;white-space:normal!important}#dashboard.owner-dashboard .support-owner-nav-item svg{flex:0 0 17px!important;width:17px!important;height:17px!important}#dashboard.owner-dashboard .support-owner-nav-item span:not(.support-owner-nav-badge){display:block!important;max-width:100%;font-size:8px!important;overflow-wrap:anywhere}#dashboard.owner-dashboard .support-owner-nav-badge{position:absolute;margin:0;right:13%;top:5px;min-width:15px;height:15px;font-size:8px}#dashboard.owner-dashboard #support-owner-dashboard-page{overflow-y:auto!important;overflow-x:hidden!important;padding:2px 1px 12px!important;gap:13px!important}#dashboard.owner-dashboard .owner-overview-header{align-items:flex-start;flex-direction:column;gap:9px}#dashboard.owner-dashboard .owner-overview-header h2{font-size:22px}#dashboard.owner-dashboard .owner-overview-header p{font-size:10px}#dashboard.owner-dashboard .owner-overview-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#dashboard.owner-dashboard .owner-overview-kpi{min-height:94px;padding:12px 12px 12px 14px;border-radius:12px;gap:6px}#dashboard.owner-dashboard .owner-overview-kpi strong{font-size:24px}#dashboard.owner-dashboard .owner-overview-grid{grid-template-columns:minmax(0,1fr);gap:10px}#dashboard.owner-dashboard .owner-overview-card{padding:14px;border-radius:13px}#dashboard.owner-dashboard .owner-overview-activity-row{gap:8px;padding:11px 1px}#dashboard.owner-dashboard .owner-overview-avatar{flex-basis:32px;width:32px;height:32px}#dashboard.owner-dashboard #support-owner-inbox-page,#dashboard.owner-dashboard #support-owner-agent-page,#dashboard.owner-dashboard #support-owner-admin-page{min-height:0!important;height:100%!important;overflow:hidden!important}#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-grid{min-height:0!important;height:100%!important;overflow-y:auto!important;overflow-x:hidden!important;padding-bottom:calc(28px + env(safe-area-inset-bottom))!important}}",
    "@media(max-width:380px){#dashboard.owner-dashboard{padding-left:6px!important;padding-right:6px!important}#dashboard.owner-dashboard .topbrand h1{font-size:14px}#dashboard.owner-dashboard .topbrand p{display:none}#dashboard.owner-dashboard .top-actions button{padding:6px 6px;font-size:8px}#dashboard.owner-dashboard .owner-overview-kpis{gap:6px}#dashboard.owner-dashboard .owner-overview-kpi{padding:10px}#dashboard.owner-dashboard .support-owner-nav-item span:not(.support-owner-nav-badge){font-size:7px!important}}",
    "@media(prefers-reduced-motion:reduce){#dashboard.owner-dashboard .support-owner-nav-item,#dashboard.owner-dashboard .owner-overview-activity-row,#dashboard.owner-dashboard .owner-overview-action{transition:none!important}}"
  ].join("\n");
  document.head.appendChild(cmDesignAStyle);

  // Final Owner Customer Inbox layout. Container queries use the actual page-deck
  // width, not the device viewport, so the inbox remains usable beside the nav.
  var cmOwnerInboxResponsiveFix=document.createElement("style");
  cmOwnerInboxResponsiveFix.id="cm-owner-inbox-responsive-final";
  cmOwnerInboxResponsiveFix.textContent=[
    "#dashboard.owner-dashboard #support-owner-page-deck{container-name:cm-owner-page;container-type:inline-size;min-width:0!important;max-width:100%!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-width:0!important;min-height:0!important;max-width:100%!important;overflow:hidden!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page>.stats{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;flex:0 0 auto!important;width:100%!important;min-width:0!important;max-width:100%!important;overflow:hidden!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace{min-width:0!important;max-width:100%!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace>.inbox,#dashboard.owner-dashboard #support-owner-inbox-page .workspace>.chat{box-sizing:border-box!important;min-width:0!important;max-width:100%!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace>.inbox{width:auto!important;min-height:0!important;height:100%!important;overflow:hidden!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace>.chat{width:auto!important;min-height:0!important;height:100%!important;overflow:hidden!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .inbox-head{flex:0 0 auto!important;min-width:0!important;max-width:100%!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .list{flex:1 1 auto!important;min-height:0!important;min-width:0!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .chat-head{flex:0 0 auto!important;min-width:0!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .chat-identity,#dashboard.owner-dashboard #support-owner-inbox-page .chat-customer-details{min-width:0!important;max-width:100%!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .messages{flex:1 1 auto!important;min-width:0!important;min-height:0!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .composer{flex:0 0 auto!important;min-width:0!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .composer textarea{flex:1 1 0!important;min-width:0!important;max-width:100%!important}",
    "@container cm-owner-page (max-width:900px){",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace{display:grid!important;grid-template-columns:minmax(190px,31%) minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;min-width:0!important;min-height:0!important;overflow:hidden!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace>.inbox{grid-column:1!important;grid-row:1!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace>.chat{grid-column:2!important;grid-row:1!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .chat-head{flex-wrap:wrap!important;align-items:flex-start!important;gap:7px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .chat-identity{flex:1 1 160px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .chat-actions{flex:1 1 100%!important;width:100%!important;max-width:100%!important;flex-wrap:wrap!important;justify-content:flex-end!important}",
    "#dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace{grid-template-rows:minmax(230px,1fr) minmax(145px,30dvh)!important;overflow:auto!important}",
    "#dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace>.chat{grid-column:2!important;grid-row:1!important}",
    "#dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace>.support-tools-sidebar:not(.hidden){display:flex!important;position:relative!important;inset:auto!important;grid-column:1/-1!important;grid-row:2!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:145px!important;max-height:30dvh!important;overflow-x:hidden!important;overflow-y:auto!important;border:0!important;border-top:1px solid var(--border-subtle)!important;border-radius:0!important;box-shadow:none!important}",
    "}",
    "@container cm-owner-page (max-width:620px){",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;min-width:0!important;min-height:0!important;overflow:hidden!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .workspace>.inbox,#dashboard.owner-dashboard #support-owner-inbox-page .workspace>.chat{grid-column:1!important;grid-row:1!important;width:100%!important;min-width:0!important;max-width:100%!important;height:100%!important;min-height:0!important}",
    "#dashboard.owner-dashboard:not(.conversation-open) #support-owner-inbox-page .workspace>.inbox{display:flex!important;border-right:0!important}",
    "#dashboard.owner-dashboard:not(.conversation-open) #support-owner-inbox-page .workspace>.chat{display:none!important}",
    "#dashboard.owner-dashboard.conversation-open #support-owner-inbox-page .workspace>.inbox{display:none!important}",
    "#dashboard.owner-dashboard.conversation-open #support-owner-inbox-page .workspace>.chat{display:flex!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .mobile-back{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;min-width:54px!important;min-height:32px!important;font-size:9px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .chat-head{flex-wrap:wrap!important;gap:6px!important;padding:10px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .chat-identity{flex:1 1 150px!important;min-width:0!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .chat-actions{display:flex!important;flex:1 1 100%!important;width:100%!important;min-width:0!important;max-width:100%!important;justify-content:flex-end!important;flex-wrap:wrap!important;gap:5px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .inbox-head{padding:10px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .filters{flex-wrap:wrap!important;gap:5px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .filters .filter{flex:1 1 62px!important;min-width:0!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .quick-filters{grid-template-columns:minmax(0,1fr)!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .language-filter{width:100%!important;min-width:0!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats{gap:4px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat{gap:4px!important;min-width:0!important;padding:7px 4px!important;min-height:50px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-icon{flex:0 0 21px!important;width:21px!important;height:21px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat-icon svg{width:13px!important;height:13px!important;min-width:13px!important;min-height:13px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat strong{font-size:15px!important;margin-top:2px!important}",
    "#dashboard.owner-dashboard #support-owner-inbox-page .stats .stat span:not(.stat-icon){font-size:7px!important;line-height:1.2!important;overflow-wrap:anywhere!important}",
    "#dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace{grid-template-rows:minmax(0,1fr) minmax(130px,28dvh)!important;overflow:auto!important}",
    "#dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace>.chat{grid-column:1!important;grid-row:1!important}",
    "#dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace>.support-tools-sidebar:not(.hidden){display:flex!important;position:relative!important;inset:auto!important;grid-column:1!important;grid-row:2!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:130px!important;max-height:28dvh!important;overflow-x:hidden!important;overflow-y:auto!important;border:0!important;border-top:1px solid var(--border-subtle)!important;border-radius:0!important;box-shadow:none!important}",
    "}"
  ].join("\n");
  document.head.appendChild(cmOwnerInboxResponsiveFix);


})();