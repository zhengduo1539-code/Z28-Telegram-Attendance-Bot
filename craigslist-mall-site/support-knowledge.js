(function (window) {
  "use strict";

  /*
   * Craigslist Mall — Support Knowledge Base
   * Static, approved reference content only.
   * No client conversation data is written to this file or browser storage.
   *
   * Keep answers factual and source-aligned. Do not add unverified claims
   * about marketplace partnerships, account balances, deposits, withdrawals,
   * commissions, task completion, or prize fulfilment.
   */

  window.CM_SUPPORT_KNOWLEDGE = {
    version: "1.0.0",
    defaultLanguage: "en",
    supportedLanguages: ["en", "es", "fr", "am", "om", "ar"],

    ui: {
      en: {
        title: "Support Assistant",
        subtitle: "Automated Information Guide",
        greeting: "Hello! Welcome to Craigslist Mall.",
        intro: "I can help you find published website information, event details and general guidance. Choose a topic or type your question.",
        placeholder: "Type your question...",
        send: "Send message",
        close: "Close chat",
        open: "Open support chat",
        assistant: "Support Assistant",
        you: "You",
        typing: "Support Assistant is typing",
        safety: "Please do not share passwords, OTP codes, identity documents or financial details in this chat.",
        quick: [
          ["Event Dates", "event_dates"],
          ["Prizes (100 Winners)", "event_prizes"],
          ["Claim Deadline", "claim_deadline"]
        ],
        suggestions: [
          ["About this website", "platform_overview"],
          ["Marketplace links", "marketplaces"],
          ["Getting started", "getting_started"],
          ["Rules & policies", "rules"],
          ["Contact & support", "contact"]
        ],
        footer: "Automated guide · Messages stay in this browser session only.",
        clear: "Clear conversation",
        cleared: "This conversation has been cleared."
      },
      es: {
        title: "Asistente de soporte",
        subtitle: "Guía de información automatizada",
        greeting: "¡Hola! Te damos la bienvenida a Craigslist Mall.",
        intro: "Puedo ayudarte a encontrar información publicada del sitio, detalles del evento y orientación general. Elige un tema o escribe tu pregunta.",
        placeholder: "Escribe tu pregunta...",
        send: "Enviar mensaje",
        close: "Cerrar chat",
        open: "Abrir chat de soporte",
        assistant: "Asistente de soporte",
        you: "Tú",
        typing: "El asistente está escribiendo",
        safety: "No compartas contraseñas, códigos OTP, documentos de identidad ni datos financieros en este chat.",
        quick: [
          ["Fechas del evento", "event_dates"],
          ["Premios (100 ganadores)", "event_prizes"],
          ["Fecha límite", "claim_deadline"]
        ],
        suggestions: [
          ["Acerca del sitio", "platform_overview"],
          ["Enlaces a mercados", "marketplaces"],
          ["Cómo empezar", "getting_started"],
          ["Normas y políticas", "rules"],
          ["Contacto y asistencia", "contact"]
        ],
        footer: "Guía automática · Los mensajes solo permanecen en esta sesión del navegador.",
        clear: "Borrar conversación",
        cleared: "La conversación se ha borrado."
      },
      fr: {
        title: "Assistant d’assistance",
        subtitle: "Guide d’information automatisé",
        greeting: "Bonjour et bienvenue sur Craigslist Mall.",
        intro: "Je peux vous aider à trouver les informations publiées sur le site, les détails de l’événement et des conseils généraux. Choisissez un sujet ou saisissez votre question.",
        placeholder: "Saisissez votre question...",
        send: "Envoyer",
        close: "Fermer le chat",
        open: "Ouvrir le chat d’assistance",
        assistant: "Assistant d’assistance",
        you: "Vous",
        typing: "L’assistant écrit",
        safety: "Ne partagez pas de mots de passe, de codes OTP, de pièces d’identité ni de données financières dans ce chat.",
        quick: [
          ["Dates de l’événement", "event_dates"],
          ["Prix (100 gagnants)", "event_prizes"],
          ["Date limite", "claim_deadline"]
        ],
        suggestions: [
          ["À propos du site", "platform_overview"],
          ["Liens des marketplaces", "marketplaces"],
          ["Bien commencer", "getting_started"],
          ["Règles et politiques", "rules"],
          ["Contact et assistance", "contact"]
        ],
        footer: "Guide automatisé · Les messages restent uniquement dans cette session du navigateur.",
        clear: "Effacer la conversation",
        cleared: "Cette conversation a été effacée."
      },
      am: {
        title: "የድጋፍ ረዳት",
        subtitle: "ራስ-ሰር የመረጃ መመሪያ",
        greeting: "ሰላም! ወደ Craigslist Mall እንኳን በደህና መጡ።",
        intro: "በድር ጣቢያው ላይ የታተመ መረጃ፣ የዝግጅት ዝርዝሮች እና አጠቃላይ መመሪያዎችን እንዲያገኙ ልረዳዎት እችላለሁ። ርዕስ ይምረጡ ወይም ጥያቄዎን ይጻፉ።",
        placeholder: "ጥያቄዎን ይጻፉ...",
        send: "መልዕክት ላክ",
        close: "ውይይቱን ዝጋ",
        open: "የድጋፍ ውይይት ክፈት",
        assistant: "የድጋፍ ረዳት",
        you: "እርስዎ",
        typing: "ረዳቱ እየጻፈ ነው",
        safety: "በዚህ ውይይት የይለፍ ቃል፣ OTP ኮድ፣ የመታወቂያ ሰነድ ወይም የገንዘብ መረጃ አያጋሩ።",
        quick: [
          ["የዝግጅት ቀናት", "event_dates"],
          ["ሽልማቶች (100 አሸናፊዎች)", "event_prizes"],
          ["የመጨረሻ ቀን", "claim_deadline"]
        ],
        suggestions: [
          ["ስለ ድር ጣቢያው", "platform_overview"],
          ["የገበያ አገናኞች", "marketplaces"],
          ["እንዴት መጀመር", "getting_started"],
          ["ደንቦች እና ፖሊሲዎች", "rules"],
          ["ግንኙነት እና ድጋፍ", "contact"]
        ],
        footer: "ራስ-ሰር መመሪያ · መልዕክቶች በዚህ የBrowser ክፍለ ጊዜ ውስጥ ብቻ ይቆያሉ።",
        clear: "ውይይቱን አጽዳ",
        cleared: "ይህ ውይይት ተጠርጓል።"
      },
      om: {
        title: "Gargaaraa Deeggarsaa",
        subtitle: "Qajeelfama Odeeffannoo Ofumaan",
        greeting: "Akkam! Gara Craigslist Mall dhuftan.",
        intro: "Odeeffannoo marsariitii irratti maxxanfame, ibsa sagantaa fi qajeelfama waliigalaa argachuuf isin gargaaruu nan danda’a. Mata-duree filadhaa ykn gaaffii barreessaa.",
        placeholder: "Gaaffii keessan barreessaa...",
        send: "Ergaa ergaa",
        close: "Chat cufi",
        open: "Chat deeggarsaa bani",
        assistant: "Gargaaraa Deeggarsaa",
        you: "Isin",
        typing: "Gargaaraan barreessaa jira",
        safety: "Chat kana keessatti icciitii, koodii OTP, sanada eenyummaa ykn odeeffannoo maallaqaa hin qoodinaa.",
        quick: [
          ["Guyyoota sagantaa", "event_dates"],
          ["Badhaasa (injifattoota 100)", "event_prizes"],
          ["Guyyaa xumuraa", "claim_deadline"]
        ],
        suggestions: [
          ["Waa’ee marsariitichaa", "platform_overview"],
          ["Links gabaa", "marketplaces"],
          ["Akkamitti jalqabu", "getting_started"],
          ["Seeraa fi imaammata", "rules"],
          ["Quunnamtii fi deeggarsa", "contact"]
        ],
        footer: "Qajeelfama ofumaan · Ergaan yeroo browser kana keessatti qofa tura.",
        clear: "Mari’anna cufi",
        cleared: "Mari’anni kun haqameera."
      },
      ar: {
        title: "مساعد الدعم",
        subtitle: "دليل معلومات آلي",
        greeting: "مرحبًا بكم في Craigslist Mall.",
        intro: "يمكنني مساعدتك في العثور على معلومات الموقع المنشورة وتفاصيل الفعالية والإرشادات العامة. اختر موضوعًا أو اكتب سؤالك.",
        placeholder: "اكتب سؤالك...",
        send: "إرسال",
        close: "إغلاق المحادثة",
        open: "فتح محادثة الدعم",
        assistant: "مساعد الدعم",
        you: "أنت",
        typing: "مساعد الدعم يكتب",
        safety: "يرجى عدم مشاركة كلمات المرور أو رموز OTP أو وثائق الهوية أو البيانات المالية في هذه المحادثة.",
        quick: [
          ["تواريخ الفعالية", "event_dates"],
          ["الجوائز (100 فائز)", "event_prizes"],
          ["الموعد النهائي", "claim_deadline"]
        ],
        suggestions: [
          ["نبذة عن الموقع", "platform_overview"],
          ["روابط الأسواق", "marketplaces"],
          ["كيفية البدء", "getting_started"],
          ["القواعد والسياسات", "rules"],
          ["الاتصال والدعم", "contact"]
        ],
        footer: "دليل آلي · تبقى الرسائل في جلسة المتصفح الحالية فقط.",
        clear: "مسح المحادثة",
        cleared: "تم مسح هذه المحادثة."
      }
    },

    entries: [
      {
        id: "financial_safety",
        priority: 100,
        patterns: {
          en: ["is this a scam", "is it a scam", "is this legitimate", "is this real", "can i trust this", "should i deposit", "do i need to deposit", "how do i withdraw", "i cannot withdraw", "my money is frozen", "my account is frozen", "my account is locked", "account problem", "payment issue", "transaction problem", "i need a refund", "pay to release funds", "commission payment", "guaranteed earnings", "order requires more money", "why do i need initial capital"],
          es: ["es una estafa", "esto es una estafa", "es legitimo", "es legítimo", "puedo confiar", "debo depositar", "como retiro", "no puedo retirar", "mi dinero esta bloqueado", "mi dinero está bloqueado", "pagar para liberar fondos", "ganancias garantizadas"],
          fr: ["est ce une arnaque", "est-ce une arnaque", "est ce legitime", "est-ce légitime", "puis je faire confiance", "dois je deposer", "dois-je déposer", "comment retirer", "je ne peux pas retirer", "mon argent est bloque", "mon argent est bloqué", "payer pour debloquer", "payer pour débloquer"],
          am: ["ማጭበርበሪያ ነው", "እውነተኛ ነው", "መተማመን እችላለሁ", "ገንዘብ ማስገባት", "ገንዘብ ማውጣት", "ገንዘቤ ታግዷል", "ኮሚሽን", "ተቀማጭ"],
          om: ["gowwoomsaa dha", "dhugaa dha", "amanan danda", "maallaqa galchuu", "maallaqa baasuu", "maallaqni koo uggurame", "komishinii", "kuusaa maallaqaa"],
          ar: ["هل هذا احتيال", "هل هذا نصب", "هل المنصة موثوقة", "هل يمكنني الوثوق", "هل يجب أن أودع", "كيف أسحب", "لا أستطيع السحب", "أموالي مجمدة", "ادفع لتحرير الأموال", "عمولة مضمونة", "إيداع مالي"]
        },
        keywords: {
          en: ["deposit", "withdraw", "withdrawal", "frozen funds", "account is frozen", "account is locked", "account problem", "refund", "transaction", "payment issue", "scam", "fraud", "fake", "stolen", "commission", "earnings", "investment", "initial capital", "release funds", "unlock order", "payment"],
          es: ["deposito", "depósito", "retirar", "retiro", "fondos bloqueados", "estafa", "fraude", "comision", "comisión", "inversion", "inversión", "pago"],
          fr: ["depot", "dépôt", "retirer", "retrait", "fonds bloques", "fonds bloqués", "arnaque", "fraude", "commission", "investissement", "paiement"],
          am: ["ተቀማጭ", "ማውጣት", "ማጭበርበር", "ኮሚሽን", "ክፍያ", "ገንዘብ", "ባንክ"],
          om: ["kuusaa", "baasuu", "gowwoomsaa", "komishinii", "kaffaltii", "maallaqa", "baankii"],
          ar: ["إيداع", "سحب", "احتيال", "نصب", "عمولة", "أموال", "رصيد", "استثمار", "دفع", "تحرير الأموال"]
        },
        answers: {
          en: "Thank you for raising your concern. This assistant cannot verify whether a company, task, marketplace relationship, deposit, withdrawal or promised commission is legitimate. Do not send money or pay a fee to unlock an order or release funds based only on messages or claims on this website. Verify the operator independently. If you have already paid and are concerned, contact your bank or payment provider promptly and keep your transaction records.",
          es: "Gracias por expresar su preocupación. Este asistente no puede verificar si una empresa, tarea, relación con un mercado, depósito, retiro o comisión prometida es legítima. No envíe dinero ni pague una tarifa para desbloquear un pedido o liberar fondos basándose únicamente en mensajes o afirmaciones de este sitio. Verifique al operador de forma independiente. Si ya realizó un pago y tiene dudas, contacte cuanto antes con su banco o proveedor de pagos y conserve los comprobantes.",
          fr: "Merci d’avoir fait part de votre inquiétude. Cet assistant ne peut pas vérifier la légitimité d’une entreprise, d’une tâche, d’un partenariat avec une marketplace, d’un dépôt, d’un retrait ou d’une commission promise. N’envoyez pas d’argent et ne payez pas de frais pour débloquer une commande ou libérer des fonds sur la seule base de messages ou d’affirmations publiés sur ce site. Vérifiez l’opérateur de manière indépendante. Si vous avez déjà payé et êtes préoccupé, contactez rapidement votre banque ou votre prestataire de paiement et conservez les justificatifs.",
          am: "ስጋትዎን ስላካፈሉ እናመሰግናለን። ይህ ረዳት ኩባንያ፣ ተግባር፣ ከገበያ መድረክ ጋር ያለ ግንኙነት፣ ተቀማጭ፣ ገንዘብ ማውጣት ወይም ቃል የተገባ ኮሚሽን ሕጋዊ መሆኑን ማረጋገጥ አይችልም። በዚህ ድር ጣቢያ ላይ ባሉ መልዕክቶች ወይም አቤቱታዎች ብቻ ተመስርተው ትዕዛዝ ለመክፈት ወይም ገንዘብ ለመልቀቅ ገንዘብ አይላኩ። አገልግሎት ሰጪውን በግል ያረጋግጡ።",
          om: "Yaada keessan nuuf ibsuu keessaniif galatoomaa. Gargaaraan kun dhaabbanni, hojii, walitti dhufeenyi gabaa, kuusaan, baasii maallaqaa ykn komishiniin waadaa gale seera qabeessa ta’uu isaa mirkaneessuu hin danda’u. Ergaa ykn himannaa marsariitii kana irratti argamu qofa irratti hundaa’uun ajaja banuuf ykn maallaqa gadhiisuuf maallaqa hin ergin. Tajaajila kennu of danda’anii mirkaneeffadhaa. Yoo duraan kaffaltanii yaaddoo qabaattan, baankii ykn dhiyeessaa kaffaltii keessan dafanii qunnamaa; ragaa kaffaltii keessanis tursiisaa.",
          ar: "شكرًا لإثارة مخاوفك. لا يستطيع هذا المساعد التحقق من شرعية أي شركة أو مهمة أو علاقة مع سوق إلكتروني أو إيداع أو سحب أو عمولة موعودة. لا ترسل أموالًا ولا تدفع رسومًا لفتح طلب أو تحرير أموال اعتمادًا فقط على الرسائل أو الادعاءات المنشورة على هذا الموقع. تحقق من الجهة بشكل مستقل. إذا كنت قد دفعت بالفعل وتشعر بالقلق، فاتصل بالبنك أو مزود الدفع سريعًا واحتفظ بسجلات المعاملة."
        },
        link: null
      },
      {
        id: "operations_verification",
        priority: 98,
        patterns: {
          en: ["how does mall wealth work", "how does the platform operate", "how do the assigned tasks work", "how are orders matched", "how are commissions calculated", "what is the task process", "what are the work procedures"],
          es: ["como funciona mall wealth", "cómo funciona mall wealth", "como opera la plataforma", "cómo opera la plataforma", "como funcionan las tareas", "cómo funcionan las tareas", "como se calculan las comisiones"],
          fr: ["comment fonctionne mall wealth", "comment fonctionne la plateforme", "comment fonctionnent les tâches", "comment les commandes sont elles associees", "comment les commissions sont calculées"],
          am: ["mall wealth እንዴት ይሰራል", "መድረኩ እንዴት ይሰራል", "ተግባሮች እንዴት ይመደባሉ", "ኮሚሽን እንዴት ይሰላል"],
          om: ["mall wealth akkamitti hojjetaa", "waltajjiin akkamitti hojjetaa", "hojiileen akkamitti kennamu", "komishiniin akkamitti shallagama"],
          ar: ["كيف يعمل mall wealth", "كيف تعمل المنصة", "كيف يتم تعيين المهام", "كيف تتم مطابقة الطلبات", "كيف تحسب العمولات"]
        },
        keywords: {
          en: ["mall wealth", "assigned tasks", "task process", "order matching model", "merchant orders", "commission rates"],
          es: ["mall wealth", "tareas asignadas", "proceso de tareas", "modelo de emparejamiento", "comisiones"],
          fr: ["mall wealth", "tâches attribuées", "processus des tâches", "mise en correspondance des commandes", "commissions"],
          am: ["mall wealth", "የተመደቡ ተግባሮች", "የትዕዛዝ ማዛመድ", "ኮሚሽን"],
          om: ["mall wealth", "hojii kenname", "ajaja walitti fiduu", "komishinii"],
          ar: ["mall wealth", "المهام المعينة", "مطابقة الطلبات", "نسبة العمولة"]
        },
        answers: {
          en: "The Platform Information page contains descriptions of a third-party order-matching model, assigned tasks and compensation or commission arrangements. These are statements published by the website and are not independently verified by this assistant. The public pages do not establish that named marketplaces or investors endorse or operate this system. Do not provide upfront capital, deposit money or pay fees to accept tasks or release funds without independently verifying the operator, written terms and payment arrangements.",
          es: "La página de Información de la plataforma describe un modelo de correspondencia de pedidos de terceros, tareas asignadas y acuerdos de compensación o comisiones. Son afirmaciones publicadas por el sitio y este asistente no las ha verificado de forma independiente. Las páginas públicas no demuestran que los mercados o inversores mencionados respalden u operen este sistema. No aporte capital por adelantado, no deposite dinero ni pague tarifas para aceptar tareas o liberar fondos sin verificar independientemente al operador, las condiciones escritas y los acuerdos de pago.",
          fr: "La page d’information sur la plateforme décrit un modèle de mise en relation de commandes par un tiers, des tâches attribuées et des modalités de rémunération ou de commission. Il s’agit d’affirmations publiées par le site que cet assistant n’a pas vérifiées de manière indépendante. Les pages publiques ne prouvent pas que les marketplaces ou investisseurs nommés approuvent ou exploitent ce système. Ne versez pas de capital initial, ne faites pas de dépôt et ne payez pas de frais pour accepter des tâches ou libérer des fonds sans vérifier indépendamment l’opérateur, les conditions écrites et les modalités de paiement.",
          am: "የመድረክ መረጃ ገጽ የሶስተኛ ወገን የትዕዛዝ ማዛመድ ሞዴል፣ የተመደቡ ተግባሮች እና የክፍያ ወይም የኮሚሽን ዝግጅቶችን ይገልጻል። እነዚህ በድር ጣቢያው የታተሙ አቤቱታዎች ናቸው፤ ይህ ረዳት በተናጠል አላረጋገጣቸውም። የተጠቀሱ የገበያ መድረኮች ወይም ባለሀብቶች ይህን ስርዓት እንደሚደግፉ ወይም እንደሚያስተዳድሩ የሚያረጋግጥ ይፋዊ ማስረጃ እዚህ አይታይም። ኦፕሬተሩን፣ የጽሑፍ ውሎችን እና የክፍያ ዝግጅቶችን በተናጠል ሳያረጋግጡ ቅድመ ካፒታል፣ ተቀማጭ ወይም ክፍያ አይስጡ።",
          om: "Fuulli Odeeffannoo Waltajjii moodeela ajaja qaama sadaffaa walitti fiduu, hojiiwwan ramadaman, akkasumas kaffaltii ykn komishinii ibsa. Kun himannaa marsariitii irratti maxxanfame dha; gargaaraan kun of danda’ee hin mirkaneessine. Fuulli uummataaf banaa ta’e gabaan ykn invastaroonni maqaan isaanii ibsame sirna kana akka deeggaran ykn bulchan hin mirkaneessu. Ogeessa hojii, haal-duree barreeffamaa fi karoora kaffaltii of danda’anii mirkaneessuu malee kaappitaala duraa, kuusaa maallaqaa ykn kaffaltii hojii fudhachuuf ykn maallaqa gadhiisuuf hin kaffalinaa.",
          ar: "تصف صفحة معلومات المنصة نموذجًا لمطابقة الطلبات عبر طرف ثالث ومهامًا معينة وترتيبات للتعويض أو العمولات. هذه بيانات منشورة على الموقع ولم يتحقق منها هذا المساعد بشكل مستقل. لا تثبت الصفحات العامة أن الأسواق أو المستثمرين المذكورين يؤيدون هذا النظام أو يديرونه. لا تقدم رأس مال مقدمًا ولا تودع أموالًا ولا تدفع رسومًا لقبول المهام أو تحرير الأموال قبل التحقق بشكل مستقل من الجهة والشروط المكتوبة وترتيبات الدفع."
        },
        link: { href: "index.html#guides", label: "Platform information" }
      },
      {
        id: "platform_overview",
        priority: 85,
        patterns: {
          en: ["what is craigslist mall", "what is this website", "what is this platform", "tell me about this website", "about craigslist mall", "what does this website do", "what is the purpose of this site"],
          es: ["que es craigslist mall", "qué es craigslist mall", "que es este sitio web", "qué es esta plataforma", "informacion sobre el sitio", "información sobre el sitio"],
          fr: ["qu est ce que craigslist mall", "qu'est ce que craigslist mall", "qu'est-ce que ce site", "qu'est ce que cette plateforme", "a propos du site", "à propos du site"],
          am: ["craigslist mall ምንድን ነው", "ይህ ድር ጣቢያ ምንድን ነው", "ስለ መድረኩ ንገረኝ"],
          om: ["craigslist mall maal dha", "marsariitiin kun maal", "waltajjiin kun maal", "waa'ee marsariitichaa"],
          ar: ["ما هو craigslist mall", "ما هو هذا الموقع", "ما هي هذه المنصة", "أخبرني عن الموقع", "ما الغرض من الموقع"]
        },
        keywords: {
          en: ["about this website", "platform overview", "information centre", "information center", "independent reference platform"],
          es: ["acerca del sitio", "centro de informacion", "centro de información", "plataforma de referencia"],
          fr: ["presentation du site", "présentation du site", "centre d information", "centre d’information"],
          am: ["ስለ ድር ጣቢያ", "የመረጃ ማዕከል"],
          om: ["giddugala odeeffannoo", "marsariitii odeeffannoo"],
          ar: ["مركز المعلومات", "موقع معلومات", "منصة مرجعية"]
        },
        answers: {
          en: "Craigslist Mall describes itself as an independent Information and Marketplace Reference Website. It brings together general platform information, published guidance, policies and links to external marketplace websites. It is an information website, not the checkout or payment service for the external marketplaces.",
          es: "Craigslist Mall se describe como un sitio web independiente de información y referencia de mercados. Reúne información general, guías publicadas, políticas y enlaces a sitios externos de mercados. Es un sitio informativo, no el servicio de pago o de compra de esos mercados externos.",
          fr: "Craigslist Mall se présente comme un site indépendant d’information et de référence sur les marketplaces. Il rassemble des informations générales, des guides publiés, des politiques et des liens vers des sites externes. Il s’agit d’un site d’information, et non du service de paiement ou de commande de ces marketplaces.",
          am: "Craigslist Mall ራሱን እንደ ገለልተኛ የመረጃ እና የገበያ ማጣቀሻ ድር ጣቢያ ይገልጻል። አጠቃላይ መረጃ፣ የታተሙ መመሪያዎች፣ ፖሊሲዎች እና ወደ ውጫዊ የገበያ ድር ጣቢያዎች የሚወስዱ አገናኞችን ያቀርባል።",
          om: "Craigslist Mall ofii isaa marsariitii odeeffannoo fi wabii gabaa walaba ta’e jedhee ibsa. Odeeffannoo waliigalaa, qajeelfama maxxanfame, imaammata fi links gara marsariitii gabaa alaa walitti qaba. Marsariitii odeeffannoo ti; tajaajila kaffaltii ykn ajaja gabaa alaa miti.",
          ar: "يصف Craigslist Mall نفسه بأنه موقع مستقل للمعلومات ومراجع الأسواق. يجمع معلومات عامة وإرشادات منشورة وسياسات وروابط إلى مواقع أسواق خارجية. وهو موقع معلوماتي، وليس خدمة إتمام الشراء أو الدفع الخاصة بالأسواق الخارجية."
        },
        link: { href: "index.html#overview", label: "Platform overview" }
      },
      {
        id: "marketplaces",
        priority: 82,
        patterns: {
          en: ["which marketplaces are listed", "where are the marketplace links", "does craigslist mall own amazon", "is this affiliated with amazon", "are you partnered with amazon", "how do i visit amazon", "where can i find aliexpress", "where can i find shein"],
          es: ["que mercados aparecen", "qué mercados aparecen", "donde estan los enlaces", "dónde están los enlaces", "estan asociados con amazon", "están asociados con amazon", "como visitar amazon", "cómo visitar amazon"],
          fr: ["quelles marketplaces sont presentes", "quelles marketplaces sont présentes", "ou sont les liens", "où sont les liens", "êtes vous partenaire d amazon", "etes vous partenaire d amazon"],
          am: ["የገበያ አገናኞች የት ናቸው", "ከአማዞን ጋር አጋር ናችሁ", "የገበያ መድረኮች ምን ናቸው"],
          om: ["links gabaa eessa jiru", "amazon waliin hidhata qabduu", "gabaan kamtu tarreeffame"],
          ar: ["ما هي الأسواق المدرجة", "أين روابط الأسواق", "هل أنتم شركاء أمازون", "هل الموقع تابع لأمازون", "كيف أزور أمازون"]
        },
        keywords: {
          en: ["amazon", "mercadolibre", "aliexpress", "shein", "marketplace", "marketplaces", "marketplace links"],
          es: ["amazon", "mercadolibre", "aliexpress", "shein", "mercado", "mercados"],
          fr: ["amazon", "mercadolibre", "aliexpress", "shein", "marketplace", "marché"],
          am: ["amazon", "aliexpress", "shein", "ገበያ"],
          om: ["amazon", "aliexpress", "shein", "gabaa"],
          ar: ["أمازون", "امازون", "علي إكسبريس", "شي إن", "السوق", "الأسواق"]
        },
        answers: {
          en: "The Marketplace section currently lists Amazon, MercadoLibre, AliExpress and SHEIN. The website states that marketplace names and logos belong to their respective owners and are displayed for identification only; no affiliation or endorsement is implied. Note that the current MercadoLibre card opens a Wikipedia information page rather than an official MercadoLibre shopping site. Review each destination carefully before using it.",
          es: "La sección de mercados incluye actualmente Amazon, MercadoLibre, AliExpress y SHEIN. El sitio indica que los nombres y logotipos pertenecen a sus respectivos propietarios y se muestran solo con fines de identificación; no se implica afiliación ni respaldo. Ten en cuenta que el enlace actual de MercadoLibre abre una página informativa de Wikipedia, no una tienda oficial de MercadoLibre.",
          fr: "La section Marketplaces répertorie actuellement Amazon, MercadoLibre, AliExpress et SHEIN. Le site précise que les noms et logos appartiennent à leurs propriétaires respectifs et sont affichés uniquement à des fins d’identification ; aucune affiliation ni approbation n’est impliquée. À noter : le lien MercadoLibre actuel ouvre une page d’information Wikipédia, et non une boutique officielle MercadoLibre.",
          am: "የገበያ ክፍሉ በአሁኑ ጊዜ Amazon፣ MercadoLibre፣ AliExpress እና SHEIN ይዘረዝራል። ድር ጣቢያው ስሞችና አርማዎች የየባለቤቶቻቸው እንደሆኑና ለመለየት ብቻ እንደሚታዩ ይገልጻል፤ ትብብር ወይም ድጋፍ እንዳለ አያመለክትም። የአሁኑ MercadoLibre አገናኝ ግን ወደ Wikipedia መረጃ ገጽ ይከፍታል፤ ኦፊሴላዊ የግዢ ገጽ አይደለም።",
          om: "Kutaan Marketplace yeroo ammaa Amazon, MercadoLibre, AliExpress fi SHEIN tarreessa. Marsariitiin maqaanii fi loogoon isaanii kan abbootii qabeenyaa isaanii ta’uu fi adda baasuuf qofa akka agarsiifamu ibsa; walitti dhufeenya ykn deeggarsa hin mirkaneessu. Hubadhaa: linkiin MercadoLibre yeroo ammaa gara fuula odeeffannoo Wikipedia bana; marsariitii bittaa MercadoLibre idilee miti.",
          ar: "يعرض قسم الأسواق حاليًا Amazon وMercadoLibre وAliExpress وSHEIN. يوضح الموقع أن أسماء الأسواق وشعاراتها ملك لأصحابها وتُعرض لأغراض التعريف فقط؛ ولا يعني ذلك وجود ارتباط أو تأييد. ملاحظة: يفتح رابط MercadoLibre الحالي صفحة معلومات في ويكيبيديا، وليس متجر MercadoLibre الرسمي."
        },
        link: { href: "index.html#marketplace-references", label: "Marketplace references" }
      },
      {
        id: "getting_started",
        priority: 78,
        patterns: {
          en: ["how do i get started", "how can i use this website", "where should i start", "how do i change language", "how can i find information", "how do i navigate the website"],
          es: ["como empiezo", "cómo empiezo", "como uso este sitio", "cómo uso este sitio", "donde empiezo", "dónde empiezo", "como cambio el idioma"],
          fr: ["comment commencer", "comment utiliser ce site", "par ou commencer", "par où commencer", "comment changer la langue", "comment trouver les informations"],
          am: ["እንዴት መጀመር እችላለሁ", "ድር ጣቢያውን እንዴት እጠቀማለሁ", "ቋንቋ እንዴት እቀይራለሁ"],
          om: ["akkamitti jalqaba", "marsariitii kana akkamitti fayyadama", "afaan akkamitti jijjiira"],
          ar: ["كيف أبدأ", "كيف أستخدم هذا الموقع", "من أين أبدأ", "كيف أغير اللغة", "كيف أجد المعلومات"]
        },
        keywords: {
          en: ["getting started", "onboarding", "navigation", "language selector", "change language", "information section"],
          es: ["empezar", "guia", "guía", "navegacion", "navegación", "idioma"],
          fr: ["commencer", "guide", "navigation", "langue", "changer la langue"],
          am: ["መጀመር", "መመሪያ", "ቋንቋ", "አሰሳ"],
          om: ["jalqaba", "qajeelfama", "afaan", "navigation"],
          ar: ["البدء", "دليل", "التنقل", "اللغة", "تغيير اللغة"]
        },
        answers: {
          en: "Start with the main navigation or the Information Centre topics on the homepage. Each topic opens its own explanation and guidelines. Use the globe-shaped language selector in the header to change the display language. For external marketplace information, open the Marketplace section.",
          es: "Comienza con el menú principal o los temas del Centro de información en la página de inicio. Cada tema abre su propia explicación y guía. Usa el selector de idioma con el icono del globo en el encabezado para cambiar el idioma.",
          fr: "Commencez par le menu principal ou les rubriques du Centre d’information sur la page d’accueil. Chaque rubrique ouvre ses propres explications et consignes. Utilisez le sélecteur de langue avec l’icône de globe dans l’en-tête pour changer la langue.",
          am: "በመነሻ ገጽ ላይ ካለው ዋና ምናሌ ወይም የመረጃ ማዕከል ርዕሶች ይጀምሩ። እያንዳንዱ ርዕስ የራሱን ማብራሪያ እና መመሪያ ይከፍታል። ቋንቋ ለመቀየር በራስጌው ያለውን የግሎብ አዶ ይጠቀሙ።",
          om: "Fuula jalqabaa irratti navigation guddaa ykn mata-dureewwan Giddugala Odeeffannoo irraa jalqabaa. Mata-dureen hundi ibsa fi qajeelfama mataa isaa qaba. Afaan jijjiiruuf mallattoo addunyaa kan mataa fuulaa irratti argamu fayyadamaa.",
          ar: "ابدأ من قائمة التنقل الرئيسية أو موضوعات مركز المعلومات في الصفحة الرئيسية. يفتح كل موضوع شرحًا وإرشادات خاصة به. استخدم محدد اللغة ذي رمز الكرة الأرضية في رأس الصفحة لتغيير لغة العرض."
        },
        link: { href: "index.html#overview", label: "Information Centre" }
      },
      {
        id: "rules",
        priority: 76,
        patterns: {
          en: ["where can i read the rules", "what are the website rules", "where are the terms and conditions", "what are my responsibilities", "what is the privacy policy"],
          es: ["donde puedo leer las normas", "dónde puedo leer las normas", "cuales son las reglas", "cuáles son las reglas", "donde estan los terminos", "dónde están los términos"],
          fr: ["ou lire les regles", "où lire les règles", "quelles sont les conditions", "ou sont les conditions", "où sont les conditions"],
          am: ["ደንቦቹን የት ማንበብ እችላለሁ", "የድር ጣቢያ ሕጎች ምንድን ናቸው", "የግላዊነት ፖሊሲ"],
          om: ["seera eessa dubbisuu danda", "shuruutni maal", "imaammata iccitii"],
          ar: ["أين أقرأ القواعد", "ما هي قواعد الموقع", "أين الشروط والأحكام", "ما مسؤولياتي", "ما سياسة الخصوصية"]
        },
        keywords: {
          en: ["terms", "conditions", "rules", "agreement", "policy", "responsibilities"],
          es: ["terminos", "términos", "condiciones", "normas", "reglas", "politica", "política"],
          fr: ["conditions", "regles", "règles", "accord", "politique"],
          am: ["ደንብ", "ውሎች", "ፖሊሲ", "ኃላፊነት"],
          om: ["seera", "haal-duree", "waliigaltee", "imaammata"],
          ar: ["الشروط", "الأحكام", "القواعد", "السياسة", "المسؤوليات"]
        },
        answers: {
          en: "The Terms & Conditions page describes website usage, user responsibilities, platform and participation guidelines, and privacy-related conduct. The page currently displays “Last Updated: March 2022”, so check the page itself for the published version and seek clarification before relying on any material term.",
          es: "La página de Términos y condiciones describe el uso del sitio, las responsabilidades de los usuarios, las pautas de la plataforma y participación, y la conducta relacionada con la privacidad. Actualmente muestra “Última actualización: marzo de 2022”; consulta la página para verificar la versión publicada.",
          fr: "La page Conditions générales décrit l’utilisation du site, les responsabilités des utilisateurs, les consignes de la plateforme et de participation ainsi que les règles de confidentialité. Elle affiche actuellement « Dernière mise à jour : mars 2022 » ; vérifiez la version publiée sur la page.",
          am: "የውሎች እና ሁኔታዎች ገጽ የድር ጣቢያ አጠቃቀምን፣ የተጠቃሚ ኃላፊነቶችን፣ የመድረክ እና የተሳትፎ መመሪያዎችን ያብራራል። ገጹ በአሁኑ ጊዜ “Last Updated: March 2022” ይላል፤ ስለዚህ በሚታየው ስሪት ላይ ያለውን ቀን ይመልከቱ።",
          om: "Fuulli Shuruutaa fi Haal-duree itti fayyadama marsariitii, itti gaafatamummaa fayyadamtootaa, qajeelfama waltajjii fi hirmaannaa ibsa. Fuulli kun yeroo ammaa “Last Updated: March 2022” jedha; kanaaf odeeffannoo irratti hirkachuu dura fuula ofii isaa ilaalaa.",
          ar: "توضح صفحة الشروط والأحكام استخدام الموقع ومسؤوليات المستخدمين وإرشادات المنصة والمشاركة والسلوك المتعلق بالخصوصية. تعرض الصفحة حاليًا عبارة «آخر تحديث: مارس 2022»، لذا تحقق من النسخة المنشورة على الصفحة قبل الاعتماد على أي شرط مهم."
        },
        link: { href: "terms.html", label: "Terms & Conditions" }
      },
      {
        id: "privacy",
        priority: 75,
        patterns: {
          en: ["how is my information used", "what information do you collect", "how do you protect my data", "where can i read privacy policy", "do you store chat messages"],
          es: ["como se usa mi informacion", "cómo se usa mi información", "que informacion recopilan", "qué información recopilan", "como protegen mis datos"],
          fr: ["comment mes informations sont elles utilisees", "comment mes informations sont-elles utilisées", "quelles informations collectez vous", "comment protégez vous mes données"],
          am: ["መረጃዬ እንዴት ይጠቀማል", "ምን መረጃ ትሰበስባላችሁ", "የግል መረጃዬን እንዴት ትጠብቃላችሁ"],
          om: ["odeeffannoon koo akkamitti fayyada", "odeeffannoo akkamii walitti qabdu", "odeeffannoo koo akkamitti eegdu"],
          ar: ["كيف تستخدمون معلوماتي", "ما المعلومات التي تجمعونها", "كيف تحمون بياناتي", "هل تحفظون رسائل المحادثة"]
        },
        keywords: {
          en: ["privacy", "personal data", "information collection", "data protection", "chat messages"],
          es: ["privacidad", "datos personales", "proteccion de datos", "protección de datos"],
          fr: ["confidentialite", "confidentialité", "donnees personnelles", "données personnelles"],
          am: ["ግላዊነት", "የግል መረጃ", "የመረጃ ጥበቃ"],
          om: ["iccitii", "odeeffannoo dhuunfaa", "eegumsa odeeffannoo"],
          ar: ["الخصوصية", "البيانات الشخصية", "حماية البيانات"]
        },
        answers: {
          en: "The website’s Privacy Policy says information provided by users and basic technical information may be collected, used, shared and protected as described on that page. This support widget itself does not send chat messages to a server or save them in browser storage; messages remain in the current page session and are cleared when the chat is closed or the page is refreshed.",
          es: "La Política de privacidad del sitio indica que la información proporcionada por los usuarios y cierta información técnica básica pueden recopilarse, utilizarse, compartirse y protegerse según se describe en esa página. Este widget no envía los mensajes a un servidor ni los guarda en el almacenamiento del navegador; se eliminan al cerrar el chat o actualizar la página.",
          fr: "La politique de confidentialité du site indique que les informations fournies par les utilisateurs et certaines données techniques de base peuvent être collectées, utilisées, partagées et protégées comme décrit sur cette page. Ce widget n’envoie pas les messages à un serveur et ne les enregistre pas dans le stockage du navigateur ; ils sont effacés à la fermeture du chat ou à l’actualisation de la page.",
          am: "የድር ጣቢያው የግላዊነት ፖሊሲ በተጠቃሚዎች የሚሰጥ መረጃ እና መሠረታዊ የቴክኒክ መረጃ ሊሰበሰብ እንደሚችል ይገልጻል። ይህ የድጋፍ Widget የውይይት መልዕክቶችን ወደ Server አይልክም እና በBrowser Storage ውስጥ አያስቀምጥም፤ ውይይቱ ሲዘጋ ወይም ገጹ ሲደገም ይሰረዛሉ።",
          om: "Imaammanni Iccitii marsariitii odeeffannoo fayyadamtoonni kennanii fi odeeffannoo teeknikaa bu’uuraa akka ibsame irratti walitti qabamuu, itti fayyadamuu, qoodamuu fi eegamuu danda’a jedha. Widget deeggarsaa kun ergaa chat gara serveritti hin ergu; browser storage keessattis hin kuusu. Chat yeroo cufamu ykn fuulli haaromfamu ergaan ni haqama.",
          ar: "توضح سياسة الخصوصية للموقع أن المعلومات التي يقدمها المستخدمون وبعض المعلومات التقنية الأساسية قد تُجمع وتُستخدم وتُشارك وتُحمى كما هو موضح في الصفحة. لا يرسل عنصر الدعم هذا رسائل المحادثة إلى خادم ولا يحفظها في مساحة تخزين المتصفح؛ تبقى الرسائل في جلسة الصفحة الحالية وتُمسح عند إغلاق المحادثة أو تحديث الصفحة."
        },
        link: { href: "privacy.html", label: "Privacy Policy" }
      },
      {
        id: "event_dates",
        priority: 95,
        patterns: {
          en: ["when does the christmas lucky draw start", "what are the event dates", "when does the event end", "when will the winners be announced", "what is the lucky draw schedule", "when is the selection date"],
          es: ["cuando empieza el sorteo", "cuándo empieza el sorteo", "cuales son las fechas del evento", "cuáles son las fechas del evento", "cuando termina el evento", "cuándo se anuncian los ganadores"],
          fr: ["quand commence le tirage", "quelles sont les dates de l evenement", "quelles sont les dates de l’événement", "quand se termine l evenement", "quand les gagnants seront ils annonces"],
          am: ["የገና ዕጣ መቼ ይጀምራል", "የዝግጅቱ ቀናት ምንድን ናቸው", "አሸናፊዎች መቼ ይገለጻሉ"],
          om: ["carraan ayyaana qillee yoom jalqaba", "guyyoonni sagantaa maal", "injifattoonni yoom beeksifamu"],
          ar: ["متى يبدأ سحب جوائز عيد الميلاد", "ما تواريخ الفعالية", "متى تنتهي الفعالية", "متى سيتم إعلان الفائزين", "ما موعد الاختيار"]
        },
        keywords: {
          en: ["event dates", "event period", "december 2026", "january 1 2027", "announcement time", "selection date"],
          es: ["fechas del evento", "periodo del evento", "diciembre de 2026", "enero de 2027"],
          fr: ["dates de l evenement", "dates de l’événement", "periode de l evenement", "période de l’événement"],
          am: ["የዝግጅት ቀናት", "ዲሴምበር 2026", "ጃንዋሪ 2027"],
          om: ["guyyoota sagantaa", "mudataa sagantaa", "December 2026", "January 2027"],
          ar: ["تواريخ الفعالية", "فترة البرنامج", "ديسمبر 2026", "يناير 2027"]
        },
        answers: {
          en: "According to the Christmas Lucky Draw page, the program period is December 1–31, 2026. The selection date is January 1, 2027, and the winner announcement is scheduled for January 1, 2027 at 6:00 PM (18:00). Please check the event page for any official updates.",
          es: "Según la página del Sorteo de Navidad, el período del programa es del 1 al 31 de diciembre de 2026. La selección está prevista para el 1 de enero de 2027 y el anuncio de ganadores para ese mismo día a las 18:00. Consulta la página del evento para ver avisos oficiales.",
          fr: "Selon la page du Tirage de Noël, la période du programme va du 1er au 31 décembre 2026. La sélection est prévue le 1er janvier 2027 et l’annonce des gagnants le même jour à 18 h 00. Consultez la page de l’événement pour toute mise à jour officielle.",
          am: "በገና ዕጣ ገጽ መሠረት የፕሮግራሙ ጊዜ ከዲሴምበር 1 እስከ 31፣ 2026 ነው። የምርጫ ቀኑ ጃንዋሪ 1፣ 2027 ሲሆን የአሸናፊዎች ማስታወቂያ በዚያው ቀን ከሰዓት 6:00 (18:00) እንዲደረግ ተይዟል።",
          om: "Akka fuula Christmas Lucky Draw irratti ibsametti, yeroo sagantichaa December 1–31, 2026 dha. Guyyaan filannoo January 1, 2027 yoo ta’u, beeksisni injifattootaa guyyaa sana sa’aatii 6:00 galgala (18:00) irratti karoorfameera. Haaromsa idilee argachuuf fuula sagantichaa ilaalaa.",
          ar: "وفقًا لصفحة سحب جوائز عيد الميلاد، تمتد فترة البرنامج من 1 إلى 31 ديسمبر 2026. وتاريخ الاختيار هو 1 يناير 2027، ومن المقرر إعلان الفائزين في اليوم نفسه الساعة 6:00 مساءً (18:00). يرجى مراجعة صفحة الفعالية للاطلاع على أي تحديثات رسمية."
        },
        link: { href: "christmas-lucky-draw.html#program-overview", label: "Event schedule" }
      },
      {
        id: "event_prizes",
        priority: 94,
        patterns: {
          en: ["what are the prizes", "what can i win", "how many winners are there", "list all the lucky draw prizes", "what is the cash prize", "how many iphones are available"],
          es: ["cuales son los premios", "cuáles son los premios", "que puedo ganar", "qué puedo ganar", "cuantos ganadores hay", "cuántos ganadores hay"],
          fr: ["quels sont les prix", "que puis je gagner", "que puis-je gagner", "combien y a t il de gagnants"],
          am: ["ሽልማቶቹ ምንድን ናቸው", "ስንት አሸናፊዎች አሉ", "ምን ማሸነፍ እችላለሁ"],
          om: ["badhaasni maal fa’a", "injifattoonni meeqa jiru", "maal mo’uu danda’a"],
          ar: ["ما هي الجوائز", "ماذا يمكنني أن أربح", "كم عدد الفائزين", "ما قيمة الجائزة النقدية"]
        },
        keywords: {
          en: ["prizes", "winners", "iphone 18", "samsung tv", "refrigerator", "smartwatch", "airpods", "cash prize"],
          es: ["premios", "ganadores", "iphone", "televisor", "refrigerador", "reloj inteligente", "premio en efectivo"],
          fr: ["prix", "gagnants", "iphone", "television", "télévision", "refrigerateur", "réfrigérateur", "montre", "airpods"],
          am: ["ሽልማት", "አሸናፊ", "አይፎን", "ቴሌቪዥን", "ገንዘብ"],
          om: ["badhaasa", "injifataa", "iphone", "televiziyo", "sa'aatii", "maallaqa"],
          ar: ["الجوائز", "الفائزين", "آيفون", "ايفون", "سامسونج", "ثلاجة", "ساعة ذكية", "سماعات", "جائزة نقدية"]
        },
        answers: {
          en: "The event page currently lists 100 winners across these categories: 4 iPhone 18 Pro Max, 4 Samsung 55-inch 4K Smart TVs, 4 refrigerators, 12 smartwatches, 16 AirPods and 60 cash prizes of $50 each. These are the details published on the website; this assistant cannot independently verify prize availability or fulfilment.",
          es: "La página del evento enumera actualmente 100 ganadores: 4 iPhone 18 Pro Max, 4 televisores inteligentes Samsung 4K de 55 pulgadas, 4 refrigeradores, 12 relojes inteligentes, 16 AirPods y 60 premios en efectivo de 50 USD cada uno. Son los datos publicados en el sitio; este asistente no puede verificar la disponibilidad ni la entrega de los premios.",
          fr: "La page de l’événement indique actuellement 100 gagnants : 4 iPhone 18 Pro Max, 4 téléviseurs intelligents Samsung 4K de 55 pouces, 4 réfrigérateurs, 12 montres connectées, 16 AirPods et 60 prix en espèces de 50 USD chacun. Ce sont les informations publiées sur le site ; cet assistant ne peut pas vérifier indépendamment la disponibilité ou la remise des prix.",
          am: "የዝግጅቱ ገጽ በአሁኑ ጊዜ 100 አሸናፊዎችን ይዘረዝራል፦ 4 iPhone 18 Pro Max፣ 4 Samsung 55-inch 4K Smart TV፣ 4 ማቀዝቀዣዎች፣ 12 ስማርት ሰዓቶች፣ 16 AirPods እና 60 የገንዘብ ሽልማቶች እያንዳንዳቸው $50። ይህ በድር ጣቢያው የታተመው ዝርዝር ነው፤ ረዳቱ የሽልማቶቹን መኖር ወይም ማስረከብ በተናጠል ማረጋገጥ አይችልም።",
          om: "Fuulli sagantaa yeroo ammaa injifattoota 100 akka tarreessetti: iPhone 18 Pro Max 4, Samsung Smart TV 55-inch 4K 4, firijii 4, smartwatch 12, AirPods 16 fi badhaasa maallaqaa 60, tokkoon tokkoon isaanii $50. Kun odeeffannoo marsariitii irratti maxxanfame dha; gargaaraan kun argamuu ykn kennamuu badhaasaa of danda’ee mirkaneessuu hin danda’u.",
          ar: "تعرض صفحة الفعالية حاليًا 100 فائز موزعين على الفئات التالية: 4 أجهزة iPhone 18 Pro Max، و4 تلفزيونات Samsung ذكية 4K مقاس 55 بوصة، و4 ثلاجات، و12 ساعة ذكية، و16 سماعة AirPods، و60 جائزة نقدية بقيمة 50 دولارًا لكل منها. هذه هي التفاصيل المنشورة على الموقع؛ ولا يستطيع هذا المساعد التحقق بشكل مستقل من توفر الجوائز أو تسليمها."
        },
        link: { href: "christmas-lucky-draw.html#prizes", label: "Prize details" }
      },
      {
        id: "claim_deadline",
        priority: 96,
        patterns: {
          en: ["what is the claim deadline", "when must winners claim prizes", "when do i need to claim", "how long do winners have to respond", "what happens if i miss the deadline"],
          es: ["cual es la fecha limite para reclamar", "cuál es la fecha límite para reclamar", "cuando deben reclamar los premios", "cuándo deben reclamar los premios", "cuanto tiempo tienen para responder"],
          fr: ["quelle est la date limite de reclamation", "quelle est la date limite de réclamation", "quand faut il réclamer les prix", "combien de temps pour répondre"],
          am: ["ሽልማቱን ለመጠየቅ የመጨረሻ ቀን መቼ ነው", "አሸናፊዎች መቼ መልስ መስጠት አለባቸው"],
          om: ["guyyaan badhaasa itti gaafatan yoom", "injifattoonni yoom deebisuu qabu", "yeroo meeqa qabu"],
          ar: ["ما الموعد النهائي للمطالبة", "متى يجب على الفائزين المطالبة بالجوائز", "كم مهلة الرد", "ماذا يحدث إذا فاتني الموعد"]
        },
        keywords: {
          en: ["claim deadline", "january 4 2027", "jan 4", "72 hours", "three days", "claim prizes"],
          es: ["fecha limite", "fecha límite", "4 de enero", "72 horas", "reclamar premios"],
          fr: ["date limite", "date limite de réclamation", "4 janvier", "72 heures", "reclamer les prix"],
          am: ["የመጨረሻ ቀን", "ጃንዋሪ 4", "72 ሰዓት"],
          om: ["guyyaa xumuraa", "January 4", "sa'aatii 72", "badhaasa gaafachuu"],
          ar: ["الموعد النهائي", "4 يناير", "72 ساعة", "المطالبة بالجوائز"]
        },
        answers: {
          en: "The event page states that winners must complete the prize-claim and delivery-confirmation steps by January 4, 2027 at 6:00 PM (18:00). It also states that winners must respond and complete verification within 72 hours of receiving the official notification. Check the official event page for the full procedure.",
          es: "La página del evento indica que los ganadores deben completar la reclamación del premio y la confirmación de entrega antes del 4 de enero de 2027 a las 18:00. También indica que deben responder y completar la verificación dentro de las 72 horas posteriores a la notificación oficial. Consulta la página del evento para ver el procedimiento completo.",
          fr: "La page de l’événement indique que les gagnants doivent terminer la réclamation du prix et la confirmation de livraison avant le 4 janvier 2027 à 18 h 00. Elle précise également qu’ils doivent répondre et terminer la vérification dans les 72 heures suivant la notification officielle. Consultez la page officielle pour connaître la procédure complète.",
          am: "የዝግጅቱ ገጽ አሸናፊዎች የሽልማት ጥያቄን እና የማድረስ ማረጋገጫን ከጃንዋሪ 4፣ 2027 ከሰዓት 6:00 (18:00) በፊት ማጠናቀቅ እንዳለባቸው ይገልጻል። ከይፋዊ ማሳወቂያ በኋላ በ72 ሰዓት ውስጥ መልስ መስጠትና ማረጋገጫ ማጠናቀቅ እንዳለባቸውም ይጠቅሳል።",
          om: "Fuulli sagantichaa injifattoonni gaaffii badhaasaa fi mirkaneessa geejjibaa January 4, 2027 sa’aatii 6:00 galgala (18:00) dura xumuru qabu jedha. Beeksisa idilee erga argatanii booda sa’aatii 72 keessatti deebisuu fi mirkaneessa xumuruus qabu. Adeemsa guutuu argachuuf fuula sagantaa ilaalaa.",
          ar: "تنص صفحة الفعالية على ضرورة إكمال إجراءات المطالبة بالجائزة وتأكيد التسليم قبل 4 يناير 2027 الساعة 6:00 مساءً (18:00). كما تنص على وجوب رد الفائزين وإكمال التحقق خلال 72 ساعة من استلام الإشعار الرسمي. راجع صفحة الفعالية للاطلاع على الإجراءات كاملة."
        },
        link: { href: "christmas-lucky-draw.html#prize-claiming", label: "Claiming procedure" }
      },
      {
        id: "eligibility",
        priority: 90,
        patterns: {
          en: ["who can participate", "am i eligible for the lucky draw", "what are the participation requirements", "how many tickets can i enter", "can i enter more than once"],
          es: ["quien puede participar", "quién puede participar", "soy elegible para el sorteo", "cuales son los requisitos", "cuántos boletos puedo tener"],
          fr: ["qui peut participer", "suis je eligible", "suis-je éligible", "quelles sont les conditions de participation", "combien de tickets"],
          am: ["ማን መሳተፍ ይችላል", "የተሳትፎ መስፈርቶች ምንድን ናቸው", "ስንት ቲኬት ማግኘት እችላለሁ"],
          om: ["eenyu hirmaachuu danda’a", "ulaagaan hirmaannaa maal", "tikeetii meeqa argachuu danda’a"],
          ar: ["من يمكنه المشاركة", "هل أنا مؤهل للسحب", "ما شروط المشاركة", "كم تذكرة يمكنني الحصول عليها"]
        },
        keywords: {
          en: ["eligibility", "eligible", "registered users", "regular member", "one ticket", "participation requirements"],
          es: ["elegibilidad", "elegible", "usuarios registrados", "un boleto", "requisitos de participacion"],
          fr: ["eligibilite", "éligibilité", "éligible", "un ticket", "conditions de participation"],
          am: ["ብቁነት", "የተመዘገቡ ተጠቃሚዎች", "አንድ ቲኬት"],
          om: ["ulaaga", "miseensa idilee", "tikeetii tokko"],
          ar: ["الأهلية", "مستخدمون مسجلون", "عضو عادي", "تذكرة واحدة"]
        },
        answers: {
          en: "The event page says participation is limited to registered users with an active, verified account in good standing who meet the Regular Member criteria, applicable age requirements and delivery-region conditions. Unless an official notice says otherwise, it states a maximum of one draw ticket per eligible account. This assistant cannot check an individual account or confirm personal eligibility.",
          es: "La página del evento indica que pueden participar usuarios registrados con una cuenta activa, verificada y en buen estado que cumplan los criterios de Miembro regular, la edad requerida y las condiciones de entrega en su región. Salvo que un aviso oficial indique lo contrario, se permite un máximo de un boleto por cuenta elegible. Este asistente no puede comprobar cuentas ni confirmar la elegibilidad individual.",
          fr: "La page de l’événement indique que la participation est réservée aux utilisateurs inscrits possédant un compte actif, vérifié et en règle, qui satisfont aux critères de membre régulier, aux conditions d’âge et aux conditions de livraison dans leur région. Sauf avis officiel contraire, un seul ticket est prévu par compte admissible. Cet assistant ne peut pas vérifier un compte ni confirmer une éligibilité individuelle.",
          am: "የዝግጅቱ ገጽ መሳተፍ የሚችሉት ንቁ፣ የተረጋገጠ እና በጥሩ ሁኔታ ያለ መለያ ያላቸው የተመዘገቡ ተጠቃሚዎች እንደሆኑ ይገልጻል። የRegular Member መስፈርት፣ የዕድሜ እና የማድረሻ ክልል ሁኔታዎችን ማሟላት ይጠይቃል። ይህ ረዳት የግለሰብ መለያን ማረጋገጥ አይችልም።",
          om: "Fuulli sagantichaa hirmaannaan fayyadamtoota galmaa’an, account isaanii hojii irra jiru, mirkanaa’e fi haala gaarii qabu, ulaagaalee Regular Member, umurii fi naannoo geejjibaa guutan qofaaf akka ta’e ibsa. Beeksisni biraa yoo hin jirre account tokkoof tikeetii tokko qofa jedha. Gargaaraan kun account dhuunfaa ykn ulaagaa keessan mirkaneessuu hin danda’u.",
          ar: "تذكر صفحة الفعالية أن المشاركة تقتصر على المستخدمين المسجلين الذين لديهم حساب نشط وموثق وبحالة جيدة، ويستوفون معايير العضو العادي ومتطلبات العمر وشروط التوصيل إلى منطقتهم. وما لم يرد إعلان رسمي بخلاف ذلك، يُذكر حد أقصى قدره تذكرة واحدة لكل حساب مؤهل. لا يستطيع هذا المساعد فحص الحسابات أو تأكيد أهلية شخص بعينه."
        },
        link: { href: "christmas-lucky-draw.html#participation-requirements", label: "Participation requirements" }
      },
      {
        id: "winner_selection",
        priority: 89,
        patterns: {
          en: ["how are winners selected", "how does the lucky draw work", "is the winner selection random", "when will winners be notified", "how are winners contacted"],
          es: ["como se eligen los ganadores", "cómo se eligen los ganadores", "como funciona el sorteo", "cómo funciona el sorteo", "como se notifica a los ganadores"],
          fr: ["comment les gagnants sont ils selectionnes", "comment les gagnants sont-ils sélectionnés", "comment fonctionne le tirage", "comment les gagnants sont contactes"],
          am: ["አሸናፊዎች እንዴት ይመረጣሉ", "ዕጣው እንዴት ይሰራል", "አሸናፊዎች እንዴት ይነገራቸዋል"],
          om: ["injifattoonni akkamitti filatamu", "carraan akkamitti hojjetu", "injifattoonni akkamitti beeksifamu"],
          ar: ["كيف يتم اختيار الفائزين", "كيف يعمل السحب", "هل الاختيار عشوائي", "كيف يتم إخطار الفائزين"]
        },
        keywords: {
          en: ["randomized draw", "winner selection", "official notice", "winner notification"],
          es: ["seleccion aleatoria", "selección aleatoria", "notificacion de ganadores", "notificación de ganadores"],
          fr: ["tirage aleatoire", "tirage aléatoire", "notification des gagnants"],
          am: ["በዕጣ ምርጫ", "አሸናፊ ማሳወቂያ"],
          om: ["filannoo carraa", "beeksisa injifattootaa"],
          ar: ["سحب عشوائي", "اختيار الفائزين", "إشعار الفائزين"]
        },
        answers: {
          en: "The event page describes the selection as a randomized draw from eligible participants after the program period ends. It says winners, or their winning entry identifiers, will be announced through an official platform notice and contacted through official platform messages or their registered contact details. Verify any notification independently before sharing information.",
          es: "La página del evento describe la selección como un sorteo aleatorio entre los participantes elegibles después de finalizar el período del programa. Indica que los ganadores o los identificadores de sus participaciones se anunciarán mediante un aviso oficial y se contactará con ellos por mensajes oficiales o los datos registrados. Verifica cualquier notificación antes de compartir información.",
          fr: "La page de l’événement décrit la sélection comme un tirage aléatoire parmi les participants admissibles après la fin du programme. Elle indique que les gagnants ou les identifiants des participations gagnantes seront annoncés par un avis officiel et que les personnes seront contactées par des messages officiels ou leurs coordonnées enregistrées. Vérifiez toute notification avant de transmettre des informations.",
          am: "የዝግጅቱ ገጽ ፕሮግራሙ ከተጠናቀቀ በኋላ ከብቁ ተሳታፊዎች መካከል በዘፈቀደ ዕጣ እንደሚመረጡ ይገልጻል። አሸናፊዎች ወይም የአሸናፊ መግቢያ መለያዎች በይፋዊ ማስታወቂያ እንደሚገለጹ ይጠቅሳል።",
          om: "Fuulli sagantichaa yeroo sagantichaa xumuramu booda hirmaattota ulaagaa guutan keessaa filannoo carraa akka raawwatamu ibsa. Injifattoonni ykn eenyummaan galmee injifate beeksisa idilee irratti akka maxxanfamu, akkasumas ergaa platform ykn odeeffannoo quunnamtii galmaa’e irratti akka qunnaman jedha. Odeeffannoo kennuu dura beeksisa mirkaneeffadhaa.",
          ar: "تصف صفحة الفعالية الاختيار بأنه سحب عشوائي من بين المشاركين المؤهلين بعد انتهاء فترة البرنامج. وتذكر أن أسماء الفائزين أو معرّفات مشاركاتهم الفائزة ستُعلن عبر إشعار رسمي، وأنه سيتم التواصل معهم من خلال رسائل المنصة الرسمية أو بيانات الاتصال المسجلة. تحقق من أي إشعار بشكل مستقل قبل مشاركة المعلومات."
        },
        link: { href: "christmas-lucky-draw.html#selection-process", label: "Selection process" }
      },
      {
        id: "website_troubleshooting",
        priority: 84,
        patterns: {
          en: ["the website is not loading", "the page is not opening", "this link does not work", "i see an error on the website", "the website is not working", "i cannot open the page", "the page keeps loading"],
          es: ["el sitio no carga", "la pagina no abre", "la página no abre", "este enlace no funciona", "veo un error en el sitio", "no puedo abrir la pagina"],
          fr: ["le site ne charge pas", "la page ne s ouvre pas", "le lien ne fonctionne pas", "je vois une erreur sur le site", "je ne peux pas ouvrir la page"],
          am: ["ድር ጣቢያው አይከፈትም", "ገጹ አይከፈትም", "አገናኙ አይሰራም", "ስህተት ይታያል"],
          om: ["marsariitiin hin banamu", "fuulli hin banamu", "linkiin hin hojjetu", "dogoggorri mul'ata"],
          ar: ["الموقع لا يفتح", "الصفحة لا تفتح", "الرابط لا يعمل", "تظهر رسالة خطأ", "لا أستطيع فتح الصفحة"]
        },
        keywords: {
          en: ["website error", "page error", "link not working", "site not loading", "cannot open page"],
          es: ["error del sitio", "enlace no funciona", "pagina no carga", "página no carga"],
          fr: ["erreur du site", "lien ne fonctionne pas", "page ne charge pas"],
          am: ["ድር ጣቢያ ስህተት", "ገጽ ስህተት", "አገናኝ"],
          om: ["dogoggora marsariitii", "fuula hin banamu", "linkii"],
          ar: ["خطأ الموقع", "خطأ الصفحة", "الرابط لا يعمل", "لا يفتح"]
        },
        answers: {
          en: "Try refreshing the page, checking your internet connection, and opening the page in an up-to-date browser. If only an external marketplace link fails, visit that marketplace through an address you independently know to be official. This assistant cannot inspect your device or confirm a live website outage.",
          es: "Prueba a actualizar la página, comprobar tu conexión a Internet y abrirla en un navegador actualizado. Si solo falla un enlace a un mercado externo, visita ese mercado mediante una dirección que sepas de forma independiente que es oficial. Este asistente no puede inspeccionar tu dispositivo ni confirmar una interrupción del sitio.",
          fr: "Essayez d’actualiser la page, de vérifier votre connexion Internet et de l’ouvrir dans un navigateur à jour. Si seul un lien vers une marketplace externe échoue, accédez à cette marketplace via une adresse que vous savez être officielle. Cet assistant ne peut pas inspecter votre appareil ni confirmer une panne en direct.",
          am: "ገጹን እንደገና ያድሱ፣ የኢንተርኔት ግንኙነትዎን ይፈትሹ እና በዘመናዊ Browser ይክፈቱት። ውጫዊ የገበያ አገናኝ ብቻ ካልሰራ፣ ኦፊሴላዊ መሆኑን በተናጠል የሚያውቁትን አድራሻ ይጠቀሙ።",
          om: "Fuula haaromsaa, walitti dhufeenya interneetii keessan mirkaneessaa, browser yeroo ammaa fayyadamaa. Yoo linkiin gabaa alaa qofa hin hojjenne, teessoo idilee ta’uu isaa of danda’anii beektan fayyadamaa. Gargaaraan kun meeshaa keessan qorachuu ykn rakkoo tajaajila yeroo ammaa mirkaneessuu hin danda’u.",
          ar: "جرّب تحديث الصفحة والتحقق من اتصال الإنترنت وفتحها في متصفح محدّث. إذا كان الرابط الخارجي إلى سوق إلكتروني فقط هو الذي لا يعمل، فانتقل إلى ذلك السوق عبر عنوان تعرف بشكل مستقل أنه رسمي. لا يستطيع هذا المساعد فحص جهازك أو تأكيد وجود انقطاع مباشر في الموقع."
        },
        link: { href: "contact.html", label: "Contact & Support" }
      },
      {
        id: "contact",
        priority: 87,
        patterns: {
          en: ["how do i contact support", "how can i speak to a person", "can i talk to a support agent", "where can i file a complaint", "how do i contact customer service", "i want to complain", "i need to complain", "i have a complaint", "i am not satisfied", "i am unhappy with the service"],
          es: ["como contacto con soporte", "cómo contacto con soporte", "como hablo con una persona", "donde puedo presentar una queja", "dónde puedo presentar una queja", "quiero quejarme", "no estoy satisfecho", "no estoy satisfecha"],
          fr: ["comment contacter le support", "comment parler a une personne", "comment parler à une personne", "ou deposer une reclamation", "où déposer une réclamation", "je veux me plaindre", "je ne suis pas satisfait"],
          am: ["ድጋፍን እንዴት ልገናኝ", "ከሰው ጋር መነጋገር እችላለሁ", "ቅሬታ የት ላቀርብ"],
          om: ["deeggarsa akkamitti qunnama", "nama waliin dubbachuu nan danda'a", "komii eessa dhiyeessa"],
          ar: ["كيف أتواصل مع الدعم", "كيف أتحدث مع شخص", "هل يمكنني التحدث مع موظف دعم", "أين أقدم شكوى"]
        },
        keywords: {
          en: ["customer support", "contact support", "complaint", "complain", "complaining", "dissatisfied", "not satisfied", "unhappy with the service", "business inquiry", "support agent"],
          es: ["atencion al cliente", "atención al cliente", "soporte", "queja", "quejarme", "insatisfecho", "insatisfecha", "reclamacion", "reclamación"],
          fr: ["service client", "assistance", "reclamation", "réclamation", "plainte", "me plaindre", "insatisfait", "agent"],
          am: ["የደንበኛ ድጋፍ", "ቅሬታ", "እርዳታ"],
          om: ["deeggarsa maamilaa", "komii", "gargaarsa"],
          ar: ["خدمة العملاء", "الدعم", "شكوى", "موظف"]
        },
        answers: {
          en: "The Contact & Support page lists Customer Support, Business Inquiries, and Complaints & Assistance as contact categories. However, the page does not currently publish a direct email address, phone number or live-agent chat connection. This widget cannot forward your message to a human representative. Do not send sensitive account or payment details here.",
          es: "La página Contacto y asistencia enumera Atención al cliente, Consultas comerciales y Quejas y asistencia. Sin embargo, actualmente no publica una dirección de correo, un número de teléfono ni una conexión de chat con un agente. Este widget no puede reenviar tu mensaje a una persona. No envíes aquí datos confidenciales de cuentas o pagos.",
          fr: "La page Contact et assistance répertorie le service client, les demandes commerciales et les réclamations et l’assistance. Toutefois, elle ne publie actuellement aucune adresse e-mail directe, aucun numéro de téléphone ni aucune connexion à un agent en direct. Ce widget ne peut pas transmettre votre message à un représentant. Ne communiquez pas ici de données sensibles de compte ou de paiement.",
          am: "የግንኙነት እና ድጋፍ ገጽ የደንበኛ ድጋፍ፣ የንግድ ጥያቄዎች እና ቅሬታዎች ምድቦችን ይዘረዝራል። ነገር ግን በአሁኑ ጊዜ ቀጥተኛ ኢሜይል፣ ስልክ ወይም የቀጥታ ወኪል ውይይት አልታተመም። ይህ Widget መልዕክትዎን ለሰው ወኪል ማስተላለፍ አይችልም።",
          om: "Fuulli Quunnamtii fi Deeggarsaa Customer Support, Business Inquiries fi Complaints & Assistance tarreessa. Garuu email kallattii, lakkoofsa bilbilaa ykn chat agent kallattii amma hin maxxanfamne. Widget kun ergaa keessan nama deeggarsaaf dabarsuu hin danda’u. Odeeffannoo account ykn kaffaltii iccitii asitti hin erinaa.",
          ar: "تعرض صفحة الاتصال والدعم فئات خدمة العملاء والاستفسارات التجارية والشكاوى والمساعدة. لكنها لا تنشر حاليًا عنوان بريد إلكتروني مباشرًا أو رقم هاتف أو اتصالًا بممثل دعم مباشر. لا يستطيع هذا العنصر تحويل رسالتك إلى موظف. لا ترسل هنا بيانات الحساب أو الدفع الحساسة."
        },
        link: { href: "contact.html", label: "Contact & Support" }
      },
      {
        id: "greeting",
        priority: 10,
        patterns: {
          en: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"],
          es: ["hola", "buenos dias", "buenos días", "buenas tardes", "buenas noches"],
          fr: ["bonjour", "salut", "bonsoir"],
          am: ["ሰላም", "እንደምን አደሩ", "እንደምን ዋሉ"],
          om: ["akkam", "nagaa", "akkam jirtu"],
          ar: ["مرحبا", "أهلا", "السلام عليكم", "صباح الخير", "مساء الخير"]
        },
        keywords: {},
        answers: {
          en: "Hello! I can help with website information, marketplace references, published rules and the Christmas Lucky Draw details. What would you like to know?",
          es: "¡Hola! Puedo ayudarte con información del sitio, referencias a mercados, normas publicadas y detalles del Sorteo de Navidad. ¿Qué te gustaría saber?",
          fr: "Bonjour ! Je peux vous aider avec les informations du site, les références des marketplaces, les règles publiées et les détails du Tirage de Noël. Que souhaitez-vous savoir ?",
          am: "ሰላም! ስለ ድር ጣቢያው መረጃ፣ የገበያ ማጣቀሻዎች፣ የታተሙ ደንቦች እና የገና ዕጣ ዝርዝሮች ልረዳዎት እችላለሁ። ምን ማወቅ ይፈልጋሉ?",
          om: "Akkam! Odeeffannoo marsariitii, wabii gabaa, seera maxxanfame fi ibsa Christmas Lucky Draw irratti isin gargaaruu nan danda’a. Maal beekuu barbaaddu?",
          ar: "مرحبًا! يمكنني مساعدتك في معلومات الموقع ومراجع الأسواق والقواعد المنشورة وتفاصيل سحب جوائز عيد الميلاد. ما الذي ترغب في معرفته؟"
        },
        link: null
      }
    ],

    fallback: {
      en: "I could not find a confirmed answer in the published information available to this assistant. Could you rephrase your question or choose one of the topics above? I will not guess about personal accounts, payments, deposits, withdrawals or promised earnings.",
      es: "No encontré una respuesta confirmada en la información publicada disponible para este asistente. ¿Puedes reformular la pregunta o elegir uno de los temas anteriores? No haré suposiciones sobre cuentas personales, pagos, depósitos, retiros ni ganancias prometidas.",
      fr: "Je n’ai pas trouvé de réponse confirmée dans les informations publiées disponibles pour cet assistant. Pourriez-vous reformuler votre question ou choisir l’un des sujets ci-dessus ? Je ne ferai aucune supposition concernant les comptes personnels, les paiements, les dépôts, les retraits ou les gains promis.",
      am: "ለዚህ ረዳት በሚገኘው የታተመ መረጃ ውስጥ የተረጋገጠ መልስ አላገኘሁም። ጥያቄዎን በሌላ መንገድ ይጻፉ ወይም ከላይ ካሉት ርዕሶች አንዱን ይምረጡ። ስለ ግል መለያ፣ ክፍያ፣ ተቀማጭ ወይም ገንዘብ ማውጣት ግምት አልሰጥም።",
      om: "Odeeffannoo maxxanfame gargaaraa kanaaf jiru keessatti deebii mirkanaa’e hin arganne. Gaaffii keessan irra deebitanii barreessaa ykn mata-duree armaan olitti argamu keessaa filadhaa. Account dhuunfaa, kaffaltii, kuusaa, baasii ykn galii waadaa galame irratti tilmaama hin kennu.",
      ar: "لم أجد إجابة مؤكدة ضمن المعلومات المنشورة المتاحة لهذا المساعد. هل يمكنك إعادة صياغة سؤالك أو اختيار أحد الموضوعات أعلاه؟ لن أخمّن بشأن الحسابات الشخصية أو المدفوعات أو الإيداعات أو السحوبات أو الأرباح الموعودة."
    },

    clarification: {
      en: "I want to make sure I understand correctly. Are you asking about the website, marketplace links, event details, published rules or a personal account/payment issue?",
      es: "Quiero asegurarme de entenderte correctamente. ¿Preguntas por el sitio web, los enlaces a mercados, los detalles del evento, las normas publicadas o un asunto personal de cuenta o pago?",
      fr: "Je veux m’assurer d’avoir bien compris. Votre question concerne-t-elle le site, les liens des marketplaces, l’événement, les règles publiées ou un problème personnel de compte ou de paiement ?",
      am: "በትክክል መረዳቴን ማረጋገጥ እፈልጋለሁ። ስለ ድር ጣቢያው፣ የገበያ አገናኞች፣ የዝግጅት ዝርዝሮች፣ የታተሙ ደንቦች ወይስ የግል መለያ/ክፍያ ጉዳይ ነው?",
      om: "Sirriitti hubachuu koo mirkaneeffachuu barbaada. Gaaffiin keessan waa’ee marsariitii, links gabaa, ibsa sagantaa, seera maxxanfame moo dhimma account ykn kaffaltii dhuunfaa ti?",
      ar: "أريد التأكد من فهم سؤالك بشكل صحيح. هل تسأل عن الموقع أو روابط الأسواق أو تفاصيل الفعالية أو القواعد المنشورة أم عن مسألة شخصية تتعلق بالحساب أو الدفع؟"
    }
  };
})(window);