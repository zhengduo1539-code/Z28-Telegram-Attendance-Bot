(function(){
"use strict";
var API="https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support";
var KEY="cm_mall_support_admin_session";
var ACTIVE_CONVERSATION_KEY="cm_mall_support_active_conversation";
var loginView=document.getElementById("login-view"),dashboard=document.getElementById("dashboard");
var loginForm=document.getElementById("login-form"),username=document.getElementById("username"),password=document.getElementById("password"),passwordToggle=document.getElementById("password-toggle"),loginButton=document.getElementById("login-button"),loginNotice=document.getElementById("login-notice");
var currentAdminUser=null;
var refreshButton=document.getElementById("refresh"),refreshLabel=document.getElementById("refresh-label"),refreshBusy=false;
var notice=document.getElementById("app-notice"),list=document.getElementById("list"),messages=document.getElementById("messages");
var customer=document.getElementById("customer"),customerMeta=document.getElementById("customer-meta"),customerAvatar=document.getElementById("customer-avatar"),chatStatus=document.getElementById("chat-status"),reply=document.getElementById("reply"),replyForm=document.getElementById("reply-form"),send=document.getElementById("send"),deleteButton=document.getElementById("delete-conversation"),mobileBack=document.getElementById("mobile-back");
var deleteModal=document.getElementById("delete-confirm-modal"),deleteCustomerName=document.getElementById("delete-customer-name"),deleteCancel=document.getElementById("delete-cancel"),deleteConfirm=document.getElementById("delete-confirm");
var token=sessionStorage.getItem(KEY)||"",activeId="",activeStatus="open",filter="open",conversations=[],activeConversationData=null,messagePoll=null,listPoll=null,messagePollBusy=false,messageRequestSeq=0,lastRenderedMessageSignature="",lastRenderedMessageConversationId="";
var unreadOnly=false,onlineOnly=false,languageFilter="all";
var deleteTargetId="",deletePending=false,deleteReturnFocus=null;
var menu=document.getElementById("conversation-menu"),menuConversationId="",menuTrigger=null;
var chatMorePanel=null,chatMoreTrigger=null;
var PIN_KEY="cm-support-pinned-conversations",pinnedIds=[];
try{
  var storedPins=JSON.parse(localStorage.getItem(PIN_KEY)||"[]");
  if(Array.isArray(storedPins))pinnedIds=storedPins.filter(function(id,i,a){return typeof id==="string"&&id&&a.indexOf(id)===i;}).slice(0,5);
}catch(_){}
var themeToggleButtons=document.querySelectorAll(".theme-toggle");
var themeColorMeta=document.querySelector('meta[name="theme-color"]');
function applyTheme(theme,persist){
  var selected=theme==="light"?"light":"dark";
  document.documentElement.dataset.theme=selected;
  themeToggleButtons.forEach(function(button){
    button.textContent=selected==="dark"?"Light mode":"Dark mode";
    button.setAttribute("aria-label",selected==="dark"?"Switch to light theme":"Switch to dark theme");
    button.setAttribute("aria-pressed",String(selected==="dark"));
    button.setAttribute("title",selected==="dark"?"Switch to light theme":"Switch to dark theme");
  });
  if(themeColorMeta)themeColorMeta.setAttribute("content",selected==="dark"?"#09090b":"#fafafa");
  if(persist){try{localStorage.setItem("theme",selected);}catch(_){}}
}
var savedTheme="dark";
try{
  var storedTheme=localStorage.getItem("theme");
  if(storedTheme==="dark"||storedTheme==="light")savedTheme=storedTheme;
  else localStorage.setItem("theme","dark");
}catch(_){}
applyTheme(savedTheme,false);
themeToggleButtons.forEach(function(button){
  button.addEventListener("click",function(){
    var current=document.documentElement.dataset.theme==="light"?"light":"dark";
    applyTheme(current==="dark"?"light":"dark",true);
  });
});
function hasClass(node,name){return !!(node&&node.classList&&node.classList.contains(name));}
function showNotice(node,message,error){if(!node)return;node.textContent=message;node.classList.remove("hidden","error");if(error)node.classList.add("error");}
function hideNotice(node){if(node)node.classList.add("hidden");}
function setToken(value){token=value;if(value)sessionStorage.setItem(KEY,value);else sessionStorage.removeItem(KEY);}
function api(path,options){options=options||{};options.headers=Object.assign({"Content-Type":"application/json"},options.headers||{});var requestToken=token;if(requestToken)options.headers["x-admin-session"]=requestToken;return fetch(API+path,options).then(function(r){var renewed=r.headers.get("x-admin-session-renewed");if(renewed&&token===requestToken)setToken(renewed);return r.json().then(function(d){if(!r.ok){var e=new Error(d.error||"Request failed.");e.status=r.status;throw e;}return d;});});}
function formatTime(value){var d=new Date(value);return isNaN(d.getTime())?"":d.toLocaleString();}
function formatListTime(value){var date=new Date(value);if(isNaN(date.getTime()))return "";var now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());var day=new Date(date.getFullYear(),date.getMonth(),date.getDate());var days=Math.round((today-day)/86400000);if(days===0)return date.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});if(days===1)return "Yesterday";if(days>1&&days<7)return date.toLocaleDateString([],{weekday:"short"});return date.toLocaleDateString([],{month:"short",day:"numeric",year:date.getFullYear()!==now.getFullYear()?"numeric":undefined});}
function customerInitials(value){var name=String(value||"Customer").trim();if(!name)return "CU";var parts=name.split(/\s+/);var initials=parts.length>1?parts.slice(0,2).map(function(part){return Array.from(part)[0]||"";}).join(""):Array.from(name).slice(0,2).join("");return initials.toLocaleUpperCase()||"CU";}
function conversationStateMarkup(state,hasFirstMessage){
  if(state==="loading")return '<div class="conversation-state conversation-state-loading"><div class="conversation-state-icon loading-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-8.9 8.4 8.7 8.7 0 0 1-3.8-.9L3 20l1.4-4.8a8.4 8.4 0 1 1 16.6-3.7Z"></path></svg></div><h3>Loading conversation</h3><p>Retrieving customer details and message history.</p></div>';
  if(state==="unselected")return '<div class="conversation-state conversation-state-unselected"><h3>Select a conversation</h3><p>Choose a customer from your inbox to view messages and reply.</p></div>';
  if(!hasFirstMessage)return '<div class="conversation-state conversation-state-waiting"><div class="conversation-state-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg></div><h3>Waiting for the customer’s first message</h3><p>This conversation is ready. You can send a reply after the customer starts the conversation.</p></div>';
  return '<div class="conversation-state conversation-state-no-messages"><div class="conversation-state-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-8.9 8.4 8.7 8.7 0 0 1-3.8-.9L3 20l1.4-4.8a8.4 8.4 0 1 1 16.6-3.7Z"></path></svg></div><h3>No messages to display</h3><p>There are currently no messages in this conversation.</p></div>';
}
function updateAdminIdentity(){var identity=document.getElementById("support-admin-identity");var assignmentSelect=document.querySelector(".support-assignment-select");var role=currentAdminUser&&currentAdminUser.role?currentAdminUser.role:"";var canAssign=role==="owner"||role==="admin";if(identity){identity.textContent=currentAdminUser?(currentAdminUser.displayName+" · "+(role==="owner"?"Owner":role==="agent"?"Agent":"Admin")):"";identity.classList.toggle("hidden",!currentAdminUser);}if(assignmentSelect){assignmentSelect.hidden=!canAssign;assignmentSelect.style.display=assignmentSelect.hidden?"none":"";assignmentSelect.disabled=assignmentSelect.hidden||!activeId;}if(deleteButton)deleteButton.hidden=role==="agent";dashboard.dataset.supportRole=role||"signed-out";}
function enter(resumeConversationId){loginView.classList.add("hidden");dashboard.classList.remove("hidden");updateAdminIdentity();loadList();if(resumeConversationId){openConversation(resumeConversationId,true);}if(messagePoll)clearInterval(messagePoll);if(listPoll)clearInterval(listPoll);messagePollBusy=false;messagePoll=setInterval(function(){if(activeId&&!document.hidden&&!messagePollBusy){var pollingId=activeId;messagePollBusy=true;openConversation(pollingId,true).finally(function(){messagePollBusy=false;});}},1000);listPoll=setInterval(function(){if(!document.hidden)loadList();},5000);}
function leave(preserveConversation){if(messagePoll)clearInterval(messagePoll);if(listPoll)clearInterval(listPoll);messagePoll=null;listPoll=null;if(!preserveConversation)sessionStorage.removeItem(ACTIVE_CONVERSATION_KEY);setToken("");activeId="";currentAdminUser=null;dashboard.classList.add("hidden");loginView.classList.remove("hidden");if(username)username.value="";password.value="";updateAdminIdentity();}
if(passwordToggle&&password){
  passwordToggle.addEventListener("click",function(){
    var visible=password.type==="password";
    password.type=visible?"text":"password";
    passwordToggle.textContent=visible?"Hide":"Show";
    passwordToggle.setAttribute("aria-label",visible?"Hide password":"Show password");
    passwordToggle.setAttribute("aria-pressed",String(visible));
    password.focus();
  });
}
loginForm.addEventListener("submit",function(e){e.preventDefault();loginButton.disabled=true;hideNotice(loginNotice);api("/admin/login",{method:"POST",headers:{},body:JSON.stringify({username:username?username.value.trim():"",password:password.value})}).then(function(d){setToken(d.session);currentAdminUser=d.user||null;document.dispatchEvent(new Event("support-admin-authenticated"));var resumeId=sessionStorage.getItem(ACTIVE_CONVERSATION_KEY)||"";password.value="";if(username)username.value="";enter(resumeId);}).catch(function(err){showNotice(loginNotice,err.message,true);}).finally(function(){loginButton.disabled=false;});});
document.getElementById("logout").addEventListener("click",leave);
refreshButton.addEventListener("click",function(){
  if(refreshBusy)return;
  refreshBusy=true;
  var selectedId=activeId;
  refreshButton.disabled=true;
  refreshButton.classList.add("is-loading");
  refreshButton.setAttribute("aria-busy","true");
  refreshButton.setAttribute("aria-label","Refreshing conversations");
  refreshLabel.textContent="Refreshing…";
  var tasks=[loadList()];
  if(selectedId)tasks.push(openConversation(selectedId,true));
  Promise.all(tasks).finally(function(){
    refreshBusy=false;
    refreshButton.disabled=false;
    refreshButton.classList.remove("is-loading");
    refreshButton.setAttribute("aria-busy","false");
    refreshButton.setAttribute("aria-label","Refresh conversations");
    refreshLabel.textContent="Refresh";
  });
});
document.querySelectorAll("[data-filter]").forEach(function(b){b.addEventListener("click",function(){filter=b.getAttribute("data-filter");document.querySelectorAll("[data-filter]").forEach(function(x){var selected=x.getAttribute("data-filter")===filter;x.classList.toggle("active",selected);x.setAttribute("aria-pressed",String(selected));});updateKpiHighlight();loadList();});});
var searchInput=document.getElementById("search");
var clearSearchButton=document.getElementById("clear-search");
function updateSearchClear(){clearSearchButton.classList.toggle("hidden",!searchInput.value);}
searchInput.addEventListener("input",function(){updateSearchClear();renderList();});
clearSearchButton.addEventListener("click",function(){searchInput.value="";updateSearchClear();renderList();searchInput.focus();});
var unreadFilterButton=document.getElementById("unread-filter");
var onlineFilterButton=document.getElementById("online-filter");
var languageFilterSelect=document.getElementById("language-filter");
function updateQuickFilter(button,enabled){
  if(!button)return;
  button.classList.toggle("active",enabled);
  button.setAttribute("aria-pressed",String(enabled));
}
if(unreadFilterButton)unreadFilterButton.addEventListener("click",function(){
  unreadOnly=!unreadOnly;updateQuickFilter(unreadFilterButton,unreadOnly);updateKpiHighlight();renderList();
});
if(onlineFilterButton)onlineFilterButton.addEventListener("click",function(){
  onlineOnly=!onlineOnly;updateQuickFilter(onlineFilterButton,onlineOnly);updateKpiHighlight();renderList();
});
if(languageFilterSelect)languageFilterSelect.addEventListener("change",function(){
  languageFilter=languageFilterSelect.value||"all";
  updateKpiHighlight();
  renderList();
});
function updateKpiHighlight(){
  var selected="";
  if(languageFilter==="all"&&!unreadOnly&&!onlineOnly){
    if(filter==="all")selected="all";
    else if(filter==="open")selected="open";
    else if(filter==="closed")selected="closed";
  }else if(filter==="all"&&languageFilter==="all"&&unreadOnly&&!onlineOnly)selected="unread";
  else if(filter==="all"&&languageFilter==="all"&&onlineOnly&&!unreadOnly)selected="online";
  document.querySelectorAll("[data-kpi-filter]").forEach(function(card){
    var active=card.getAttribute("data-kpi-filter")===selected;
    card.classList.toggle("is-selected",active);
    card.setAttribute("aria-pressed",String(active));
  });
}
function syncInboxFilterControls(){
  document.querySelectorAll("[data-filter]").forEach(function(button){
    var selected=button.getAttribute("data-filter")===filter;
    button.classList.toggle("active",selected);
    button.setAttribute("aria-pressed",String(selected));
  });
  updateQuickFilter(unreadFilterButton,unreadOnly);
  updateQuickFilter(onlineFilterButton,onlineOnly);
  if(languageFilterSelect)languageFilterSelect.value=languageFilter;
  updateKpiHighlight();
}
document.querySelectorAll("[data-kpi-filter]").forEach(function(card){
  card.addEventListener("click",function(){
    var key=card.getAttribute("data-kpi-filter");
    if(key==="unread"||key==="online"){
      filter="all";
      unreadOnly=key==="unread";
      onlineOnly=key==="online";
    }else{
      filter=key==="closed"?"closed":(key==="open"?"open":"all");
      unreadOnly=false;
      onlineOnly=false;
    }
    languageFilter="all";
    syncInboxFilterControls();
    loadList();
  });
});
syncInboxFilterControls();
function savePinnedIds(){try{localStorage.setItem(PIN_KEY,JSON.stringify(pinnedIds));}catch(_){}}
function isPinned(id){return pinnedIds.indexOf(id)!==-1;}
function closeConversationMenu(restoreFocus){
  if(!menu||hasClass(menu,"hidden"))return;
  menu.classList.add("hidden");
  if(menuTrigger)menuTrigger.setAttribute("aria-expanded","false");
  var previousTrigger=menuTrigger;
  menuConversationId="";
  menuTrigger=null;
  if(restoreFocus&&previousTrigger&&document.contains(previousTrigger))previousTrigger.focus();
}
function openConversationMenu(id,trigger,focusFirst){
  var selected=conversations.find(function(c){return c.id===id;});
  if(!selected||!trigger||!menu)return;
  if(!hasClass(menu,"hidden")&&menuConversationId===id){closeConversationMenu(true);return;}
  closeConversationMenu(false);
  menuConversationId=id;
  menuTrigger=trigger;
  var readStateAction=menu.querySelector('[data-action="read-state"]');
  if(readStateAction)readStateAction.textContent=Number(selected.unreadForAdmin||0)>0?"Mark as read":"Mark as unread";
  var deleteAction=menu.querySelector('[data-action="delete"]');
  if(deleteAction)deleteAction.hidden=!!currentAdminUser&&currentAdminUser.role==="agent";
  var pinAction=menu.querySelector('[data-action="pin"]');
    var pinned=isPinned(id);
  pinAction.textContent=pinned?"Unpin conversation":(pinnedIds.length>=5?"Pin limit reached (5/5)":"Pin conversation");
  pinAction.disabled=!pinned&&pinnedIds.length>=5;
  pinAction.setAttribute("aria-disabled",String(pinAction.disabled));
  pinAction.title=pinAction.disabled?"Unpin a conversation to free a pin slot.":"";
  menu.classList.remove("hidden");
  var rect=trigger.getBoundingClientRect();
  var menuWidth=menu.offsetWidth,menuHeight=menu.offsetHeight;
  var left=Math.max(8,Math.min(rect.right-menuWidth,window.innerWidth-menuWidth-8));
  var top=rect.bottom+4;
  if(top+menuHeight>window.innerHeight-8)top=Math.max(8,rect.top-menuHeight-4);
  menu.style.left=left+"px";
  menu.style.top=top+"px";
  trigger.setAttribute("aria-expanded","true");
  if(focusFirst!==false){
    var first=menu.querySelector("button:not(:disabled)");
    if(first)first.focus();
  }else trigger.focus();
}
function togglePinnedConversation(id){
  var index=pinnedIds.indexOf(id);
  if(index!==-1)pinnedIds.splice(index,1);
  else{
    if(pinnedIds.length>=5)return;
    pinnedIds.push(id);
  }
  savePinnedIds();
  renderList();
}
function setConversationReadState(id){
  var selected=conversations.find(function(c){return c.id===id;});
  if(!selected)return;
  var isRead=Number(selected.unreadForAdmin||0)>0;
  api("/admin/conversations/"+encodeURIComponent(id)+"/read-state",{
    method:"PATCH",
    body:JSON.stringify({isRead:isRead})
  }).then(function(data){
    var current=conversations.find(function(c){return c.id===id;});
    if(current)current.unreadForAdmin=data.unreadForAdmin;
    if(!isRead&&activeId===id)clearSelection();
    else renderList();
  }).catch(handleError);
}
menu.addEventListener("click",function(e){
  var actionButton=e.target.closest("button[data-action]");
  if(!actionButton||actionButton.disabled||!menuConversationId)return;
  e.preventDefault();
  e.stopPropagation();
  var id=menuConversationId;
  var action=actionButton.getAttribute("data-action");
  var trigger=menuTrigger;
  closeConversationMenu(false);
  if(action==="read-state")setConversationReadState(id);
  else if(action==="pin")togglePinnedConversation(id);
  else if(action==="delete")showDeleteConfirmation(id,trigger);
});
document.addEventListener("click",function(e){
  if(menu&&!hasClass(menu,"hidden")&&!menu.contains(e.target)&&!(e.target.closest&&e.target.closest(".item-menu-trigger")))closeConversationMenu(false);
});
menu.addEventListener("keydown",function(e){
  if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;
  var actions=Array.prototype.slice.call(menu.querySelectorAll("button:not(:disabled)"));
  if(!actions.length)return;
  e.preventDefault();
  var index=actions.indexOf(document.activeElement);
  var next=e.key==="ArrowDown"?(index+1)%actions.length:(index<=0?actions.length-1:index-1);
  actions[next].focus();
});
function renderList(){
  var q=document.getElementById("search").value.trim().toLowerCase();
  var items=conversations.filter(function(c){var searchable=[c.customerId,c.customerName,c.customerEmail,c.customerUsername,c.customerLanguage,c.lastMessagePreview].filter(Boolean).join(" ").toLowerCase();var matchesQuery=!q||searchable.indexOf(q)>=0;var matchesUnread=!unreadOnly||Number(c.unreadForAdmin||0)>0;var matchesOnline=!onlineOnly||c.customerOnline===true;var matchesLanguage=languageFilter==="all"||(c.customerLanguage||"en")===languageFilter;return matchesQuery&&matchesUnread&&matchesOnline&&matchesLanguage;});
  items.sort(function(a,b){var ai=pinnedIds.indexOf(a.id),bi=pinnedIds.indexOf(b.id);if(ai!==-1&&bi!==-1)return ai-bi;if(ai!==-1)return -1;if(bi!==-1)return 1;return 0;});
  var countLabel=items.length+" "+(items.length===1?"conversation":"conversations");if(pinnedIds.length)countLabel+=" · "+pinnedIds.length+"/5 pinned";document.getElementById("list-count").textContent=countLabel;
  var preserveId=menu&&!hasClass(menu,"hidden")?menuConversationId:"";if(preserveId)closeConversationMenu(false);
  if(!items.length){var hasActiveFilters=!!q||unreadOnly||onlineOnly||languageFilter!=="all";var title=hasActiveFilters?"No matching conversations":(filter==="open"?"No open conversations":(filter==="closed"?"No closed conversations":"No conversations yet"));var description=hasActiveFilters?"Try a different search term or adjust your inbox filters.":(filter==="all"?"New customer conversations will appear here when customers contact your support team.":"There are currently no conversations in this view.");var icon=hasActiveFilters?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 4.2 4.2"></path></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5h6l2 2h9v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z"></path></svg>';list.innerHTML='<div class="inbox-empty-state"><div class="inbox-empty-icon">'+icon+'</div><strong>'+title+'</strong><p>'+description+'</p></div>';return;}
  list.innerHTML="";
  items.forEach(function(c){
    var unreadCount=Number(c.unreadForAdmin||0);var item=document.createElement("div");item.className="item"+(c.id===activeId?" active":"")+(unreadCount>0?" has-unread":"");item.setAttribute("data-conversation-id",c.id);
    var main=document.createElement("button");main.type="button";main.className="item-main";main.setAttribute("data-conversation-id",c.id);main.setAttribute("aria-pressed",String(c.id===activeId));if(c.id===activeId)main.setAttribute("aria-current","true");
    var avatar=document.createElement("span");avatar.className="item-avatar";avatar.textContent=customerInitials(c.customerName);avatar.setAttribute("aria-hidden","true");
    var content=document.createElement("span");content.className="item-content";var row=document.createElement("span");row.className="item-row";var name=document.createElement("span");name.className="item-name";
    if(c.customerOnline){var onlineDot=document.createElement("span");onlineDot.className="customer-online-dot";onlineDot.title="Customer online";onlineDot.setAttribute("aria-label","Customer online");name.appendChild(onlineDot);}
    var customerName=document.createElement("span");customerName.className="customer-name";customerName.textContent=c.customerName||"Unknown customer";name.appendChild(customerName);
    if(isPinned(c.id)){var pin=document.createElement("span");pin.className="pin-indicator";pin.textContent="PINNED";name.appendChild(pin);}
    if(c.status==="closed"){var closed=document.createElement("span");closed.className="item-closed-label";closed.textContent="Closed";name.appendChild(closed);}
    var time=document.createElement("span");time.className="item-time";time.textContent=formatListTime(c.lastMessageAt);row.append(name,time);
     var second=document.createElement("span");second.className="item-row item-preview-row";if(c.customerUsername){var handle=document.createElement("span");handle.className="item-handle";handle.textContent="@"+String(c.customerUsername).replace(/^@/,"");second.appendChild(handle);}var preview=document.createElement("span");preview.className="item-preview";preview.textContent=c.lastMessagePreview||"No messages yet";second.appendChild(preview);
    if(unreadCount>0){var unread=document.createElement("span");unread.className="unread";unread.textContent=unreadCount>99?"99+":String(unreadCount);unread.setAttribute("aria-label",unreadCount+" unread messages");second.appendChild(unread);}
    content.append(row,second);main.append(avatar,content);main.addEventListener("click",function(){closeConversationMenu(false);openConversation(c.id);});
    var trigger=document.createElement("button");trigger.type="button";trigger.className="item-menu-trigger";trigger.textContent="⋮";trigger.setAttribute("aria-label","Actions for "+(c.customerName||"customer"));trigger.setAttribute("aria-haspopup","menu");trigger.setAttribute("aria-expanded","false");trigger.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();openConversationMenu(c.id,trigger,true);});
    item.append(main,trigger);list.appendChild(item);
  });
  if(preserveId){var rows=list.querySelectorAll(".item");for(var i=0;i<rows.length;i++){if(rows[i].getAttribute("data-conversation-id")===preserveId){var trigger=rows[i].querySelector(".item-menu-trigger");if(trigger)openConversationMenu(preserveId,trigger,false);break;}}}
}
function renderOwnerOverview(stats,items){
  ["all","unread","open","online","closed"].forEach(function(key){var node=document.getElementById("overview-stat-"+key);if(node)node.textContent=stats&&stats[key]!==undefined?String(stats[key]):"—";});
  var updated=document.getElementById("owner-overview-updated");if(updated)updated.textContent="Updated "+new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
  var activity=document.getElementById("overview-recent-activity");if(!activity)return;activity.innerHTML="";
  var recent=(Array.isArray(items)?items:[]).slice().sort(function(a,b){return (Date.parse(b.lastMessageAt||"")||0)-(Date.parse(a.lastMessageAt||"")||0);}).slice(0,5);
  if(!recent.length){var empty=document.createElement("div");empty.className="owner-overview-empty";empty.textContent="No customer conversations yet. New messages will appear here.";activity.appendChild(empty);return;}
  recent.forEach(function(c){
    var row=document.createElement("button");row.type="button";row.className="owner-overview-activity-row";row.setAttribute("data-overview-conversation-id",String(c.id||""));
    var avatar=document.createElement("span");avatar.className="owner-overview-avatar";avatar.textContent=customerInitials(c.customerName);
    var copy=document.createElement("span");copy.className="owner-overview-activity-copy";
    var top=document.createElement("span");top.className="owner-overview-activity-top";
    var name=document.createElement("strong");name.textContent=c.customerName||"Unknown customer";
    var when=document.createElement("time");when.textContent=formatListTime(c.lastMessageAt);top.append(name,when);
    var preview=document.createElement("span");preview.className="owner-overview-activity-preview";preview.textContent=c.lastMessagePreview||"No messages yet";copy.append(top,preview);
    var state=document.createElement("span");state.className="owner-overview-state"+(c.status==="closed"?" is-closed":"");state.textContent=c.status==="closed"?"Closed":"Open";
    row.append(avatar,copy,state);if(!c.id)row.disabled=true;activity.appendChild(row);
  });
}
function loadList(){return api("/admin/conversations?status="+encodeURIComponent(filter)+"&limit=100").then(function(d){conversations=d.conversations||[];renderList();document.getElementById("connection").textContent="Secure session";return api("/admin/conversations?status=all&limit=100");}).then(function(d){var all=d.conversations||[];if(all.length<100){var validIds=all.map(function(c){return c.id;});var cleaned=pinnedIds.filter(function(id){return validIds.indexOf(id)!==-1;});if(cleaned.length!==pinnedIds.length){pinnedIds=cleaned;savePinnedIds();renderList();}}var stats=d.stats||{all:all.length,open:all.filter(function(c){return c.status==="open";}).length,closed:all.filter(function(c){return c.status==="closed";}).length,unread:all.reduce(function(total,c){return total+Number(c.unreadForAdmin||0);},0),online:all.filter(function(c){return c.customerOnline===true;}).length};document.getElementById("stat-all").textContent=stats.all;document.getElementById("stat-open").textContent=stats.open;document.getElementById("stat-closed").textContent=stats.closed;document.getElementById("stat-unread").textContent=stats.unread;document.getElementById("stat-online").textContent=stats.online;renderOwnerOverview(stats,all);hideNotice(notice);}).catch(handleError);}
function renderMessages(items,forceBottom,hasFirstMessage){items=Array.isArray(items)?items:[];var signature=JSON.stringify(items.map(function(m){return [m.id||m._id||"",m.senderType||"",m.senderName||"",m.body||"",m.createdAt||"",m.seenAt||""];}));var sameConversation=lastRenderedMessageConversationId===activeId;if(!forceBottom&&sameConversation&&signature===lastRenderedMessageSignature)return;var previousTop=messages.scrollTop;var remaining=messages.scrollHeight-messages.scrollTop-messages.clientHeight;var wasAtBottom=remaining<=24;messages.innerHTML="";if(!items.length){messages.innerHTML=conversationStateMarkup("empty",hasFirstMessage);messages.scrollTop=0;}else{items.forEach(function(m){var bubble=document.createElement("div");bubble.className="bubble"+(m.senderType==="admin"?" admin":"");var sender=document.createElement("div");sender.className="sender";sender.textContent=m.senderName;var body=document.createElement("div");body.className="body";body.textContent=m.body;var time=document.createElement("div");time.className="time";time.textContent=formatTime(m.createdAt);if(m.senderType==="admin"&&m.seenAt){var receipt=document.createElement("span");receipt.className="seen-receipt";receipt.textContent="✓✓ Seen";receipt.title="Customer has seen this message";time.appendChild(receipt);}bubble.append(sender,body,time);messages.appendChild(bubble);});if(forceBottom||!sameConversation||wasAtBottom)messages.scrollTop=messages.scrollHeight;else messages.scrollTop=Math.min(previousTop,Math.max(0,messages.scrollHeight-messages.clientHeight));}lastRenderedMessageSignature=signature;lastRenderedMessageConversationId=activeId;}
function updateConversationHeader(conversation,hasFirstMessage){customer.textContent=conversation.customerName||"Unknown customer";customerAvatar.textContent=customerInitials(conversation.customerName);customerMeta.textContent="";var closed=conversation.status==="closed";chatStatus.textContent=closed?"Closed":(hasFirstMessage?"Open":"Awaiting customer");chatStatus.className="chat-status-pill "+(closed?"is-closed":(hasFirstMessage?"is-open":"is-waiting"));}function openConversation(id,silent){
  var conversationChanged=activeId!==id;activeId=id;var requestId=++messageRequestSeq;sessionStorage.setItem(ACTIVE_CONVERSATION_KEY,id);
  if(conversationChanged){if(dashboard)dashboard.classList.add("conversation-open");var summary=conversations.find(function(c){return c.id===id;});customer.textContent=summary&&summary.customerName?summary.customerName:"Loading conversation…";customerAvatar.textContent=customerInitials(summary&&summary.customerName);customerMeta.textContent="Loading customer details…";chatStatus.textContent="Loading";chatStatus.className="chat-status-pill is-loading";messages.innerHTML=conversationStateMarkup("loading");reply.value="";reply.disabled=true;send.disabled=true;reply.placeholder="Loading conversation…";if(deleteButton)deleteButton.classList.add("hidden");renderList();}
  return api("/admin/conversations/"+encodeURIComponent(id)+"/messages?markRead=1").then(function(d){if(activeId!==id||requestId!==messageRequestSeq)return;if(dashboard)dashboard.classList.add("conversation-open");activeStatus=d.conversation.status;activeConversationData=d.conversation;var hasFirstMessage=!!d.conversation.firstMessageAt;updateConversationHeader(d.conversation,hasFirstMessage);if(typeof refreshConversationExtras==="function")refreshConversationExtras(d.conversation);renderMessages(d.messages||[],conversationChanged,hasFirstMessage);var canReply=activeStatus==="open"&&hasFirstMessage;reply.disabled=!canReply;send.disabled=!canReply;reply.placeholder=canReply?"Write a reply…":"Waiting for the customer’s first message…";if(deleteButton)deleteButton.classList.remove("hidden");if(!silent){renderList();hideNotice(notice);}}).catch(function(err){if(requestId!==messageRequestSeq||activeId!==id)return;if(err.status===404){clearSelection();showNotice(notice,"This conversation is no longer available. It may have expired or been deleted.",false);return;}handleError(err);});
}
replyForm.addEventListener("submit",function(e){e.preventDefault();var text=reply.value.trim();if(!text||!activeId||activeStatus!=="open")return;send.disabled=true;api("/admin/conversations/"+encodeURIComponent(activeId)+"/messages",{method:"POST",body:JSON.stringify({message:text})}).then(function(){reply.value="";return openConversation(activeId);}).catch(handleError).finally(function(){send.disabled=activeStatus!=="open";});});
reply.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!e.defaultPrevented){e.preventDefault();if(!send.disabled&&reply.value.trim())replyForm.requestSubmit(send);}});
mobileBack.addEventListener("click",function(){var previousId=activeId;clearSelection();var items=list.querySelectorAll(".item-main");for(var i=0;i<items.length;i++){if(items[i].getAttribute("data-conversation-id")===previousId){items[i].focus();return;}}if(items[0])items[0].focus();});
function clearSelection(){messageRequestSeq++;activeConversationData=null;activeId="";lastRenderedMessageSignature="";lastRenderedMessageConversationId="";sessionStorage.removeItem(ACTIVE_CONVERSATION_KEY);activeStatus="open";if(dashboard)dashboard.classList.remove("conversation-open");customer.textContent="Select a conversation";customerAvatar.textContent="—";customerMeta.textContent="Select a customer from the inbox to view conversation details.";chatStatus.textContent="";chatStatus.className="chat-status-pill hidden";messages.innerHTML=conversationStateMarkup("unselected");messages.scrollTop=0;reply.value="";reply.disabled=true;send.disabled=true;reply.placeholder="Write a reply…";if(deleteButton)deleteButton.classList.add("hidden");renderList();}
function showDeleteConfirmation(id,returnFocus){
  id=id||activeId;
  if(!id||deletePending||!deleteModal)return;
  var selected=conversations.find(function(c){return c.id===id;});
  deleteTargetId=id;
  deleteReturnFocus=returnFocus||deleteButton;
  deleteCustomerName.textContent=selected?selected.customerName:(activeId===id?customer.textContent:"this customer");
  deleteModal.classList.remove("hidden");
  deleteCancel.focus();
}
function hideDeleteConfirmation(){
  if(deletePending||!deleteModal)return;
  deleteModal.classList.add("hidden");
  deleteTargetId="";
  var target=deleteReturnFocus;
  deleteReturnFocus=null;
  if(target&&document.contains(target))target.focus();
  else if(deleteButton&&!hasClass(deleteButton,"hidden"))deleteButton.focus();
}
deleteButton.addEventListener("click",function(){showDeleteConfirmation(activeId,deleteButton);});
deleteCancel.addEventListener("click",hideDeleteConfirmation);
deleteModal.addEventListener("click",function(e){if(e.target===deleteModal)hideDeleteConfirmation();});
function dispatchOwnerEscape(phase){
  var ownerEscapeEvent=new CustomEvent("cm-support-dashboard-escape",{detail:{phase:phase},cancelable:true});
  document.dispatchEvent(ownerEscapeEvent);
  return ownerEscapeEvent.defaultPrevented;
}
function onKeyDown(e){
  if(e.isComposing)return;

  // Ctrl/Cmd+Enter submits the form currently being worked in, regardless
  // of which dashboard page or composer is focused.
  if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.defaultPrevented){
    var target=e.target;
    var activeForm=target&&(target.form||(target.closest&&target.closest("form")));
    if(activeForm&&(dashboard.contains(activeForm)||(teamChatOverlay&&teamChatOverlay.contains(activeForm)))){
      e.preventDefault();
      if(typeof activeForm.requestSubmit==="function")activeForm.requestSubmit();
      else{
        var submitControl=activeForm.querySelector('button[type="submit"],input[type="submit"]');
        if(submitControl)submitControl.click();
      }
      return;
    }
  }

  // Arrow navigation for keyboard users in dashboard lists and navigation.
  if((e.key==="ArrowDown"||e.key==="ArrowUp")&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    var arrowTarget=e.target;
    if(arrowTarget&&!/^(INPUT|TEXTAREA|SELECT)$/.test(arrowTarget.tagName)){
      var listRoot=arrowTarget.closest&&arrowTarget.closest("#list,.owner-agent-thread-list,#team-chat-threads,#support-owner-nav,.owner-admin-table-wrap");
      if(listRoot){
        var selector=listRoot.id==="list"?".item-main":
          (listRoot.classList.contains("owner-agent-thread-list")?".owner-agent-thread":
          (listRoot.id==="team-chat-threads"?".team-chat-thread":
          (listRoot.id==="support-owner-nav"?"[data-owner-page]":"button:not(:disabled)")));
        var choices=Array.prototype.filter.call(listRoot.querySelectorAll(selector),function(node){
          return !node.disabled&&!node.hidden&&node.getClientRects().length>0;
        });
        if(choices.length){
          e.preventDefault();
          var currentIndex=choices.indexOf(document.activeElement);
          var nextIndex=e.key==="ArrowDown"
            ?(currentIndex<0?0:(currentIndex+1)%choices.length)
            :(currentIndex<0?choices.length-1:(currentIndex-1+choices.length)%choices.length);
          choices[nextIndex].focus();
          return;
        }
      }
    }
  }

  var escapePressed=e.key==="Escape"||e.key==="Esc"||e.code==="Escape";
  if(!escapePressed)return;
  e.preventDefault();

  if(deleteModal&&!hasClass(deleteModal,"hidden")){hideDeleteConfirmation();return;}
  if(chatMorePanel&&!hasClass(chatMorePanel,"hidden")){
    chatMorePanel.classList.add("hidden");
    if(chatMoreTrigger){chatMoreTrigger.setAttribute("aria-expanded","false");chatMoreTrigger.focus();}
    return;
  }
  if(menu&&!hasClass(menu,"hidden")){closeConversationMenu(true);return;}

  var openDialogs=document.querySelectorAll("dialog[open], [role=\"dialog\"]:not(.team-chat-window), [aria-modal=\"true\"]:not(#support-team-chat-overlay), .support-modal:not(.hidden), .modal-backdrop:not(.hidden)");
  for(var dialogIndex=0;dialogIndex<openDialogs.length;dialogIndex++){
    var openDialog=openDialogs[dialogIndex];
    if(openDialog.closest(".hidden")||openDialog.closest("#support-team-chat-overlay"))continue;
    if(window.getComputedStyle(openDialog).display==="none"||window.getComputedStyle(openDialog).visibility==="hidden")continue;
    var close=openDialog.querySelector("[data-modal-close], [data-admin-modal-close], #extra-activity-close, [aria-label=\"Close\"], .modal-close, .close-button, button.quiet, .support-tool-btn");
    if(openDialog.tagName==="DIALOG"&&typeof openDialog.close==="function"){openDialog.close();return;}
    if(close){close.click();return;}
  }

  if(dispatchOwnerEscape("overlay"))return;
  if(window.__cmOperationsDeskCloseMobileNav&&window.__cmOperationsDeskCloseMobileNav()){e.preventDefault();return;}
  if(quickPanelOpen){setQuickRepliesPanel(false,true);return;}

  // Escape clears a search filter before leaving a selected thread.
  var customerSearch=document.getElementById("search");
  if(customerSearch&&document.activeElement===customerSearch&&customerSearch.value){
    customerSearch.value="";
    updateSearchClear();
    renderList();
    customerSearch.focus();
    return;
  }
  if(dispatchOwnerEscape("search"))return;

  // Dismiss the Customer Panel before Escape leaves the selected conversation.
  if(activeId&&toolsSidebar&&!hasClass(toolsSidebar,"hidden")){
    e.preventDefault();
    customerPanelManualState=false;
    applyDetailsDrawerState();
    if(customerPanelToggle&&!customerPanelToggle.hidden)customerPanelToggle.focus();
    return;
  }
  if(dispatchOwnerEscape("thread"))return;

  if(!teamChatOverlay.classList.contains("hidden")){
    var teamClose=teamChatOverlay.querySelector("#team-chat-close, [data-team-chat-close], [aria-label=\"Close\"]");
    if(teamClose){teamClose.click();return;}
    if(teamSelectedAgentId!==null){teamClearSelectedThread(true);return;}
  }

  if(activeId||dashboard.classList.contains("conversation-open")){
    var focused=document.activeElement;
    if(focused&&typeof focused.blur==="function"&&(focused===reply||/^(INPUT|TEXTAREA|SELECT)$/.test(focused.tagName)||focused.isContentEditable))focused.blur();
    var previousId=activeId;
    clearSelection();
    var items=list.querySelectorAll(".item-main");
    var focusTarget=null;
    for(var i=0;i<items.length;i++){
      if(previousId&&items[i].getAttribute("data-conversation-id")===previousId&&items[i].getClientRects().length){
        focusTarget=items[i];
        break;
      }
    }
    if(!focusTarget){
      for(var visibleIndex=0;visibleIndex<items.length;visibleIndex++){
        if(items[visibleIndex].getClientRects().length){focusTarget=items[visibleIndex];break;}
      }
    }
    if(focusTarget)focusTarget.focus();
    return;
  }

  var activeElement=document.activeElement;
  if(activeElement&&typeof activeElement.blur==="function"&&dashboard.contains(activeElement)&&/^(INPUT|TEXTAREA|SELECT)$/.test(activeElement.tagName))activeElement.blur();
}
// Keep one capture-phase keyboard handler and restore it after a BFCache page return.
var dashboardKeyHandlerProperty="__cmSupportDashboardKeydownHandler";
function bindDashboardKeyHandler(){
  var previousHandler=window[dashboardKeyHandlerProperty];
  if(previousHandler===onKeyDown)return;
  if(typeof previousHandler==="function")window.removeEventListener("keydown",previousHandler,true);
  window[dashboardKeyHandlerProperty]=onKeyDown;
  window.addEventListener("keydown",onKeyDown,true);
}
function unbindDashboardKeyHandler(){
  if(window[dashboardKeyHandlerProperty]!==onKeyDown)return;
  window.removeEventListener("keydown",onKeyDown,true);
  window[dashboardKeyHandlerProperty]=null;
}
bindDashboardKeyHandler();
window.addEventListener("pageshow",bindDashboardKeyHandler);
window.addEventListener("pagehide",unbindDashboardKeyHandler);
deleteConfirm.addEventListener("click",function(){
  if(!deleteTargetId||deletePending)return;
  var id=deleteTargetId;
  var deletingActive=activeId===id;
  deletePending=true;
  deleteConfirm.disabled=true;
  deleteCancel.disabled=true;
  deleteConfirm.textContent="Deleting…";
  if(deletingActive){deleteButton.disabled=true;send.disabled=true;}
  api("/admin/conversations/"+encodeURIComponent(id),{method:"DELETE"})
    .then(function(result){
      deleteModal.classList.add("hidden");
      deleteTargetId="";
      deleteReturnFocus=null;
      pinnedIds=pinnedIds.filter(function(pinnedId){return pinnedId!==id;});
      savePinnedIds();
      if(activeId===id)clearSelection();
      return loadList().then(function(){
        var count=result.deletedMessages||0;
        showNotice(notice,"Conversation and "+count+" message"+(count===1?"":"s")+" were permanently deleted.",false);
      });
    })
    .catch(function(err){
      deleteModal.classList.add("hidden");
      deleteTargetId="";
      deleteReturnFocus=null;
      handleError(err);
    })
    .finally(function(){
      deletePending=false;
      deleteConfirm.disabled=false;
      deleteCancel.disabled=false;
      deleteConfirm.textContent="Delete permanently";
      if(deletingActive){deleteButton.disabled=false;}
    });
});
function handleError(err){if(err.status===401){showNotice(notice,"Your session could not be validated for this action. Your workspace is unchanged; sign out and sign in again only if the problem continues.",true);console.warn("[CM Mall Admin API] HTTP 401:",err.responseBody||err.message);return;}if(err.status===403){showNotice(notice,"Access denied: "+(err.message||"You do not have permission to perform this action."),true);console.warn("[CM Mall Admin API] HTTP 403:",err.responseBody||err.message);return;}showNotice(notice,err.message,true);}
if(token){var resumeId=sessionStorage.getItem(ACTIVE_CONVERSATION_KEY)||"";api("/admin/me").then(function(d){currentAdminUser=d.user||null;document.dispatchEvent(new Event("support-admin-authenticated"));enter(resumeId);}).catch(function(err){leave(true);showNotice(loginNotice,err.message||"Your admin session has expired. Please sign in again.",true);});}

