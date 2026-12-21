(function(){
"use strict";
var API="https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support";
var KEY="cm_mall_support_admin_session";
var ACTIVE_CONVERSATION_KEY="cm_mall_support_active_conversation";
var loginView=document.getElementById("login-view"),dashboard=document.getElementById("dashboard");
var loginForm=document.getElementById("login-form"),password=document.getElementById("password"),loginButton=document.getElementById("login-button"),loginNotice=document.getElementById("login-notice");
var refreshButton=document.getElementById("refresh"),refreshLabel=document.getElementById("refresh-label"),refreshBusy=false;
var notice=document.getElementById("app-notice"),list=document.getElementById("list"),messages=document.getElementById("messages");
var customer=document.getElementById("customer"),customerMeta=document.getElementById("customer-meta"),reply=document.getElementById("reply"),replyForm=document.getElementById("reply-form"),send=document.getElementById("send"),deleteButton=document.getElementById("delete-conversation"),mobileBack=document.getElementById("mobile-back");
var deleteModal=document.getElementById("delete-confirm-modal"),deleteCustomerName=document.getElementById("delete-customer-name"),deleteCancel=document.getElementById("delete-cancel"),deleteConfirm=document.getElementById("delete-confirm");
var token=sessionStorage.getItem(KEY)||"",activeId="",activeStatus="open",filter="open",conversations=[],messagePoll=null,listPoll=null;
var unreadOnly=false,onlineOnly=false,languageFilter="all";
var deleteTargetId="",deletePending=false,deleteReturnFocus=null;
var menu=document.getElementById("conversation-menu"),menuConversationId="",menuTrigger=null;
var PIN_KEY="cm-support-pinned-conversations",pinnedIds=[];
try{
  var storedPins=JSON.parse(localStorage.getItem(PIN_KEY)||"[]");
  if(Array.isArray(storedPins))pinnedIds=storedPins.filter(function(id,i,a){return typeof id==="string"&&id&&a.indexOf(id)===i;}).slice(0,5);
}catch(_){}
var themeToggleButtons=document.querySelectorAll(".theme-toggle");
var themeColorMeta=document.querySelector('meta[name="theme-color"]');
function applyTheme(theme,persist){
  var selected=theme==="dark"?"dark":"light";
  document.documentElement.setAttribute("data-theme",selected);
  themeToggleButtons.forEach(function(button){
    button.textContent=selected==="dark"?"Light mode":"Dark mode";
    button.setAttribute("aria-label",selected==="dark"?"Switch to light theme":"Switch to dark theme");
    button.setAttribute("aria-pressed",String(selected==="dark"));
    button.setAttribute("title",selected==="dark"?"Switch to light theme":"Switch to dark theme");
  });
  if(themeColorMeta)themeColorMeta.setAttribute("content",selected==="dark"?"#0d1523":"#0b2340");
  if(persist){try{localStorage.setItem("cm-support-theme",selected);}catch(_){}}
}
var savedTheme="light";
try{savedTheme=localStorage.getItem("cm-support-theme")==="dark"?"dark":"light";}catch(_){}
applyTheme(document.documentElement.getAttribute("data-theme")||savedTheme,false);
themeToggleButtons.forEach(function(button){
  button.addEventListener("click",function(){
    var current=document.documentElement.getAttribute("data-theme")==="dark"?"dark":"light";
    applyTheme(current==="dark"?"light":"dark",true);
  });
});
function hasClass(node,name){return !!(node&&node.classList&&node.classList.contains(name));}
function showNotice(node,message,error){if(!node)return;node.textContent=message;node.classList.remove("hidden","error");if(error)node.classList.add("error");}
function hideNotice(node){if(node)node.classList.add("hidden");}
function setToken(value){token=value;if(value)sessionStorage.setItem(KEY,value);else sessionStorage.removeItem(KEY);}
function api(path,options){options=options||{};options.headers=Object.assign({"Content-Type":"application/json"},options.headers||{});var requestToken=token;if(requestToken)options.headers["x-admin-session"]=requestToken;return fetch(API+path,options).then(function(r){var renewed=r.headers.get("x-admin-session-renewed");if(renewed&&token===requestToken)setToken(renewed);return r.json().then(function(d){if(!r.ok){var e=new Error(d.error||"Request failed.");e.status=r.status;throw e;}return d;});});}
function formatTime(value){var d=new Date(value);return isNaN(d.getTime())?"":d.toLocaleString();}
function enter(resumeConversationId){loginView.classList.add("hidden");dashboard.classList.remove("hidden");loadList();if(resumeConversationId){openConversation(resumeConversationId,true);}if(messagePoll)clearInterval(messagePoll);if(listPoll)clearInterval(listPoll);messagePoll=setInterval(function(){if(activeId&&!document.hidden)openConversation(activeId,true);},1000);listPoll=setInterval(function(){if(!document.hidden)loadList();},5000);}
function leave(preserveConversation){if(messagePoll)clearInterval(messagePoll);if(listPoll)clearInterval(listPoll);messagePoll=null;listPoll=null;if(!preserveConversation)sessionStorage.removeItem(ACTIVE_CONVERSATION_KEY);setToken("");activeId="";dashboard.classList.add("hidden");loginView.classList.remove("hidden");password.value="";}
loginForm.addEventListener("submit",function(e){e.preventDefault();loginButton.disabled=true;hideNotice(loginNotice);api("/admin/login",{method:"POST",headers:{},body:JSON.stringify({password:password.value})}).then(function(d){setToken(d.session);var resumeId=sessionStorage.getItem(ACTIVE_CONVERSATION_KEY)||"";password.value="";enter(resumeId);}).catch(function(err){showNotice(loginNotice,err.message,true);}).finally(function(){loginButton.disabled=false;});});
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
document.querySelectorAll("[data-filter]").forEach(function(b){b.addEventListener("click",function(){filter=b.getAttribute("data-filter");document.querySelectorAll("[data-filter]").forEach(function(x){x.classList.toggle("active",x===b);});loadList();});});
document.getElementById("search").addEventListener("input",renderList);
var unreadFilterButton=document.getElementById("unread-filter");
var onlineFilterButton=document.getElementById("online-filter");
var languageFilterSelect=document.getElementById("language-filter");
function updateQuickFilter(button,enabled){
  if(!button)return;
  button.classList.toggle("active",enabled);
  button.setAttribute("aria-pressed",String(enabled));
}
if(unreadFilterButton)unreadFilterButton.addEventListener("click",function(){
  unreadOnly=!unreadOnly;updateQuickFilter(unreadFilterButton,unreadOnly);renderList();
});
if(onlineFilterButton)onlineFilterButton.addEventListener("click",function(){
  onlineOnly=!onlineOnly;updateQuickFilter(onlineFilterButton,onlineOnly);renderList();
});
if(languageFilterSelect)languageFilterSelect.addEventListener("change",function(){
  languageFilter=languageFilterSelect.value||"all";renderList();
});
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
  var items=conversations.filter(function(c){var matchesQuery=!q||(c.customerName+" "+(c.customerEmail||"")+" "+(c.customerUsername||"")+" "+(c.customerLanguage||"")+" "+c.lastMessagePreview).toLowerCase().indexOf(q)>=0;var matchesUnread=!unreadOnly||Number(c.unreadForAdmin||0)>0;var matchesOnline=!onlineOnly||c.customerOnline===true;var matchesLanguage=languageFilter==="all"||(c.customerLanguage||"en")===languageFilter;return matchesQuery&&matchesUnread&&matchesOnline&&matchesLanguage;});
  items.sort(function(a,b){
    var ai=pinnedIds.indexOf(a.id),bi=pinnedIds.indexOf(b.id);
    if(ai!==-1&&bi!==-1)return ai-bi;
    if(ai!==-1)return -1;
    if(bi!==-1)return 1;
    return 0;
  });
  document.getElementById("list-count").textContent=items.length+" shown · "+pinnedIds.length+"/5 pinned";
  var preserveId=menu&&!hasClass(menu,"hidden")?menuConversationId:"";
  if(preserveId)closeConversationMenu(false);
  if(!items.length){var hasActiveFilters=!!q||unreadOnly||onlineOnly||languageFilter!=="all";list.innerHTML=hasActiveFilters?'<div class="blank empty-state"><div class="empty-state-card"><strong>No matching conversations</strong><p>Try changing the search or clearing one or more filters.</p></div></div>':'<div class="blank empty-state"><div class="empty-state-card"><strong>No conversations to display</strong><p>Conversations and all related messages are automatically deleted after 24 hours. Selecting <b>Delete conversation</b> immediately and permanently deletes that conversation and every related message.</p></div></div>';return;}
  list.innerHTML="";
  items.forEach(function(c){
    var item=document.createElement("div");
    item.className="item"+(c.id===activeId?" active":"");
    item.setAttribute("data-conversation-id",c.id);
    var main=document.createElement("button");
    main.type="button";
    main.className="item-main";
    main.setAttribute("data-conversation-id",c.id);
    var row=document.createElement("div");
    row.className="item-row";
    var name=document.createElement("span");
    name.className="item-name";
    if(c.customerOnline){
      var onlineDot=document.createElement("span");
      onlineDot.className="customer-online-dot";
      onlineDot.title="Customer online";
      onlineDot.setAttribute("aria-label","Customer online");
      name.appendChild(onlineDot);
    }
    var customerName=document.createElement("span");
    customerName.className="customer-name";
    customerName.textContent=c.customerName;
    name.appendChild(customerName);
    if(isPinned(c.id)){
      var pin=document.createElement("span");
      pin.className="pin-indicator";
      pin.textContent="PINNED";
      name.appendChild(pin);
    }
    var time=document.createElement("span");
    time.className="item-time";
    time.textContent=formatTime(c.lastMessageAt);
    row.append(name,time);
    var second=document.createElement("div");
    second.className="item-row";
    var preview=document.createElement("span");
    preview.className="item-preview";
    preview.textContent=(c.customerUsername?c.customerUsername+" · ":"")+c.lastMessagePreview;
    second.appendChild(preview);
    if(c.unreadForAdmin){
      var unread=document.createElement("span");
      unread.className="unread";
      unread.textContent=String(c.unreadForAdmin);
      second.appendChild(unread);
    }
    main.append(row,second);
    main.addEventListener("click",function(){closeConversationMenu(false);openConversation(c.id);});
    var trigger=document.createElement("button");
    trigger.type="button";
    trigger.className="item-menu-trigger";
    trigger.textContent="⋮";
    trigger.setAttribute("aria-label","Actions for "+c.customerName);
    trigger.setAttribute("aria-haspopup","menu");
    trigger.setAttribute("aria-expanded","false");
    trigger.addEventListener("click",function(e){
      e.preventDefault();
      e.stopPropagation();
      openConversationMenu(c.id,trigger,true);
    });
    item.append(main,trigger);
    list.appendChild(item);
  });
  if(preserveId){
    var rows=list.querySelectorAll(".item");
    for(var i=0;i<rows.length;i++){
      if(rows[i].getAttribute("data-conversation-id")===preserveId){
        var trigger=rows[i].querySelector(".item-menu-trigger");
        if(trigger)openConversationMenu(preserveId,trigger,false);
        break;
      }
    }
  }
}
function loadList(){return api("/admin/conversations?status="+encodeURIComponent(filter)+"&limit=100").then(function(d){conversations=d.conversations||[];renderList();document.getElementById("connection").textContent="Secure session";return api("/admin/conversations?status=all&limit=100");}).then(function(d){var all=d.conversations||[];if(all.length<100){var validIds=all.map(function(c){return c.id;});var cleaned=pinnedIds.filter(function(id){return validIds.indexOf(id)!==-1;});if(cleaned.length!==pinnedIds.length){pinnedIds=cleaned;savePinnedIds();renderList();}}var stats=d.stats||{all:all.length,open:all.filter(function(c){return c.status==="open";}).length,closed:all.filter(function(c){return c.status==="closed";}).length,unread:all.reduce(function(total,c){return total+Number(c.unreadForAdmin||0);},0),online:all.filter(function(c){return c.customerOnline===true;}).length};document.getElementById("stat-all").textContent=stats.all;document.getElementById("stat-open").textContent=stats.open;document.getElementById("stat-closed").textContent=stats.closed;document.getElementById("stat-unread").textContent=stats.unread;document.getElementById("stat-online").textContent=stats.online;hideNotice(notice);}).catch(handleError);}
function renderMessages(items){messages.innerHTML="";if(!items.length){messages.innerHTML='<div class="blank">No messages in this conversation yet.</div>';return;}items.forEach(function(m){var bubble=document.createElement("div");bubble.className="bubble"+(m.senderType==="admin"?" admin":"");var sender=document.createElement("div");sender.className="sender";sender.textContent=m.senderName;var body=document.createElement("div");body.className="body";body.textContent=m.body;var time=document.createElement("div");time.className="time";time.textContent=formatTime(m.createdAt);if(m.senderType==="admin"&&m.seenAt){var receipt=document.createElement("span");receipt.className="seen-receipt";receipt.textContent="✓✓ Seen";receipt.title="Customer has seen this message";time.appendChild(receipt);}bubble.append(sender,body,time);messages.appendChild(bubble);});messages.scrollTop=messages.scrollHeight;}
function openConversation(id,silent){activeId=id;sessionStorage.setItem(ACTIVE_CONVERSATION_KEY,id);return api("/admin/conversations/"+encodeURIComponent(id)+"/messages?markRead=1").then(function(d){if(dashboard)dashboard.classList.add("conversation-open");activeStatus=d.conversation.status;customer.textContent=d.conversation.customerName;var hasFirstMessage=!!d.conversation.firstMessageAt;var languageNames={en:"English",es:"Español",fr:"Français",am:"Amharic",om:"Afaan Oromoo",ar:"العربية"};var customerLanguage=languageNames[d.conversation.customerLanguage]||"English";var accountUsername=d.conversation.customerUsername||"Not provided";customerMeta.textContent="Platform username: "+accountUsername+" · Language: "+customerLanguage+" · "+activeStatus.toUpperCase()+(hasFirstMessage?"":" · Waiting for first message");renderMessages(d.messages||[]);var canReply=activeStatus==="open"&&hasFirstMessage;reply.disabled=!canReply;send.disabled=!canReply;reply.placeholder=canReply?"Write a reply…":"Waiting for the customer's first message…";if(deleteButton)deleteButton.classList.remove("hidden");if(!silent){renderList();hideNotice(notice);}}).catch(function(err){if(err.status===404&&activeId===id){clearSelection();showNotice(notice,"This conversation is no longer available. It may have expired or been deleted.",false);return;}handleError(err);});}
replyForm.addEventListener("submit",function(e){e.preventDefault();var text=reply.value.trim();if(!text||!activeId||activeStatus!=="open")return;send.disabled=true;api("/admin/conversations/"+encodeURIComponent(activeId)+"/messages",{method:"POST",body:JSON.stringify({message:text})}).then(function(){reply.value="";return openConversation(activeId);}).catch(handleError).finally(function(){send.disabled=activeStatus!=="open";});});
reply.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!send.disabled&&reply.value.trim())replyForm.requestSubmit(send);}});
mobileBack.addEventListener("click",function(){var previousId=activeId;clearSelection();var items=list.querySelectorAll(".item-main");for(var i=0;i<items.length;i++){if(items[i].getAttribute("data-conversation-id")===previousId){items[i].focus();return;}}if(items[0])items[0].focus();});
function clearSelection(){activeId="";sessionStorage.removeItem(ACTIVE_CONVERSATION_KEY);activeStatus="open";if(dashboard)dashboard.classList.remove("conversation-open");customer.textContent="Select a conversation";customerMeta.textContent="Customer messages will appear here.";messages.innerHTML='<div class="blank">Choose a conversation from the inbox.</div>';reply.value="";reply.disabled=true;send.disabled=true;if(deleteButton)deleteButton.classList.add("hidden");renderList();}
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
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&menu&&!hasClass(menu,"hidden")){e.preventDefault();closeConversationMenu(true);return;}
  if(e.key!=="Escape")return;
  if(deleteModal&&!hasClass(deleteModal,"hidden")){e.preventDefault();hideDeleteConfirmation();return;}
  if(activeId){
    e.preventDefault();
    var previousId=activeId;
    clearSelection();
    var items=list.querySelectorAll(".item-main");
    var focusTarget=null;
    for(var i=0;i<items.length;i++){if(items[i].getAttribute("data-conversation-id")===previousId){focusTarget=items[i];break;}}
    if(!focusTarget)focusTarget=items[0]||null;
    if(focusTarget)focusTarget.focus();
  }
});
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
function handleError(err){if(err.status===401||err.status===403){leave(true);showNotice(loginNotice,"Your admin session has expired. Please sign in again.",true);return;}showNotice(notice,err.message,true);}
if(token){var resumeId=sessionStorage.getItem(ACTIVE_CONVERSATION_KEY)||"";api("/admin/conversations?status=open").then(function(){enter(resumeId);}).catch(function(err){if(err.status===401||err.status===403){leave(true);showNotice(loginNotice,"Your admin session has expired. Please sign in again.",true);}else{setToken("");showNotice(loginNotice,err.message||"Unable to restore your admin session.",true);}});}
})();