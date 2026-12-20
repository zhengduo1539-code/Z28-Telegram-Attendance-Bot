(function(){
"use strict";
var API="https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support";
var KEY="cm_mall_support_admin_session";
var loginView=document.getElementById("login-view"),dashboard=document.getElementById("dashboard");
var loginForm=document.getElementById("login-form"),password=document.getElementById("password"),loginButton=document.getElementById("login-button"),loginNotice=document.getElementById("login-notice");
var refreshButton=document.getElementById("refresh"),refreshLabel=document.getElementById("refresh-label"),refreshBusy=false;
var notice=document.getElementById("app-notice"),list=document.getElementById("list"),messages=document.getElementById("messages");
var customer=document.getElementById("customer"),customerMeta=document.getElementById("customer-meta"),reply=document.getElementById("reply"),replyForm=document.getElementById("reply-form"),send=document.getElementById("send"),toggle=document.getElementById("toggle-status"),deleteButton=document.getElementById("delete-conversation"),mobileBack=document.getElementById("mobile-back");
var deleteModal=document.getElementById("delete-confirm-modal"),deleteCustomerName=document.getElementById("delete-customer-name"),deleteCancel=document.getElementById("delete-cancel"),deleteConfirm=document.getElementById("delete-confirm");
var token=sessionStorage.getItem(KEY)||"",activeId="",activeStatus="open",filter="open",conversations=[],messagePoll=null,listPoll=null;
var deleteTargetId="",deletePending=false;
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
function showNotice(node,message,error){node.textContent=message;node.classList.remove("hidden","error");if(error)node.classList.add("error");}
function hideNotice(node){node.classList.add("hidden");}
function setToken(value){token=value;if(value)sessionStorage.setItem(KEY,value);else sessionStorage.removeItem(KEY);}
function api(path,options){options=options||{};options.headers=Object.assign({"Content-Type":"application/json"},options.headers||{});if(token)options.headers["x-admin-session"]=token;return fetch(API+path,options).then(function(r){return r.json().then(function(d){if(!r.ok){var e=new Error(d.error||"Request failed.");e.status=r.status;throw e;}return d;});});}
function formatTime(value){var d=new Date(value);return isNaN(d.getTime())?"":d.toLocaleString();}
function enter(){loginView.classList.add("hidden");dashboard.classList.remove("hidden");loadList();if(messagePoll)clearInterval(messagePoll);if(listPoll)clearInterval(listPoll);messagePoll=setInterval(function(){if(activeId&&!document.hidden)openConversation(activeId,true);},1000);listPoll=setInterval(function(){if(!document.hidden)loadList();},5000);}
function leave(){if(messagePoll)clearInterval(messagePoll);if(listPoll)clearInterval(listPoll);messagePoll=null;listPoll=null;setToken("");activeId="";dashboard.classList.add("hidden");loginView.classList.remove("hidden");password.value="";}
loginForm.addEventListener("submit",function(e){e.preventDefault();loginButton.disabled=true;hideNotice(loginNotice);api("/admin/login",{method:"POST",headers:{},body:JSON.stringify({password:password.value})}).then(function(d){setToken(d.session);password.value="";enter();}).catch(function(err){showNotice(loginNotice,err.message,true);}).finally(function(){loginButton.disabled=false;});});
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
function renderList(){var q=document.getElementById("search").value.trim().toLowerCase();var items=conversations.filter(function(c){return !q||(c.customerName+" "+(c.customerEmail||"")+" "+(c.customerUsername||"")+" "+(c.customerLanguage||"")+" "+c.lastMessagePreview).toLowerCase().indexOf(q)>=0;});document.getElementById("list-count").textContent=items.length+" shown";if(!items.length){list.innerHTML='<div class="blank empty-state"><div class="empty-state-card"><strong>No conversations to display</strong><p>Conversations and all related messages are automatically deleted after 24 hours. Selecting <b>Delete conversation</b> immediately and permanently deletes that conversation and every related message.</p></div></div>';return;}list.innerHTML="";items.forEach(function(c){var b=document.createElement("button");b.type="button";b.className="item"+(c.id===activeId?" active":"");b.setAttribute("data-conversation-id",c.id);var row=document.createElement("div");row.className="item-row";var name=document.createElement("span");name.className="item-name";name.textContent=c.customerName;var time=document.createElement("span");time.className="item-time";time.textContent=formatTime(c.lastMessageAt);row.append(name,time);var second=document.createElement("div");second.className="item-row";var preview=document.createElement("span");preview.className="item-preview";preview.textContent=(c.customerUsername?c.customerUsername+" · ":"")+c.lastMessagePreview;second.appendChild(preview);if(c.unreadForAdmin){var unread=document.createElement("span");unread.className="unread";unread.textContent=String(c.unreadForAdmin);second.appendChild(unread);}b.append(row,second);b.addEventListener("click",function(){openConversation(c.id);});list.appendChild(b);});}
function loadList(){return api("/admin/conversations?status="+encodeURIComponent(filter)).then(function(d){conversations=d.conversations||[];renderList();document.getElementById("connection").textContent="Secure session";return api("/admin/conversations?status=all&limit=100");}).then(function(d){var all=d.conversations||[];document.getElementById("stat-all").textContent=all.length;document.getElementById("stat-open").textContent=all.filter(function(c){return c.status==="open";}).length;document.getElementById("stat-closed").textContent=all.filter(function(c){return c.status==="closed";}).length;hideNotice(notice);}).catch(handleError);}
function renderMessages(items){messages.innerHTML="";if(!items.length){messages.innerHTML='<div class="blank">No messages in this conversation yet.</div>';return;}items.forEach(function(m){var bubble=document.createElement("div");bubble.className="bubble"+(m.senderType==="admin"?" admin":"");var sender=document.createElement("div");sender.className="sender";sender.textContent=m.senderName;var body=document.createElement("div");body.className="body";body.textContent=m.body;var time=document.createElement("div");time.className="time";time.textContent=formatTime(m.createdAt);bubble.append(sender,body,time);messages.appendChild(bubble);});messages.scrollTop=messages.scrollHeight;}
function openConversation(id,silent){activeId=id;return api("/admin/conversations/"+encodeURIComponent(id)+"/messages").then(function(d){dashboard.classList.add("conversation-open");activeStatus=d.conversation.status;customer.textContent=d.conversation.customerName;var hasFirstMessage=!!d.conversation.firstMessageAt;var languageNames={en:"English",es:"Español",fr:"Français",am:"Amharic",om:"Afaan Oromoo",ar:"العربية"};var customerLanguage=languageNames[d.conversation.customerLanguage]||"English";var accountUsername=d.conversation.customerUsername||"Not provided";customerMeta.textContent="Platform username: "+accountUsername+" · Language: "+customerLanguage+" · "+activeStatus.toUpperCase()+(hasFirstMessage?"":" · Waiting for first message");renderMessages(d.messages||[]);var canReply=activeStatus==="open"&&hasFirstMessage;reply.disabled=!canReply;send.disabled=!canReply;reply.placeholder=canReply?"Write a reply…":"Waiting for the customer's first message…";toggle.classList.remove("hidden");toggle.textContent=activeStatus==="open"?"Close conversation":"Reopen conversation";deleteButton.classList.remove("hidden");renderList();if(!silent)hideNotice(notice);}).catch(handleError);}
replyForm.addEventListener("submit",function(e){e.preventDefault();var text=reply.value.trim();if(!text||!activeId||activeStatus!=="open")return;send.disabled=true;api("/admin/conversations/"+encodeURIComponent(activeId)+"/messages",{method:"POST",body:JSON.stringify({message:text})}).then(function(){reply.value="";return openConversation(activeId);}).catch(handleError).finally(function(){send.disabled=activeStatus!=="open";});});
reply.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!send.disabled&&reply.value.trim())replyForm.requestSubmit(send);}});
mobileBack.addEventListener("click",function(){var previousId=activeId;clearSelection();var items=list.querySelectorAll(".item");for(var i=0;i<items.length;i++){if(items[i].getAttribute("data-conversation-id")===previousId){items[i].focus();return;}}if(items[0])items[0].focus();});
toggle.addEventListener("click",function(){if(!activeId)return;toggle.disabled=true;var next=activeStatus==="open"?"closed":"open";api("/admin/conversations/"+encodeURIComponent(activeId),{method:"PATCH",body:JSON.stringify({status:next})}).then(function(){return openConversation(activeId);}).then(loadList).catch(handleError).finally(function(){toggle.disabled=false;});});
function clearSelection(){activeId="";activeStatus="open";dashboard.classList.remove("conversation-open");customer.textContent="Select a conversation";customerMeta.textContent="Customer messages will appear here.";messages.innerHTML='<div class="blank">Choose a conversation from the inbox.</div>';reply.value="";reply.disabled=true;send.disabled=true;toggle.classList.add("hidden");deleteButton.classList.add("hidden");renderList();}
function showDeleteConfirmation(){
  if(!activeId||deletePending)return;
  var selected=conversations.find(function(c){return c.id===activeId;});
  deleteTargetId=activeId;
  deleteCustomerName.textContent=selected?selected.customerName:"this customer";
  deleteModal.classList.remove("hidden");
  deleteCancel.focus();
}
function hideDeleteConfirmation(){
  if(deletePending)return;
  deleteModal.classList.add("hidden");
  deleteTargetId="";
  if(!deleteButton.classList.contains("hidden"))deleteButton.focus();
}
deleteButton.addEventListener("click",showDeleteConfirmation);
deleteCancel.addEventListener("click",hideDeleteConfirmation);
deleteModal.addEventListener("click",function(e){if(e.target===deleteModal)hideDeleteConfirmation();});
document.addEventListener("keydown",function(e){
  if(e.key!=="Escape")return;
  if(!deleteModal.classList.contains("hidden")){e.preventDefault();hideDeleteConfirmation();return;}
  if(activeId){
    e.preventDefault();
    var previousId=activeId;
    clearSelection();
    var items=list.querySelectorAll(".item");
    var focusTarget=null;
    for(var i=0;i<items.length;i++){if(items[i].getAttribute("data-conversation-id")===previousId){focusTarget=items[i];break;}}
    if(!focusTarget)focusTarget=items[0]||null;
    if(focusTarget)focusTarget.focus();
  }
});
deleteConfirm.addEventListener("click",function(){
  if(!deleteTargetId||deletePending)return;
  var id=deleteTargetId;
  deletePending=true;
  deleteConfirm.disabled=true;
  deleteCancel.disabled=true;
  deleteConfirm.textContent="Deleting…";
  deleteButton.disabled=true;toggle.disabled=true;send.disabled=true;
  api("/admin/conversations/"+encodeURIComponent(id),{method:"DELETE"})
    .then(function(result){
      deleteModal.classList.add("hidden");
      deleteTargetId="";
      clearSelection();
      return loadList().then(function(){
        var count=result.deletedMessages||0;
        showNotice(notice,"Conversation and "+count+" message"+(count===1?"":"s")+" were permanently deleted.",false);
      });
    })
    .catch(function(err){
      deleteModal.classList.add("hidden");
      deleteTargetId="";
      handleError(err);
    })
    .finally(function(){
      deletePending=false;
      deleteConfirm.disabled=false;
      deleteCancel.disabled=false;
      deleteConfirm.textContent="Delete permanently";
      deleteButton.disabled=false;
      toggle.disabled=false;
    });
});
function handleError(err){if(err.status===401||err.status===403){leave();showNotice(loginNotice,"Your admin session has expired. Please sign in again.",true);return;}showNotice(notice,err.message,true);}
if(token){api("/admin/conversations?status=open").then(enter).catch(function(){setToken("");});}
})();