/* CM Mall support productivity tools */
(function(){
  var style=document.createElement("style");
  style.id="cm-support-tools-style";
  style.textContent=`
  .support-tool-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px}
  .support-tool-row select,.support-tool-row input{border:1px solid var(--line,#dce5ef);border-radius:9px;background:var(--surface,#fff);color:var(--ink,#17283f);padding:9px 10px;font:inherit;font-size:11px;min-width:0}
  .support-tool-row select{max-width:220px}.support-tool-btn{border:1px solid #dce5ef;border-radius:9px;background:#fff;color:#425873;padding:9px 11px;font-size:10px;font-weight:750}
  .support-tool-btn:hover{background:#edf4ff;border-color:#bfd1f0;color:#214fb6}
  .support-health{display:inline-flex;align-items:center;gap:6px;padding:7px 10px;border:1px solid #dce8e2;border-radius:99px;background:#f0faf5;color:#16794a;font-size:10px;font-weight:750}
  .support-health:before{content:"";width:7px;height:7px;border-radius:50%;background:#16a36a}.support-health.degraded{background:#fff5e9;border-color:#f0ddc2;color:#a16207}.support-health.degraded:before{background:#d98a22}
  .support-profile{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:12px 18px;background:#fff;border-bottom:1px solid var(--line,#e4eaf2)}
  .support-profile div{min-width:0}.support-profile span{display:block;color:#8492a5;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.45px}.support-profile strong{display:block;margin-top:4px;color:#2a405b;font-size:11px;overflow-wrap:anywhere}
  .support-quick-replies{display:flex;gap:9px;flex-direction:column;align-items:stretch;padding:12px 13px 18px;background:#fff}
  .support-quick-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#314760;font-size:11px;font-weight:800}
  .support-quick-heading span:last-child{color:#8492a5;font-size:9px;font-weight:700;font-variant-numeric:tabular-nums}
  .support-quick-replies select,.support-quick-replies input{display:block;width:100%;min-width:0;min-height:38px;border:1px solid #dce5f0;border-radius:9px;padding:8px 10px;background:#fff;color:#425873;font-size:10px;outline:none}
  .support-quick-replies select:focus,.support-quick-replies input:focus{border-color:#7da2ef;box-shadow:0 0 0 3px rgba(48,104,224,.1)}
  .support-quick-replies input::placeholder{color:#8998aa}
  .support-quick-actions{display:grid;grid-template-columns:1fr 1fr;gap:7px}
  .support-quick-actions .support-tool-btn{min-width:0;padding:8px 6px}
  .support-quick-actions .support-tool-btn:disabled{opacity:.52;cursor:not-allowed}
  .support-quick-editor{display:flex;flex-direction:column;gap:7px;padding-top:8px;border-top:1px solid #edf1f6}
  .support-quick-editor-footer{display:flex;align-items:center;justify-content:space-between;gap:6px}
  .support-quick-editor-footer>span{color:#8492a5;font-size:9px;font-variant-numeric:tabular-nums}
  .support-quick-editor-footer>div{display:flex;gap:6px}
  .support-quick-editor-footer .support-tool-btn{padding:7px 9px}
  .support-quick-hint{margin:0;color:#8492a5;font-size:9px;line-height:1.5}

  .support-toast{position:fixed;right:22px;bottom:22px;z-index:1200;max-width:min(380px,calc(100vw - 32px));padding:13px 16px;border:1px solid #cbdcf7;border-radius:12px;background:#fff;color:#1e3d69;box-shadow:0 12px 35px rgba(20,42,73,.18);font-size:12px;line-height:1.5}
  .support-toast.is-top-notice{top:18px;right:22px;bottom:auto;display:flex;align-items:center;gap:13px;min-height:78px;padding:15px 19px 15px 15px;border:1px solid #b9c9df;border-left:5px solid #356ed1;border-radius:15px;background:linear-gradient(135deg,#fff 0%,#f5f8ff 100%);color:#183454;box-shadow:0 18px 48px rgba(17,39,72,.24),0 3px 10px rgba(17,39,72,.1);transform:translateY(-22px) scale(.985);opacity:0;transition:transform .32s cubic-bezier(.2,.8,.2,1),opacity .32s ease}
  .support-toast.is-top-notice.is-visible{transform:translateY(0) scale(1);opacity:1}
  .support-toast.is-top-notice.is-success{border-left-color:#16845b;background:linear-gradient(135deg,#fff 0%,#f0fbf5 100%)}
  .support-toast.is-top-notice.is-warning{border-left-color:#c27a16;background:linear-gradient(135deg,#fff 0%,#fff8eb 100%)}
  .support-toast-icon{display:grid;place-items:center;flex:0 0 42px;width:42px;height:42px;border:1px solid #d5e2f7;border-radius:13px;background:#eaf1ff;color:#245bb1;font-size:21px;font-weight:850;line-height:1}
  .support-toast.is-success .support-toast-icon{border-color:#c8ead7;background:#e5f7ec;color:#14764f}
  .support-toast.is-warning .support-toast-icon{border-color:#f0dfbd;background:#fff0d3;color:#98600d}
  .support-toast-copy{display:flex;flex:1;flex-direction:column;gap:4px;min-width:0}
  .support-toast-title{color:#49617f;font-size:9px;font-weight:850;letter-spacing:1px;line-height:1.2}
  .support-toast-message{color:#183454;font-size:13px;font-weight:700;line-height:1.45;overflow-wrap:anywhere}
  .support-toast.is-top-notice.is-message{border-left-color:#356ed1;background:linear-gradient(135deg,#fff 0%,#f5f8ff 100%)}
  .support-toast.is-message .support-toast-icon{border-color:#d5e2f7;background:#eaf1ff;color:#245bb1}
  .support-toast.is-message .support-toast-title{color:#3564a6}
  .support-toast-icon svg{display:block;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  :root[data-theme="dark"] .support-toast.is-top-notice{border-color:#405674;border-left-color:#79a6ff;background:linear-gradient(135deg,#1c2c42 0%,#17263a 100%);color:#f0f5fc;box-shadow:0 18px 48px rgba(0,0,0,.48),0 3px 10px rgba(0,0,0,.24)}
  :root[data-theme="dark"] .support-toast.is-top-notice.is-success{border-left-color:#55c18d;background:linear-gradient(135deg,#1b342d 0%,#172b29 100%)}
  :root[data-theme="dark"] .support-toast.is-top-notice.is-warning{border-left-color:#e3ad53;background:linear-gradient(135deg,#3a3020 0%,#2d281f 100%)}
  :root[data-theme="dark"] .support-toast-icon{border-color:#3d5b85;background:#243c5e;color:#b9d0ff}
  :root[data-theme="dark"] .support-toast.is-success .support-toast-icon{border-color:#32694f;background:#214936;color:#8fe0b6}
  :root[data-theme="dark"] .support-toast.is-warning .support-toast-icon{border-color:#705a33;background:#49381f;color:#f1c779}
  :root[data-theme="dark"] .support-toast-title{color:#a8bdd8}
  :root[data-theme="dark"] .support-toast-message{color:#f0f5fc}
  :root[data-theme="dark"] .support-toast.is-top-notice.is-message{border-left-color:#79a6ff;background:linear-gradient(135deg,#1c2c42 0%,#17263a 100%)}
  :root[data-theme="dark"] .support-toast.is-message .support-toast-icon{border-color:#3d5b85;background:#243c5e;color:#b9d0ff}
  :root[data-theme="dark"] .support-toast.is-message .support-toast-title{color:#a8c5f1}
  @media(max-width:480px){.support-toast.is-top-notice{top:12px;right:12px;left:12px;max-width:none;min-height:72px;padding:13px;gap:11px}.support-toast-icon{flex-basis:38px;width:38px;height:38px;border-radius:11px}.support-toast-message{font-size:12px}}
  .support-modal{position:fixed;inset:0;z-index:1100;display:grid;place-items:center;padding:20px;background:rgba(11,27,47,.55)}.support-modal-card{width:min(650px,100%);max-height:80vh;overflow:auto;padding:22px;border-radius:16px;background:#fff;color:#263c55;box-shadow:0 25px 80px rgba(0,0,0,.25)}.support-modal-card h2{margin:0 0 14px;font-size:17px}.support-activity-row{padding:10px 0;border-bottom:1px solid #edf1f6;font-size:11px}.support-activity-row small{display:block;margin-top:4px;color:#8492a5;font-size:9px}
  :root[data-theme="dark"] .support-profile,:root[data-theme="dark"] .support-quick-replies{background:#151f2e;border-color:#29384c}
  :root[data-theme="dark"] .support-quick-heading{color:#dce7f5}
  :root[data-theme="dark"] .support-quick-heading span:last-child,:root[data-theme="dark"] .support-quick-editor-footer>span,:root[data-theme="dark"] .support-quick-hint{color:#899bb2}
  :root[data-theme="dark"] .support-quick-replies select,:root[data-theme="dark"] .support-quick-replies input{background:#101a29;border-color:#35465d;color:#e7eef8}
  :root[data-theme="dark"] .support-quick-replies select:focus,:root[data-theme="dark"] .support-quick-replies input:focus{border-color:#7199ec;box-shadow:0 0 0 3px rgba(77,126,226,.18)}
  :root[data-theme="dark"] .support-quick-replies input::placeholder{color:#8192aa}
  :root[data-theme="dark"] .support-quick-editor{border-top-color:#29384c}

  :root[data-theme="dark"] .support-profile strong{color:#dce7f5}
  :root[data-theme="dark"] .support-tool-btn,:root[data-theme="dark"] .support-tool-row select,:root[data-theme="dark"] .support-tool-row input,:root[data-theme="dark"] .support-quick-replies select{background:#101a29;border-color:#35465d;color:#e7eef8}
  :root[data-theme="dark"] .support-toast,:root[data-theme="dark"] .support-modal-card{background:#151f2e;border-color:#35465d;color:#e7eef8}
  @media(max-width:800px){.support-profile{grid-template-columns:repeat(2,minmax(0,1fr));padding:10px 13px}.support-quick-replies{padding:8px 10px 0}.support-health{font-size:9px}}
  `;
  style.textContent += `
  @media(min-width:801px){
    .workspace{grid-template-columns:320px minmax(0,1fr) 310px!important}
    .support-tools-sidebar{display:flex;flex-direction:column;min-width:0;max-height:calc(100vh - 205px);overflow:auto;border-left:1px solid #e7edf4;background:#fbfcfe}
    .support-tools-sidebar>.support-sidebar-heading{position:sticky;top:0;z-index:2;padding:18px 16px;border-bottom:1px solid #e7edf4;background:#fbfcfe;color:#314760;font-size:12px;font-weight:800;letter-spacing:.15px}
    .support-tools-sidebar .support-quick-replies{display:flex;flex-direction:column;align-items:stretch;padding:15px 13px 18px;background:transparent}
    .support-tools-sidebar .support-quick-replies select{width:100%;min-height:38px;flex:none}
    .support-tools-sidebar .support-quick-replies button{width:100%;min-height:36px}
    .support-tools-sidebar .support-quick-replies input{width:100%;max-width:none!important;min-height:36px;flex:none!important}
    :root[data-theme="dark"] .support-tools-sidebar{background:#101a29;border-left-color:#29384c}
    :root[data-theme="dark"] .support-tools-sidebar>.support-sidebar-heading{background:#101a29;border-bottom-color:#29384c;color:#dce7f5}
    :root[data-theme="dark"] .support-tools-sidebar .support-quick-replies{background:transparent}
  }
  @media(max-width:800px){
    .support-tools-sidebar{display:flex;flex-direction:column;border-top:1px solid #e7edf4;background:#fbfcfe}
    .support-tools-sidebar>.support-sidebar-heading{padding:12px 13px;border-bottom:1px solid #e7edf4;font-size:11px;font-weight:800}
    .support-tools-sidebar .support-quick-replies{display:flex;flex-wrap:wrap;align-items:center;padding:10px}
    .support-tools-sidebar .support-quick-replies select{flex:1 1 100%}
    .support-tools-sidebar .support-quick-replies input{flex:1 1 100%!important;max-width:none!important}
  }
  `;
  style.textContent += `
  /* Keep the dashboard inside the browser viewport and scroll each panel independently. */
  #dashboard:not(.hidden){
    position:fixed;inset:0;z-index:2;display:flex;flex-direction:column;
    width:100%;max-width:1500px;height:100vh;height:100dvh;max-height:100dvh;
    min-height:0;margin:0 auto;padding:clamp(10px,1.35vw,20px);overflow:hidden;
  }
  #dashboard:not(.hidden)>.topbar,
  #dashboard:not(.hidden)>.stats{flex:0 0 auto;min-width:0}
  #dashboard:not(.hidden)>.topbar{margin-bottom:12px}
  #dashboard:not(.hidden)>.stats{margin-bottom:12px}
  #dashboard .workspace{
    display:grid;flex:1 1 0;height:auto!important;min-height:0!important;max-height:none!important;
    overflow:hidden;grid-template-columns:minmax(205px,230px) minmax(260px,1fr) minmax(195px,220px)!important;
  }
  #dashboard .inbox,#dashboard .chat,#dashboard .support-tools-sidebar{
    height:100%;min-height:0!important;max-height:none!important;overflow:hidden;
  }
  #dashboard .inbox{display:flex;flex-direction:column}
  #dashboard .inbox-head{flex:0 0 auto}
  #dashboard .list{flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior:contain}
  #dashboard .chat{display:flex;flex-direction:column}
  #dashboard .chat-head,#dashboard .support-profile,
  #dashboard .retention-notice,#dashboard .composer{flex:0 0 auto;min-width:0}
  #dashboard .messages{
    flex:1 1 0;height:auto;min-height:0;overflow-x:hidden;overflow-y:auto;
    overscroll-behavior:contain;scrollbar-gutter:stable;
  }
  #dashboard .composer{
    display:flex;position:relative;z-index:3;flex:0 0 auto;
    padding-bottom:max(12px,env(safe-area-inset-bottom));
  }
  #dashboard .composer textarea{
    width:100%;min-width:0;max-height:min(22dvh,140px);
    overflow-y:auto;resize:none;
  }
  #dashboard .support-tools-sidebar{
    display:flex;flex-direction:column;overflow-x:hidden;overflow-y:auto;
    overscroll-behavior:contain;
  }
  @media(min-width:1101px){
    #dashboard .workspace{grid-template-columns:minmax(270px,300px) minmax(360px,1fr) minmax(250px,290px)!important}
  }
  @media(max-width:1100px) and (min-width:801px){
    #dashboard:not(.hidden){padding:10px}
    #dashboard:not(.hidden)>.topbar{gap:8px;margin-bottom:9px;padding-bottom:10px}
    #dashboard:not(.hidden)>.stats{gap:7px;margin-bottom:9px}
    #dashboard .stat{padding:9px 10px}
    #dashboard .stat span{font-size:9px;line-height:1.25}
    #dashboard .stat strong{margin-top:4px;font-size:18px}
    #dashboard .top-actions{gap:5px;flex-wrap:wrap;justify-content:flex-end}
    #dashboard .top-actions button{padding:7px 8px;font-size:9px}
    #dashboard .chat-head{gap:7px;padding:11px 12px;flex-wrap:wrap}
    #dashboard .chat-identity{flex:1;min-width:0}
    #dashboard .chat-actions{gap:5px;flex-wrap:wrap;justify-content:flex-end}
  }
  @media(max-height:720px) and (min-width:801px){
    #dashboard:not(.hidden){padding:8px 12px}
    #dashboard:not(.hidden)>.topbar{margin-bottom:7px;padding-bottom:8px}
    #dashboard:not(.hidden)>.stats{margin-bottom:7px}
    #dashboard .stat{padding:7px 10px}
    #dashboard .stat strong{margin-top:2px;font-size:17px}
    #dashboard .chat-head{padding-top:9px;padding-bottom:9px}
    #dashboard .composer{padding-top:9px;padding-bottom:9px}
    #dashboard .composer textarea{min-height:40px;max-height:18dvh}
  }
  @media(max-width:800px){
    #dashboard:not(.hidden){padding:9px}
    #dashboard:not(.hidden)>.topbar{margin-bottom:9px}
    #dashboard:not(.hidden)>.stats{margin-bottom:9px}
    #dashboard .workspace{
      display:block!important;flex:1 1 0;height:auto!important;min-height:0!important;
      max-height:none!important;overflow:hidden;
    }
    #dashboard .inbox{height:100%;max-height:none;min-height:0}
    #dashboard .chat{height:100%;min-height:0}
    #dashboard .messages{flex:1 1 0;min-height:0}
    #dashboard .composer{flex:0 0 auto}
    #dashboard .support-tools-sidebar{display:none!important}
  }
`;
  style.textContent += `\n  @media(min-width:801px){#dashboard:not(.conversation-open) .workspace{grid-template-columns:320px minmax(0,1fr)!important}}\n  `;
  style.textContent += `
    #dashboard .support-profile.support-customer-card{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;margin:10px 12px 14px;padding:12px;border:1px solid #e2eaf3;border-radius:12px;background:#fff;box-shadow:0 2px 7px rgba(19,39,68,.035)}
    #dashboard .support-customer-card .support-profile-heading{grid-column:1/-1;display:block;padding:0 0 9px;border-bottom:1px solid #e8edf4;color:#314760;font-size:11px;font-weight:800;letter-spacing:.1px;text-transform:none}
    #dashboard .support-customer-card>div:not(.support-profile-heading){display:flex;flex-direction:column;gap:3px;min-width:0}
    #dashboard .support-customer-card>div>span{color:#7a8ca3;font-size:9px;font-weight:750;letter-spacing:.15px;text-transform:none}
    #dashboard .support-customer-card>div>strong{display:block;margin:0;color:#253b55;font-size:11px;font-weight:750;line-height:1.45;overflow-wrap:anywhere}
    #dashboard .support-customer-card .support-profile-identity{grid-column:1/-1;padding:8px 10px;border:1px solid #ead9b6;border-radius:8px;background:#fff8e9}
    #dashboard .support-customer-card .support-profile-identity>span{color:#886629}
    #dashboard .support-customer-card .support-profile-identity>strong{color:#74531d}
    :root[data-theme="dark"] #dashboard .support-profile.support-customer-card{border-color:#2d4058;background:#172435;box-shadow:none}
    :root[data-theme="dark"] #dashboard .support-customer-card .support-profile-heading{border-bottom-color:#29384c;color:#dce7f5}
    :root[data-theme="dark"] #dashboard .support-customer-card>div>span{color:#9aabc0}
    :root[data-theme="dark"] #dashboard .support-customer-card>div>strong{color:#e0e9f5}
    :root[data-theme="dark"] #dashboard .support-customer-card .support-profile-identity{border-color:#665438;background:#332b1d}
    :root[data-theme="dark"] #dashboard .support-customer-card .support-profile-identity>span{color:#dfc17f}
    :root[data-theme="dark"] #dashboard .support-customer-card .support-profile-identity>strong{color:#f0d99e}
    @media(max-width:480px){#dashboard .support-profile.support-customer-card{gap:8px 10px;margin:7px 8px 12px;padding:10px}#dashboard .support-customer-card>div>strong{font-size:10px}}
  `;
  document.head.appendChild(style);
  var topActions=document.querySelector(".top-actions");
  var chatActions=document.querySelector(".chat-actions");
  var chatHead=document.querySelector(".chat-head");
  var messagePane=document.getElementById("messages");
  var composer=document.getElementById("reply-form");
  if(!topActions||!chatActions||!chatHead||!messagePane||!composer)return;
  var health=document.createElement("span");health.className="support-health";health.textContent="System healthy";health.title="Backend and MongoDB status";topActions.insertBefore(health,topActions.firstChild);
  var activityButton=document.createElement("button");activityButton.type="button";activityButton.className="inbox-activity-button";activityButton.textContent="Activity";activityButton.title="Open support activity history";activityButton.setAttribute("aria-label","Open support activity history");var inboxTitle=document.querySelector(".inbox-title");if(inboxTitle)inboxTitle.appendChild(activityButton);
  var adminIdentity=document.createElement("span");adminIdentity.id="support-admin-identity";adminIdentity.className="support-admin-identity hidden";
  var adminManageButton=document.createElement("button");adminManageButton.id="support-manage-admins";adminManageButton.type="button";adminManageButton.className="quiet hidden";adminManageButton.textContent="Manage admins";adminManageButton.setAttribute("aria-label","Manage administrator accounts");
  var logoutButton=document.getElementById("logout");if(logoutButton){topActions.insertBefore(adminIdentity,logoutButton);}else{topActions.appendChild(adminIdentity);}
  var profile=document.createElement("section");profile.className="support-profile support-customer-card";profile.setAttribute("aria-label","Customer details");profile.innerHTML='<div class="support-profile-heading">Customer details</div><div class="support-profile-id-field"><span>Customer ID</span><div class="support-profile-id-value"><strong id="extra-profile-id">—</strong><button type="button" class="support-customer-id-copy" id="extra-profile-id-copy" aria-label="Copy customer ID" title="Copy customer ID"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1.5 1.5 0 0 0-1.5-1.5h-9A1.5 1.5 0 0 0 4 5v9A1.5 1.5 0 0 0 5.5 15.5H8"></path></svg></button></div></div><div><span>Customer</span><strong id="extra-profile-name">—</strong></div><div><span>Platform username</span><strong id="extra-profile-username">—</strong></div><div><span>Language</span><strong id="extra-profile-language">—</strong></div><div><span>Started</span><strong id="extra-profile-created">—</strong></div><div class="support-profile-expiry" role="timer" aria-live="off"><span>Database cleanup · conversation &amp; messages</span><strong id="extra-profile-countdown">—</strong><small id="extra-profile-expiry-note">Customer identity profile is retained separately.</small></div><div class="support-profile-identity hidden" id="extra-profile-identity"><span>Previous identity · changed</span><strong id="extra-profile-previous">—</strong></div>';
  profile.classList.add("hidden");
  var expiryStyle=document.createElement("style");
  expiryStyle.textContent=".support-profile-expiry{grid-column:1/-1;display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 10px;margin-top:2px;padding:10px 11px;border:1px solid #dbe6f5;border-radius:9px;background:#f4f8ff}.support-profile-expiry>span{color:#526780!important;font-size:9px!important;text-transform:none!important;letter-spacing:.1px!important}.support-profile-expiry>strong{margin:0!important;color:#1f4fae!important;font-size:13px!important;font-variant-numeric:tabular-nums}.support-profile-expiry>small{grid-column:1/-1;color:#6f8198;font-size:9px;line-height:1.45}:root[data-theme=\"dark\"] .support-profile-expiry{border-color:#405675;background:#1b2b40}:root[data-theme=\"dark\"] .support-profile-expiry>span{color:#b2c2d7!important}:root[data-theme=\"dark\"] .support-profile-expiry>strong{color:#c7dcff!important}:root[data-theme=\"dark\"] .support-profile-expiry>small{color:#9aabc0}";
  document.head.appendChild(expiryStyle);
   var profileIdNode=profile.querySelector("#extra-profile-id");
   var profileIdCopy=profile.querySelector("#extra-profile-id-copy");
   function fallbackCopyCustomerId(value){
     var field=document.createElement("textarea");
     field.value=value;
     field.setAttribute("readonly","");
     field.style.position="fixed";
     field.style.left="-9999px";
     field.style.opacity="0";
     document.body.appendChild(field);
     field.select();
     var copied=false;
     try{copied=document.execCommand("copy");}catch(_){}
     field.remove();
     if(copied)showToast("Customer ID copied.");
     else showToast("Could not copy the Customer ID. Please select it manually.");
   }
   if(profileIdCopy)profileIdCopy.addEventListener("click",function(){
     var value=profileIdNode?profileIdNode.textContent.trim():"";
     if(!value||value==="—"||value==="Awaiting customer refresh")return;
     if(navigator.clipboard&&typeof navigator.clipboard.writeText==="function"){
       navigator.clipboard.writeText(value).then(function(){showToast("Customer ID copied.");}).catch(function(){fallbackCopyCustomerId(value);});
     }else fallbackCopyCustomerId(value);
   });
  var assignment=document.createElement("select");assignment.className="support-assignment-select";assignment.setAttribute("aria-label","Assign conversation to Agent");assignment.style.maxWidth="170px";assignment.innerHTML='<option value="">Unassigned</option>';chatActions.insertBefore(assignment,chatActions.firstChild);
  var customerPanelToggle=document.createElement("button");customerPanelToggle.type="button";customerPanelToggle.className="chat-header-tool details-toggle";customerPanelToggle.textContent="Details";customerPanelToggle.title="Open Customer Panel";customerPanelToggle.setAttribute("aria-label","Open Customer Panel");customerPanelToggle.setAttribute("aria-controls","cm-customer-panel");customerPanelToggle.setAttribute("aria-expanded","false");customerPanelToggle.hidden=true;
  var quick=document.createElement("div");quick.className="support-quick-replies";quick.innerHTML='<div class="support-quick-heading"><span>Saved replies</span><span id="extra-quick-count">0 / 30 saved</span></div><input type="search" id="extra-quick-search" maxlength="80" placeholder="Search saved replies…" aria-label="Search saved replies"><select id="extra-quick-select" aria-label="Choose a quick reply"><option value="">Choose a saved reply…</option></select><div class="support-quick-actions"><button type="button" class="support-tool-btn" id="extra-quick-edit" disabled>Edit selected</button><button type="button" class="support-tool-btn" id="extra-quick-delete" disabled>Delete selected</button></div><div class="support-quick-editor"><input id="extra-quick-new" maxlength="300" placeholder="Save a new quick reply…" aria-label="New quick reply"><div class="support-quick-editor-footer"><span id="extra-quick-length">0 / 300</span><div><button type="button" class="support-tool-btn hidden" id="extra-quick-cancel">Cancel</button><button type="button" class="support-tool-btn" id="extra-quick-save">Save reply</button></div></div><p class="support-quick-hint">Built-in replies are protected. Your custom replies can be edited or deleted.</p></div>';
   var toolsSidebar=document.createElement("aside");toolsSidebar.id="cm-customer-panel";toolsSidebar.className="support-tools-sidebar hidden";toolsSidebar.setAttribute("aria-label","Customer Panel");toolsSidebar.innerHTML='<div class="support-sidebar-heading"><span>Customer Panel</span></div>';
  var customerPanelClose=document.createElement("button");customerPanelClose.type="button";customerPanelClose.className="support-sidebar-close";customerPanelClose.textContent="Close";customerPanelClose.setAttribute("aria-label","Close Customer Panel");toolsSidebar.querySelector(".support-sidebar-heading").appendChild(customerPanelClose);
  profile.querySelector(".support-profile-heading").textContent="Customer Details";
  toolsSidebar.appendChild(profile);
  var quickToolbar=document.createElement("div");quickToolbar.className="support-composer-toolbar";
  var quickToggle=document.createElement("button");quickToggle.type="button";quickToggle.className="support-quick-toggle";quickToggle.textContent="Quick replies";quickToggle.setAttribute("aria-controls","support-quick-replies-panel");quickToggle.setAttribute("aria-expanded","false");
  var quickToolbarCount=document.createElement("span");quickToolbarCount.className="support-quick-count";quickToolbarCount.id="extra-quick-toolbar-count";quickToolbarCount.textContent="16 saved";
  quickToolbar.append(quickToggle,quickToolbarCount);
  quick.id="support-quick-replies-panel";quick.setAttribute("aria-label","Quick replies");quick.classList.add("hidden");
  replyForm.insertBefore(quickToolbar,reply);replyForm.insertBefore(quick,reply);
  var quickPanelOpen=false;
  function setQuickRepliesPanel(open,restoreFocus){
    quickPanelOpen=!!open;
    quick.classList.toggle("hidden",!quickPanelOpen);
    quickToggle.setAttribute("aria-expanded",String(quickPanelOpen));
    quickToggle.classList.toggle("active",quickPanelOpen);
    quickToggle.textContent=quickPanelOpen?"Close quick replies":"Quick replies";
    if(quickPanelOpen){quickSearch.focus();}
    else if(restoreFocus)quickToggle.focus();
  }
  quickToggle.addEventListener("click",function(){setQuickRepliesPanel(!quickPanelOpen,false);});
  customerPanelClose.addEventListener("click",function(){customerPanelManualState=false;applyDetailsDrawerState();customerPanelToggle.focus();});
  customerPanelToggle.addEventListener("click",function(){customerPanelManualState=toolsSidebar.classList.contains("hidden");applyDetailsDrawerState();customerPanelToggle.textContent=toolsSidebar.classList.contains("hidden")?"Details":"Hide details";if(chatMorePanel){chatMorePanel.classList.add("hidden");if(chatMoreTrigger)chatMoreTrigger.setAttribute("aria-expanded","false");}});
  var workspace=document.querySelector(".workspace");if(workspace)workspace.appendChild(toolsSidebar);
  var toast=document.createElement("div");toast.className="support-toast hidden";toast.setAttribute("role","status");document.body.appendChild(toast);
  var modal=document.createElement("div");modal.className="support-modal hidden";modal.innerHTML='<section class="support-modal-card" role="dialog" aria-modal="true" aria-label="Admin activity history"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2>Support activity history</h2><button type="button" class="support-tool-btn" id="extra-activity-close">Close</button></div><div id="extra-activity-list">Loading activity…</div></section>';document.body.appendChild(modal);
  var adminModal=document.createElement("section");
  adminModal.id="support-admin-create-panel";
  adminModal.className="support-admin-page-panel";
  adminModal.innerHTML='<div class="support-admin-panel-card"><div class="support-admin-modal-head"><div><h2>Create admin account</h2><p>Set up a separate login for a support administrator.</p></div></div><form id="support-admin-create-form" class="support-admin-create-form"><div class="support-admin-create-grid"><label>Username<input name="username" type="text" minlength="3" maxlength="32" autocomplete="off" pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,31}" placeholder="e.g. agent01" required></label><label>Display name<input name="displayName" type="text" maxlength="80" placeholder="e.g. Support Agent 1" required></label><label class="support-admin-password-field">Temporary password<input name="password" type="password" minlength="6" maxlength="128" autocomplete="new-password" placeholder="At least 6 characters" required></label></div><div class="support-admin-create-footer"><span id="support-admin-create-status" role="status" aria-live="polite"></span><button class="primary" type="submit" id="support-admin-create-button">Create admin</button></div></form></div>';

  var adminAccountsModal=document.createElement("section");
  adminAccountsModal.id="support-admin-accounts-panel";
  adminAccountsModal.className="support-admin-page-panel";
  adminAccountsModal.innerHTML='<div class="support-admin-panel-card"><div class="support-admin-modal-head"><div><h2>Administrator accounts</h2><p>Review account access and update administrator passwords.</p></div><div class="support-admin-accounts-toolbar"><span id="support-admin-count">0 accounts</span><button type="button" class="support-tool-btn" id="support-admin-accounts-refresh">Refresh</button></div></div><div id="support-admin-accounts-status" class="support-admin-accounts-status" role="status" aria-live="polite"></div><div id="support-admin-account-list" class="support-admin-account-list" aria-live="polite"><div class="support-admin-empty">Administrator accounts will appear here.</div></div><div class="support-admin-accounts-footer"><button type="button" class="support-tool-btn" id="support-admin-create-another">Create another account</button></div></div>';

  var adminManagerStyle=document.createElement("style");
  adminManagerStyle.textContent='.support-admin-identity{display:inline-flex;align-items:center;max-width:170px;padding:7px 10px;border:1px solid #dce5ef;border-radius:9px;background:#f5f8fc;color:#405773;font-size:10px;font-weight:750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.support-admin-modal{max-width:760px}.support-admin-modal-head,.support-admin-create-footer,.support-admin-list-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}.support-admin-modal-head h2{margin:0}.support-admin-modal-head p{margin:5px 0 0;color:#75869b;font-size:11px}.support-admin-create-form{margin:18px 0;padding:14px;border:1px solid #e3eaf3;border-radius:12px;background:#f8fafd}.support-admin-create-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px}.support-admin-create-grid label{display:flex;flex-direction:column;gap:6px;color:#536780;font-size:10px;font-weight:750}.support-admin-create-grid input,.support-admin-reset-input{width:100%;min-width:0;min-height:36px;padding:8px 10px;border:1px solid #d7e1ed;border-radius:8px;background:#fff;color:#263c55;font:inherit;font-size:11px}.support-admin-password-field{grid-column:1/-1}.support-admin-create-footer{margin-top:12px}.support-admin-create-footer span{color:#708198;font-size:10px}.support-admin-list-heading{margin:18px 0 10px}.support-admin-list-heading strong{font-size:12px}.support-admin-list-heading span{color:#8090a5;font-size:10px}.support-admin-account-list{display:grid;gap:9px}.support-admin-account-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;padding:12px;border:1px solid #e3eaf3;border-radius:11px;background:#fff}.support-admin-account-primary{display:flex;flex-direction:column;gap:4px;min-width:0}.support-admin-account-primary strong{color:#233b56;font-size:12px}.support-admin-account-primary small{color:#74869c;font-size:10px}.support-admin-account-status{font-size:9px;font-weight:800}.support-admin-account-status.is-active{color:#16845b}.support-admin-account-status.is-disabled{color:#b16a18}.support-admin-account-actions{display:flex;align-items:center;gap:7px}.support-admin-account-actions .support-tool-btn{white-space:nowrap}.support-admin-reset{grid-column:1/-1;display:flex;gap:7px;padding-top:8px;border-top:1px solid #edf1f6}.support-admin-reset-input{flex:1}.support-admin-empty{padding:18px;text-align:center;color:#7c8da3;font-size:11px;border:1px dashed #d5deea;border-radius:10px}:root[data-theme=dark] .support-admin-identity{border-color:#394c64;background:#1a293c;color:#c6d5e8}:root[data-theme=dark] .support-admin-modal-head p,:root[data-theme=dark] .support-admin-list-heading span{color:#94a8c1}:root[data-theme=dark] .support-admin-create-form{border-color:#34475f;background:#182639}:root[data-theme=dark] .support-admin-create-grid label{color:#bac9da}:root[data-theme=dark] .support-admin-create-grid input,:root[data-theme=dark] .support-admin-reset-input{border-color:#3a4e68;background:#101a29;color:#e7eef8}:root[data-theme=dark] .support-admin-account-row{border-color:#34475f;background:#172538}:root[data-theme=dark] .support-admin-account-primary strong{color:#e4edf8}:root[data-theme=dark] .support-admin-account-primary small{color:#9aabc0}:root[data-theme=dark] .support-admin-reset{border-top-color:#304157}:root[data-theme=dark] .support-admin-empty{border-color:#394d67;color:#a4b5c9}@media(max-width:600px){.support-admin-create-grid{grid-template-columns:1fr}.support-admin-password-field{grid-column:auto}.support-admin-account-row{grid-template-columns:1fr}.support-admin-account-actions{flex-wrap:wrap}.support-admin-reset{flex-direction:column}.support-admin-identity{max-width:130px}}';
  document.head.appendChild(adminManagerStyle);
  adminManagerStyle.textContent += '.support-admin-manager-footer,.support-admin-accounts-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;padding-top:14px;border-top:1px solid #e8edf4}.support-admin-manager-footer span{color:#78899f;font-size:10px}.support-admin-accounts-toolbar{display:flex;align-items:center;gap:8px}.support-admin-accounts-toolbar>span{color:#78899f;font-size:10px;white-space:nowrap}.support-admin-accounts-status{min-height:18px;margin:8px 0;color:#6c7f97;font-size:11px}.support-admin-accounts-status:empty{display:none}:root[data-theme=dark] .support-admin-manager-footer,:root[data-theme=dark] .support-admin-accounts-footer{border-top-color:#304157}:root[data-theme=dark] .support-admin-manager-footer span,:root[data-theme=dark] .support-admin-accounts-toolbar>span{color:#9aabc0}:root[data-theme=dark] .support-admin-accounts-status{color:#a9bad0}@media(max-width:600px){.support-admin-manager-footer,.support-admin-accounts-footer,.support-admin-modal-head{align-items:stretch;flex-direction:column}.support-admin-accounts-toolbar{flex-wrap:wrap}.support-admin-accounts-toolbar>span{width:100%}}';
  

  var quickKey="cm-support-quick-replies-v1";
  var quickDefaults=[
    "Thank you for contacting CM Mall. How can I help you today?",
    "Thank you for your patience. We are checking this for you.",
    "Please share your platform username so we can assist you.",
    "Your request has been received. We will update you shortly.",
    "Could you briefly describe the issue and the steps you took before it occurred?",
    "Please provide the order or reference number related to your request. Do not include passwords or verification codes.",
    "Could you send a screenshot of the message or error you are seeing? Please hide any personal or payment details first.",
    "For your security, never share your password, one-time verification codes, or full card or bank details with anyone.",
    "Please refresh the page and try again. Let us know whether the same issue still occurs.",
    "We are reviewing the information you provided and will share an update as soon as we have one.",
    "We have forwarded your request to the appropriate support team for further review.",
    "For a transaction-related question, please share the transaction reference and date only. Never send full card or bank account details.",
    "We apologize for the inconvenience. Thank you for giving us the opportunity to look into this.",
    "Could you please confirm whether the issue is still happening on your side?",
    "We are glad to hear that the issue has been resolved. Thank you for confirming.",
    "Thank you for contacting CM Mall Support. Please message us again if you need any further assistance."
  ];
  function getQuick(){
    var stored=null;
    try{stored=JSON.parse(localStorage.getItem(quickKey)||"null");}catch(e){}
    var merged=quickDefaults.slice();
    if(Array.isArray(stored))stored.forEach(function(value){
      if(typeof value!=="string"||!value.trim())return;
      var normalized=value.trim().toLocaleLowerCase();
      if(!merged.some(function(existing){return existing.toLocaleLowerCase()===normalized;}))merged.push(value);
    });
    return merged;
  }
  function saveQuick(items){try{localStorage.setItem(quickKey,JSON.stringify(items));}catch(e){}}
  var quickSelect=document.getElementById("extra-quick-select");
  var quickSearch=document.getElementById("extra-quick-search");
  var quickInput=document.getElementById("extra-quick-new");
  var quickSave=document.getElementById("extra-quick-save");
  var quickEdit=document.getElementById("extra-quick-edit");
  var quickCancel=document.getElementById("extra-quick-cancel");
  var quickDelete=document.getElementById("extra-quick-delete");
  var quickCount=document.getElementById("extra-quick-count");
  var quickLength=document.getElementById("extra-quick-length");
  var quickDeleteArmed=false,quickEditIndex=null;
  function selectedQuickIndex(){var raw=quickSelect.value;if(raw==="")return -1;var index=Number(raw);return Number.isInteger(index)?index:-1;}
  function isBuiltInQuick(value){return quickDefaults.indexOf(value)!==-1;}
  function updateQuickLength(){quickLength.textContent=quickInput.value.length+" / 300";}
  function cancelQuickEdit(clearInput){
    quickEditIndex=null;
    if(clearInput!==false)quickInput.value="";
    quickSave.textContent="Save reply";
    quickCancel.classList.add("hidden");
    updateQuickLength();
  }
  function updateQuickControls(){
    var index=selectedQuickIndex(),items=getQuick(),value=index>=0?items[index]:"";
    var builtIn=!!value&&isBuiltInQuick(value);
    quickEdit.disabled=!value||builtIn||quickEditIndex!==null;
    quickEdit.textContent=builtIn?"Built-in reply":(quickEditIndex!==null?"Editing reply":"Edit selected");
    quickDeleteArmed=false;
    quickDelete.textContent=builtIn?"Default reply":"Delete selected";
    quickDelete.disabled=!value||builtIn||quickEditIndex!==null;
    quickDelete.title=builtIn?"Built-in replies cannot be edited or deleted.":"";
  }
  function renderQuick(preferredIndex){
    var items=getQuick(),keep=preferredIndex===undefined?quickSelect.value:String(preferredIndex);
    var query=quickSearch.value.trim().toLocaleLowerCase();
    quickSelect.innerHTML="";
    var placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Choose a saved reply…";quickSelect.appendChild(placeholder);
    var defaults=[],custom=[];
    items.forEach(function(value,index){
      if(query&&value.toLocaleLowerCase().indexOf(query)===-1)return;
      var option=document.createElement("option");option.value=String(index);
      option.textContent=value.length>72?value.slice(0,69)+"…":value;
      (isBuiltInQuick(value)?defaults:custom).push(option);
    });
    if(defaults.length){var group=document.createElement("optgroup");group.label="Built-in replies";defaults.forEach(function(o){group.appendChild(o);});quickSelect.appendChild(group);}
    if(custom.length){var group=document.createElement("optgroup");group.label="Your replies";custom.forEach(function(o){group.appendChild(o);});quickSelect.appendChild(group);}
    quickSelect.value=keep;
    if(quickSelect.value!==keep)quickSelect.value="";
    quickCount.textContent=query?(defaults.length+custom.length)+" of "+items.length+" shown":items.length+" / 30 saved";
    if(quickToolbarCount)quickToolbarCount.textContent=items.length+" saved";
    updateQuickControls();
  }
  renderQuick();
  quickSelect.addEventListener("change",function(){
    cancelQuickEdit(true);
    var index=selectedQuickIndex(),items=getQuick();
    if(index<0||!items[index]){updateQuickControls();return;}
    var composer=document.getElementById("reply");
    composer.value=(composer.value?composer.value+"\n":"")+items[index];
    composer.focus();
    updateQuickControls();
  });
  quickSearch.addEventListener("input",function(){renderQuick();});
  quickInput.addEventListener("input",updateQuickLength);
  quickEdit.addEventListener("click",function(){
    var index=selectedQuickIndex(),items=getQuick();
    if(index<0||!items[index]||isBuiltInQuick(items[index]))return;
    quickEditIndex=index;quickInput.value=items[index];
    quickSave.textContent="Update reply";quickCancel.classList.remove("hidden");
    updateQuickLength();updateQuickControls();quickInput.focus();quickInput.select();
  });
  quickCancel.addEventListener("click",function(){cancelQuickEdit(true);updateQuickControls();});
  quickDelete.addEventListener("click",function(){
    var index=selectedQuickIndex(),items=getQuick();
    if(index<0||!items[index]||isBuiltInQuick(items[index])||quickEditIndex!==null)return;
    if(!quickDeleteArmed){quickDeleteArmed=true;quickDelete.textContent="Confirm delete";showToast("Click Confirm delete to remove this custom reply.");return;}
    items.splice(index,1);saveQuick(items);cancelQuickEdit(true);renderQuick("");showToast("Custom quick reply deleted.");
  });
  function saveQuickReply(){
    var value=quickInput.value.trim(),items=getQuick();
    if(!value){showToast("Enter a reply before saving.");quickInput.focus();return;}
    var duplicate=items.some(function(item,index){return index!==quickEditIndex&&item.trim().toLocaleLowerCase()===value.toLocaleLowerCase();});
    if(duplicate){showToast("A matching quick reply already exists.");quickInput.focus();return;}
    if(quickEditIndex!==null){
      if(quickEditIndex<0||quickEditIndex>=items.length||isBuiltInQuick(items[quickEditIndex])){cancelQuickEdit(true);renderQuick();showToast("Built-in replies cannot be edited.");return;}
      items[quickEditIndex]=value;var updatedIndex=quickEditIndex;
      saveQuick(items);cancelQuickEdit(true);renderQuick(updatedIndex);showToast("Custom quick reply updated.");
      return;
    }
    if(items.length>=30){showToast("You can save up to 30 quick replies.");return;}
    items.push(value);var addedIndex=items.length-1;
    saveQuick(items);quickSearch.value="";cancelQuickEdit(true);renderQuick(addedIndex);showToast("Custom quick reply saved on this browser.");
  }
  quickSave.addEventListener("click",saveQuickReply);
  quickInput.addEventListener("keydown",function(event){if(event.key==="Enter"){event.preventDefault();saveQuickReply();}});
  quickSelect.addEventListener("change",function(){if(quickPanelOpen)setQuickRepliesPanel(false,false);});
  document.addEventListener("pointerdown",function(event){if(quickPanelOpen&&!replyForm.contains(event.target))setQuickRepliesPanel(false,false);});

  function showToast(message,placement,tone){var fromTop=placement==="top";toast.classList.toggle("is-top-notice",fromTop);toast.classList.remove("is-visible","hidden","is-success","is-warning","is-message","is-info");window.clearTimeout(showToast.timer);window.clearTimeout(showToast.hideTimer);if(fromTop){var kind=tone==="success"?"success":(tone==="warning"?"warning":(tone==="message"?"message":"info"));toast.classList.add("is-"+kind);var icon=document.createElement("span");icon.className="support-toast-icon";icon.setAttribute("aria-hidden","true");if(kind==="message"){var svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");var path=document.createElementNS("http://www.w3.org/2000/svg","path");path.setAttribute("d","M21 11.5a8.4 8.4 0 0 1-8.9 8.4 8.7 8.7 0 0 1-3.8-.9L3 20l1.4-4.8a8.4 8.4 0 1 1 16.6-3.7Z");svg.appendChild(path);icon.appendChild(svg);}else{icon.textContent=kind==="success"?"✓":(kind==="warning"?"!":"i");}var copy=document.createElement("span");copy.className="support-toast-copy";var title=document.createElement("span");title.className="support-toast-title";title.textContent=kind==="success"?"ALERTS ENABLED":(kind==="warning"?"NOTIFICATION ATTENTION":(kind==="message"?"NEW CUSTOMER MESSAGE":"ALERTS PAUSED"));var detail=document.createElement("span");detail.className="support-toast-message";detail.textContent=message;copy.append(title,detail);toast.replaceChildren(icon,copy);}else{toast.textContent=message;}if(fromTop)window.requestAnimationFrame(function(){toast.classList.add("is-visible");});showToast.timer=window.setTimeout(function(){if(fromTop){toast.classList.remove("is-visible");showToast.hideTimer=window.setTimeout(function(){toast.classList.add("hidden");},340);}else{toast.classList.add("hidden");}},5500);}
  function langName(code){return ({en:"English",es:"Español",fr:"Français",am:"Amharic",om:"Afaan Oromoo",ar:"العربية"})[code]||"English";}
  var adminList=[];
  function loadAdminList(){return api("/admin/admins").then(function(d){adminList=d.admins||[];renderAssignment();});}
  document.addEventListener("support-admin-authenticated",function(){loadAdminList().catch(function(){});});
  function renderAssignment(){var selected=conversations.find(function(c){return c.id===activeId;});assignment.innerHTML='<option value="">Unassigned</option>';adminList.filter(function(a){return a.active!==false;}).forEach(function(a){var o=document.createElement("option");o.value=String(a.id);o.textContent=a.name+(a.role==="owner"?" (Owner)":"");assignment.appendChild(o);});assignment.value=selected&&selected.assignedAdminId?String(selected.assignedAdminId):"";var canAssign=currentAdminUser&&(currentAdminUser.role==="owner"||currentAdminUser.role==="admin");assignment.hidden=!canAssign;assignment.style.display=assignment.hidden?"none":"";assignment.disabled=assignment.hidden||!activeId;}
  assignment.addEventListener("change",function(){if(!activeId)return;var id=activeId;var val=assignment.value?Number(assignment.value):null;assignment.disabled=true;api("/admin/conversations/"+encodeURIComponent(id)+"/assignment",{method:"PATCH",body:JSON.stringify({adminId:val})}).then(function(d){var c=conversations.find(function(x){return x.id===id;});if(c){c.assignedAdminId=d.assignedAdminId;c.assignedAdminName=d.assignedAdminName;}showToast(d.assignedAdminName?"Conversation assigned to "+d.assignedAdminName+".":"Conversation unassigned.");}).catch(function(e){showToast(e.message);}).finally(function(){assignment.disabled=!activeId;});});
  var profileExpiryAt=null;
  function renderProfileExpiryCountdown(){
    var countdown=document.getElementById("extra-profile-countdown");
    var expiryNote=document.getElementById("extra-profile-expiry-note");
    if(!countdown||!expiryNote)return;
    if(!Number.isFinite(profileExpiryAt)){
      countdown.textContent="Not available";
      expiryNote.textContent="An automatic expiry time is not available for this conversation.";
      return;
    }
    var remaining=profileExpiryAt-Date.now();
    if(remaining<=0){
      countdown.textContent="Expiry reached";
      expiryNote.textContent="MongoDB cleanup is pending. The customer identity profile is retained separately.";
      return;
    }
    var totalSeconds=Math.ceil(remaining/1000);
    var days=Math.floor(totalSeconds/86400);
    var hours=Math.floor((totalSeconds%86400)/3600);
    var minutes=Math.floor((totalSeconds%3600)/60);
    var seconds=totalSeconds%60;
    countdown.textContent=(days?days+"d ":"")+String(hours).padStart(2,"0")+"h "+String(minutes).padStart(2,"0")+"m "+String(seconds).padStart(2,"0")+"s";
    expiryNote.textContent="Scheduled for "+new Date(profileExpiryAt).toLocaleString()+". Customer identity profile is retained separately.";
  }
  window.setInterval(renderProfileExpiryCountdown,1000);
  function refreshConversationExtras(c){profile.classList.remove("hidden");document.getElementById("extra-profile-id").textContent=c.customerId||"Awaiting customer refresh";document.getElementById("extra-profile-name").textContent=c.customerName||"—";document.getElementById("extra-profile-username").textContent=c.customerUsername||"Not provided";document.getElementById("extra-profile-language").textContent=langName(c.customerLanguage);document.getElementById("extra-profile-created").textContent=c.createdAt?new Date(c.createdAt).toLocaleString():"—";profileExpiryAt=c.expiresAt?new Date(c.expiresAt).getTime():null;renderProfileExpiryCountdown();var identityRow=document.getElementById("extra-profile-identity");var currentName=String(c.customerName||"").trim();var currentUsername=String(c.customerUsername||"").trim();var previousName=String(c.previousCustomerName||"").trim();var previousUsername=String(c.previousCustomerUsername||"").trim();var normalizeName=function(value){return String(value||"").trim().replace(/\s+/g," ").toLocaleLowerCase();};var normalizeUsername=function(value){return String(value||"").trim().replace(/^@+/,"").toLocaleLowerCase();};var nameChanged=!!previousName&&normalizeName(previousName)!==normalizeName(currentName);var usernameChanged=!!previousUsername&&normalizeUsername(previousUsername)!==normalizeUsername(currentUsername);var identityChanged=c.customerIdentityChanged===true&&(nameChanged||usernameChanged);identityRow.classList.toggle("hidden",!identityChanged);if(identityChanged){var displayPreviousName=previousName||currentName||"—";var displayPreviousUsername=previousUsername||currentUsername||"Not provided";if(displayPreviousUsername&&displayPreviousUsername!=="Not provided"&&displayPreviousUsername.charAt(0)!=="@")displayPreviousUsername="@"+displayPreviousUsername;document.getElementById("extra-profile-previous").textContent=displayPreviousName+" · "+displayPreviousUsername;}renderAssignment();}
  var originalOpenConversation=openConversation;
  openConversation=function(id,silent){var result=originalOpenConversation(id,silent);result.then(function(){if(activeId===id){toolsSidebar.classList.remove("hidden");var c=activeConversationData&&activeConversationData.id===id?activeConversationData:conversations.find(function(x){return x.id===id;});if(c)refreshConversationExtras(c);}});return result;};
  var originalClearSelection=clearSelection;
  clearSelection=function(){originalClearSelection();setQuickRepliesPanel(false,false);profileExpiryAt=null;renderProfileExpiryCountdown();toolsSidebar.classList.add("hidden");profile.classList.add("hidden");assignment.value="";assignment.disabled=true;};
  function loadHealth(){api("/admin/health").then(function(d){health.classList.remove("degraded");health.textContent="System healthy · DB "+d.databaseLatencyMs+" ms";health.title="Backend and MongoDB connected";}).catch(function(){health.classList.add("degraded");health.textContent="System issue";health.title="Backend or MongoDB is unavailable";});}
  loadHealth();window.setInterval(function(){if(!document.hidden)loadHealth();},30000);
  activityButton.addEventListener("click",function(){modal.classList.remove("hidden");var target=document.getElementById("extra-activity-list");target.textContent="Loading activity…";api("/admin/activity?limit=60").then(function(d){target.innerHTML="";(d.activities||[]).forEach(function(a){var row=document.createElement("div");row.className="support-activity-row";var main=document.createElement("div");main.textContent=a.adminName+" · "+a.action+(a.customerName?" · "+a.customerName:"");var small=document.createElement("small");small.textContent=new Date(a.createdAt).toLocaleString()+(a.details?" · "+a.details:"");row.append(main,small);target.appendChild(row);});if(!target.children.length)target.textContent="No activity recorded yet.";}).catch(function(e){target.textContent=e.message;});});
  document.getElementById("extra-activity-close").addEventListener("click",function(){modal.classList.add("hidden");});modal.addEventListener("click",function(e){if(e.target===modal)modal.classList.add("hidden");});
  function loadAdminAccounts(){
    var target=document.getElementById("support-admin-account-list");
    var listStatus=document.getElementById("support-admin-accounts-status");
    var count=document.getElementById("support-admin-count");
    var refresh=document.getElementById("support-admin-accounts-refresh");
    if(!target||!listStatus||!count)return Promise.reject(new Error("Administrator account view is unavailable."));
    target.textContent="Loading administrator accounts…";
    listStatus.textContent="";
    if(refresh)refresh.disabled=true;
    return api("/admin/accounts").then(function(d){
      var accounts=Array.isArray(d.accounts)?d.accounts:[];
      count.textContent=accounts.length+" account"+(accounts.length===1?"":"s");
      target.textContent="";
      if(!accounts.length){
        var empty=document.createElement("div");
        empty.className="support-admin-empty";
        empty.textContent="No administrator accounts have been created yet.";
        target.appendChild(empty);
        return;
      }
      accounts.forEach(function(account){
        var row=document.createElement("div");
        row.className="support-admin-account-row";
        var primary=document.createElement("div");
        primary.className="support-admin-account-primary";
        var name=document.createElement("strong");
        name.textContent=account.displayName||"Administrator";
        var usernameText=document.createElement("small");
        usernameText.textContent="@"+(account.username||"");
        var status=document.createElement("span");
        status.className="support-admin-account-status "+(account.active?"is-active":"is-disabled");
        status.textContent=account.active?"Active":"Disabled";
        primary.append(name,usernameText,status);

        var actions=document.createElement("div");
        actions.className="support-admin-account-actions";
        var toggle=document.createElement("button");
        toggle.type="button";
        toggle.className="support-tool-btn";
        toggle.textContent=account.active?"Disable":"Enable";
        toggle.setAttribute("aria-label",(account.active?"Disable ":"Enable ")+(account.username||"administrator"));
        toggle.addEventListener("click",function(){
          toggle.disabled=true;
          listStatus.textContent="Updating account status…";
          api("/admin/accounts/"+encodeURIComponent(account.id),{
            method:"PATCH",
            body:JSON.stringify({active:!account.active})
          }).then(function(){
            return Promise.all([loadAdminAccounts(),loadAdminList()]);
          }).then(function(){
            listStatus.textContent="Account status updated.";
          }).catch(function(err){
            listStatus.textContent=err.message||"Could not update this account.";
          }).finally(function(){
            toggle.disabled=false;
          });
        });
        actions.appendChild(toggle);

        var reset=document.createElement("div");
        reset.className="support-admin-reset";
        var newPassword=document.createElement("input");
        newPassword.type="password";
        newPassword.className="support-admin-reset-input";
        newPassword.minLength=6;
        newPassword.maxLength=128;
        newPassword.autocomplete="new-password";
        newPassword.placeholder="New password (6+ characters)";
        newPassword.setAttribute("aria-label","New password for "+(account.username||"administrator"));
        var resetButton=document.createElement("button");
        resetButton.type="button";
        resetButton.className="support-tool-btn";
        resetButton.textContent="Reset password";
        resetButton.addEventListener("click",function(){
          if(newPassword.value.length<6){
            newPassword.setCustomValidity("Use at least 6 characters.");
            newPassword.reportValidity();
            return;
          }
          newPassword.setCustomValidity("");
          resetButton.disabled=true;
          listStatus.textContent="Updating password…";
          api("/admin/accounts/"+encodeURIComponent(account.id),{
            method:"PATCH",
            body:JSON.stringify({password:newPassword.value})
          }).then(function(){
            newPassword.value="";
            listStatus.textContent="Password reset for @"+(account.username||"administrator")+".";
          }).catch(function(err){
            listStatus.textContent=err.message||"Could not reset this password.";
          }).finally(function(){
            resetButton.disabled=false;
          });
        });
        reset.append(newPassword,resetButton);
        row.append(primary,actions,reset);
        target.appendChild(row);
      });
    }).catch(function(err){
      target.textContent="Administrator accounts could not be loaded.";
      listStatus.textContent=err.message||"Please refresh and try again.";
    }).finally(function(){
      if(refresh)refresh.disabled=false;
    });
  }

  function openAdminManager(){
    if(!currentAdminUser||currentAdminUser.role!=="owner")return;
    navigateOwnerPage("manage-admins");
  }

  function openAdminAccounts(){
    if(!currentAdminUser||currentAdminUser.role!=="owner")return;
    navigateOwnerPage("manage-admins");
    window.requestAnimationFrame(function(){adminAccountsModal.scrollIntoView({block:"start",behavior:"smooth"});});
  }

  function closeAdminManager(){
    if(currentAdminUser&&currentAdminUser.role==="owner")navigateOwnerPage("inbox");
  }

  if(adminManageButton)adminManageButton.addEventListener("click",openAdminManager);
  document.getElementById("support-admin-accounts-refresh").addEventListener("click",loadAdminAccounts);
  document.getElementById("support-admin-create-another").addEventListener("click",function(){
    var usernameField=adminModal.querySelector('input[name="username"]');
    if(usernameField){usernameField.focus();usernameField.scrollIntoView({block:"center",behavior:"smooth"});}
  });
  document.getElementById("support-admin-create-form").addEventListener("submit",function(e){
    e.preventDefault();
    if(!currentAdminUser||currentAdminUser.role!=="owner")return;
    var form=e.currentTarget;
    var data=new FormData(form);
    var button=document.getElementById("support-admin-create-button");
    var status=document.getElementById("support-admin-create-status");
    button.disabled=true;
    status.textContent="Creating account…";
    api("/admin/accounts",{
      method:"POST",
      body:JSON.stringify({
        username:data.get("username"),
        displayName:data.get("displayName"),
        password:data.get("password")
      })
    }).then(function(){
      form.reset();
      status.textContent="Account created successfully.";
      return Promise.all([loadAdminAccounts(),loadAdminList().catch(function(){})]);
    }).catch(function(err){
      status.textContent=err.message||"Could not create this account. Please try again.";
    }).finally(function(){
      button.disabled=false;
    });
  });

  var notificationPreferenceKey="cm-support-desktop-alerts";
  function readDesktopAlertsPreference(){
    try{var stored=window.localStorage.getItem(notificationPreferenceKey);if(stored==="on")return true;if(stored==="off")return false;}catch(e){}
    return "Notification" in window&&Notification.permission==="granted";
  }
  function saveDesktopAlertsPreference(enabled){
    try{window.localStorage.setItem(notificationPreferenceKey,enabled?"on":"off");}catch(e){}
  }
  var desktopAlertsEnabled=readDesktopAlertsPreference();
  var baseLoadList=loadList,initialInboxLoaded=false,lastUnread={};
  loadList=function(){var previous={};conversations.forEach(function(c){previous[c.id]=Number(c.unreadForAdmin||0);});return baseLoadList().then(function(){var next={};conversations.forEach(function(c){var count=Number(c.unreadForAdmin||0);next[c.id]=count;if(initialInboxLoaded&&count>Number(previous[c.id]||0)){var message=c.customerName+" sent a new message.";showToast(message,"top","message");if(desktopAlertsEnabled&&"Notification" in window&&Notification.permission==="granted"&&document.hidden){new Notification("CM Mall Customer Support",{body:message});}}});lastUnread=next;initialInboxLoaded=true;});};
  var notifyButton=document.createElement("button");notifyButton.type="button";notifyButton.className="quiet notification-button";notifyButton.innerHTML='<svg class="notification-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"></path></svg><span class="notification-label">Enable alerts</span>';notifyButton.title="Enable desktop alerts for new customer messages";topActions.insertBefore(notifyButton,activityButton);
  var notifyLabel=notifyButton.querySelector(".notification-label");
  function updateNotificationButton(permission){
    var supported="Notification" in window;
    if(!supported){notifyLabel.textContent="Unavailable";notifyButton.disabled=true;notifyButton.title="Desktop notifications are not supported in this browser.";notifyButton.setAttribute("aria-label","Desktop notifications unavailable");notifyButton.setAttribute("aria-pressed","false");notifyButton.classList.remove("is-enabled","is-disabled","is-blocked");return;}
    notifyButton.disabled=false;
    notifyButton.classList.toggle("is-enabled",permission==="granted"&&desktopAlertsEnabled);
    notifyButton.classList.toggle("is-disabled",permission==="granted"&&!desktopAlertsEnabled);
    notifyButton.classList.toggle("is-blocked",permission==="denied");
    notifyButton.setAttribute("aria-pressed",permission==="granted"&&desktopAlertsEnabled?"true":"false");
    if(permission==="granted"){
      notifyLabel.textContent=desktopAlertsEnabled?"Alerts on":"Alerts off";
      notifyButton.title=desktopAlertsEnabled?"Turn desktop alerts off.":"Turn desktop alerts on.";
      notifyButton.setAttribute("aria-label",desktopAlertsEnabled?"Turn desktop alerts off":"Turn desktop alerts on");
    }else if(permission==="denied"){
      notifyLabel.textContent="Blocked";notifyButton.title="Notifications are blocked by your browser. Allow them in this site's settings.";notifyButton.setAttribute("aria-label","Desktop notifications blocked by browser");
    }else{
      notifyLabel.textContent="Enable alerts";notifyButton.title="Enable desktop alerts for new customer messages.";notifyButton.setAttribute("aria-label","Enable desktop notifications");
    }
  }
  updateNotificationButton("Notification" in window?Notification.permission:"unsupported");
  notifyButton.addEventListener("click",function(){
    if(!("Notification" in window)){showToast("Desktop notifications are not supported in this browser.","top","warning");return;}
    if(Notification.permission==="denied"){updateNotificationButton("denied");showToast("Notifications are blocked in your browser settings. Allow notifications for this site, then reload the dashboard.","top","warning");return;}
    if(Notification.permission==="granted"){
      desktopAlertsEnabled=!desktopAlertsEnabled;
      saveDesktopAlertsPreference(desktopAlertsEnabled);
      updateNotificationButton("granted");
      showToast(desktopAlertsEnabled?"Desktop alerts enabled.":"Desktop alerts paused.","top",desktopAlertsEnabled?"success":"info");
      return;
    }
    notifyButton.disabled=true;
    Notification.requestPermission().then(function(permission){
      if(permission==="granted"){desktopAlertsEnabled=true;saveDesktopAlertsPreference(true);}
      else{desktopAlertsEnabled=false;saveDesktopAlertsPreference(false);}
      updateNotificationButton(permission);
      showToast(permission==="granted"?"Desktop notifications enabled.":"Notification permission was not granted.","top",permission==="granted"?"success":"warning");
    }).catch(function(){updateNotificationButton(Notification.permission);showToast("Unable to update notification permission. Please check your browser settings.","top","warning");});
  });
  window.addEventListener("focus",function(){if("Notification" in window)updateNotificationButton(Notification.permission);});

  // Private Agent-to-Owner contact inbox, separate from customer conversations.
  var teamChatButton=document.createElement("button");
  teamChatButton.type="button";
  teamChatButton.className="quiet team-contact-button";
  teamChatButton.id="support-team-chat-button";
  var teamChatLabel=document.createElement("span");
  teamChatLabel.textContent="Contact to Owner";
  var teamChatUnread=document.createElement("span");
  teamChatUnread.className="team-chat-unread";
  teamChatUnread.style.cssText="display:none;place-items:center;min-width:18px;height:18px;margin-left:6px;padding:0 5px;border-radius:99px;background:#dc2626;color:#fff;font-size:9px;font-weight:850;line-height:1";
  teamChatButton.append(teamChatLabel,teamChatUnread);

  var teamChatOverlay=document.createElement("div");
  teamChatOverlay.id="support-team-chat-overlay";
  teamChatOverlay.className="hidden";
  teamChatOverlay.innerHTML='<section class="team-chat-window" role="dialog" aria-modal="true" aria-label="Contact to Owner"><header class="team-chat-header"><button type="button" id="team-chat-back" class="team-chat-back" aria-label="Back to conversations">← Back</button><div><strong id="team-chat-title">Contact to Owner</strong><small id="team-chat-subtitle">Private conversation with Owner</small><div class="team-chat-peer-status"><span class="team-chat-presence-dot offline" id="team-chat-peer-dot"></span><span id="team-chat-peer-status">Offline</span></div></div><button type="button" id="team-chat-close" class="quiet" aria-label="Close conversation">Close</button></header><div class="team-chat-layout"><aside id="team-chat-threads" class="team-chat-threads" aria-label="Agent conversations"></aside><section class="team-chat-conversation"><div id="team-chat-messages" class="team-chat-messages" aria-live="polite"><div class="team-chat-empty">Open a conversation to view messages.</div></div><form id="team-chat-form" class="team-chat-composer"><textarea id="team-chat-input" maxlength="3000" placeholder="Write a message…" aria-label="Write a message" required></textarea><button class="primary" id="team-chat-send" type="submit">Send</button></form></section></div><div id="team-chat-status" class="team-chat-status" role="status"></div></section>';

  var teamChatStyle=document.createElement("style");
  teamChatStyle.textContent='#support-team-chat-overlay{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;padding:18px;background:rgba(9,18,32,.52)}#support-team-chat-overlay.hidden{display:none}.team-chat-window{display:flex;flex-direction:column;width:min(900px,96vw);height:min(690px,88vh);overflow:hidden;border:1px solid #dce5f0;border-radius:16px;background:#fff;box-shadow:0 24px 80px rgba(0,0,0,.24);color:#263b55}.team-chat-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 18px;border-bottom:1px solid #e5ebf3}.team-chat-header>div{display:flex;flex-direction:column;gap:3px;min-width:0}.team-chat-header strong{font-size:14px}.team-chat-header small{color:#8492a5;font-size:10px}.team-chat-layout{display:grid;grid-template-columns:260px minmax(0,1fr);flex:1;min-height:0}.team-chat-threads{overflow:auto;border-right:1px solid #e5ebf3;background:#f8fafd}.team-chat-thread{display:flex;flex-direction:column;gap:4px;width:100%;padding:13px 14px;border:0;border-bottom:1px solid #e9eef5;background:transparent;text-align:left;color:inherit;cursor:pointer}.team-chat-thread:focus-visible{outline:2px solid #4779c8;outline-offset:-2px}.team-chat-thread.active{background:#eaf1fc}.team-chat-thread strong{font-size:11px}.team-chat-thread small{overflow:hidden;color:#7e8da2;font-size:9px;text-overflow:ellipsis;white-space:nowrap}.team-chat-thread .unread{align-self:flex-start;color:#c52222;font-size:9px;font-weight:850}.team-chat-thread.has-unread{background:#fff3f3}.team-chat-conversation{display:flex;flex-direction:column;min-width:0;min-height:0}.team-chat-messages{display:flex;flex:1;flex-direction:column;gap:10px;overflow:auto;padding:18px;background:#f9fbfd}.team-chat-bubble{max-width:78%;padding:10px 12px;border:1px solid #e2e9f2;border-radius:12px;background:#fff;overflow-wrap:anywhere}.team-chat-bubble.mine{align-self:flex-end;border-color:#d6e4fb;background:#edf4ff}.team-chat-bubble strong{display:block;margin-bottom:4px;font-size:9px;color:#536780}.team-chat-bubble p{margin:0;font-size:11px;line-height:1.6;white-space:pre-wrap}.team-chat-bubble time{display:block;margin-top:5px;color:#8997a9;font-size:8px}.team-chat-composer{display:flex;align-items:flex-end;gap:9px;padding:12px;border-top:1px solid #e5ebf3}.team-chat-composer textarea{flex:1;min-height:42px;max-height:110px;resize:vertical;padding:10px;border:1px solid #dce5ef;border-radius:9px;font:inherit;font-size:11px}.team-chat-composer textarea:focus{outline:2px solid #aac4ef;border-color:#82a6df}.team-chat-composer button{min-width:76px}.team-chat-status{min-height:18px;padding:0 14px 7px;color:#74849a;font-size:9px}.team-chat-empty{padding:20px;color:#8492a5;font-size:11px;text-align:center}.team-contact-button.has-unread{border-color:#ef9b9b!important;background:#fff1f1!important;color:#b42318!important;box-shadow:0 0 0 2px rgba(220,38,38,.07)}.team-contact-button.has-unread .team-chat-unread{display:inline-grid!important}:root[data-theme="dark"] .team-chat-window{border-color:#2e4058;background:#142133;color:#e3ebf6}:root[data-theme="dark"] .team-chat-header,:root[data-theme="dark"] .team-chat-composer{border-color:#2b3d54}:root[data-theme="dark"] .team-chat-threads{border-color:#2b3d54;background:#101b2a}:root[data-theme="dark"] .team-chat-thread{border-color:#293b52;color:#e3ebf6}:root[data-theme="dark"] .team-chat-thread.active{background:#1d3452}:root[data-theme="dark"] .team-chat-thread.has-unread{background:#3a2027}:root[data-theme="dark"] .team-chat-thread .unread{color:#ff9292}:root[data-theme="dark"] .team-chat-messages{background:#101b2a}:root[data-theme="dark"] .team-chat-bubble{border-color:#344860;background:#1a2a3e;color:#e3ebf6}:root[data-theme="dark"] .team-chat-bubble.mine{border-color:#3a5680;background:#1d3555}:root[data-theme="dark"] .team-chat-composer textarea{border-color:#394d66;background:#101b2a;color:#e3ebf6}:root[data-theme="dark"] .team-contact-button.has-unread{border-color:#8d454b!important;background:#3a2027!important;color:#ffaaaa!important}@media(max-width:620px){#support-team-chat-overlay{padding:0}.team-chat-window{width:100vw;height:100dvh;border-radius:0}.team-chat-layout{grid-template-columns:112px minmax(0,1fr)}.team-chat-thread{padding:11px 8px}.team-chat-messages{padding:10px}.team-chat-bubble{max-width:92%}}#support-team-chat-overlay.agent-view .team-chat-layout{grid-template-columns:minmax(0,1fr)}#support-team-chat-overlay.agent-view .team-chat-threads{display:none}';
  document.head.appendChild(teamChatStyle);
  var teamChatResponsiveStyle=document.createElement("style");
  teamChatResponsiveStyle.textContent="@media(max-width:767px){html,body{overflow-x:hidden}#support-team-chat-overlay{inset:0;padding:0;overflow-x:hidden;overflow-y:hidden;place-items:stretch}.team-chat-window{width:100%;max-width:none;height:100dvh;max-height:100dvh;min-height:0;border-radius:0;overflow:hidden;padding-bottom:env(safe-area-inset-bottom)}.team-chat-header{flex:0 0 auto;min-width:0}.team-chat-layout{display:flex;flex:1;min-height:0;min-width:0;overflow:hidden}.team-chat-threads{display:block;flex:1 1 100%;width:100%;min-width:0;max-width:none;overflow-y:auto;overflow-x:hidden;border-right:0}.team-chat-conversation{display:none;flex:1 1 100%;width:100%;min-width:0;max-width:100%;overflow:hidden}.team-chat-window:has(.team-chat-layout){}#support-team-chat-overlay.thread-selected .team-chat-threads{display:none}#support-team-chat-overlay.thread-selected .team-chat-conversation{display:flex}#support-team-chat-overlay.agent-view .team-chat-threads{display:none}#support-team-chat-overlay.agent-view .team-chat-conversation{display:flex}#support-team-chat-overlay.agent-view.thread-selected .team-chat-conversation{display:flex}.team-chat-back{display:none;flex:0 0 auto;margin-right:8px;padding:8px 10px;border:1px solid #dbe3ed;border-radius:8px;background:transparent;color:inherit;font-size:12px;font-weight:700}#support-team-chat-overlay.thread-selected .team-chat-back{display:inline-flex}:root[data-theme=dark] .team-chat-back{border-color:#394d66}.team-chat-messages{min-height:0;min-width:0;overflow-x:hidden;overscroll-behavior:contain;padding:12px}.team-chat-composer{position:sticky;bottom:0;z-index:2;flex:0 0 auto;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--surface,#fff);border-top:1px solid #e5ebf3}.team-chat-composer textarea{min-width:0;max-height:28dvh}.team-chat-bubble{max-width:92%;overflow-wrap:anywhere}.team-chat-header>div{min-width:0;overflow:hidden}.team-chat-header small{overflow-wrap:anywhere}}@media(min-width:768px){.team-chat-back{display:none!important}.team-chat-window{min-width:0}.team-chat-layout,.team-chat-conversation,.team-chat-messages{min-width:0;min-height:0}}#support-team-chat-overlay,.team-chat-window,.team-chat-layout,.team-chat-conversation,.team-chat-messages{box-sizing:border-box;max-width:100%}";
  document.head.appendChild(teamChatResponsiveStyle);

  var teamChatPresenceStyle=document.createElement("style");
  teamChatPresenceStyle.textContent=".team-chat-peer-status,.team-chat-peerline{display:flex;align-items:center;gap:6px;color:#7c8ba0;font-size:9px;font-weight:650}.team-chat-presence-dot{display:inline-block;width:7px;height:7px;flex:0 0 7px;border-radius:50%;background:#9aa6b5}.team-chat-presence-dot.online{background:#16a36a;box-shadow:0 0 0 3px rgba(22,163,106,.12)}.team-chat-presence-dot.typing{background:#16a36a;animation:team-chat-pulse 1s ease-in-out infinite}@keyframes team-chat-pulse{50%{opacity:.38;transform:scale(.82)}}.team-chat-peerline{margin-top:2px}.team-chat-message-meta{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:5px}.team-chat-message-meta time{margin:0}.team-chat-receipt{color:#7f8da2;font-size:8px;font-weight:700}.team-chat-receipt.seen{color:#286ac2}.team-chat-receipt.unseen{color:#8b97a7}:root[data-theme=dark] .team-chat-peer-status,:root[data-theme=dark] .team-chat-peerline{color:#9babc0}:root[data-theme=dark] .team-chat-receipt.seen{color:#91baff}:root[data-theme=dark] .team-chat-receipt.unseen{color:#a6b3c5";
  document.head.appendChild(teamChatPresenceStyle);
  
  document.body.appendChild(teamChatOverlay);

  // Owner dashboard navigation: Inbox, Agent Messages, and Manage admins are
  // real in-dashboard pages rather than modal overlays.
  var ownerShell=document.getElementById("support-owner-shell");
  var ownerNav=document.getElementById("support-owner-nav");
  var ownerOverviewPage=document.getElementById("support-owner-dashboard-page");
  var ownerInboxPage=document.getElementById("support-owner-inbox-page");
  var ownerAgentPage=document.getElementById("support-owner-agent-page");
  var ownerAdminPage=document.getElementById("support-owner-admin-page");
  if(!ownerOverviewPage||!ownerInboxPage||!ownerAgentPage||!ownerAdminPage)throw new Error("Owner dashboard page containers are missing.");
  var ownerAdminGrid=ownerAdminPage.querySelector(".support-admin-page-grid");
  if(!ownerAdminGrid)throw new Error("Owner administrator page container is missing.");
  // Owner-only management and internal messaging are rendered by owner-dashboard.js.
  // Keep the legacy Agent-to-Owner overlay detached from the Owner page container.
  var ownerAgentNavBadge=document.getElementById("support-owner-agent-unread");
  var ownerPageStyle=document.createElement("style");
  ownerPageStyle.textContent='#dashboard #support-owner-nav{display:flex;align-items:center;gap:6px;flex:0 0 auto;margin:0 0 12px;padding:5px;border:1px solid var(--line,#dce5ef);border-radius:12px;background:var(--surface,#fff)}#dashboard #support-owner-nav.hidden{display:none!important}.support-owner-nav-item{display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:8px 13px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--muted,#65788f);font:inherit;font-size:11px;font-weight:750;cursor:pointer}.support-owner-nav-item:hover{background:var(--surface-soft,#f4f7fb);color:var(--ink,#233b56)}.support-owner-nav-item.active{border-color:#d7e4f7;background:#edf4ff;color:#214f9d}.support-owner-nav-item:focus-visible{outline:2px solid #6f99de;outline-offset:2px}.support-owner-nav-badge{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 5px;border-radius:20px;background:#dc2626;color:#fff;font-size:9px;font-weight:850}.support-owner-nav-badge[hidden]{display:none!important}#dashboard #support-owner-page-deck{display:flex;flex:1 1 auto;min-height:0;min-width:0;flex-direction:column;width:100%}#dashboard .support-owner-page{display:flex;flex:1 1 auto;min-height:0;min-width:0;flex-direction:column}#dashboard .support-owner-page.hidden{display:none!important}#dashboard #support-owner-inbox-page{min-height:0}#dashboard #support-owner-inbox-page .workspace{flex:1 1 auto;min-height:0}#dashboard #support-owner-agent-page{overflow:hidden}#dashboard #support-team-chat-overlay.owner-team-chat-page{position:relative;inset:auto;z-index:auto;display:flex;flex:1 1 auto;min-height:0;min-width:0;place-items:stretch;padding:0;background:transparent}#dashboard #support-team-chat-overlay.owner-team-chat-page.hidden{display:none!important}#dashboard #support-team-chat-overlay.owner-team-chat-page .team-chat-window{width:100%;max-width:none;height:100%;max-height:none;border-radius:12px;box-shadow:none}#dashboard #support-team-chat-overlay.owner-team-chat-page .team-chat-header{flex:0 0 auto}#dashboard.owner-dashboard #support-team-chat-button,#dashboard.owner-dashboard #support-manage-admins{display:none!important}#dashboard .support-owner-page-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px;padding:0 2px 10px;border-bottom:1px solid var(--line,#dce5ef)}#dashboard .support-owner-page-heading h2{margin:0;color:var(--ink,#243950);font-size:17px;font-weight:800}#dashboard .support-owner-page-heading p{margin:5px 0 0;color:var(--muted,#75869c);font-size:11px}#dashboard .support-admin-page-grid{display:grid;grid-template-columns:minmax(280px,.85fr) minmax(360px,1.15fr);align-items:start;gap:14px;min-height:0;overflow:auto;padding:2px 2px 12px}#dashboard .support-admin-page-panel{min-width:0}#dashboard .support-admin-panel-card{width:100%;min-width:0;max-width:none;padding:18px;border:1px solid var(--line,#dce5ef);border-radius:14px;background:var(--surface,#fff);color:var(--ink,#263c55);box-shadow:0 2px 8px rgba(19,39,68,.035)}#dashboard .support-admin-panel-card h2{margin:0 0 5px;font-size:14px}#dashboard .support-admin-panel-card .support-admin-modal-head{align-items:flex-start}#dashboard .support-admin-panel-card .support-admin-modal-head p{margin:0;color:var(--muted,#75869c);font-size:10px}#dashboard .support-admin-page-panel .support-admin-create-form{margin:16px 0 0}#dashboard .support-admin-page-panel .support-admin-account-list{max-height:64vh;overflow:auto;padding-right:2px}#dashboard .support-admin-page-panel .support-admin-account-row{grid-template-columns:minmax(0,1fr) auto}#dashboard .support-admin-accounts-toolbar{flex-wrap:wrap;justify-content:flex-end}#dashboard .support-admin-accounts-toolbar>span{color:var(--muted,#78899f)}#dashboard .support-admin-accounts-status{margin-top:10px;color:var(--muted,#6c7f97);font-size:10px}#dashboard .support-admin-page-panel .support-admin-empty{padding:24px 12px}:root[data-theme=dark] #dashboard #support-owner-nav{border-color:#304157;background:#142133}:root[data-theme=dark] .support-owner-nav-item{color:#a9bad0}:root[data-theme=dark] .support-owner-nav-item.active{border-color:#3a5680;background:#1d3555;color:#dce9ff}:root[data-theme=dark] #dashboard .support-owner-page-heading{border-color:#304157}:root[data-theme=dark] #dashboard .support-owner-page-heading h2{color:#e4edf8}:root[data-theme=dark] #dashboard .support-admin-panel-card{border-color:#34475f;background:#172538;color:#e4edf8}@media(max-width:800px){#dashboard #support-owner-nav{overflow-x:auto}#dashboard .support-owner-nav-item{white-space:nowrap;padding:8px 10px}#dashboard .support-admin-page-grid{grid-template-columns:minmax(0,1fr);overflow:auto}#dashboard .support-admin-page-panel .support-admin-account-list{max-height:none}#dashboard .support-owner-page-heading{align-items:flex-start;flex-wrap:wrap}}';
  ownerPageStyle.textContent += '#dashboard.owner-dashboard{display:flex;flex-direction:column;height:100dvh;min-height:100vh;max-height:100vh;overflow:hidden}#dashboard.owner-dashboard>.topbar{flex:0 0 auto;margin-bottom:12px}#dashboard.owner-dashboard>#support-owner-shell{display:grid;grid-template-columns:218px minmax(0,1fr);gap:15px;flex:1 1 0;min-height:0;min-width:0;width:100%}#dashboard.owner-dashboard #support-owner-nav{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:5px;width:100%;min-height:0;margin:0;padding:12px;border:1px solid var(--line,#dce5ef);border-radius:14px;background:var(--surface,#fff)}#dashboard.owner-dashboard #support-owner-nav:before{content:"WORKSPACE";display:block;padding:3px 9px 9px;color:var(--muted,#8796a9);font-size:9px;font-weight:850;letter-spacing:1px}#dashboard.owner-dashboard .support-owner-nav-item{display:flex;justify-content:flex-start;width:100%;min-height:42px;padding:10px 12px;text-align:left;border-radius:9px}#dashboard.owner-dashboard #support-owner-page-deck{min-height:0;min-width:0;width:100%;overflow:hidden}#dashboard.owner-dashboard .support-owner-page{min-height:0;min-width:0}#dashboard.owner-dashboard #support-owner-inbox-page{overflow:hidden}#dashboard.owner-dashboard #support-owner-inbox-page .stats{flex:0 0 auto}#dashboard.owner-dashboard #support-owner-inbox-page .workspace{height:auto;flex:1 1 0;min-height:0}#dashboard.owner-dashboard #support-owner-agent-page{overflow:hidden}#dashboard.owner-dashboard #support-owner-admin-page{overflow:hidden}#dashboard.owner-dashboard .support-owner-page-heading button{display:none!important}#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-grid{flex:1 1 auto;overflow:auto}#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-panel .support-admin-account-list{max-height:calc(100dvh - 245px)}:root[data-theme=dark] #dashboard.owner-dashboard #support-owner-nav{border-color:#304157;background:#142133}@media(max-width:900px){#dashboard.owner-dashboard>#support-owner-shell{grid-template-columns:185px minmax(0,1fr);gap:10px}#dashboard.owner-dashboard #support-owner-nav{padding:9px}}@media(max-width:700px){#dashboard.owner-dashboard{height:auto;min-height:100vh;max-height:none;overflow:visible}#dashboard.owner-dashboard>#support-owner-shell{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:10px;min-height:calc(100vh - 120px)}#dashboard.owner-dashboard #support-owner-nav{flex-direction:row;align-items:center;gap:5px;overflow-x:auto;min-height:0;padding:6px}#dashboard.owner-dashboard #support-owner-nav:before{display:none}#dashboard.owner-dashboard .support-owner-nav-item{width:auto;flex:0 0 auto;white-space:nowrap;min-height:38px;padding:8px 10px}#dashboard.owner-dashboard #support-owner-page-deck{min-height:65vh;overflow:visible}#dashboard.owner-dashboard #support-owner-inbox-page{overflow:visible}#dashboard.owner-dashboard #support-owner-inbox-page .workspace{min-height:65vh;height:auto}#dashboard.owner-dashboard #support-owner-agent-page{min-height:65vh;overflow:visible}#dashboard.owner-dashboard #support-team-chat-overlay.owner-team-chat-page{min-height:65vh}#dashboard.owner-dashboard #support-team-chat-overlay.owner-team-chat-page .team-chat-window{min-height:65vh;height:auto}#dashboard.owner-dashboard #support-owner-admin-page{overflow:visible}#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-grid{overflow:visible}#dashboard.owner-dashboard #support-owner-admin-page .support-admin-page-panel .support-admin-account-list{max-height:none}}';
  ownerPageStyle.textContent += '#dashboard #support-owner-shell{display:none;min-width:0;width:100%}#dashboard #support-owner-shell.hidden{display:none!important}#dashboard #support-owner-nav{display:none;flex-direction:column;align-items:stretch;gap:5px;width:100%;min-width:0;margin:0;padding:12px;border:1px solid var(--line,#dce5ef);border-radius:14px;background:var(--surface,#fff)}#dashboard #support-owner-nav .support-owner-nav-heading{padding:3px 9px 9px;color:var(--muted,#8796a9);font-size:9px;font-weight:850;letter-spacing:1px}.support-owner-nav-item{display:flex;align-items:center;justify-content:flex-start;gap:8px;width:100%;min-height:42px;padding:10px 12px;border:1px solid transparent;border-radius:9px;background:transparent;color:var(--muted,#65788f);font:inherit;font-size:11px;font-weight:750;text-align:left;cursor:pointer}.support-owner-nav-item:hover{background:var(--surface-soft,#f4f7fb);color:var(--ink,#233b56)}.support-owner-nav-item.active{border-color:#d7e4f7;background:#edf4ff;color:#214f9d}.support-owner-nav-item:focus-visible{outline:2px solid #6f99de;outline-offset:2px}.support-owner-nav-badge{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 5px;border-radius:20px;background:#dc2626;color:#fff;font-size:9px;font-weight:850}.support-owner-nav-badge[hidden]{display:none!important}#dashboard #support-owner-page-deck{display:flex;flex-direction:column;min-width:0;min-height:0;width:100%}#dashboard .support-owner-page{display:flex;flex:1 1 auto;flex-direction:column;min-width:0;min-height:0}#dashboard .support-owner-page.hidden{display:none!important}#dashboard #support-team-chat-overlay.owner-team-chat-page{position:relative;inset:auto;z-index:auto;display:flex;flex:1 1 auto;min-width:0;min-height:0;width:100%;padding:0;background:transparent}#dashboard #support-team-chat-overlay.owner-team-chat-page.hidden{display:none!important}#dashboard #support-team-chat-overlay.owner-team-chat-page .team-chat-window{width:100%;height:100%;max-width:none;max-height:none;border-radius:12px;box-shadow:none}#dashboard.owner-dashboard{display:flex!important;flex-direction:column;height:100dvh;min-height:100vh;max-height:100vh;overflow:hidden}#dashboard.owner-dashboard #support-owner-shell{display:grid!important;grid-template-columns:218px minmax(0,1fr);gap:15px;flex:1 1 auto;min-height:0;min-width:0;width:100%;overflow:hidden}#dashboard.owner-dashboard #support-owner-nav{display:flex!important;flex-direction:column}#dashboard.owner-dashboard #support-owner-page-deck{overflow:hidden}#dashboard.owner-dashboard #support-owner-inbox-page{overflow:hidden}#dashboard.owner-dashboard #support-owner-agent-page,#dashboard.owner-dashboard #support-owner-admin-page{overflow:hidden}#dashboard.owner-dashboard .support-owner-page-heading{display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:0 2px 10px;border-bottom:1px solid var(--line,#dce5ef)}#dashboard.owner-dashboard .support-owner-page-heading h2{margin:0;color:var(--ink,#243950);font-size:17px;font-weight:800}#dashboard.owner-dashboard .support-owner-page-heading p{margin:5px 0 0;color:var(--muted,#75869c);font-size:11px}#dashboard.owner-dashboard .support-admin-page-grid{display:grid;grid-template-columns:minmax(280px,.85fr) minmax(360px,1.15fr);gap:14px;min-height:0;overflow:auto;padding:2px 2px 12px}#dashboard.owner-dashboard .support-admin-panel-card{width:100%;min-width:0;max-width:none;padding:18px;border:1px solid var(--line,#dce5ef);border-radius:14px;background:var(--surface,#fff);color:var(--ink,#263c55)}:root[data-theme=dark] #dashboard.owner-dashboard #support-owner-nav{border-color:#304157;background:#142133}:root[data-theme=dark] #dashboard.owner-dashboard .support-owner-nav-item{color:#a9bad0}:root[data-theme=dark] #dashboard.owner-dashboard .support-owner-nav-item.active{border-color:#3a5680;background:#1d3555;color:#dce9ff}@media(max-width:1000px) and (min-width:701px){#dashboard.owner-dashboard #support-owner-shell{grid-template-columns:190px minmax(0,1fr);gap:10px}}@media(max-width:700px){#dashboard.owner-dashboard{height:auto;min-height:100vh;max-height:none;overflow:visible}#dashboard.owner-dashboard #support-owner-shell{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:10px;min-height:calc(100vh - 120px);overflow:visible}#dashboard.owner-dashboard #support-owner-nav{flex-direction:row;align-items:center;overflow-x:auto;gap:5px;padding:6px}#dashboard.owner-dashboard #support-owner-nav .support-owner-nav-heading{display:none}#dashboard.owner-dashboard .support-owner-nav-item{width:auto;flex:0 0 auto;white-space:nowrap;min-height:38px;padding:8px 10px}#dashboard.owner-dashboard #support-owner-page-deck{min-height:65vh;overflow:visible}#dashboard.owner-dashboard #support-owner-agent-page,#dashboard.owner-dashboard #support-owner-admin-page{overflow:visible}}#dashboard:not(.owner-dashboard) #support-owner-shell{display:grid!important;grid-template-columns:minmax(0,1fr);overflow:visible}#dashboard:not(.owner-dashboard) #support-owner-nav{display:none!important}#dashboard:not(.owner-dashboard) #support-owner-page-deck{display:block!important;overflow:visible}#dashboard:not(.owner-dashboard) #support-owner-inbox-page{display:flex!important}';  document.head.appendChild(ownerPageStyle);

  // Owner page visibility, history, and page-specific loading are owned by owner-dashboard.js.
  function navigateOwnerPage(page,writeHistory){
    if(!currentAdminUser||currentAdminUser.role!=="owner")return;
    if(["dashboard","inbox","agent-messages","manage-admins"].indexOf(page)<0)page="dashboard";
    var controller=window.CMMallOwnerDashboard;
    if(!controller||typeof controller.navigate!=="function"){
      console.error("CM Mall dashboard: Owner navigation controller is unavailable.");
      return;
    }
    controller.navigate(page,writeHistory);
  }
  var ownerOverviewRoot=document.getElementById("support-owner-dashboard-page");
  if(ownerOverviewRoot)ownerOverviewRoot.addEventListener("click",function(event){
    var action=event.target.closest("[data-overview-page]");
    if(action){var target=ownerNav.querySelector('[data-owner-page="'+action.getAttribute("data-overview-page")+'"]');if(target)target.click();return;}
    var item=event.target.closest("[data-overview-conversation-id]");
    if(item){var id=item.getAttribute("data-overview-conversation-id");var inbox=ownerNav.querySelector('[data-owner-page="inbox"]');if(inbox)inbox.click();if(id)openConversation(id);}
  });
  function syncOwnerNavigation(){
    var authenticated=!!currentAdminUser;
    var isOwner=authenticated&&currentAdminUser.role==="owner";
    ownerShell.classList.toggle("hidden",!authenticated);
    ownerShell.style.display=authenticated?"grid":"none";
    ownerNav.style.display=isOwner?"flex":"none";
    dashboard.classList.toggle("owner-dashboard",isOwner);
    dashboard.dataset.adminRole=isOwner?"owner":(authenticated?"admin":"signed-out");
    if(!isOwner){
      ownerOverviewPage.classList.add("hidden");
      ownerInboxPage.classList.remove("hidden");
      ownerAgentPage.classList.add("hidden");
      ownerAdminPage.classList.add("hidden");
      teamChatOverlay.classList.remove("owner-team-chat-page");
      teamChatOverlay.classList.add("hidden");
    }
  }
  document.addEventListener("support-admin-authenticated",syncOwnerNavigation);
  var baseUpdateAdminIdentity=updateAdminIdentity;
  updateAdminIdentity=function(){
    baseUpdateAdminIdentity();
    syncOwnerNavigation();
  };
  syncOwnerNavigation();

  
  var teamChatTopActions=document.querySelector(".top-actions");
  if(teamChatTopActions)teamChatTopActions.insertBefore(teamChatButton,document.getElementById("logout"));

  var teamSelectedAgentId=null,teamThreads=[],teamPoll=null,teamBusy=false,teamThreadRequestBusy=false,teamPresenceTimer=null,teamTypingLeaseTimer=null,teamTypingActive=false,teamAutoSelectOnOpen=false;
  var teamThreadNode=document.getElementById("team-chat-threads");
  var teamMessagesNode=document.getElementById("team-chat-messages");
  var teamStatusNode=document.getElementById("team-chat-status");
  var teamInput=document.getElementById("team-chat-input");
  var teamSend=document.getElementById("team-chat-send");
  var teamForm=document.getElementById("team-chat-form");
  var teamBackButton=document.getElementById("team-chat-back");
  function teamSyncMobileView(){teamChatOverlay.classList.toggle("thread-selected",teamSelectedAgentId!==null);}
  function teamClearSelectedThread(returnFocus){teamStopTyping();teamSelectedAgentId=null;teamInput.value="";teamInput.disabled=true;teamSend.disabled=true;teamMessagesNode.innerHTML='<div class="team-chat-empty">Select a conversation to view messages.</div>';teamSetPeerStatus({online:false,typing:false});teamStatusNode.textContent="";teamRenderThreads();teamSyncMobileView();if(returnFocus){var first=teamThreadNode.querySelector("button");if(first)first.focus();else teamBackButton.focus();}}

  function teamSetPeerStatus(status){
    status=status||{};
    var dot=document.getElementById("team-chat-peer-dot");
    var label=document.getElementById("team-chat-peer-status");
    if(!dot||!label)return;
    dot.classList.toggle("online",status.online===true);
    dot.classList.toggle("offline",status.online!==true);
    dot.classList.toggle("typing",status.typing===true);
    label.textContent=status.typing?"Typing…":(status.online?"Online":"Offline");
    label.title=status.online?"Active recently":"Not currently active";
  }
  function teamPostPresence(online){
    if(!currentAdminUser)return Promise.resolve();
    return api("/admin/team-chat/presence",{method:"POST",body:JSON.stringify({online:!!online})}).catch(function(){});
  }
  function teamSendTypingState(typing){
    if(!currentAdminUser||!teamSelectedAgentId)return Promise.resolve();
    return api("/admin/team-chat/typing",{method:"POST",body:JSON.stringify({agentId:teamSelectedAgentId,isTyping:!!typing})}).catch(function(){});
  }
  function teamStopTyping(){
    if(teamTypingLeaseTimer){clearInterval(teamTypingLeaseTimer);teamTypingLeaseTimer=null;}
    if(teamTypingActive){teamTypingActive=false;teamSendTypingState(false);}
  }
  function teamStartTyping(){
    if(!teamSelectedAgentId||!currentAdminUser||!teamInput.value.trim())return;
    if(!teamTypingActive){teamTypingActive=true;teamSendTypingState(true);}
    if(!teamTypingLeaseTimer){teamTypingLeaseTimer=setInterval(function(){
      if(document.activeElement===teamInput&&teamInput.value.trim())teamSendTypingState(true);
      else teamStopTyping();
    },3000);}
  }
  function teamStartPresence(){
    if(teamPresenceTimer)clearInterval(teamPresenceTimer);
    teamPostPresence(!document.hidden);
    teamPresenceTimer=setInterval(function(){if(currentAdminUser&&!document.hidden)teamPostPresence(true);},15000);
  }
  function teamSetUnread(threads){
    var unread=threads.reduce(function(sum,t){return sum+Number(t.unread||0);},0);
    teamChatUnread.textContent=unread>99?"99+":String(unread);
    teamChatUnread.style.display=unread===0?"none":"inline-grid";
    teamChatButton.classList.toggle("has-unread",unread>0);
    teamChatButton.setAttribute("aria-label",(currentAdminUser?(currentAdminUser.role==="owner"?"Agent Messages":currentAdminUser.role==="admin"?"Team Messages":"Contact to Owner"):"Private messages")+(unread>0?", "+unread+" unread messages":""));
    teamChatButton.title=unread>0?unread+" unread message"+(unread===1?"":"s"):"Open private messages";
    if(ownerAgentNavBadge){
      ownerAgentNavBadge.textContent=unread>99?"99+":String(unread);
      ownerAgentNavBadge.hidden=unread===0;
    }
  }
  function teamRenderThreads(){
    teamThreadNode.textContent="";
    if(!teamThreads.length){
      var empty=document.createElement("div");empty.className="team-chat-empty";
      empty.textContent="No Agent accounts are available yet.";teamThreadNode.appendChild(empty);return;
    }
    teamThreads.forEach(function(t,index){
      var button=document.createElement("button");button.type="button";
      button.className="team-chat-thread"+(Number(t.agentId)===Number(teamSelectedAgentId)?" active":"")+(Number(t.unread||0)>0?" has-unread":"");
      button.setAttribute("data-agent-id",String(t.agentId));
      var name=document.createElement("strong");name.textContent="Agent "+(index+1);
      var details=document.createElement("small");details.textContent=t.displayName+(t.active===false?" · Disabled":"");
      var presence=document.createElement("span");presence.className="team-chat-peerline";
      var dot=document.createElement("span");dot.className="team-chat-presence-dot "+(t.peerTyping?"typing":(t.peerOnline?"online":"offline"));
      var statusText=document.createElement("span");statusText.textContent=t.peerTyping?"Typing…":(t.peerOnline?"Online":"Offline");
      presence.append(dot,statusText);button.append(name,details,presence);
      if(t.unread){var badge=document.createElement("span");badge.className="unread";badge.textContent=t.unread+" unread";button.appendChild(badge);}
      var preview=document.createElement("small");preview.textContent=t.latestMessage||"No messages yet";button.appendChild(preview);
      button.addEventListener("click",function(){
        if(Number(teamSelectedAgentId)!==Number(t.agentId))teamStopTyping();
        teamSelectedAgentId=Number(t.agentId);
        teamSyncMobileView();
        teamInput.disabled=false;
        teamSend.disabled=!!teamBusy;
        teamRenderThreads();
        teamLoadMessages().then(function(){if(teamSelectedAgentId)teamInput.focus();});
      });
      teamThreadNode.appendChild(button);
    });
  }
  function teamRenderMessages(items){
    var wasAtBottom=teamMessagesNode.scrollHeight-teamMessagesNode.scrollTop-teamMessagesNode.clientHeight<=28;
    teamMessagesNode.textContent="";
    if(!items.length){var empty=document.createElement("div");empty.className="team-chat-empty";empty.textContent="No messages yet. Start the conversation.";teamMessagesNode.appendChild(empty);return;}
    items.forEach(function(m){
      var bubble=document.createElement("article");bubble.className="team-chat-bubble"+(m.isMine?" mine":"");
      var sender=document.createElement("strong");sender.textContent=m.senderName+(m.senderRole==="owner"?" · Owner":m.senderRole==="agent"?" · Agent":" · Admin");
      var body=document.createElement("p");body.textContent=m.body;
      var meta=document.createElement("div");meta.className="team-chat-message-meta";
      var time=document.createElement("time");time.textContent=formatTime(m.createdAt);meta.appendChild(time);
      if(m.isMine){var receipt=document.createElement("span");receipt.className="team-chat-receipt "+(m.seenByRecipient?"seen":"unseen");receipt.textContent=m.seenByRecipient?"✓✓ Seen":"✓ Unseen";receipt.setAttribute("aria-label",m.seenByRecipient?"Seen by recipient":"Not yet seen by recipient");meta.appendChild(receipt);}
      bubble.append(sender,body,meta);teamMessagesNode.appendChild(bubble);
    });
    if(wasAtBottom)teamMessagesNode.scrollTop=teamMessagesNode.scrollHeight;
  }
  function teamLoadThreads(refreshSelected){
    if(!currentAdminUser||teamThreadRequestBusy)return Promise.resolve();
    teamThreadRequestBusy=true;
    return api("/admin/team-chat/threads").then(function(d){
      teamThreads=d.threads||[];
      if(currentAdminUser.role==="agent"&&teamAutoSelectOnOpen){teamSelectedAgentId=teamThreads.length?teamThreads[0].agentId:null;teamAutoSelectOnOpen=false;}
      else if(teamSelectedAgentId!==null&&!teamThreads.some(function(t){return Number(t.agentId)===Number(teamSelectedAgentId);}))teamSelectedAgentId=null;
      teamSetUnread(teamThreads);
      teamRenderThreads();
      teamSyncMobileView();
      var selectedExists=teamThreads.some(function(t){return Number(t.agentId)===Number(teamSelectedAgentId);});
      if(refreshSelected&&selectedExists&&!teamChatOverlay.classList.contains("hidden"))return teamLoadMessages();
      if(!selectedExists){
        teamSelectedAgentId=null;
        teamMessagesNode.innerHTML='<div class="team-chat-empty">Select an Agent to view messages.</div>';
        teamSetPeerStatus({online:false,typing:false});
        teamInput.disabled=true;teamSend.disabled=true;
        teamSyncMobileView();
      }
    }).catch(function(e){teamStatusNode.textContent=e.message;})
      .finally(function(){teamThreadRequestBusy=false;});
  }
  function teamLoadMessages(){
    if(!teamSelectedAgentId||!currentAdminUser){
      teamInput.disabled=true;
      teamSend.disabled=true;
      return Promise.resolve();
    }
    // Keep the composer and Send button stable during background polling.
    // Only the submit handler disables Send while a message is being sent.
    teamInput.disabled=false;
    return api("/admin/team-chat/messages?agentId="+encodeURIComponent(teamSelectedAgentId)).then(function(d){
      var subtitle=document.getElementById("team-chat-subtitle");
      if(subtitle){
        if(currentAdminUser.role!=="agent"){
          var index=teamThreads.findIndex(function(t){return Number(t.agentId)===Number(teamSelectedAgentId);});
          subtitle.textContent="Private conversation with Agent "+(index+1)+" · "+d.agent.displayName;
        }else subtitle.textContent="Private conversation with Owner";
      }
      teamSetPeerStatus(d.peerStatus);
      teamRenderMessages(d.messages||[]);
      return api("/admin/team-chat/threads").then(function(next){
        teamThreads=next.threads||[];teamSetUnread(teamThreads);teamRenderThreads();
      });
    }).catch(function(e){teamStatusNode.textContent=e.message;})
      .finally(function(){
        teamInput.disabled=!teamSelectedAgentId;
        teamSend.disabled=!teamSelectedAgentId||teamBusy;
      });
  }
  function currentUserRoleLabel(){return currentAdminUser&&currentAdminUser.role==="admin"?"Team Messages":"Agent Messages";}
  function teamOpen(){
    if(!currentAdminUser)return;
    var isOwner=currentAdminUser.role==="owner";
    if(isOwner){
      teamChatLabel.textContent=currentUserRoleLabel();
      teamChatOverlay.classList.add("owner-team-chat-page");
      navigateOwnerPage("agent-messages");
      // Owner should always land on the Agent list, never an automatically
      // reopened conversation. A conversation opens only after an Agent is
      // explicitly selected from the list.
      teamStopTyping();
      teamSelectedAgentId=null;
      teamInput.value="";
      teamInput.disabled=true;
      teamSend.disabled=true;
      teamMessagesNode.innerHTML='<div class="team-chat-empty">Select an Agent to view messages.</div>';
      teamSetPeerStatus({online:false,typing:false});
      var subtitle=document.getElementById("team-chat-subtitle");
      if(subtitle)subtitle.textContent="Select an Agent to view messages.";
    }
    teamChatOverlay.classList.toggle("agent-view",currentAdminUser.role==="agent");
    document.getElementById("team-chat-title").textContent=currentAdminUser.role==="owner"?"Agent Messages":currentAdminUser.role==="admin"?"Team Messages":"Contact to Owner";
    var closeControl=document.getElementById("team-chat-close");
    if(closeControl){
      closeControl.textContent=isOwner?"Back to Inbox":"Close";
      closeControl.setAttribute("aria-label",isOwner?"Back to Inbox":"Close conversation");
    }
    if(!isOwner){
      teamChatOverlay.classList.remove("owner-team-chat-page");
      document.body.appendChild(teamChatOverlay);
    }
    teamChatOverlay.classList.remove("hidden");
    teamAutoSelectOnOpen=currentAdminUser.role==="agent"&&teamSelectedAgentId===null;
    teamSyncMobileView();
    teamStatusNode.textContent="";
    teamLoadThreads(true).then(function(){teamSyncMobileView();if(teamSelectedAgentId)teamInput.focus();});
  }
  function teamClose(){
    teamStopTyping();
    teamChatOverlay.classList.add("hidden");
    if(currentAdminUser&&currentAdminUser.role==="owner"){
      navigateOwnerPage("inbox");
    }else if(teamChatButton&&!teamChatButton.classList.contains("hidden")){
      teamChatButton.focus();
    }
  }
  teamChatButton.addEventListener("click",teamOpen);
  document.getElementById("logout").addEventListener("click",function(){teamStopTyping();teamPostPresence(false);if(teamPresenceTimer){clearInterval(teamPresenceTimer);teamPresenceTimer=null;}},{capture:true});
  document.addEventListener("visibilitychange",function(){if(!currentAdminUser)return;if(document.hidden){teamStopTyping();teamPostPresence(false);}else teamPostPresence(true);});
  document.getElementById("team-chat-close").addEventListener("click",teamClose);
  teamBackButton.addEventListener("click",function(){teamClearSelectedThread(true);});
  teamChatOverlay.addEventListener("click",function(e){if(e.target===teamChatOverlay)teamClose();});
  teamInput.addEventListener("input",function(){if(teamInput.value.trim())teamStartTyping();else teamStopTyping();});
  teamInput.addEventListener("blur",teamStopTyping);
  teamForm.addEventListener("submit",function(e){
    e.preventDefault();
    var body=teamInput.value.trim();
    if(!body||!teamSelectedAgentId||teamBusy)return;
    teamStopTyping();
    teamBusy=true;teamSend.disabled=true;teamStatusNode.textContent="Sending…";
    api("/admin/team-chat/messages",{method:"POST",body:JSON.stringify({agentId:teamSelectedAgentId,message:body})})
      .then(function(){teamInput.value="";teamStatusNode.textContent="Message sent.";return teamLoadMessages().then(function(){teamInput.focus();});})
      .catch(function(err){teamStatusNode.textContent=err.message;})
      .finally(function(){teamBusy=false;teamSend.disabled=!teamSelectedAgentId;});
  });
  teamInput.addEventListener("keydown",function(e){
    if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!e.defaultPrevented){e.preventDefault();teamForm.requestSubmit();}
  });
  // Escape handling is centralized at window level below so overlays close before threads are deselected.
  teamChatOverlay.addEventListener("keydown",function(e){
    if((e.key==="ArrowDown"||e.key==="ArrowUp")&&currentAdminUser&&currentAdminUser.role!=="agent"&&e.target.closest(".team-chat-threads")){
      var buttons=Array.prototype.slice.call(teamThreadNode.querySelectorAll("button:not(:disabled)"));
      if(!buttons.length)return;
      e.preventDefault();
      var index=buttons.indexOf(document.activeElement);
      var next=e.key==="ArrowDown"?(index+1)%buttons.length:(index<=0?buttons.length-1:index-1);
      buttons[next].focus();
    }
    if((e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.defaultPrevented&&e.target!==document.getElementById("team-chat-close")){
      e.preventDefault();teamForm.requestSubmit();
    }
  });
  // Keep unread notifications current even while the contact window is closed.
  // Polling only reads thread summaries; it marks messages read only after opening
  // the selected conversation.
  document.addEventListener("support-admin-authenticated",function(){
    teamChatLabel.textContent=currentAdminUser?(currentAdminUser.role==="owner"?"Agent Messages":currentAdminUser.role==="admin"?"Team Messages":"Contact to Owner"):"Private messages";
    teamStartPresence();
    teamLoadThreads(false);
    if(!teamPoll){
      teamPoll=setInterval(function(){
        if(currentAdminUser&&!document.hidden&&!teamThreadRequestBusy){
          teamLoadThreads(!teamChatOverlay.classList.contains("hidden"));
        }
      },3000);
    }
  });
  teamLoadThreads(false);
  updateAdminIdentity();
  syncOwnerNavigation();
  if(typeof renderList==="function"){var baseRenderList=renderList;renderList=function(){baseRenderList();renderAssignment();};}
var inboxToggle=document.createElement("button");
  inboxToggle.type="button";
  inboxToggle.className="chat-header-tool inbox-pane-toggle";
  inboxToggle.textContent="Inbox";
  inboxToggle.title="Collapse conversations list";
  inboxToggle.setAttribute("aria-label","Collapse conversations list");
  var chatMoreWrap=document.createElement("div");
  chatMoreWrap.className="chat-more-menu hidden";
  chatMoreWrap.setAttribute("aria-label","Conversation actions");
  chatMoreTrigger=document.createElement("button");
  chatMoreTrigger.type="button";
  chatMoreTrigger.className="chat-header-tool chat-more-trigger";
  chatMoreTrigger.textContent="…";
  chatMoreTrigger.title="More conversation actions";
  chatMoreTrigger.setAttribute("aria-label","More conversation actions");
  chatMoreTrigger.setAttribute("aria-haspopup","menu");
  chatMoreTrigger.setAttribute("aria-expanded","false");
  chatMorePanel=document.createElement("div");
  chatMorePanel.className="chat-more-panel hidden";
  chatMorePanel.setAttribute("role","menu");
  customerPanelToggle.setAttribute("role","menuitem");
  customerPanelToggle.classList.add("chat-more-details");
  chatMorePanel.appendChild(customerPanelToggle);
  if(deleteButton){
    deleteButton.classList.add("chat-more-delete");
    deleteButton.setAttribute("role","menuitem");
    deleteButton.textContent="Delete conversation";
    chatMorePanel.appendChild(deleteButton);
  }
  chatMoreWrap.append(chatMoreTrigger,chatMorePanel);
  chatActions.insertBefore(inboxToggle,assignment);
  chatActions.append(chatMoreWrap);
  var customerPanelManualState=false,customerPanelConversationId="";
  function getCustomerPanelAvailableWidth(){
    var ownerDeck=document.getElementById("support-owner-page-deck");
    var target=dashboard.classList.contains("owner-dashboard")&&ownerDeck?ownerDeck:workspace;
    var width=target&&target.getBoundingClientRect?target.getBoundingClientRect().width:0;
    return width||window.innerWidth||0;
  }
  function applyDetailsDrawerState(){
    var selectedId=activeId||"";
    if(selectedId!==customerPanelConversationId){customerPanelConversationId=selectedId;customerPanelManualState=false;}
    var wideThreshold=dashboard.classList.contains("owner-dashboard")?1100:1200;
    var wideLayout=getCustomerPanelAvailableWidth()>=wideThreshold;
    var visible=!!selectedId&&(customerPanelManualState===null?wideLayout:customerPanelManualState);
    toolsSidebar.classList.toggle("hidden",!visible);
    dashboard.classList.toggle("details-open",visible);
    customerPanelToggle.hidden=!selectedId;
    customerPanelToggle.classList.toggle("active",visible);
    customerPanelToggle.setAttribute("aria-expanded",String(visible));
    customerPanelToggle.title=visible?"Close Customer Panel":"Open Customer Panel";
    customerPanelToggle.setAttribute("aria-label",customerPanelToggle.title);
  }
  function setIsDetailsOpen(){
    applyDetailsDrawerState();
  }
  function updateInboxHeaderControls(){
    var tablet=window.matchMedia?window.matchMedia("(min-width:801px) and (max-width:1200px)").matches:(window.innerWidth>800&&window.innerWidth<=1200);
    inboxToggle.hidden=!tablet;
    var collapsed=workspace.classList.contains("inbox-collapsed");
    inboxToggle.textContent=collapsed?"Show Inbox":"Inbox";
    inboxToggle.title=collapsed?"Show conversations list":"Collapse conversations list";
    inboxToggle.setAttribute("aria-label",inboxToggle.title);
  }
  function updateChatHeaderActions(){
    var role=currentAdminUser&&currentAdminUser.role?currentAdminUser.role:"";
    var canDelete=role!=="agent"&&!!activeId&&deleteButton&&!deleteButton.hidden&&!deleteButton.classList.contains("hidden");
    var hasActiveConversation=!!activeId;
    chatMoreWrap.classList.toggle("hidden",!hasActiveConversation);
    if(customerPanelToggle){customerPanelToggle.hidden=!hasActiveConversation;customerPanelToggle.textContent=toolsSidebar&&!hasClass(toolsSidebar,"hidden")?"Hide details":"Details";}
    if(deleteButton){deleteButton.hidden=!canDelete;deleteButton.classList.toggle("hidden",!canDelete);}
    if(!hasActiveConversation){
      chatMorePanel.classList.add("hidden");
      chatMoreTrigger.setAttribute("aria-expanded","false");
    }
    updateInboxHeaderControls();
  }
  chatMoreTrigger.addEventListener("click",function(){
    var open=chatMorePanel.classList.contains("hidden");
    chatMorePanel.classList.toggle("hidden",!open);
    chatMoreTrigger.setAttribute("aria-expanded",String(open));
  });
  inboxToggle.addEventListener("click",function(){
    workspace.classList.toggle("inbox-collapsed");
    updateInboxHeaderControls();
  });
  document.addEventListener("pointerdown",function(event){
    if(!chatMoreWrap.contains(event.target)&&!chatMorePanel.classList.contains("hidden")){
      chatMorePanel.classList.add("hidden");
      chatMoreTrigger.setAttribute("aria-expanded","false");
    }
  });
  if(deleteButton)deleteButton.addEventListener("click",function(){
    chatMorePanel.classList.add("hidden");
    chatMoreTrigger.setAttribute("aria-expanded","false");
  });
  var openConversationBeforeDrawer=openConversation;
  openConversation=function(id,silent){
    var promise=openConversationBeforeDrawer(id,silent);
    applyDetailsDrawerState();
    promise.then(function(){if(activeId===id){applyDetailsDrawerState();updateChatHeaderActions();}});
    return promise;
  };
  var clearSelectionBeforeDrawer=clearSelection;
  clearSelection=function(){
    clearSelectionBeforeDrawer();
    setIsDetailsOpen(false);
    updateChatHeaderActions();
  };
  document.addEventListener("support-admin-authenticated",updateChatHeaderActions);
  window.addEventListener("resize",function(){updateInboxHeaderControls();applyDetailsDrawerState();});
  applyDetailsDrawerState();
  updateChatHeaderActions();
})();


/* Customer Inbox — compact enterprise support desk polish */
var inboxPolishStyle=document.createElement("style");
inboxPolishStyle.id="cm-customer-inbox-saas-polish";
inboxPolishStyle.textContent=`
  #dashboard .topbar{align-items:center;gap:16px;margin-bottom:12px;padding:0 0 12px;border-bottom:1px solid #27364a}
  #dashboard .topbrand{gap:10px;min-width:0}
  #dashboard .topbrand .mark{width:36px;height:36px;border-radius:11px;font-size:14px}
  #dashboard .topbrand h1{font-size:16px;font-weight:780;letter-spacing:-.45px}
  #dashboard .topbrand p{font-size:10px}
  #dashboard .top-actions{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;min-width:0}
  #dashboard #connection{display:none!important}
  #dashboard .top-actions .quiet,#dashboard .top-actions .theme-toggle{display:inline-flex;align-items:center;justify-content:center;min-height:35px;height:35px;padding:0 11px;border-radius:9px;font-size:10px;font-weight:700;white-space:nowrap}
  #dashboard .top-actions .refresh-button{display:inline-flex;align-items:center;justify-content:center;flex:0 0 36px;width:36px;min-width:36px;height:36px;min-height:36px;padding:0;border-radius:9px}
  #dashboard .refresh-button #refresh-label{display:none}
  #dashboard .refresh-icon{width:17px;height:17px}
  #dashboard .support-health{display:inline-flex;align-items:center;gap:7px;min-height:34px;padding:0 10px;border:1px solid #28553f;border-radius:9px;background:#142e25;color:#9cdbb6;font-size:9px;font-weight:750;white-space:nowrap}
  #dashboard .support-health:before{width:6px;height:6px;box-shadow:0 0 0 3px rgba(63,190,126,.12)}
  #dashboard .support-health.degraded{border-color:#6e5430;background:#302719;color:#e7c180}
  #dashboard .support-admin-identity{display:inline-flex;align-items:center;justify-content:center;max-width:180px;min-height:34px;padding:0 10px;border:1px solid #3b5270;border-radius:9px;background:#17273c;color:#c6d8f1;font-size:10px;font-weight:750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #dashboard .inbox-title{gap:8px;min-width:0}
  #dashboard .inbox-title h2{white-space:nowrap}
  #dashboard .inbox-activity-button{display:inline-flex;align-items:center;justify-content:center;min-height:28px;margin-left:auto;padding:0 8px;border:1px solid transparent;border-radius:7px;background:transparent;color:#8ea3c0;font:inherit;font-size:9px;font-weight:700;white-space:nowrap}
  #dashboard .inbox-activity-button:hover{border-color:#344b69;background:#1b2d44;color:#d5e4fa}
  #dashboard .stats{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:9px;min-width:0}
  #dashboard .stats .stat{appearance:none;-webkit-appearance:none;display:flex;align-items:center;justify-content:flex-start;gap:10px;width:100%;min-width:0;min-height:64px;padding:10px 12px;border:1px solid #2b3b50;border-radius:12px;background:linear-gradient(145deg,#17263a,#121e2e);box-shadow:0 2px 8px rgba(0,0,0,.16);color:#e7eef8;font:inherit;text-align:left;cursor:pointer;transition:border-color .16s ease,background .16s ease,box-shadow .16s ease,transform .16s ease}
  #dashboard .stats .stat:before{display:none!important}
  #dashboard .stats .stat:hover{border-color:#466184;background:#1a2d45;box-shadow:0 7px 16px rgba(0,0,0,.2);transform:translateY(-1px)}
  #dashboard .stats .stat:focus-visible{outline:2px solid #83aaff;outline-offset:2px}
  #dashboard .stats .stat.is-selected,#dashboard .stats .stat[aria-pressed=true]{border-color:#5378b2;background:linear-gradient(145deg,#1e3655,#172b45);box-shadow:inset 0 0 0 1px rgba(135,174,245,.12),0 5px 14px rgba(0,0,0,.18)}
  #dashboard .stats .stat-icon{display:grid;place-items:center;flex:0 0 34px;width:34px;height:34px;margin:0;border:1px solid #3b5270;border-radius:10px;background:#20324b;color:#a9c5ef}
  #dashboard .stats .stat-icon svg{display:block;width:19px!important;height:19px!important;min-width:19px;min-height:19px;max-width:19px;max-height:19px;fill:none!important;stroke:currentColor!important;stroke-width:1.65!important;stroke-linecap:round;stroke-linejoin:round}
  #dashboard .stats .stat-copy{display:flex;flex-direction:column;justify-content:center;gap:4px;min-width:0}
  #dashboard .stats .stat-label{display:block;overflow:hidden;color:#9aabc1;font-size:9px;font-weight:700;line-height:1.2;letter-spacing:.1px;text-overflow:ellipsis;white-space:nowrap}
  #dashboard .stats .stat strong{display:block;margin:0;color:#edf3fb;font-size:20px;font-weight:820;line-height:1.05;letter-spacing:-.35px;font-variant-numeric:tabular-nums}
  #dashboard .stats .stat-unread .stat-icon{border-color:#405b88;background:#1b3151;color:#a9c5ff}
  #dashboard .stats .stat-open .stat-icon,#dashboard .stats .stat-online .stat-icon{border-color:#315e4b;background:#183527;color:#79d4a8}
  #dashboard .stats .stat-closed .stat-icon{border-color:#405064;background:#202d3e;color:#aab9cc}
  #dashboard .inbox{background:#111d2c;border-right:1px solid #28384c}
  #dashboard .inbox-head{padding:13px 14px 12px;background:#111d2c;border-bottom:1px solid #28384c}
  #dashboard .inbox-title h2{color:#e5edf8;font-size:12px;font-weight:800}
  #dashboard .inbox-title .muted{color:#8295ad;font-size:9px}
  #dashboard .inbox-title>.inbox-activity-button{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;min-height:28px;height:28px;margin-left:auto;padding:0 9px;border:1px solid #34465b!important;border-radius:7px;background:transparent!important;color:#9aabc1!important;font:inherit;font-size:9px;font-weight:700;white-space:nowrap;box-shadow:none!important}
  #dashboard .inbox-title>.inbox-activity-button:hover{border-color:#58769f!important;background:#1b2d44!important;color:#e3edf9!important}
  #dashboard .search-section{margin-top:10px}
  #dashboard .search-label{margin-bottom:5px;color:#899cb5;font-size:9px;font-weight:700}
  #dashboard .search-control{min-height:36px;border:1px solid #34465d;border-radius:9px;background:#0d1827;box-shadow:none}
  #dashboard .search-control:focus-within{border-color:#668bc4;box-shadow:0 0 0 3px rgba(94,139,212,.14)}
  #dashboard .search-control .search{height:34px;margin:0;padding:0 8px;background:transparent;color:#e5edf8;font-size:10px}
  #dashboard .search-control .search::placeholder{color:#7589a3}
  #dashboard .filters{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin-top:9px;padding:3px;border:1px solid #2c3e54;border-radius:10px;background:#0d1827}
  #dashboard .filters .filter{display:flex;align-items:center;justify-content:center;min-width:0;min-height:29px;padding:5px 7px;border:1px solid transparent;border-radius:7px;background:transparent;color:#91a3bb;font-size:9px;font-weight:750;line-height:1.2}
  #dashboard .filters .filter:hover{background:#1a2a40;color:#dce8f8}
  #dashboard .filters .filter.active{border-color:#3d5c89;background:#203754;color:#d7e6ff;box-shadow:none}
  #dashboard .quick-filters{display:grid!important;grid-template-columns:62px 62px minmax(0,1fr);align-items:center;gap:5px;margin-top:7px}
  #dashboard .quick-filter,#dashboard .language-filter{min-width:0;min-height:30px;height:30px;padding:5px 7px;border:1px solid #32445b;border-radius:8px;background:#152439;color:#a9bad0;font-size:9px;font-weight:700}
  #dashboard .quick-filter{white-space:nowrap}
  #dashboard .quick-filter:hover{border-color:#4b668a;background:#1d3049;color:#e4edfa}
  #dashboard .quick-filter.active{border-color:#4d70a5;background:#203956;color:#d4e4ff;box-shadow:inset 0 0 0 1px rgba(122,164,232,.08)}
  #dashboard .language-filter{width:100%;grid-column:auto;padding:0 6px;font-weight:600}
  #dashboard .list{padding:5px 7px;background:#0d1827}
  #dashboard .item{display:flex;align-items:stretch;gap:2px;margin:2px 0;border:1px solid transparent;border-bottom:1px solid #24344a;border-radius:9px;background:transparent}
  #dashboard .item:hover{border-color:#31445e;background:#17263a;box-shadow:none}
  #dashboard .item.active{border-color:#3e5d87;background:#1b304c;box-shadow:inset 0 0 0 1px rgba(127,165,226,.07)}
  #dashboard .item:before{left:0;top:8px;bottom:8px;width:2px;border-radius:0 3px 3px 0}
  #dashboard .item-main{min-height:62px;gap:9px;padding:9px 5px 9px 10px}
  #dashboard .item-avatar{flex-basis:32px;width:32px;height:32px;border:1px solid #3a5271;border-radius:10px;background:#1c304a;color:#b9cfee;font-size:10px}
  #dashboard .item-row{display:flex;align-items:center;justify-content:space-between;gap:7px;min-width:0}
  #dashboard .item-name{display:flex;align-items:center;gap:6px;min-width:0;color:#dce6f3;font-size:10px;font-weight:760}
  #dashboard .customer-name{min-width:0}
  #dashboard .item-time{color:#7f92ac;font-size:8px;font-weight:650;font-variant-numeric:tabular-nums}
  #dashboard .customer-online-dot{flex:0 0 7px;width:7px;height:7px;box-shadow:0 0 0 2px rgba(49,194,126,.12)}
  #dashboard .item-preview-row{justify-content:flex-start;gap:6px;margin-top:4px;min-width:0}
  #dashboard .item-handle{flex:0 0 auto;max-width:74px;overflow:hidden;color:#86a0c1;font-size:8px;font-weight:700;text-overflow:ellipsis;white-space:nowrap}
  #dashboard .item-preview{min-width:0;margin:0;color:#899bb3;font-size:8px;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #dashboard .item.has-unread .customer-name{color:#e5efff}
  #dashboard .item.has-unread .item-preview{color:#b7c9df}
  #dashboard .item-closed-label{border-color:#3b4c60;background:#202d3e;color:#a8b7ca}
  #dashboard .item-menu-trigger{align-self:center;flex:0 0 26px;width:26px;height:28px;margin:0 4px 0 0;border-radius:7px;color:#8397b1}
  #dashboard .item-menu-trigger:hover,#dashboard .item-menu-trigger[aria-expanded=true]{border-color:#3c5677;background:#203550;color:#e3edfa}
  #dashboard .chat{background:#101b2a}
  #dashboard .chat-head{min-height:66px;padding:11px 15px;border-bottom:1px solid #27374b;background:#132237}
  #dashboard .chat-customer-avatar{flex-basis:36px;width:36px;height:36px;border:1px solid #3b5476;border-radius:10px;background:#203653;color:#c8dcfa;font-size:11px}
  #dashboard .chat-customer-heading .customer{color:#e8f0fb;font-size:13px;font-weight:780}
  #dashboard .chat-head .customer-meta{color:#8ea1ba;font-size:9px}
  #dashboard .retention-notice{display:flex!important;align-items:center;min-height:28px;flex:0 0 auto;margin:0;padding:5px 15px;border:0;border-bottom:1px solid #25354a;border-radius:0;background:#111e2d;color:#91a3bb;font-size:9px;line-height:1.3}
  #dashboard .retention-notice:before{content:"";display:inline-block;flex:0 0 5px;width:5px;height:5px;margin-right:8px;border-radius:50%;background:#7198ce}
  #dashboard .conversation-open .retention-notice,#dashboard .chat .retention-notice{display:flex!important}
  #dashboard .messages{background:#0d1725;padding:20px 22px;gap:12px}
  #dashboard .conversation-state{min-height:180px;padding:20px}
  #dashboard .conversation-state-unselected{gap:7px}
  #dashboard .conversation-state-unselected h3{margin:0;color:#cbd8e9;font-size:13px;font-weight:750}
  #dashboard .conversation-state-unselected p{margin:0;color:#8296b0;font-size:10px;line-height:1.5}
  #dashboard .composer{display:flex;align-items:center;gap:8px;flex:0 0 auto;margin:10px 13px 13px;padding:7px;border:1px solid #344760;border-radius:12px;background:#142338;box-shadow:0 3px 12px rgba(0,0,0,.14);transition:border-color .16s ease,box-shadow .16s ease}
  #dashboard .composer:focus-within{border-color:#658bc7;box-shadow:0 0 0 3px rgba(98,144,214,.15),0 4px 14px rgba(0,0,0,.15)}
  #dashboard .composer textarea{flex:1;min-width:0;min-height:42px;max-height:120px;margin:0;padding:10px 11px;border:0!important;border-radius:8px;background:transparent!important;box-shadow:none!important;color:#e6edf7;font-size:11px;line-height:1.5;outline:0!important;resize:vertical}
  #dashboard .composer textarea::placeholder{color:#7f93ac}
  #dashboard .composer textarea:focus{border:0!important;box-shadow:none!important}
  #dashboard .composer .primary{flex:0 0 auto;min-width:92px;min-height:37px;padding:0 12px;border-radius:9px;font-size:10px;box-shadow:none}
  #dashboard .composer .primary:hover:not(:disabled){transform:none;box-shadow:0 4px 10px rgba(35,91,183,.25)}
  #dashboard .support-tools-sidebar{border-left:1px solid #27384d;background:#111d2c}
  #dashboard .support-tools-sidebar>.support-sidebar-heading{border-bottom:1px solid #27384d;background:#111d2c;color:#d4dfed}
  #dashboard .support-quick-replies{background:transparent}
  #dashboard .support-profile.support-customer-card{border-color:#2d4058;background:#17263a;box-shadow:none}
  #dashboard .support-customer-card>div>span{color:#8fa4bf}
  #dashboard .support-customer-card>div>strong{color:#dce7f5}
  #dashboard .support-profile-expiry{border-color:#405675;background:#1b2b40}
  #dashboard .support-profile-expiry>span{color:#b2c2d7!important}
  #dashboard .support-profile-expiry>strong{color:#c7dcff!important}
  #dashboard .support-profile-expiry>small{color:#9aabc0}
  :root[data-theme=dark] body{background:#0b1220!important;color:#dce6f3}
  :root[data-theme=dark] #dashboard .workspace{border:1px solid #28374b;border-radius:14px;background:#101b2a;box-shadow:0 10px 30px rgba(0,0,0,.2)}
  :root[data-theme=dark] #dashboard .inbox{background:#111d2c;border-right-color:#28384c}
  :root[data-theme=dark] #dashboard .inbox-head{background:#111d2c;border-bottom-color:#28384c}
  :root[data-theme=dark] #dashboard .chat{background:#101b2a}
  :root[data-theme=dark] #dashboard .chat-head{background:#132237;border-bottom-color:#27374b}
  :root[data-theme=dark] #dashboard .messages{background:#0d1725}
  :root[data-theme=dark] #dashboard .support-tools-sidebar{background:#111d2c;border-left-color:#27384d}
  :root[data-theme=dark] #dashboard .topbar{border-bottom-color:#27364a}
  :root[data-theme=dark] #dashboard .topbrand h1{color:#edf3fb}
  :root[data-theme=dark] #dashboard .topbrand p{color:#91a4bb}
  :root[data-theme=dark] #dashboard .top-actions .quiet,:root[data-theme=dark] #dashboard .top-actions .theme-toggle{border-color:#364960;background:#17263a;color:#c9d7e9;box-shadow:none}
  :root[data-theme=dark] #dashboard .top-actions .quiet:hover,:root[data-theme=dark] #dashboard .top-actions .theme-toggle:hover{border-color:#56749b;background:#203550;color:#fff;transform:none;box-shadow:none}
  :root[data-theme=dark] #dashboard .support-health{border-color:#28553f;background:#142e25;color:#9cdbb6}
  :root[data-theme=dark] #dashboard .support-health.degraded{border-color:#6e5430;background:#302719;color:#e7c180}
  :root[data-theme=dark] #dashboard .support-admin-identity{border-color:#3b5270;background:#17273c;color:#c6d8f1}
  :root[data-theme=dark] #dashboard .inbox-activity-button{color:#8ea3c0}
  :root[data-theme=dark] #dashboard .inbox-activity-button:hover{border-color:#344b69;background:#1b2d44;color:#d5e4fa}
  :root[data-theme=dark] #dashboard .search-control{border-color:#34465d;background:#0d1827;box-shadow:none}
  :root[data-theme=dark] #dashboard .search-control:focus-within{border-color:#668bc4;box-shadow:0 0 0 3px rgba(94,139,212,.14)}
  :root[data-theme=dark] #dashboard .filters{border-color:#2c3e54;background:#0d1827}
  :root[data-theme=dark] #dashboard .filters .filter{background:transparent;color:#91a3bb}
  :root[data-theme=dark] #dashboard .filters .filter.active{border-color:#3d5c89;background:#203754;color:#d7e6ff}
  :root[data-theme=dark] #dashboard .quick-filter,:root[data-theme=dark] #dashboard .language-filter{border-color:#32445b;background:#152439;color:#a9bad0}
  :root[data-theme=dark] #dashboard .quick-filter.active{border-color:#4d70a5;background:#203956;color:#d4e4ff}
  :root[data-theme=dark] #dashboard .item{border-bottom-color:#24344a;background:transparent}
  :root[data-theme=dark] #dashboard .item:hover{border-color:#31445e;background:#17263a}
  :root[data-theme=dark] #dashboard .item.active{border-color:#3e5d87;background:#1b304c}
  :root[data-theme=dark] #dashboard .item-name{color:#dce6f3}
  :root[data-theme=dark] #dashboard .item-time,:root[data-theme=dark] #dashboard .item-preview{color:#899bb3}
  :root[data-theme=dark] #dashboard .item-handle{color:#86a0c1}
  :root[data-theme=dark] #dashboard .item.has-unread .item-preview{color:#b7c9df}
  :root[data-theme=dark] #dashboard .item-avatar{border-color:#3a5271;background:#1c304a;color:#b9cfee}
  :root[data-theme=dark] #dashboard .retention-notice{border-bottom-color:#25354a;background:#111e2d;color:#91a3bb}
  :root[data-theme=dark] #dashboard .messages{scrollbar-color:#3b506b transparent}
  :root[data-theme=dark] #dashboard .composer{border-color:#344760;background:#142338}
  :root[data-theme=dark] #dashboard .composer textarea{color:#e6edf7}
  @media(max-width:1100px) and (min-width:801px){
    #dashboard .top-actions{gap:6px}
    #dashboard .top-actions .quiet,#dashboard .top-actions .theme-toggle{padding:0 9px}
    #dashboard .support-admin-identity{max-width:140px}
    #dashboard .stats{gap:7px}
    #dashboard .stats .stat{min-height:60px;padding:8px}
    #dashboard .stats .stat-icon{flex-basis:31px;width:31px;height:31px}
    #dashboard .stats .stat-icon svg{width:18px!important;height:18px!important}
  }
  @media(max-width:800px){
    #dashboard:not(.hidden){padding:9px}
    #dashboard .topbar{align-items:flex-start;flex-wrap:wrap;gap:9px;padding-bottom:9px}
    #dashboard .topbrand{flex:1 1 auto}
    #dashboard .top-actions{width:auto;max-width:100%;margin-left:auto;gap:6px}
    #dashboard .top-actions .quiet,#dashboard .top-actions .theme-toggle{min-height:33px;height:33px;padding:0 8px;font-size:9px}
    #dashboard .top-actions .refresh-button{flex-basis:34px;width:34px;min-width:34px;height:34px;min-height:34px}
    #dashboard .support-health{min-height:32px;padding:0 8px;font-size:8px}
    #dashboard .support-admin-identity{max-width:116px;min-height:32px;padding:0 7px;font-size:9px}
    #dashboard .stats{grid-template-columns:repeat(5,minmax(105px,1fr))!important;overflow-x:auto;overflow-y:hidden;padding:0 0 3px;scrollbar-width:none;overscroll-behavior-x:contain}
    #dashboard .stats::-webkit-scrollbar{display:none}
    #dashboard .stats .stat{min-height:56px;padding:7px 8px;gap:7px}
    #dashboard .stats .stat-icon{flex-basis:28px;width:28px;height:28px;border-radius:8px}
    #dashboard .stats .stat-icon svg{width:18px!important;height:18px!important}
    #dashboard .stats .stat strong{font-size:17px}
    #dashboard .inbox-head{padding:10px}
    #dashboard .search-label{display:none}
    #dashboard .search-section{margin-top:8px}
    #dashboard .filters{margin-top:7px}
    #dashboard .quick-filters{grid-template-columns:57px 57px minmax(0,1fr);gap:4px}
    #dashboard .quick-filter,#dashboard .language-filter{height:29px;min-height:29px;padding:4px 5px;font-size:8px}
    #dashboard .item-main{min-height:58px;padding-top:8px;padding-bottom:8px}
    #dashboard .chat-head{min-height:60px}
    #dashboard .retention-notice{min-height:25px;padding:4px 11px;font-size:8px}
    #dashboard .composer{margin:7px 9px calc(7px + env(safe-area-inset-bottom));padding:6px}
    #dashboard .composer textarea{min-height:40px;max-height:24dvh}
    #dashboard .composer .primary{min-width:78px;min-height:35px;padding:0 9px;font-size:9px}
    #dashboard .messages{padding:14px 12px}
  }
  @media(max-width:480px){
    #dashboard .topbar{flex-direction:row;align-items:center}
    #dashboard .topbrand{flex:1 1 100%;min-width:0}
    #dashboard .top-actions{display:flex;width:100%;justify-content:flex-end;margin:0;flex-wrap:wrap}
    #dashboard .support-health{order:0}
    #dashboard .theme-toggle{order:1}
    #dashboard .refresh-button{order:2}
    #dashboard .support-admin-identity{order:3}
    #dashboard #logout{order:4}
    #dashboard .inbox-title h2{font-size:11px}
    #dashboard .inbox-activity-button{min-height:26px;padding:0 6px;font-size:8px}
    #dashboard .quick-filters{grid-template-columns:52px 52px minmax(0,1fr)}
    #dashboard .item-handle{max-width:58px}
  }
  @media(prefers-reduced-motion:reduce){#dashboard .stats .stat{transition:none}}
`;
document.head.appendChild(inboxPolishStyle);

inboxPolishStyle.textContent += `
  :root[data-theme=dark]{color-scheme:dark}
  #dashboard .retention-notice{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  :root:not([data-theme=dark]) body{background:#f4f7fb!important;color:#17283f}
  :root:not([data-theme=dark]) #dashboard .topbar{border-bottom-color:#e4eaf2}
  :root:not([data-theme=dark]) #dashboard .stats .stat{border-color:#e4eaf2;background:linear-gradient(180deg,#fff,#fbfcfe);color:#203751;box-shadow:0 2px 7px rgba(19,39,68,.035)}
  :root:not([data-theme=dark]) #dashboard .stats .stat:hover{border-color:#d2def0;background:#fff;box-shadow:0 7px 16px rgba(24,47,79,.08)}
  :root:not([data-theme=dark]) #dashboard .stats .stat.is-selected,:root:not([data-theme=dark]) #dashboard .stats .stat[aria-pressed=true]{border-color:#9db9ec;background:#edf3ff;box-shadow:inset 0 0 0 1px rgba(36,91,214,.08),0 3px 12px rgba(36,91,214,.07)}
  :root:not([data-theme=dark]) #dashboard .stats .stat-icon{border-color:#e0e8f5;background:#f1f5fc;color:#607da9}
  :root:not([data-theme=dark]) #dashboard .stats .stat-label{color:#728198}
  :root:not([data-theme=dark]) #dashboard .stats .stat strong{color:#203751}
  :root:not([data-theme=dark]) #dashboard .stats .stat-unread .stat-icon{border-color:#dce7fb;background:#eff4ff;color:#3567c2}
  :root:not([data-theme=dark]) #dashboard .stats .stat-open .stat-icon,:root:not([data-theme=dark]) #dashboard .stats .stat-online .stat-icon{border-color:#dcebe4;background:#eff8f3;color:#25815c}
  :root:not([data-theme=dark]) #dashboard .stats .stat-closed .stat-icon{border-color:#e7e9ef;background:#f4f5f8;color:#77869a}

  :root:not([data-theme=dark]) #dashboard .top-actions .quiet,:root:not([data-theme=dark]) #dashboard .top-actions .theme-toggle{border-color:#dce5ef;background:#fff;color:#51647c;box-shadow:none}
  :root:not([data-theme=dark]) #dashboard .top-actions .quiet:hover,:root:not([data-theme=dark]) #dashboard .top-actions .theme-toggle:hover{border-color:#b9cbed;background:#edf4ff;color:#214fb6;transform:none;box-shadow:none}
  :root:not([data-theme=dark]) #dashboard .support-health{border-color:#d5e8dc;background:#f0faf5;color:#16794a}
  :root:not([data-theme=dark]) #dashboard .support-health:before{background:#16a36a}
  :root:not([data-theme=dark]) #dashboard .support-admin-identity{border-color:#dce5ef;background:#f5f8fc;color:#405773}
  :root:not([data-theme=dark]) #dashboard .inbox{background:#f8fafd;border-right-color:#e4eaf2}
  :root:not([data-theme=dark]) #dashboard .inbox-head{background:#fff;border-bottom-color:#e4eaf2}
  :root:not([data-theme=dark]) #dashboard .inbox-title h2{color:#233b56}
  :root:not([data-theme=dark]) #dashboard .inbox-title .muted{color:#78899f}
  :root:not([data-theme=dark]) #dashboard .inbox-activity-button{color:#6f8198}
  :root:not([data-theme=dark]) #dashboard .inbox-activity-button:hover{border-color:#d8e3f2;background:#f1f5fb;color:#315b9a}
  :root:not([data-theme=dark]) #dashboard .search-control{border-color:#dce5ef;background:#fff}
  :root:not([data-theme=dark]) #dashboard .search-control .search{color:#263c55}
  :root:not([data-theme=dark]) #dashboard .search-control .search::placeholder{color:#8998aa}
  :root:not([data-theme=dark]) #dashboard .filters{border-color:#e1e8f0;background:#f3f6fa}
  :root:not([data-theme=dark]) #dashboard .filters .filter{color:#63758c}
  :root:not([data-theme=dark]) #dashboard .filters .filter:hover{background:#eaf0f8;color:#315b9a}
  :root:not([data-theme=dark]) #dashboard .filters .filter.active{border-color:#bfd4ff;background:#edf4ff;color:#1d4ed8}
  :root:not([data-theme=dark]) #dashboard .quick-filter,:root:not([data-theme=dark]) #dashboard .language-filter{border-color:#dfe7f1;background:#fff;color:#64758c}
  :root:not([data-theme=dark]) #dashboard .quick-filter:hover{border-color:#bfd0ec;background:#f5f8fd;color:#315b9a}
  :root:not([data-theme=dark]) #dashboard .quick-filter.active{border-color:#b8cef7;background:#eaf1ff;color:#214fb6}
  :root:not([data-theme=dark]) #dashboard .list{background:#fbfcfe}
  :root:not([data-theme=dark]) #dashboard .item{border-bottom-color:#e9eef5;background:transparent}
  :root:not([data-theme=dark]) #dashboard .item:hover{border-color:#e7edf6;background:#fff}
  :root:not([data-theme=dark]) #dashboard .item.active{border-color:#cbdaf5;background:#edf3ff}
  :root:not([data-theme=dark]) #dashboard .item-name{color:#203750}
  :root:not([data-theme=dark]) #dashboard .item-time,:root:not([data-theme=dark]) #dashboard .item-preview{color:#8492a5}
  :root:not([data-theme=dark]) #dashboard .item-handle{color:#7186a1}
  :root:not([data-theme=dark]) #dashboard .item.has-unread .customer-name{color:#173d83}
  :root:not([data-theme=dark]) #dashboard .item.has-unread .item-preview{color:#4f6688}
  :root:not([data-theme=dark]) #dashboard .item-avatar{border-color:#d6e3fa;background:linear-gradient(145deg,#edf4ff,#dfeaff);color:#315bb1}
  :root:not([data-theme=dark]) #dashboard .chat{background:#fff}
  :root:not([data-theme=dark]) #dashboard .chat-head{background:#fff;border-bottom-color:#e9eef5}
  :root:not([data-theme=dark]) #dashboard .chat-customer-avatar{border-color:#d5e2f7;background:linear-gradient(145deg,#edf4ff,#dfeaff);color:#2d57a8}
  :root:not([data-theme=dark]) #dashboard .chat-customer-heading .customer{color:#1c3452}
  :root:not([data-theme=dark]) #dashboard .chat-head .customer-meta{color:#7c8ba0}
  :root:not([data-theme=dark]) #dashboard .retention-notice{border-bottom-color:#e8edf4;background:#f7f9fc;color:#65758b}
  :root:not([data-theme=dark]) #dashboard .retention-notice:before{background:#6b8dbb}
  :root:not([data-theme=dark]) #dashboard .messages{background:#f8fafd}
  :root:not([data-theme=dark]) #dashboard .conversation-state-unselected h3{color:#304760}
  :root:not([data-theme=dark]) #dashboard .conversation-state-unselected p{color:#8492a5}
  :root:not([data-theme=dark]) #dashboard .composer{border-color:#dce5ef;background:#fff;box-shadow:0 3px 12px rgba(20,42,73,.06)}
  :root:not([data-theme=dark]) #dashboard .composer:focus-within{border-color:#7da2ef;box-shadow:0 0 0 3px rgba(48,104,224,.12)}
  :root:not([data-theme=dark]) #dashboard .composer textarea{color:#263c55}
  :root:not([data-theme=dark]) #dashboard .composer textarea::placeholder{color:#8998aa}
  :root:not([data-theme=dark]) #dashboard .support-tools-sidebar{border-left-color:#e7edf4;background:#fbfcfe}
  :root:not([data-theme=dark]) #dashboard .support-tools-sidebar>.support-sidebar-heading{border-bottom-color:#e7edf4;background:#fbfcfe;color:#314760}
  :root:not([data-theme=dark]) #dashboard .support-profile.support-customer-card{border-color:#e2eaf3;background:#f8fafd;box-shadow:0 2px 7px rgba(19,39,68,.035)}
  :root:not([data-theme=dark]) #dashboard .support-customer-card>div>span{color:#7a8ca3}
  :root:not([data-theme=dark]) #dashboard .support-customer-card>div>strong{color:#253b55}
  :root:not([data-theme=dark]) #dashboard .support-profile-expiry{border-color:#dbe6f5;background:#f4f8ff}
  :root:not([data-theme=dark]) #dashboard .support-profile-expiry>span{color:#526780!important}
  :root:not([data-theme=dark]) #dashboard .support-profile-expiry>strong{color:#1f4fae!important}
  :root:not([data-theme=dark]) #dashboard .support-profile-expiry>small{color:#6f8198}
`;


/* Three-pane proportions, collapsible inbox, and details drawer */
var inboxLayoutPolish=document.createElement("style");
inboxLayoutPolish.id="cm-support-three-pane-layout";
inboxLayoutPolish.textContent=`
  #dashboard .workspace{position:relative;display:grid!important;grid-template-columns:270px minmax(360px,1fr)!important;gap:0;min-width:0;overflow:hidden}
  #dashboard .inbox{width:270px;min-width:270px;max-width:270px;min-height:0}
  #dashboard .chat{min-width:360px;width:100%;max-width:none}
  #dashboard .chat-identity{display:flex;align-items:center;flex:1 1 0;min-width:0;gap:9px}
  #dashboard .chat-customer-details{flex:1 1 auto;min-width:0}
  #dashboard .chat-customer-heading{display:flex;align-items:center;flex-wrap:nowrap;gap:8px;min-width:0}
  #dashboard .chat-customer-heading .customer{display:block;flex:0 1 auto;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;word-break:normal;overflow-wrap:normal}
  #dashboard .chat-status-pill{flex:0 0 auto;white-space:nowrap}
  #dashboard .chat-head{display:flex;align-items:center;flex-wrap:nowrap;gap:10px;min-width:0}
  #dashboard .chat-actions{display:flex;align-items:center;justify-content:flex-end;flex:0 0 auto;flex-wrap:nowrap;gap:6px;min-width:0}
  #dashboard .support-assignment-select{flex:0 1 112px;width:112px;min-width:92px;max-width:116px;height:34px;min-height:34px;padding:6px 26px 6px 9px;font-size:9px}
  #dashboard .chat-header-tool{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;min-width:32px;height:34px;min-height:34px;padding:0 9px;border:1px solid #354a64;border-radius:8px;background:#182a41;color:#bdcde1;font:inherit;font-size:9px;font-weight:750;white-space:nowrap;cursor:pointer}
  #dashboard .chat-header-tool:hover:not(:disabled){border-color:#58769f;background:#223a58;color:#f0f6ff}
  #dashboard .chat-header-tool:focus-visible{outline:2px solid #83aaff;outline-offset:2px}
  #dashboard .chat-header-tool:disabled{opacity:.45;cursor:not-allowed}
  #dashboard .details-toggle.active{border-color:#4e70a0;background:#203958;color:#dceaff}
  #dashboard .inbox-pane-toggle[hidden]{display:none!important}
  #dashboard .chat-more-menu{position:relative;display:inline-flex;flex:0 0 auto}
  #dashboard .chat-more-menu.hidden{display:none!important}
  #dashboard .chat-more-trigger{width:32px;min-width:32px;padding:0;font-size:20px;line-height:1}
  #dashboard .chat-more-panel{position:absolute;top:calc(100% + 7px);right:0;z-index:80;min-width:184px;padding:5px;border:1px solid #3a4f6b;border-radius:10px;background:#17263a;box-shadow:0 14px 34px rgba(0,0,0,.32)}
  #dashboard .chat-more-panel.hidden{display:none!important}
  #dashboard .chat-more-delete{display:flex;align-items:center;width:100%;min-height:34px;padding:8px 10px;border:0;border-radius:7px;background:transparent;color:#ffadb6;font:inherit;font-size:10px;font-weight:700;text-align:left;box-shadow:none}
  #dashboard .chat-more-delete:hover:not(:disabled){background:#3c2530;color:#ffdce0;transform:none;box-shadow:none}
  #dashboard .chat-more-delete.hidden{display:none!important}
  #dashboard .support-tools-sidebar{display:flex;flex-direction:column;min-width:0;min-height:0;max-width:300px;max-height:none;height:100%;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable;border-left:1px solid #2c3e55;background:#111d2c}
  #dashboard .support-tools-sidebar.hidden{display:none!important}
  #dashboard .support-tools-sidebar>.support-sidebar-heading{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:8px;flex:0 0 auto;min-height:48px;padding:0 13px;border-bottom:1px solid #2c3e55;background:#111d2c;color:#d9e4f2;font-size:10px;font-weight:800}
  #dashboard .support-sidebar-close{display:grid;place-items:center;flex:0 0 28px;width:28px;height:28px;padding:0;border:1px solid #394e69;border-radius:7px;background:#192a40;color:#aebed2;font-size:20px;line-height:1;cursor:pointer}
  #dashboard .support-sidebar-close:hover{border-color:#58769f;background:#263c59;color:#fff}
  #dashboard .support-tools-sidebar .support-quick-replies{display:flex;flex:0 0 auto;flex-direction:column;align-items:stretch;gap:10px;margin:0 12px 12px;padding:14px 2px 16px;border-bottom:1px solid #293b52;background:transparent}
  #dashboard .support-tools-sidebar .support-quick-heading{display:flex;align-items:center;justify-content:space-between;gap:8px}
  #dashboard .support-tools-sidebar .support-quick-replies select,#dashboard .support-tools-sidebar .support-quick-replies input{width:100%;min-width:0;max-width:none;min-height:35px;height:35px;flex:none;padding:7px 9px}
  #dashboard .support-tools-sidebar .support-quick-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
  #dashboard .support-tools-sidebar .support-quick-actions button{width:100%;min-width:0;min-height:32px;padding:6px}
  #dashboard .support-tools-sidebar .support-quick-editor{gap:8px;padding-top:10px}
  #dashboard .support-tools-sidebar .support-profile.support-customer-card{display:grid;flex:0 0 auto;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 11px;min-width:0;margin:0 12px 14px;padding:12px;border:1px solid #30435c;border-radius:11px;background:#17263a;box-shadow:none;overflow:visible}
  #dashboard .support-profile-expiry{grid-column:1/-1;display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 8px;margin-top:3px;padding:9px 0 0!important;border:0!important;border-top:1px solid #30435c!important;border-radius:0!important;background:transparent!important}
  #dashboard .support-profile-expiry>span{color:#8ea2bc!important;font-size:8px!important;font-weight:650!important;white-space:nowrap}
  #dashboard .support-profile-expiry>strong{margin:0!important;color:#aabbd1!important;font-size:10px!important;font-variant-numeric:tabular-nums}
  #dashboard .support-profile-expiry>small{display:none!important}
  #dashboard .workspace.inbox-collapsed{grid-template-columns:minmax(360px,1fr)!important}
  #dashboard .workspace.inbox-collapsed>.inbox{display:none!important}
  #dashboard .workspace.inbox-collapsed>.chat{grid-column:1}
  #dashboard.details-open .workspace.inbox-collapsed{grid-template-columns:minmax(360px,1fr) 300px!important}
  #dashboard.details-open .workspace.inbox-collapsed>.support-tools-sidebar:not(.hidden){grid-column:2;position:relative;inset:auto;width:300px;max-width:300px}
  #dashboard .workspace:not(.inbox-collapsed)>.support-tools-sidebar.hidden{display:none!important}
  :root[data-theme=dark] #dashboard .chat-header-tool{border-color:#354a64;background:#182a41;color:#bdcde1}
  :root[data-theme=dark] #dashboard .chat-header-tool:hover:not(:disabled){border-color:#58769f;background:#223a58;color:#f0f6ff}
  :root[data-theme=dark] #dashboard .details-toggle.active{border-color:#4e70a0;background:#203958;color:#dceaff}
  :root[data-theme=dark] #dashboard .chat-more-panel{border-color:#3a4f6b;background:#17263a}
  :root[data-theme=dark] #dashboard .chat-more-delete{color:#ffadb6}
  :root[data-theme=dark] #dashboard .support-sidebar-close{border-color:#394e69;background:#192a40;color:#aebed2}
  :root[data-theme=dark] #dashboard .support-tools-sidebar{border-left-color:#2c3e55;background:#111d2c}
  :root[data-theme=dark] #dashboard .support-tools-sidebar>.support-sidebar-heading{border-bottom-color:#2c3e55;background:#111d2c;color:#d9e4f2}
  :root[data-theme=dark] #dashboard .support-tools-sidebar .support-quick-replies{border-bottom-color:#293b52}
  :root[data-theme=dark] #dashboard .support-profile.support-customer-card{border-color:#30435c;background:#17263a}
  :root[data-theme=dark] #dashboard .support-profile-expiry{border-top-color:#30435c!important}
  :root:not([data-theme=dark]) #dashboard .chat-header-tool{border-color:#dce5ef;background:#fff;color:#51647c}
  :root:not([data-theme=dark]) #dashboard .chat-header-tool:hover:not(:disabled){border-color:#b9cbed;background:#edf4ff;color:#214fb6}
  :root:not([data-theme=dark]) #dashboard .details-toggle.active{border-color:#b9cbed;background:#edf4ff;color:#214fb6}
  :root:not([data-theme=dark]) #dashboard .chat-more-panel{border-color:#dce5ef;background:#fff;box-shadow:0 14px 34px rgba(20,42,73,.18)}
  :root:not([data-theme=dark]) #dashboard .chat-more-delete{color:#b42332}
  :root:not([data-theme=dark]) #dashboard .chat-more-delete:hover:not(:disabled){background:#fff0f1;color:#991f2c}
  :root:not([data-theme=dark]) #dashboard .support-sidebar-close{border-color:#dce5ef;background:#f6f8fb;color:#61738a}
  :root:not([data-theme=dark]) #dashboard .support-tools-sidebar{border-left-color:#e3eaf2;background:#fbfcfe}
  :root:not([data-theme=dark]) #dashboard .support-tools-sidebar>.support-sidebar-heading{border-bottom-color:#e3eaf2;background:#fbfcfe;color:#314760}
  :root:not([data-theme=dark]) #dashboard .support-tools-sidebar .support-quick-replies{border-bottom-color:#e7edf4}
  :root:not([data-theme=dark]) #dashboard .support-profile.support-customer-card{border-color:#e2eaf3;background:#f8fafd}
  :root:not([data-theme=dark]) #dashboard .support-profile-expiry{border-top-color:#e2eaf3!important}
  :root:not([data-theme=dark]) #dashboard .support-profile-expiry>span{color:#7a8ca3!important}
  :root:not([data-theme=dark]) #dashboard .support-profile-expiry>strong{color:#64758c!important}
  @media(min-width:1301px){
    #dashboard.details-open .workspace:not(.inbox-collapsed){grid-template-columns:270px minmax(360px,1fr) 300px!important}
    #dashboard.details-open .workspace:not(.inbox-collapsed)>.support-tools-sidebar:not(.hidden){position:relative;inset:auto;grid-column:3;grid-row:1;width:300px;max-width:300px;height:100%;box-shadow:none}
  }
  @media(max-width:1300px) and (min-width:801px){
    #dashboard .workspace{grid-template-columns:270px minmax(360px,1fr)!important}
    #dashboard .workspace.inbox-collapsed{grid-template-columns:minmax(360px,1fr)!important}
    #dashboard.details-open .workspace>.support-tools-sidebar:not(.hidden){position:absolute;top:0;right:0;bottom:0;z-index:30;width:min(300px,calc(100% - 270px));max-width:300px;height:auto;box-shadow:-18px 0 38px rgba(0,0,0,.28)}
    #dashboard.details-open .workspace.inbox-collapsed>.support-tools-sidebar:not(.hidden){width:min(300px,85%);max-width:300px}
  }
  @media(max-width:800px){
    #dashboard .workspace{position:relative;display:block!important}
    #dashboard .chat{min-width:0;width:100%;max-width:100%}
    #dashboard .chat-identity{min-width:0;max-width:100%}
    #dashboard .chat-customer-details{min-width:0;max-width:100%}
    #dashboard .inbox-pane-toggle{display:none!important}
    #dashboard .chat-head{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
    #dashboard .chat-identity{flex:1 1 160px;min-width:0}
    #dashboard .chat-actions{display:flex;flex:1 1 100%;width:100%;justify-content:flex-end;flex-wrap:nowrap;gap:5px}
    #dashboard .support-assignment-select{flex:0 1 112px;width:112px;min-width:88px;max-width:112px}
    #dashboard .chat-header-tool{height:32px;min-height:32px}
    #dashboard .support-tools-sidebar:not(.hidden){position:absolute;top:0;right:0;bottom:0;z-index:40;display:flex!important;width:min(320px,90vw);max-width:min(320px,90vw);height:auto;max-height:none;border:1px solid #34465d;border-radius:0 12px 12px 0;box-shadow:-18px 0 42px rgba(0,0,0,.35)}
    #dashboard .support-tools-sidebar.hidden{display:none!important}
    #dashboard .support-tools-sidebar .support-profile.support-customer-card{margin-bottom:calc(14px + env(safe-area-inset-bottom))}
  }
  @media(max-width:390px){
    #dashboard .chat-identity{flex-basis:140px}
    #dashboard .chat-customer-avatar{flex-basis:32px;width:32px;height:32px}
    #dashboard .chat-customer-heading{gap:5px}
    #dashboard .chat-customer-heading .customer{font-size:12px}
    #dashboard .chat-status-pill{min-height:19px;padding:2px 6px;font-size:8px}
    #dashboard .chat-actions{gap:4px}
    #dashboard .support-assignment-select{min-width:78px;width:92px}
    #dashboard .details-toggle{padding:0 7px}
  }
  /* CM Mall inbox: clean two-column workspace and slide-over details drawer */
  #dashboard .workspace{position:relative!important;display:grid!important;grid-template-columns:280px minmax(360px,1fr)!important;gap:0!important;min-width:0;overflow:hidden}
  #dashboard:not(.conversation-open) .workspace{grid-template-columns:280px minmax(360px,1fr)!important}
  #dashboard .inbox{width:280px!important;min-width:280px!important;max-width:280px!important}
  #dashboard .chat{grid-column:2;min-width:360px;width:100%;max-width:none}
  #dashboard .chat-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;flex-wrap:nowrap!important;min-width:0}
  #dashboard .chat-identity{display:flex!important;align-items:center!important;gap:10px!important;min-width:0!important;flex:1 1 auto!important}
  #dashboard .chat-customer-details{flex:1 1 auto;min-width:0}
  #dashboard .chat-customer-heading{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;min-width:0}
  #dashboard .chat-customer-heading .customer{display:block;flex:1 1 auto;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;word-break:normal;overflow-wrap:normal}
  #dashboard .chat-status-pill{flex:0 0 auto;white-space:nowrap}
  #dashboard .chat-actions{display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:8px!important;flex:0 0 auto!important;flex-shrink:0!important;flex-wrap:nowrap!important;min-width:0}
  #dashboard .support-assignment-select{flex:0 1 112px;width:112px;min-width:92px;max-width:116px;height:34px;min-height:34px;padding:6px 25px 6px 9px;font-size:9px}
  #dashboard .chat-header-tool{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:0 0 auto;min-width:32px;height:34px;min-height:34px;padding:0 9px;border:1px solid #354a64;border-radius:8px;background:#182a41;color:#bdcde1;font:inherit;font-size:9px;font-weight:750;white-space:nowrap;cursor:pointer}
  #dashboard .chat-header-tool svg{display:block;flex:0 0 15px;width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  #dashboard .details-toggle{padding:0 10px}
  #dashboard .chat-more-trigger{width:32px;min-width:32px;padding:0;font-size:20px;line-height:1}
  #dashboard .support-tools-sidebar:not(.hidden){position:absolute!important;top:0!important;right:0!important;bottom:0!important;left:auto!important;z-index:30!important;display:flex!important;flex-direction:column;box-sizing:border-box;width:320px!important;min-width:0!important;max-width:320px!important;height:100%!important;max-height:none!important;margin:0;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain;scrollbar-gutter:stable;padding-bottom:calc(16px + env(safe-area-inset-bottom));border-left:1px solid #2c3e55;background:#111d2c;box-shadow:-8px 0 24px rgba(0,0,0,.4)}
  #dashboard .support-tools-sidebar.hidden{display:none!important}
  #dashboard .support-tools-sidebar>.support-sidebar-heading{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:8px;flex:0 0 auto;min-height:48px;padding:0 13px;border-bottom:1px solid #2c3e55;background:#111d2c;color:#d9e4f2}
  #dashboard .support-sidebar-close{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:auto;min-width:28px;height:28px;min-height:28px;padding:4px 8px;border:1px solid transparent;border-radius:6px;background:transparent!important;color:#94a3b8!important;font-size:19px;line-height:1;cursor:pointer;box-shadow:none!important}
  #dashboard .support-sidebar-close:hover{border-color:#34465b;background:#1b2d44!important;color:#e2e8f0!important}
  #dashboard .support-profile.support-customer-card{margin-bottom:0;padding-bottom:10px}
  #dashboard .support-customer-card .support-profile-id-value{display:flex;align-items:center;gap:6px;min-width:0}
  #dashboard .support-customer-card .support-profile-id-value>strong{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;overflow-wrap:normal}
  #dashboard .support-customer-id-copy{display:inline-flex;align-items:center;justify-content:center;flex:0 0 26px;width:26px;height:26px;padding:5px;border:1px solid #354a64;border-radius:7px;background:transparent;color:#9aabc1;cursor:pointer}
  #dashboard .support-customer-id-copy:hover{border-color:#58769f;background:#203550;color:#e4edf9}
  #dashboard .support-customer-id-copy svg{display:block;width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  #dashboard .support-profile-expiry{grid-column:1/-1;display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:3px 8px;margin-top:7px;padding:8px 0 1px!important;border:0!important;border-top:1px solid #30435c!important;border-radius:0!important;background:transparent!important}
  #dashboard .support-profile-expiry>span{color:#8ea2bc!important;font-size:8px!important;font-weight:650!important;white-space:nowrap}
  #dashboard .support-profile-expiry>strong{margin:0!important;color:#aabbd1!important;font-size:10px!important;font-weight:700!important;font-variant-numeric:tabular-nums;white-space:nowrap}
  #dashboard .support-profile-expiry>small{display:none!important}
  #dashboard .inbox-head .filters{margin-top:7px;padding:3px;gap:3px}
  #dashboard .inbox-head .filters .filter{min-height:27px;padding:4px 6px}
  #dashboard .inbox-head .quick-filters{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;margin-top:7px}
  #dashboard .inbox-head .quick-filter-pills{display:flex;align-items:center;gap:6px;min-width:0}
  #dashboard .inbox-head .quick-filter-pills .quick-filter{flex:0 0 auto;min-width:64px;height:28px;min-height:28px;padding:4px 9px}
  #dashboard .inbox-head .language-filter{display:block;width:100%;height:34px!important;min-height:34px!important;grid-column:1!important;padding:0 9px;font-size:9px}
  #dashboard .details-toggle.active{border-color:#4e70a0;background:#203958;color:#dceaff}
  #dashboard .chat-header-tool:hover:not(:disabled){border-color:#58769f;background:#223a58;color:#f0f6ff}
  :root[data-theme=dark] #dashboard .chat-header-tool{border-color:#354a64;background:#182a41;color:#bdcde1}
  :root[data-theme=dark] #dashboard .chat-header-tool:hover:not(:disabled){border-color:#58769f;background:#223a58;color:#f0f6ff}
  :root[data-theme=dark] #dashboard .support-tools-sidebar:not(.hidden){border-left-color:#2c3e55;background:#111d2c}
  :root[data-theme=dark] #dashboard .support-sidebar-close:hover{border-color:#34465b;background:#1b2d44!important;color:#e2e8f0!important}
  :root[data-theme=dark] #dashboard .support-customer-id-copy{border-color:#354a64;color:#9aabc1}
  :root:not([data-theme=dark]) #dashboard .chat-header-tool{border-color:#dce5ef;background:#fff;color:#51647c}
  :root:not([data-theme=dark]) #dashboard .chat-header-tool:hover:not(:disabled){border-color:#b9cbed;background:#edf4ff;color:#214fb6}
  :root:not([data-theme=dark]) #dashboard .details-toggle.active{border-color:#b9cbed;background:#edf4ff;color:#214fb6}
  :root:not([data-theme=dark]) #dashboard .support-tools-sidebar:not(.hidden){border-left-color:#e3eaf2;background:#fbfcfe;box-shadow:-8px 0 24px rgba(20,42,73,.17)}
  :root:not([data-theme=dark]) #dashboard .support-tools-sidebar>.support-sidebar-heading{border-bottom-color:#e3eaf2;background:#fbfcfe;color:#314760}
  :root:not([data-theme=dark]) #dashboard .support-sidebar-close{color:#64748b!important}
  :root:not([data-theme=dark]) #dashboard .support-sidebar-close:hover{border-color:#dce5ef;background:#f1f5f9!important;color:#334155!important}
  :root:not([data-theme=dark]) #dashboard .support-customer-id-copy{border-color:#dce5ef;color:#64758c}
  :root:not([data-theme=dark]) #dashboard .support-profile-expiry{border-top-color:#e2eaf3!important}
  :root:not([data-theme=dark]) #dashboard .support-profile-expiry>span{color:#7a8ca3!important}
  :root:not([data-theme=dark]) #dashboard .support-profile-expiry>strong{color:#64758c!important}
  #dashboard .workspace.inbox-collapsed{grid-template-columns:minmax(360px,1fr)!important}
  #dashboard .workspace.inbox-collapsed>.inbox{display:none!important}
  #dashboard .workspace.inbox-collapsed>.chat{grid-column:1;min-width:0}
  #dashboard.details-open .workspace.inbox-collapsed{grid-template-columns:minmax(360px,1fr)!important}
  #dashboard.details-open .workspace:not(.inbox-collapsed){grid-template-columns:280px minmax(360px,1fr)!important}
  @media(min-width:801px){#dashboard .workspace{grid-template-columns:280px minmax(360px,1fr)!important}#dashboard .support-tools-sidebar:not(.hidden){position:absolute!important;top:0!important;right:0!important;height:100%!important}}
  @media(max-width:800px){
    #dashboard .workspace{position:relative!important;display:block!important;grid-template-columns:minmax(0,1fr)!important}
    #dashboard .mobile-back{display:inline-flex;align-items:center;justify-content:center;flex:0 0 30px;width:30px;min-width:30px;height:30px;min-height:30px;padding:0;overflow:hidden;font-size:0}
    #dashboard .mobile-back:before{content:"←";font-size:19px;line-height:1}
    #dashboard .chat{grid-column:auto;min-width:0!important;width:100%;max-width:100%}
    #dashboard .chat-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:7px!important;flex-wrap:nowrap!important}
    #dashboard .chat-identity{flex:1 1 auto!important;min-width:0!important;gap:7px!important}
    #dashboard .chat-actions{display:flex!important;flex:0 0 auto!important;width:auto!important;min-width:0!important;justify-content:flex-end!important;flex-wrap:nowrap!important;gap:4px!important}
    #dashboard .support-assignment-select{flex:0 1 96px;width:96px;min-width:78px;max-width:100px;height:32px;min-height:32px;padding:5px 21px 5px 7px;font-size:8px}
    #dashboard .chat-header-tool{height:32px;min-height:32px;padding:0 7px}
    #dashboard .chat-header-tool svg{width:14px;height:14px;flex-basis:14px}
    #dashboard .details-toggle{gap:4px;padding:0 7px}
    #dashboard .support-tools-sidebar:not(.hidden){position:absolute!important;top:0!important;right:0!important;bottom:0!important;left:auto!important;z-index:30!important;display:flex!important;width:min(320px,92vw)!important;min-width:0!important;max-width:min(320px,92vw)!important;height:100%!important;max-height:none!important;border-radius:0 10px 10px 0}
    #dashboard .support-tools-sidebar.hidden{display:none!important}
    #dashboard .support-profile.support-customer-card{margin-bottom:0;padding-bottom:10px}
  }
  @media(max-width:480px){
    #dashboard .chat-head{gap:5px!important;padding:9px 8px}
    #dashboard .chat-identity{gap:5px!important}
    #dashboard .chat-customer-avatar{flex-basis:30px;width:30px;height:30px}
    #dashboard .chat-customer-heading{gap:4px}
    #dashboard .chat-customer-heading .customer{font-size:11px}
    #dashboard .chat-status-pill{min-height:18px;padding:2px 5px;font-size:8px}
    #dashboard .support-assignment-select{min-width:70px;width:82px;flex-basis:82px}
    #dashboard .chat-header-tool{min-width:28px;padding:0 6px}
    #dashboard .details-toggle{gap:3px;padding:0 6px}
    #dashboard .chat-more-trigger{width:28px;min-width:28px}
  }
`;
inboxLayoutPolish.textContent += "\n  /* Final layout authority: the tools panel must never sit on top of the conversation. */\n  #dashboard .chat-status-pill{display:inline-flex!important;align-items:center!important;flex:0 0 auto!important;min-width:max-content!important;white-space:nowrap!important;font-size:9px!important;line-height:1.2!important}\n  #dashboard .support-sidebar-heading{gap:10px!important}\n  #dashboard .support-sidebar-heading>span{flex:1 1 auto!important;min-width:0!important}\n  #dashboard .support-sidebar-close{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;width:auto!important;min-width:52px!important;height:30px!important;min-height:30px!important;padding:0 9px!important;border:1px solid var(--border-control)!important;border-radius:7px!important;background:var(--bg-elevated)!important;color:var(--text-primary)!important;font-size:10px!important;font-weight:750!important;line-height:1!important}\n  @media(min-width:1000px){\n    #dashboard.details-open .workspace:not(.inbox-collapsed){\n      display:grid!important;grid-template-columns:minmax(250px,280px) minmax(0,1fr) minmax(260px,300px)!important;\n      grid-template-rows:minmax(0,1fr)!important;gap:0!important;position:relative!important;overflow:hidden!important;\n    }\n    #dashboard.details-open .workspace:not(.inbox-collapsed)>.inbox{grid-column:1!important;grid-row:1!important;width:auto!important;min-width:0!important;max-width:none!important}\n    #dashboard.details-open .workspace:not(.inbox-collapsed)>.chat{grid-column:2!important;grid-row:1!important;width:auto!important;min-width:0!important;max-width:none!important}\n    #dashboard.details-open .workspace:not(.inbox-collapsed)>.support-tools-sidebar:not(.hidden){\n      position:relative!important;inset:auto!important;grid-column:3!important;grid-row:1!important;\n      width:auto!important;min-width:0!important;max-width:none!important;height:100%!important;max-height:none!important;\n      margin:0!important;z-index:1!important;border-left:1px solid var(--border-subtle)!important;\n      border-top:0!important;border-radius:0!important;box-shadow:none!important;\n    }\n  }\n  @media(min-width:801px) and (max-width:999px){\n    #dashboard.details-open .workspace:not(.inbox-collapsed){\n      display:grid!important;grid-template-columns:minmax(190px,230px) minmax(0,1fr)!important;\n      grid-template-rows:minmax(280px,1fr) minmax(190px,34dvh)!important;\n      gap:0!important;overflow:auto!important;position:relative!important;\n    }\n    #dashboard.details-open .workspace:not(.inbox-collapsed)>.inbox{grid-column:1!important;grid-row:1!important;width:auto!important;min-width:0!important;max-width:none!important}\n    #dashboard.details-open .workspace:not(.inbox-collapsed)>.chat{grid-column:2!important;grid-row:1!important;width:auto!important;min-width:0!important;max-width:none!important}\n    #dashboard.details-open .workspace:not(.inbox-collapsed)>.support-tools-sidebar:not(.hidden){\n      position:relative!important;inset:auto!important;grid-column:1/-1!important;grid-row:2!important;\n      width:100%!important;min-width:0!important;max-width:none!important;height:auto!important;max-height:34dvh!important;\n      border:0!important;border-top:1px solid var(--border-subtle)!important;border-radius:0!important;box-shadow:none!important;\n    }\n  }\n  @media(max-width:800px){\n    #dashboard.details-open .workspace{\n      display:grid!important;grid-template-columns:minmax(0,1fr)!important;\n      grid-template-rows:minmax(0,1fr) minmax(170px,38dvh)!important;\n      gap:0!important;overflow:auto!important;position:relative!important;\n    }\n    #dashboard.details-open .workspace>.chat{grid-column:1!important;grid-row:1!important;min-width:0!important;width:100%!important}\n    #dashboard.details-open .workspace>.support-tools-sidebar:not(.hidden){\n      position:relative!important;inset:auto!important;grid-column:1!important;grid-row:2!important;\n      width:100%!important;min-width:0!important;max-width:none!important;height:auto!important;max-height:38dvh!important;\n      border:0!important;border-top:1px solid var(--border-subtle)!important;border-radius:0!important;box-shadow:none!important;\n    }\n  }\n";
inboxLayoutPolish.textContent += "\n  /* Responsive layout authority: three panes on wide screens, stacked tools on narrower screens. */\n  #dashboard .workspace{min-width:0!important;max-width:100%!important}\n  #dashboard .workspace>.inbox,#dashboard .workspace>.chat,#dashboard .workspace>.support-tools-sidebar{box-sizing:border-box!important;min-width:0!important;max-width:100%!important}\n  #dashboard .support-tools-sidebar>.support-sidebar-heading{justify-content:flex-start!important;min-height:44px!important;padding:10px 14px!important}\n  #dashboard .support-tools-sidebar>.support-sidebar-heading>span{font-weight:800!important;color:var(--text-primary)!important}\n  @media(min-width:1201px){\n    #dashboard.details-open .workspace:not(.inbox-collapsed){\n      display:grid!important;grid-template-columns:minmax(230px,27%) minmax(0,1fr) minmax(250px,27%)!important;\n      grid-template-rows:minmax(0,1fr)!important;overflow:hidden!important;position:relative!important;\n    }\n    #dashboard.details-open .workspace:not(.inbox-collapsed)>.inbox{grid-column:1!important;grid-row:1!important;width:auto!important;min-width:0!important;max-width:none!important}\n    #dashboard.details-open .workspace:not(.inbox-collapsed)>.chat{grid-column:2!important;grid-row:1!important;width:auto!important;min-width:0!important;max-width:none!important}\n    #dashboard.details-open .workspace:not(.inbox-collapsed)>.support-tools-sidebar:not(.hidden){\n      position:relative!important;inset:auto!important;grid-column:3!important;grid-row:1!important;display:flex!important;\n      width:auto!important;min-width:0!important;max-width:none!important;height:100%!important;max-height:none!important;\n      border-left:1px solid var(--border-subtle)!important;border-top:0!important;border-radius:0!important;\n      box-shadow:none!important;z-index:1!important;\n    }\n    #dashboard:not(.details-open) .workspace:not(.inbox-collapsed){grid-template-columns:minmax(230px,30%) minmax(0,1fr)!important}\n    #dashboard .workspace.inbox-collapsed{grid-template-columns:minmax(0,1fr)!important}\n  }\n  @media(min-width:801px) and (max-width:1200px){\n    #dashboard:not(.details-open) .workspace{grid-template-rows:minmax(0,1fr)!important}\n    #dashboard .workspace,\n    #dashboard.details-open .workspace:not(.inbox-collapsed){\n      display:grid!important;grid-template-columns:minmax(190px,31%) minmax(0,1fr)!important;\n      grid-template-rows:minmax(250px,1fr) minmax(155px,31dvh)!important;\n      gap:0!important;overflow:auto!important;position:relative!important;\n    }\n    #dashboard .workspace>.inbox{grid-column:1!important;grid-row:1!important;width:auto!important;min-width:0!important;max-width:none!important}\n    #dashboard .workspace>.chat{grid-column:2!important;grid-row:1!important;width:auto!important;min-width:0!important;max-width:none!important}\n    #dashboard .workspace>.support-tools-sidebar:not(.hidden){\n      position:relative!important;inset:auto!important;grid-column:1/-1!important;grid-row:2!important;\n      display:flex!important;width:100%!important;min-width:0!important;max-width:none!important;\n      height:auto!important;max-height:31dvh!important;min-height:155px!important;\n      border:0!important;border-top:1px solid var(--border-subtle)!important;border-radius:0!important;\n      box-shadow:none!important;overflow:auto!important;\n    }\n    #dashboard .workspace.inbox-collapsed{grid-template-columns:minmax(0,1fr)!important}\n    #dashboard .workspace.inbox-collapsed>.chat{grid-column:1!important}\n    #dashboard .workspace.inbox-collapsed>.support-tools-sidebar:not(.hidden){grid-column:1!important}\n  }\n  @media(max-width:800px){\n    #dashboard .workspace,\n    #dashboard.details-open .workspace{\n      display:grid!important;grid-template-columns:minmax(0,1fr)!important;\n      grid-template-rows:minmax(0,1fr)!important;gap:0!important;position:relative!important;\n      width:100%!important;min-width:0!important;max-width:100%!important;overflow:hidden!important;\n    }\n    #dashboard .workspace>.inbox{grid-column:1!important;grid-row:1!important;min-width:0!important;width:100%!important;max-width:100%!important}\n    #dashboard .workspace>.chat{grid-column:1!important;grid-row:1!important;min-width:0!important;width:100%!important;max-width:100%!important}\n    #dashboard .workspace>.support-tools-sidebar:not(.hidden){display:none!important}\n    #dashboard.details-open .workspace{\n      grid-template-rows:minmax(0,1fr) minmax(150px,35dvh)!important;\n      overflow:auto!important;overscroll-behavior:contain!important;\n    }\n    #dashboard.details-open .workspace>.chat{grid-row:1!important;min-height:0!important;height:auto!important}\n    #dashboard.details-open .workspace>.support-tools-sidebar:not(.hidden){\n      position:relative!important;inset:auto!important;grid-column:1!important;grid-row:2!important;\n      display:flex!important;flex-direction:column!important;width:100%!important;min-width:0!important;\n      max-width:100%!important;height:auto!important;min-height:150px!important;max-height:35dvh!important;\n      overflow:auto!important;border:0!important;border-top:1px solid var(--border-subtle)!important;\n      border-radius:0!important;box-shadow:none!important;\n    }\n    #dashboard .support-tools-sidebar>.support-sidebar-heading{position:sticky!important;top:0!important}\n  }\n";
document.head.appendChild(inboxLayoutPolish);



/* Final responsive authority for the non-Owner Customer Inbox.
   The 768–800px range previously used a stacked workspace without the
   matching list/thread visibility rules. */
var cmSupportResponsiveInboxFix=document.createElement("style");
cmSupportResponsiveInboxFix.id="cm-support-responsive-inbox-final";
cmSupportResponsiveInboxFix.textContent=[
  "#dashboard:not(.owner-dashboard) .workspace{min-width:0!important;max-width:100%!important}",
  "#dashboard:not(.owner-dashboard) .workspace>.inbox,#dashboard:not(.owner-dashboard) .workspace>.chat{box-sizing:border-box!important;min-width:0!important;max-width:100%!important}",
  "@media(min-width:801px) and (max-width:1100px){#dashboard:not(.owner-dashboard) .workspace{grid-template-columns:minmax(190px,31%) minmax(0,1fr)!important}#dashboard:not(.owner-dashboard) .workspace>.inbox{width:auto!important;min-width:0!important;max-width:none!important}#dashboard:not(.owner-dashboard) .workspace>.chat{grid-column:2!important;min-width:0!important;width:auto!important}}",
  "@media(max-width:800px){",
  "#dashboard:not(.owner-dashboard) .workspace{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;min-width:0!important;min-height:calc(100dvh - 178px)!important;height:auto!important;max-height:none!important;overflow:hidden!important}",
  "#dashboard:not(.owner-dashboard) .workspace>.inbox,#dashboard:not(.owner-dashboard) .workspace>.chat{grid-column:1!important;grid-row:1!important;width:100%!important;min-width:0!important;max-width:100%!important;height:100%!important;min-height:0!important;max-height:none!important}",
  "#dashboard:not(.owner-dashboard):not(.conversation-open) .workspace>.inbox{display:flex!important;border-right:0!important}",
  "#dashboard:not(.owner-dashboard):not(.conversation-open) .workspace>.chat{display:none!important}",
  "#dashboard:not(.owner-dashboard).conversation-open .workspace>.inbox{display:none!important}",
  "#dashboard:not(.owner-dashboard).conversation-open .workspace>.chat{display:flex!important;overflow:hidden!important}",
  "#dashboard:not(.owner-dashboard) .chat-head{min-width:0!important;flex-wrap:wrap!important;gap:7px!important}",
  "#dashboard:not(.owner-dashboard) .chat-identity{flex:1 1 150px!important;min-width:0!important}",
  "#dashboard:not(.owner-dashboard) .chat-actions{flex:1 1 100%!important;width:100%!important;min-width:0!important;max-width:100%!important;justify-content:flex-end!important;flex-wrap:wrap!important}",
  "#dashboard:not(.owner-dashboard) .mobile-back{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;min-width:54px!important;min-height:32px!important;font-size:9px!important}",
  "#dashboard:not(.owner-dashboard) .messages{flex:1 1 auto!important;min-width:0!important;min-height:0!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain}",
  "#dashboard:not(.owner-dashboard) .composer{flex:0 0 auto!important;min-width:0!important}",
  "#dashboard:not(.owner-dashboard) .composer textarea{flex:1 1 0!important;min-width:0!important;max-width:100%!important}",
  "}"
].join("\n");
document.head.appendChild(cmSupportResponsiveInboxFix);

})();
var cmCustomerPanelComposerStyle=document.createElement("style");
cmCustomerPanelComposerStyle.id="cm-customer-panel-composer-layout";
cmCustomerPanelComposerStyle.textContent="\n/* Customer Inbox composition: contextual Customer Panel and composer-based Quick Replies. */\n#dashboard .support-composer-toolbar{\n  display:flex!important;align-items:center!important;gap:8px!important;\n  flex:0 0 100%!important;width:100%!important;min-width:0!important;\n}\n#dashboard .support-quick-toggle{\n  display:inline-flex;align-items:center;justify-content:center;min-height:30px;\n  padding:6px 10px;border:1px solid var(--border-control);border-radius:8px;\n  background:var(--bg-elevated);color:var(--text-primary);font-size:10px;font-weight:800;\n}\n#dashboard .support-quick-toggle:hover,#dashboard .support-quick-toggle.active{\n  border-color:var(--accent);background:var(--accent-soft);color:var(--text-primary);\n}\n#dashboard .support-quick-count{color:var(--text-muted);font-size:9px;font-weight:700}\n#dashboard .composer{display:flex!important;flex-wrap:wrap!important;align-items:flex-end!important;gap:8px 10px!important}\n#dashboard .composer>.support-quick-replies{\n  display:flex;flex:0 0 100%!important;flex-direction:column!important;align-items:stretch!important;\n  gap:9px!important;width:100%!important;max-width:100%!important;min-width:0!important;\n  max-height:min(40dvh,340px)!important;overflow-x:hidden!important;overflow-y:auto!important;\n  margin:0!important;padding:12px!important;border:1px solid var(--border-subtle)!important;\n  border-radius:11px!important;background:var(--bg-elevated)!important;box-shadow:0 8px 22px rgba(0,0,0,.12);\n}\n#dashboard .composer>.support-quick-replies.hidden{display:none!important}\n#dashboard .composer>.support-quick-replies .support-quick-heading{display:flex;align-items:center;justify-content:space-between;gap:8px}\n#dashboard .composer>.support-quick-replies input,\n#dashboard .composer>.support-quick-replies select{\n  width:100%!important;max-width:none!important;min-width:0!important;height:36px!important;\n  min-height:36px!important;flex:0 0 auto!important;padding:7px 9px!important;\n}\n#dashboard .composer>.support-quick-replies .support-quick-actions{\n  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important;\n}\n#dashboard .composer>.support-quick-replies .support-quick-actions button{\n  width:100%!important;min-width:0!important;min-height:32px!important;\n}\n#dashboard .composer>.support-quick-replies .support-quick-editor{\n  display:flex;flex-direction:column;gap:8px;padding-top:9px;border-top:1px solid var(--border-control)\n}\n#dashboard .composer #reply{flex:1 1 220px!important;width:auto!important;min-width:0!important;max-width:100%!important}\n#dashboard .composer #send{flex:0 0 auto!important;min-width:88px}\n#dashboard:not(.conversation-open) .support-composer-toolbar{display:none!important}\n#dashboard .support-tools-sidebar>.support-sidebar-heading{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important}\n#dashboard .support-tools-sidebar>.support-sidebar-heading>span{flex:1 1 auto!important;min-width:0!important;font-size:11px!important;font-weight:850!important}\n#dashboard .support-tools-sidebar .support-profile.support-customer-card{margin:12px!important}\n#dashboard .support-tools-sidebar .support-profile-heading{font-size:10px!important}\n#dashboard .chat-actions .details-toggle{min-width:64px!important}\n#dashboard .chat-actions .details-toggle[hidden]{display:none!important}\n@media(max-width:620px){\n  #dashboard .composer{gap:7px!important}\n  #dashboard .composer>.support-quick-replies{max-height:min(34dvh,280px)!important;padding:10px!important}\n  #dashboard .composer #reply{flex:1 1 calc(100% - 98px)!important;min-height:44px}\n  #dashboard .composer #send{min-width:84px!important}\n  #dashboard .support-tools-sidebar>.support-sidebar-heading{min-height:42px!important;padding:8px 11px!important}\n}\n@container cm-owner-page (max-width:1100px){\n  #dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace{\n    display:grid!important;grid-template-columns:minmax(180px,31%) minmax(0,1fr)!important;\n    grid-template-rows:minmax(220px,1fr) minmax(140px,30dvh)!important;\n    overflow:auto!important;min-width:0!important;\n  }\n  #dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace>.support-tools-sidebar:not(.hidden){\n    display:flex!important;position:relative!important;inset:auto!important;\n    grid-column:1/-1!important;grid-row:2!important;width:100%!important;\n    min-width:0!important;max-width:100%!important;height:auto!important;\n    min-height:140px!important;max-height:30dvh!important;overflow:auto!important;\n    border:0!important;border-top:1px solid var(--border-subtle)!important;\n  }\n}\n@container cm-owner-page (max-width:620px){\n  #dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace{\n    grid-template-columns:minmax(0,1fr)!important;\n    grid-template-rows:minmax(0,1fr) minmax(130px,28dvh)!important;\n  }\n  #dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace>.chat{grid-column:1!important;grid-row:1!important}\n  #dashboard.owner-dashboard.details-open #support-owner-inbox-page .workspace>.support-tools-sidebar:not(.hidden){grid-column:1!important;grid-row:2!important;min-height:130px!important;max-height:28dvh!important}\n}";
document.head.appendChild(cmCustomerPanelComposerStyle);
