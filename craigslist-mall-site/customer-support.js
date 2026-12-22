(function () {
  "use strict";
  var API = "https://z28-telegram-attendance-bot-pcs8.onrender.com/api/support";
  var STORAGE_KEY = "cm_mall_support_session_v1";
  var CUSTOMER_PROFILE_STORAGE_KEY = "cm_mall_support_customer_profile_v1";
  var CUSTOMER_IDENTITY_KEY_STORAGE_KEY = "cm_mall_support_identity_key_v1";
  var inMemoryCustomerIdentityKey = "";
  var MESSAGE_POLL_INTERVAL_MS = 1000;
  var UNREAD_POLL_INTERVAL_MS = 5000;
  var TRANSLATIONS = {"en":{"launcherOpen":"Open Customer Support","closeChat":"Close chat","title":"CM Mall Customer Support","tagline":"How can we help you today?","welcome":"Send us a message and our support team will reply here.","startEmpty":"Start a conversation with our support team.","messagesEmpty":"Your messages will appear here.","fullName":"Full name","namePlaceholder":"Enter your full name","accountUsername":"Platform account username","usernamePlaceholder":"Enter your platform username","startHint":"Enter your name and platform account username to begin.","startButton":"Start Chat","nameRequired":"Please enter your full name.","usernameRequired":"Please enter your platform account username.","chatStarted":"Chat started. Send your message and our team will reply here.","connected":"You are connected to CM Mall Customer Support.","replyPlaceholder":"Write your message…","send":"Send Message","keyboardHint":"Press Enter to send · Shift + Enter for a new line. Press Esc to close chat.","closed":"This conversation has been closed by our support team.","closedStatus":"This conversation is closed.","newChat":"Start a New Conversation","pleaseStartNew":"Please start a new conversation.","welcomeBack":"Welcome back. Loading your conversation…","you":"You","networkError":"Unable to reach Customer Support. Please try again.","rateLimit":"Too many requests. Please try again shortly.","sessionExpired":"Your chat session has expired. Please start a new conversation.","accessDenied":"This chat session could not be verified. Please start a new conversation.","conversationClosed":"This conversation is closed. Start a new chat to continue.","genericError":"Something went wrong. Please try again.","unreadMessages":"{count} unread support messages"},"es":{"launcherOpen":"Abrir atención al cliente","closeChat":"Cerrar chat","title":"Atención al cliente de CM Mall","tagline":"¿Cómo podemos ayudarte hoy?","welcome":"Envíanos un mensaje y nuestro equipo de soporte te responderá aquí.","startEmpty":"Inicia una conversación con nuestro equipo de soporte.","messagesEmpty":"Tus mensajes aparecerán aquí.","fullName":"Nombre completo","namePlaceholder":"Introduce tu nombre completo","accountUsername":"Nombre de usuario de la cuenta","usernamePlaceholder":"Introduce tu nombre de usuario de la plataforma","startHint":"Introduce tu nombre y el nombre de usuario de tu cuenta para comenzar.","startButton":"Iniciar chat","nameRequired":"Introduce tu nombre completo.","usernameRequired":"Introduce el nombre de usuario de tu cuenta de la plataforma.","chatStarted":"El chat ha comenzado. Envía tu mensaje y nuestro equipo te responderá aquí.","connected":"Estás conectado con la atención al cliente de CM Mall.","replyPlaceholder":"Escribe tu mensaje…","send":"Enviar mensaje","keyboardHint":"Pulsa Enter para enviar · Shift + Enter para una nueva línea. Pulsa Esc para cerrar el chat.","closed":"Nuestro equipo de soporte ha cerrado esta conversación.","closedStatus":"Esta conversación está cerrada.","newChat":"Iniciar una nueva conversación","pleaseStartNew":"Inicia una nueva conversación.","welcomeBack":"Te damos la bienvenida. Cargando tu conversación…","you":"Tú","networkError":"No se pudo conectar con atención al cliente. Inténtalo de nuevo.","rateLimit":"Demasiadas solicitudes. Inténtalo de nuevo en unos momentos.","sessionExpired":"Tu sesión de chat ha caducado. Inicia una nueva conversación.","accessDenied":"No se pudo verificar esta sesión. Inicia una nueva conversación.","conversationClosed":"Esta conversación está cerrada. Inicia un nuevo chat para continuar.","genericError":"Se ha producido un error. Inténtalo de nuevo.","unreadMessages":"{count} mensajes de soporte sin leer"},"fr":{"launcherOpen":"Ouvrir le service client","closeChat":"Fermer le chat","title":"Service client CM Mall","tagline":"Comment pouvons-nous vous aider aujourd’hui ?","welcome":"Envoyez-nous un message et notre équipe d’assistance vous répondra ici.","startEmpty":"Commencez une conversation avec notre équipe d’assistance.","messagesEmpty":"Vos messages apparaîtront ici.","fullName":"Nom complet","namePlaceholder":"Saisissez votre nom complet","accountUsername":"Nom d’utilisateur du compte","usernamePlaceholder":"Saisissez votre nom d’utilisateur de la plateforme","startHint":"Saisissez votre nom et le nom d’utilisateur de votre compte pour commencer.","startButton":"Démarrer le chat","nameRequired":"Veuillez saisir votre nom complet.","usernameRequired":"Veuillez saisir le nom d’utilisateur de votre compte.","chatStarted":"La conversation a commencé. Envoyez votre message et notre équipe vous répondra ici.","connected":"Vous êtes connecté au service client CM Mall.","replyPlaceholder":"Écrivez votre message…","send":"Envoyer le message","keyboardHint":"Appuyez sur Entrée pour envoyer · Maj + Entrée pour une nouvelle ligne. Échap pour fermer le chat.","closed":"Notre équipe d’assistance a fermé cette conversation.","closedStatus":"Cette conversation est fermée.","newChat":"Démarrer une nouvelle conversation","pleaseStartNew":"Veuillez démarrer une nouvelle conversation.","welcomeBack":"Bon retour. Chargement de votre conversation…","you":"Vous","networkError":"Impossible de joindre le service client. Veuillez réessayer.","rateLimit":"Trop de demandes. Veuillez réessayer dans quelques instants.","sessionExpired":"Votre session de chat a expiré. Veuillez démarrer une nouvelle conversation.","accessDenied":"Cette session de chat n’a pas pu être vérifiée. Veuillez démarrer une nouvelle conversation.","conversationClosed":"Cette conversation est fermée. Démarrez un nouveau chat pour continuer.","genericError":"Une erreur s’est produite. Veuillez réessayer.","unreadMessages":"{count} messages d’assistance non lus"},"am":{"launcherOpen":"የደንበኛ ድጋፍን ክፈት","closeChat":"ውይይትን ዝጋ","title":"CM Mall የደንበኛ ድጋፍ","tagline":"ዛሬ እንዴት ልንረዳዎት እንችላለን?","welcome":"መልዕክት ይላኩልን፤ የድጋፍ ቡድናችን እዚህ ይመልስልዎታል።","startEmpty":"ከድጋፍ ቡድናችን ጋር ውይይት ይጀምሩ።","messagesEmpty":"መልዕክቶችዎ እዚህ ይታያሉ።","fullName":"ሙሉ ስም","namePlaceholder":"ሙሉ ስምዎን ያስገቡ","accountUsername":"የመድረክ መለያ የተጠቃሚ ስም","usernamePlaceholder":"የመድረክ የተጠቃሚ ስምዎን ያስገቡ","startHint":"ለመጀመር ሙሉ ስምዎን እና የመድረክ መለያ የተጠቃሚ ስምዎን ያስገቡ።","startButton":"ውይይት ጀምር","nameRequired":"እባክዎ ሙሉ ስምዎን ያስገቡ።","usernameRequired":"እባክዎ የመድረክ መለያ የተጠቃሚ ስምዎን ያስገቡ።","chatStarted":"ውይይቱ ተጀምሯል። መልዕክትዎን ይላኩ፤ ቡድናችን እዚህ ይመልስልዎታል።","connected":"ከCM Mall የደንበኛ ድጋፍ ጋር ተገናኝተዋል።","replyPlaceholder":"መልዕክትዎን ይጻፉ…","send":"መልዕክት ላክ","keyboardHint":"ለመላክ Enter ይጫኑ · አዲስ መስመር Shift + Enter ይጫኑ። ውይይቱን ለመዝጋት Esc ይጫኑ።","closed":"የድጋፍ ቡድናችን ይህን ውይይት ዘግቶታል።","closedStatus":"ይህ ውይይት ተዘግቷል።","newChat":"አዲስ ውይይት ጀምር","pleaseStartNew":"እባክዎ አዲስ ውይይት ይጀምሩ።","welcomeBack":"እንኳን ደህና መጡ። ውይይትዎ በመጫን ላይ ነው…","you":"እርስዎ","networkError":"የደንበኛ ድጋፍን ማግኘት አልተቻለም። እንደገና ይሞክሩ።","rateLimit":"ብዙ ጥያቄዎች ተልከዋል። እባክዎ ቆይተው እንደገና ይሞክሩ።","sessionExpired":"የውይይት ጊዜዎ አልቋል። እባክዎ አዲስ ውይይት ይጀምሩ።","accessDenied":"ይህን የውይይት ክፍለ ጊዜ ማረጋገጥ አልተቻለም። አዲስ ውይይት ይጀምሩ።","conversationClosed":"ይህ ውይይት ተዘግቷል። ለመቀጠል አዲስ ውይይት ይጀምሩ።","genericError":"ስህተት ተፈጥሯል። እንደገና ይሞክሩ።","unreadMessages":"{count} ያልተነበቡ የድጋፍ መልዕክቶች"},"om":{"launcherOpen":"Deeggarsa Maamilaa Bani","closeChat":"Mari'aa Cufi","title":"Deeggarsa Maamilaa CM Mall","tagline":"Har'a akkamitti isin gargaaruu dandeenya?","welcome":"Ergaa nuuf ergaa; gareen deeggarsa keenyaa asitti isinif deebisa.","startEmpty":"Garee deeggarsa keenyaa waliin mari'ii jalqabaa.","messagesEmpty":"Ergaawwan keessan asitti ni mul'atu.","fullName":"Maqaa guutuu","namePlaceholder":"Maqaa guutuu keessan galchaa","accountUsername":"Maqaa fayyadamaa accountii platformii","usernamePlaceholder":"Maqaa fayyadamaa platformii keessan galchaa","startHint":"Jalqabuuf maqaa keessanii fi maqaa fayyadamaa accountii platformii keessan galchaa.","startButton":"Mari'aa Jalqabi","nameRequired":"Maaloo maqaa guutuu keessan galchaa.","usernameRequired":"Maaloo maqaa fayyadamaa accountii platformii keessan galchaa.","chatStarted":"Mari'aan jalqabameera. Ergaa keessan ergaa; gareen keenya asitti isinif deebisa.","connected":"Deeggarsa Maamilaa CM Mall waliin wal qunnamtaniittu.","replyPlaceholder":"Ergaa keessan barreessaa…","send":"Ergaa Ergi","keyboardHint":"Erguuf Enter tuqaa · Sarara haaraa argachuuf Shift + Enter tuqaa. Mari'aa cufuuf Esc tuqaa.","closed":"Gareen deeggarsa keenyaa mari'aa kana cufeera.","closedStatus":"Mari'aan kun cufameera.","newChat":"Mari'aa Haaraa Jalqabi","pleaseStartNew":"Maaloo mari'aa haaraa jalqabaa.","welcomeBack":"Baga deebitan. Mari'aan keessan fe'amaa jira…","you":"Isin","networkError":"Deeggarsa Maamilaa qunnamuu hin dandeenye. Maaloo irra deebi'aa yaalaa.","rateLimit":"Gaaffiiwwan baay'een ergameera. Maaloo yeroo muraasa booda irra deebi'aa yaalaa.","sessionExpired":"Yeroon mari'aa keessanii xumurameera. Maaloo mari'aa haaraa jalqabaa.","accessDenied":"Marii kana mirkaneessuu hin dandeenye. Maaloo mari'aa haaraa jalqabaa.","conversationClosed":"Mari'aan kun cufameera. Itti fufuuf mari'aa haaraa jalqabaa.","genericError":"Rakkoon uumameera. Maaloo irra deebi'aa yaalaa.","unreadMessages":"{count} ergaa deeggarsa hin dubbifamne"},"ar":{"launcherOpen":"فتح دعم العملاء","closeChat":"إغلاق المحادثة","title":"دعم عملاء CM Mall","tagline":"كيف يمكننا مساعدتك اليوم؟","welcome":"أرسل لنا رسالة وسيقوم فريق الدعم بالرد عليك هنا.","startEmpty":"ابدأ محادثة مع فريق الدعم لدينا.","messagesEmpty":"ستظهر رسائلك هنا.","fullName":"الاسم الكامل","namePlaceholder":"أدخل اسمك الكامل","accountUsername":"اسم مستخدم حساب المنصة","usernamePlaceholder":"أدخل اسم المستخدم الخاص بك على المنصة","startHint":"أدخل اسمك واسم مستخدم حساب المنصة للبدء.","startButton":"بدء المحادثة","nameRequired":"يرجى إدخال اسمك الكامل.","usernameRequired":"يرجى إدخال اسم مستخدم حساب المنصة.","chatStarted":"بدأت المحادثة. أرسل رسالتك وسيرد عليك فريقنا هنا.","connected":"أنت متصل بدعم عملاء CM Mall.","replyPlaceholder":"اكتب رسالتك…","send":"إرسال الرسالة","keyboardHint":"اضغط Enter للإرسال · Shift + Enter لسطر جديد. اضغط Esc لإغلاق المحادثة.","closed":"قام فريق الدعم بإغلاق هذه المحادثة.","closedStatus":"هذه المحادثة مغلقة.","newChat":"بدء محادثة جديدة","pleaseStartNew":"يرجى بدء محادثة جديدة.","welcomeBack":"مرحباً بعودتك. جارٍ تحميل محادثتك…","you":"أنت","networkError":"تعذر الاتصال بدعم العملاء. يرجى المحاولة مرة أخرى.","rateLimit":"عدد الطلبات كبير جداً. يرجى المحاولة بعد قليل.","sessionExpired":"انتهت صلاحية جلسة المحادثة. يرجى بدء محادثة جديدة.","accessDenied":"تعذر التحقق من جلسة المحادثة. يرجى بدء محادثة جديدة.","conversationClosed":"هذه المحادثة مغلقة. ابدأ محادثة جديدة للمتابعة.","genericError":"حدث خطأ ما. يرجى المحاولة مرة أخرى.","unreadMessages":"{count} رسائل دعم غير مقروءة"}};
  var LANGUAGE_STORAGE_KEY = "craigslist-mall-language";
  var currentLanguage = "en";
  var currentStatusKey = "welcome";
  var lastMessages = [];
  var host = document.createElement("div");
  host.id = "cm-mall-customer-support";
  document.body.appendChild(host);
  var shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host{all:initial;font-family:Inter,Arial,sans-serif}
      *{box-sizing:border-box}
      .launcher{position:fixed;right:22px;bottom:22px;z-index:2147483000;width:62px;height:62px;border:1px solid rgba(255,255,255,.2);border-radius:50%;background:linear-gradient(145deg,#3478ed 0%,#1747a8 100%);color:#fff;box-shadow:0 10px 26px rgba(25,78,170,.32),inset 0 1px 0 rgba(255,255,255,.2);display:grid;place-items:center;cursor:pointer;transition:transform .18s ease,box-shadow .18s ease}
      .launcher:hover{transform:translateY(-2px);box-shadow:0 13px 30px rgba(25,78,170,.38),inset 0 1px 0 rgba(255,255,255,.2)}
      .launcher:focus-visible{outline:3px solid rgba(59,130,246,.35);outline-offset:3px}
      .launcher svg{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
      .notification-badge{position:absolute;top:-3px;right:-3px;min-width:22px;height:22px;padding:0 5px;border:2px solid #fff;border-radius:999px;background:#e53945;color:#fff;font:700 10px/18px Arial,sans-serif;text-align:center;box-shadow:0 2px 8px rgba(15,23,42,.25);box-sizing:border-box}
      .notification-badge[hidden]{display:none}
      .panel{position:fixed;right:22px;bottom:100px;z-index:2147483000;width:370px;max-width:calc(100vw - 28px);height:540px;max-height:calc(100vh - 125px);display:none;flex-direction:column;overflow:hidden;border:1px solid #dbe5f2;border-radius:20px;background:#fff;box-shadow:0 20px 64px rgba(15,35,65,.24);color:#1f344d}
      .panel.open{display:flex}
      .head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 18px;background:linear-gradient(135deg,#245fbd 0%,#173f85 100%);color:#fff}
      .support-identity{display:flex;align-items:center;gap:11px;min-width:0}
      .support-avatar{width:44px;height:44px;flex:0 0 44px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.22);border-radius:50%;background:rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
      .support-avatar svg{width:29px;height:29px;fill:none;stroke:#fff;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
      .support-heading{min-width:0}
      .brand{font-size:14px;font-weight:800;letter-spacing:-.2px;line-height:1.35}.tagline{margin-top:4px;font-size:11px;color:rgba(255,255,255,.82);line-height:1.35}
      .close{width:32px;height:32px;flex:0 0 32px;border:1px solid rgba(255,255,255,.15);border-radius:10px;background:rgba(255,255,255,.13);color:#fff;font-size:20px;cursor:pointer;transition:background .15s ease}
      .close:hover{background:rgba(255,255,255,.22)}
      .body{display:flex;flex:1;min-height:0;flex-direction:column;background:#f7f9fc}
      .status{padding:11px 15px;border-bottom:1px solid #e9eef5;background:#fbfcfe;color:#74859b;font-size:11px;line-height:1.45}
      .messages{display:flex;flex:1;flex-direction:column;gap:10px;overflow:auto;padding:14px}
      .message{max-width:86%;padding:11px 13px;border:1px solid #e4eaf2;border-radius:14px 14px 14px 5px;background:#fff;color:#253b55;font-size:12px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:0 2px 5px rgba(23,43,77,.035)}
      .message.customer{align-self:flex-end;border-color:#c9dcff;border-radius:14px 14px 5px 14px;background:#eaf2ff}
      .meta{margin-bottom:4px;color:#71839a;font-size:10px;font-weight:750}
      .time{margin-top:5px;color:#9aa8b8;font-size:9px;text-align:right}
      .empty{margin:auto;padding:24px;color:#8392a5;text-align:center;font-size:12px;line-height:1.6}
      .form{display:flex;flex-direction:column;gap:10px;padding:15px;background:#fff;border-top:1px solid #e8edf4;box-shadow:0 -4px 12px rgba(24,47,78,.025)}
      .field{width:100%;min-height:42px;padding:10px 12px;border:1px solid #dce5ef;border-radius:9px;background:#fff;color:#20364f;font:13px Arial,sans-serif;outline:none}
      .field:focus{border-color:#8ab1ff;box-shadow:0 0 0 3px rgba(37,99,235,.09)}
      textarea.field{min-height:82px;resize:vertical;line-height:1.5}
      .send{min-height:43px;border:0;border-radius:10px;background:linear-gradient(135deg,#3478ed,#1d4fae);color:#fff;font-size:12px;font-weight:750;letter-spacing:.1px;cursor:pointer;box-shadow:0 4px 10px rgba(37,99,235,.15);transition:filter .15s ease,transform .15s ease}
      .send:hover:not(:disabled){filter:brightness(1.04);transform:translateY(-1px)}
      .send:disabled{opacity:.55;cursor:not-allowed}
      .hint{color:#8998aa;font-size:10px;line-height:1.5}
      .closed{padding:12px 14px;background:#fff8e8;color:#8a5b10;font-size:11px;line-height:1.5}
      .field-label{display:block;margin:0 0 -5px;color:#52677f;font-size:10px;font-weight:750;letter-spacing:.1px}
      .panel[dir="rtl"] .head,.panel[dir="rtl"] .status,.panel[dir="rtl"] .form,.panel[dir="rtl"] .closed{direction:rtl;text-align:right}
      .panel[dir="rtl"] .messages{direction:rtl}
      .panel[dir="rtl"] .message,.panel[dir="rtl"] .empty{direction:rtl;text-align:right}
      .panel[dir="rtl"] .field{direction:rtl;text-align:right}
      .panel[dir="rtl"] .meta,.panel[dir="rtl"] .time{direction:rtl;text-align:left}
      .panel[dir="rtl"] .close{margin-inline-start:0;margin-inline-end:auto}
      @media(max-width:480px){.launcher{right:16px;bottom:16px;width:58px;height:58px}.panel{right:10px;bottom:88px;width:calc(100vw - 20px);height:min(590px,calc(100vh - 106px));max-height:calc(100vh - 106px)}.head{padding:15px 15px}.support-avatar{width:42px;height:42px;flex-basis:42px}.brand{font-size:13px}}
    </style>
    <button class="launcher" type="button" aria-label="Open Customer Support" aria-expanded="false">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6.5 17v-2a9.5 9.5 0 0 1 19 0v2" />
        <rect x="5" y="16" width="5" height="8" rx="2.3" />
        <rect x="22" y="16" width="5" height="8" rx="2.3" />
        <path d="M24.5 23.5c-.8 3-3.2 4.5-7.2 4.5h-1.8" />
        <circle cx="13.5" cy="10.5" r="3.2" />
        <path d="M8.5 25.5c.6-3 2.4-4.6 5-5.1 1.3-.3 2.7-.3 4 0" />
      </svg>
      <span class="notification-badge" hidden aria-hidden="true"></span>
    </button>
    <section class="panel" aria-label="CM Mall Customer Support" aria-live="polite" dir="ltr">
      <header class="head">
        <div class="support-identity">
          <div class="support-avatar" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <path d="M6.5 17v-2a9.5 9.5 0 0 1 19 0v2" />
              <rect x="5" y="16" width="5" height="8" rx="2.3" />
              <rect x="22" y="16" width="5" height="8" rx="2.3" />
              <circle cx="13.5" cy="10.5" r="3.2" />
              <path d="M8.5 26c.6-3.3 2.8-5.2 6.5-5.5h2c3.7.3 5.9 2.2 6.5 5.5" />
              <path d="M24.5 23.5c-.8 2.5-2.5 3.5-5 3.5" />
            </svg>
          </div>
          <div class="support-heading"><div class="brand">CM Mall Customer Support</div><div class="tagline">How can we help you today?</div></div>
        </div>
        <button class="close" type="button" aria-label="Close chat">×</button>
      </header>
      <div class="body"><div class="status" role="status">Send us a message and our support team will reply here.</div><div class="messages"><div class="empty">Start a conversation with our support team.</div></div><form class="form"></form></div>
    </section>`;
  var launcher = shadow.querySelector(".launcher");
  var notificationBadge = shadow.querySelector(".notification-badge");
  var unreadCount = 0;
  var panel = shadow.querySelector(".panel");
  var closeButton = shadow.querySelector(".close");
  var statusNode = shadow.querySelector(".status");
  var messagesNode = shadow.querySelector(".messages");
  var formNode = shadow.querySelector(".form");
  var brandNode = shadow.querySelector(".brand");
  var taglineNode = shadow.querySelector(".tagline");
  var session = null;
  var pollTimer = null;
  var presenceTimer = null;
  var busy = false;
  var pendingCustomerMessageId = "";
  var pendingCustomerMessageText = "";
  try { session = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); } catch (_) { session = null; }
  function saveSession() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(session)); } catch (_) {}
  }
  function loadCustomerProfile() {
    try {
      var saved = JSON.parse(localStorage.getItem(CUSTOMER_PROFILE_STORAGE_KEY) || "null");
      if (!saved || typeof saved !== "object") return { name: "", username: "" };
      return {
        name: typeof saved.name === "string" ? saved.name.slice(0, 80) : "",
        username: typeof saved.username === "string" ? saved.username.slice(0, 80) : ""
      };
    } catch (_) {
      return { name: "", username: "" };
    }
  }
  function saveCustomerProfile(name, username) {
    var profile = {
      name: String(name || "").trim().slice(0, 80),
      username: String(username || "").trim().slice(0, 80)
    };
    try { localStorage.setItem(CUSTOMER_PROFILE_STORAGE_KEY, JSON.stringify(profile)); } catch (_) {}
  }
  function getCustomerIdentityKey() {
    try {
      var stored = localStorage.getItem(CUSTOMER_IDENTITY_KEY_STORAGE_KEY) || "";
      if (/^[a-f0-9]{64}$/i.test(stored)) return stored.toLowerCase();
    } catch (_) {}
    if (!inMemoryCustomerIdentityKey) {
      var bytes = new Uint8Array(32);
      if (window.crypto && typeof window.crypto.getRandomValues === "function") {
        window.crypto.getRandomValues(bytes);
      } else {
        for (var i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
      }
      inMemoryCustomerIdentityKey = Array.from(bytes).map(function (value) {
        return value.toString(16).padStart(2, "0");
      }).join("");
    }
    try { localStorage.setItem(CUSTOMER_IDENTITY_KEY_STORAGE_KEY, inMemoryCustomerIdentityKey); } catch (_) {}
    return inMemoryCustomerIdentityKey;
  }
  function saveCustomerIdentityKey(value) {
    if (typeof value !== "string" || !/^[a-f0-9]{64}$/i.test(value)) return;
    inMemoryCustomerIdentityKey = value.toLowerCase();
    try { localStorage.setItem(CUSTOMER_IDENTITY_KEY_STORAGE_KEY, inMemoryCustomerIdentityKey); } catch (_) {}
  }
  function createClientMessageId() {
    var bytes = new Uint8Array(32);
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      window.crypto.getRandomValues(bytes);
    } else {
      for (var i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(bytes).map(function (value) { return value.toString(16).padStart(2, "0"); }).join("");
  }
  function translate(key) {
    var language = TRANSLATIONS[currentLanguage] || TRANSLATIONS.en;
    return language[key] || TRANSLATIONS.en[key] || key;
  }
  function setUnreadCount(value) {
    unreadCount = Math.max(0, Math.floor(Number(value) || 0));
    notificationBadge.hidden = unreadCount === 0;
    notificationBadge.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
    var label = unreadCount
      ? translate("unreadMessages").replace("{count}", String(unreadCount))
      : translate("launcherOpen");
    launcher.setAttribute("aria-label", label);
  }
  function getPageLanguage() {
    var code = document.documentElement.getAttribute("data-site-language") || "";
    if (!TRANSLATIONS[code]) {
      try { code = localStorage.getItem(LANGUAGE_STORAGE_KEY) || ""; } catch (_) {}
    }
    if (!TRANSLATIONS[code]) code = document.documentElement.lang || "en";
    return TRANSLATIONS[code] ? code : "en";
  }
  function setStatus(key) {
    currentStatusKey = key;
    statusNode.textContent = translate(key);
  }
  function showApiError(error) {
    if (error && error.status === 429) return "rateLimit";
    if (error && (error.status === 410 || error.status === 404)) return "sessionExpired";
    if (error && (error.status === 401 || error.status === 403)) return "accessDenied";
    if (error && error.status === 409) return "conversationClosed";
    if (error && !error.status) return "networkError";
    return "genericError";
  }
  function applyLanguage(language) {
    if (!TRANSLATIONS[language]) language = "en";
    currentLanguage = language;
    var rtl = language === "ar";
    panel.setAttribute("lang", language);
    panel.setAttribute("dir", rtl ? "rtl" : "ltr");
    panel.setAttribute("aria-label", translate("title"));
    setUnreadCount(unreadCount);
    closeButton.setAttribute("aria-label", translate("closeChat"));
    brandNode.textContent = translate("title");
    taglineNode.textContent = translate("tagline");
    statusNode.textContent = translate(currentStatusKey);
    if (formNode.dataset.mode === "start") showStartForm(true);
    else if (formNode.dataset.mode === "reply") showReplyForm(true);
    else if (formNode.dataset.mode === "closed") showClosedForm();
    renderMessages(lastMessages);
  }
  function setBusy(value) {
    busy = value;
    var button = formNode.querySelector(".send");
    if (button) button.disabled = value;
  }
  function api(path, options) {
    options = options || {};
    options.headers = Object.assign({
      "Content-Type": "application/json",
      "x-support-customer-key": getCustomerIdentityKey()
    }, options.headers || {});
    return fetch(API + path, options).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) {
          var error = new Error(data.error || "Unable to contact Customer Support.");
          error.status = response.status;
          throw error;
        }
        return data;
      });
    });
  }
  function formatTime(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return "";
    var locales = { en: "en-US", es: "es-ES", fr: "fr-FR", am: "am-ET", om: "om-ET", ar: "ar" };
    try { return date.toLocaleTimeString(locales[currentLanguage] || "en-US", { hour: "2-digit", minute: "2-digit" }); }
    catch (_) { return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
  }
  function renderMessages(items) {
    lastMessages = Array.isArray(items) ? items.slice() : [];
    messagesNode.innerHTML = "";
    if (!lastMessages.length) {
      var empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = translate("messagesEmpty");
      messagesNode.appendChild(empty);
      return;
    }
    lastMessages.forEach(function (item) {
      var bubble = document.createElement("div");
      bubble.className = "message" + (item.senderType === "customer" ? " customer" : "");
      var name = document.createElement("div");
      name.className = "meta";
      name.textContent = item.senderType === "customer" ? translate("you") : translate("title");
      var body = document.createElement("div");
      body.textContent = item.body;
      var time = document.createElement("div");
      time.className = "time";
      time.textContent = formatTime(item.createdAt);
      bubble.appendChild(name);
      bubble.appendChild(body);
      bubble.appendChild(time);
      messagesNode.appendChild(bubble);
    });
    messagesNode.scrollTop = messagesNode.scrollHeight;
  }
  function showStartForm(preserveValues) {
    var savedProfile = loadCustomerProfile();
    var previousName = preserveValues
      ? ((formNode.querySelector('[name="name"]') || {}).value || savedProfile.name)
      : savedProfile.name;
    var previousUsername = preserveValues
      ? ((formNode.querySelector('[name="username"]') || {}).value || savedProfile.username)
      : savedProfile.username;
    formNode.dataset.mode = "start";
    formNode.innerHTML = '<label class="field-label" for="cm-support-name"></label><input class="field" id="cm-support-name" name="name" maxlength="80" autocomplete="name" required><label class="field-label" for="cm-support-username"></label><input class="field" id="cm-support-username" name="username" maxlength="80" autocomplete="username" required><button class="send" type="submit" hidden></button><div class="hint"></div>';
    var nameInput = formNode.querySelector('[name="name"]');
    var usernameInput = formNode.querySelector('[name="username"]');
    var startButton = formNode.querySelector(".send");
    nameInput.value = previousName;
    usernameInput.value = previousUsername;
    formNode.querySelector('label[for="cm-support-name"]').textContent = translate("fullName");
    nameInput.placeholder = translate("namePlaceholder");
    nameInput.setAttribute("aria-label", translate("fullName"));
    formNode.querySelector('label[for="cm-support-username"]').textContent = translate("accountUsername");
    usernameInput.placeholder = translate("usernamePlaceholder");
    usernameInput.setAttribute("aria-label", translate("accountUsername"));
    startButton.textContent = translate("startButton");
    formNode.querySelector(".hint").textContent = translate("startHint");
    function updateStartButton() { startButton.hidden = !(nameInput.value.trim() && usernameInput.value.trim()); }
    nameInput.addEventListener("input", updateStartButton);
    usernameInput.addEventListener("input", updateStartButton);
    updateStartButton();
    formNode.onsubmit = function (event) {
      event.preventDefault();
      if (busy) return;
      var name = nameInput.value.trim();
      var username = usernameInput.value.trim();
      if (!name) { setStatus("nameRequired"); nameInput.focus(); return; }
      if (!username) { setStatus("usernameRequired"); usernameInput.focus(); return; }
      setBusy(true);
      api("/conversations", { method: "POST", body: JSON.stringify({ name: name, username: username, language: currentLanguage }) })
        .then(function (data) {
          saveCustomerProfile(name, username);
          if (data.customerKey) saveCustomerIdentityKey(data.customerKey);
          session = { conversationId: data.conversationId, visitorToken: data.visitorToken };
          saveSession();
          startCustomerPresence();
          renderMessages(data.messages || []);
          showReplyForm();
          setStatus("chatStarted");
          var messageInput = formNode.querySelector('[name="message"]');
          if (messageInput) messageInput.focus();
          startPolling();
        })
        .catch(function (error) { setStatus(showApiError(error)); })
        .finally(function () { setBusy(false); });
    };
  }
  function showReplyForm(preserveValues) {
    var previousMessage = preserveValues ? ((formNode.querySelector('[name="message"]') || {}).value || "") : "";
    formNode.dataset.mode = "reply";
    formNode.innerHTML = '<textarea class="field" name="message" maxlength="2000" required></textarea><button class="send" type="submit"></button>';
    var messageInput = formNode.querySelector('[name="message"]');
    messageInput.value = previousMessage;
    messageInput.placeholder = translate("replyPlaceholder");
    messageInput.setAttribute("aria-label", translate("replyPlaceholder"));
    formNode.querySelector(".send").textContent = translate("send");
    messageInput.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
      event.preventDefault();
      if (busy || !messageInput.value.trim()) return;
      if (typeof formNode.requestSubmit === "function") formNode.requestSubmit();
      else formNode.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    formNode.onsubmit = function (event) {
      event.preventDefault();
      if (busy || !session) return;
      var message = formNode.querySelector('[name="message"]').value.trim();
      if (!message) return;
      if (!pendingCustomerMessageId || pendingCustomerMessageText !== message) {
        pendingCustomerMessageId = createClientMessageId();
        pendingCustomerMessageText = message;
      }
      setBusy(true);
      api("/conversations/" + encodeURIComponent(session.conversationId) + "/messages", {
        method: "POST",
        headers: { "x-support-visitor-token": session.visitorToken },
        body: JSON.stringify({
          message: message,
          language: currentLanguage,
          clientMessageId: pendingCustomerMessageId
        })
      }).then(function () {
        formNode.querySelector('[name="message"]').value = "";
        pendingCustomerMessageId = "";
        pendingCustomerMessageText = "";
        return refreshConversation().catch(function (error) {
          console.warn("[CM Support] Conversation refresh after acknowledged customer message failed:", error);
          setStatus("Message sent. The chat could not refresh just now; your message was saved.");
        });
      }).catch(function (error) {
        setStatus(showApiError(error));
        if (error.status === 403 || error.status === 401 || error.status === 410) resetConversation();
      }).finally(function () { setBusy(false); });
    };
  }
  function showClosedForm() {
    formNode.dataset.mode = "closed";
    formNode.innerHTML = '<div class="closed"></div><button class="send" type="button"></button>';
    formNode.querySelector(".closed").textContent = translate("closed");
    formNode.querySelector(".send").textContent = translate("newChat");
    formNode.querySelector("button").addEventListener("click", function () {
      resetConversation();
      refreshConversation();
    });
  }
  function resetConversation() {
    session = null;
    pendingCustomerMessageId = "";
    pendingCustomerMessageText = "";
    if (pollTimer) window.clearInterval(pollTimer);
    pollTimer = null;
    if (presenceTimer) window.clearInterval(presenceTimer);
    presenceTimer = null;
    setUnreadCount(0);
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    showStartForm();
  }
  function refreshConversation() {
    if (!session) {
      showStartForm();
      return Promise.resolve();
    }
    return api("/conversations/" + encodeURIComponent(session.conversationId) + "/messages", {
      headers: { "x-support-visitor-token": session.visitorToken }
    }).then(function (data) {
      var conversation = data.conversation || {};
      var existingName = conversation.customerName || conversation.name;
      var existingUsername = conversation.customerUsername || conversation.username;
      if (existingName && existingUsername) saveCustomerProfile(existingName, existingUsername);
      setUnreadCount(0);
      renderMessages(data.messages || []);
      if (data.conversation.status === "closed") {
        setStatus("closedStatus");
        if (formNode.dataset.mode !== "closed") showClosedForm();
      } else {
        setStatus("connected");
        if (formNode.dataset.mode !== "reply") showReplyForm();
      }
    }).catch(function (error) {
      setStatus(showApiError(error));
      if (error.status === 401 || error.status === 403 || error.status === 404 || error.status === 410) {
        resetConversation();
        messagesNode.innerHTML = '<div class="empty"></div>';
        messagesNode.querySelector(".empty").textContent = translate("pleaseStartNew");
      }
    });
  }
  function refreshUnreadCount() {
    if (!session || document.hidden || panel.classList.contains("open")) return Promise.resolve();
    return api("/conversations/" + encodeURIComponent(session.conversationId) + "/unread", {
      headers: { "x-support-visitor-token": session.visitorToken }
    }).then(function (data) {
      if (panel.classList.contains("open")) setUnreadCount(0);
      else setUnreadCount(data.unreadCount);
    }).catch(function (error) {
      if (error.status === 401 || error.status === 403 || error.status === 404 || error.status === 410) {
        resetConversation();
      }
    });
  }
  function sendCustomerPresence() {
    if (!session || document.hidden) return Promise.resolve();
    return api("/conversations/" + encodeURIComponent(session.conversationId) + "/presence", {
      method: "POST",
      headers: { "x-support-visitor-token": session.visitorToken },
      body: "{}"
    }).catch(function () {});
  }
  function startCustomerPresence() {
    if (presenceTimer) window.clearInterval(presenceTimer);
    if (!session) return;
    sendCustomerPresence();
    presenceTimer = window.setInterval(sendCustomerPresence, 15000);
  }
  function startPolling() {
    if (pollTimer) window.clearInterval(pollTimer);
    if (!session) return;
    var panelIsOpen = panel.classList.contains("open");
    pollTimer = window.setInterval(function () {
      if (document.hidden || !session) return;
      if (panel.classList.contains("open")) refreshConversation();
      else refreshUnreadCount();
    }, panelIsOpen ? MESSAGE_POLL_INTERVAL_MS : UNREAD_POLL_INTERVAL_MS);
    if (!panelIsOpen) refreshUnreadCount();
  }
  function openPanel() {
    panel.classList.add("open");
    setUnreadCount(0);
    launcher.setAttribute("aria-expanded", "true");
    startPolling();
    refreshConversation().then(startPolling);
  }
  function closePanel() {
    panel.classList.remove("open");
    launcher.setAttribute("aria-expanded", "false");
    startPolling();
  }
  launcher.addEventListener("click", function () {
    if (panel.classList.contains("open")) closePanel();
    else openPanel();
  });
  closeButton.addEventListener("click", closePanel);
  shadow.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && panel.classList.contains("open")) {
      event.preventDefault();
      closePanel();
      launcher.focus();
    }
  });
  if (session) {
    setStatus("welcomeBack");
    showReplyForm();
  } else {
    setStatus("welcome");
    showStartForm();
  }
  applyLanguage(getPageLanguage());
  startCustomerPresence();
  startPolling();
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) return;
    sendCustomerPresence();
    if (session) {
      if (panel.classList.contains("open")) refreshConversation();
      else refreshUnreadCount();
    }
  });
  if (window.MutationObserver) {
    var languageObserver = new MutationObserver(function () {
      var language = getPageLanguage();
      if (language !== currentLanguage) applyLanguage(language);
    });
    languageObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-site-language", "lang", "dir"]
    });
  }
  window.addEventListener("storage", function (event) {
    if (event.key === LANGUAGE_STORAGE_KEY) {
      var language = getPageLanguage();
      if (language !== currentLanguage) applyLanguage(language);
    }
  });
})();