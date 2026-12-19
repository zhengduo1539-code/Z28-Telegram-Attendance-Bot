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
    supportedLanguages: ["en", "es", "fr", "am", "om", "ar", "my"],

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
    "id": "repeated_deposit_questions",
    "priority": 110,
    "patterns": {
      "en": [
        "why do i have to deposit again",
        "why do we have to deposit money repeatedly",
        "why do you keep asking me to deposit",
        "why do i need to deposit repeatedly",
        "why do i need to top up again",
        "do i need to deposit for every task",
        "does every order require a deposit",
        "why is another deposit required",
        "why do i have to add more money",
        "why do i need to recharge my account",
        "why am i asked to add funds",
        "is the deposit only temporary",
        "will i definitely get my deposit back",
        "why do i need to deposit during the trial period"
      ],
      "es": [
        "por que tengo que depositar otra vez",
        "por qué tengo que depositar otra vez",
        "por que me piden depositar repetidamente",
        "tengo que depositar para cada tarea",
        "cada pedido requiere un depósito",
        "el depósito es temporal"
      ],
      "fr": [
        "pourquoi dois-je déposer à nouveau",
        "pourquoi me demande-t-on encore un dépôt",
        "dois-je déposer pour chaque tâche",
        "chaque commande nécessite-t-elle un dépôt",
        "le dépôt est-il temporaire"
      ],
      "am": [
        "ለምን እንደገና ገንዘብ ማስገባት አለብኝ",
        "ለምን ብዙ ጊዜ ተቀማጭ እንዳደርግ ይጠይቃሉ",
        "ለእያንዳንዱ ሥራ ተቀማጭ ያስፈልጋል"
      ],
      "om": [
        "maaliif irra deebi'ee maallaqa kuusuu qaba",
        "maaliif yeroo baay'ee kuusaa na gaafatu",
        "hojii hundaaf kuusaan barbaachisaa"
      ],
      "ar": [
        "لماذا يجب أن أودع المال مرة أخرى",
        "لماذا تطلبون مني الإيداع باستمرار",
        "هل أحتاج إلى إيداع لكل مهمة",
        "هل الإيداع مؤقت"
      ],
      "my": [
        "ဘာလို့ ပိုက်ဆံခဏခဏသွင်းခိုင်းတာလဲ",
        "ဘာလို့ ပိုက်ဆံခဏခဏသွင်းခိုင်းကြတာလဲ",
        "ပိုက်ဆံကို ခဏခဏ ဘာကြောင့် သွင်းရတာလဲ",
        "ဘာကြောင့် ငွေကို ထပ်ခါထပ်ခါ သွင်းရတာလဲ",
        "ဘာလို့ ငွေထပ်သွင်းရတာလဲ",
        "ဘာလို့ ထပ်ပြီး deposit လုပ်ရတာလဲ",
        "လုပ်ငန်းတိုင်း ငွေသွင်းရမှာလား",
        "အော်ဒါတိုင်း ငွေထည့်ရမလား",
        "ပိုက်ဆံထပ်ဖြည့်ဖို့ ဘာကြောင့်လိုတာလဲ",
        "ဘာလို့ account ထဲ ငွေထပ်ထည့်ခိုင်းတာလဲ",
        "deposit က ယာယီပဲလား",
        "သွင်းထားတဲ့ငွေ ပြန်ရမှာ သေချာလား",
        "အစမ်းကာလမှာ ဘာလို့ ငွေသွင်းရတာလဲ"
      ]
    },
    "answers": {
      "en": "You don't need to add funds for every task. An additional amount may be needed when an assigned order is higher than your available balance. Please review the amount and terms shown for that order before deciding.",
      "es": "You don't need to add funds for every task. An additional amount may be needed when an assigned order is higher than your available balance. Please review the amount and terms shown for that order before deciding.",
      "fr": "You don't need to add funds for every task. An additional amount may be needed when an assigned order is higher than your available balance. Please review the amount and terms shown for that order before deciding.",
      "am": "You don't need to add funds for every task. An additional amount may be needed when an assigned order is higher than your available balance. Please review the amount and terms shown for that order before deciding.",
      "om": "You don't need to add funds for every task. An additional amount may be needed when an assigned order is higher than your available balance. Please review the amount and terms shown for that order before deciding.",
      "ar": "You don't need to add funds for every task. An additional amount may be needed when an assigned order is higher than your available balance. Please review the amount and terms shown for that order before deciding.",
      "my": "လုပ်ငန်းတိုင်းအတွက် ငွေထပ်သွင်းရန် မလိုအပ်ပါဘူး။ သတ်မှတ်ပေးထားတဲ့ Order ပမာဏက သင့်လက်ကျန်ငွေထက် ပိုများနေတဲ့အခါ ငွေထပ်လိုနိုင်ပါတယ်။ ဆုံးဖြတ်ချက်မချမီ အဲဒီ Order မှာ ပြထားတဲ့ ပမာဏနဲ့ စည်းကမ်းချက်တွေကို စစ်ဆေးပါ။"
    }
  },
  {
    "id": "lucky_order_random_assignment",
    "priority": 109,
    "patterns": {
      "en": [
        "what is a lucky order",
        "why did i get a lucky order",
        "how are lucky orders assigned",
        "can i predict a lucky order",
        "are lucky orders random",
        "who decides lucky orders",
        "how does the lucky order work",
        "what are lucky orders",
        "what are the lucky orders",
        "what is the lucky orders",
        "explain lucky orders"
      ],
      "es": [
        "que es un pedido lucky",
        "qué es un pedido lucky",
        "como se asignan los pedidos lucky",
        "cómo se asignan los pedidos lucky",
        "puedo predecir un pedido lucky",
        "los pedidos lucky son aleatorios"
      ],
      "fr": [
        "qu'est-ce qu'une commande lucky",
        "comment les commandes lucky sont-elles attribuées",
        "puis-je prévoir une commande lucky",
        "les commandes lucky sont-elles aléatoires"
      ],
      "am": [
        "ሉኪ ትዕዛዝ ምንድን ነው",
        "ሉኪ ትዕዛዝ እንዴት ይመደባል"
      ],
      "om": [
        "ajaja lucky order maal dha",
        "lucky order akkamitti ramadama",
        "lucky order dursee tilmaamuu nan danda'aa"
      ],
      "ar": [
        "ما هو طلب لاكي",
        "كيف يتم تعيين طلب لاكي",
        "هل يمكنني توقع طلب لاكي",
        "هل يتم اختيار طلب لاكي عشوائيا"
      ],
      "my": [
        "lucky order ဆိုတာဘာလဲ",
        "lucky order ဘာကြောင့်ရတာလဲ",
        "lucky order ကို ခန့်မှန်းလို့ရလား",
        "lucky order က ကျပန်းလား",
        "lucky order ကို ဘယ်သူရွေးတာလဲ",
        "lucky order ဘယ်လိုသတ်မှတ်တာလဲ"
      ]
    },
    "answers": {
      "en": "A Lucky Order is an order our system assigns randomly during the task process. No one can predict in advance when one will appear. Check the order amount, requirements and commission displayed before deciding whether to proceed.",
      "es": "A Lucky Order is an order our system assigns randomly during the task process. No one can predict in advance when one will appear. Check the order amount, requirements and commission displayed before deciding whether to proceed.",
      "fr": "A Lucky Order is an order our system assigns randomly during the task process. No one can predict in advance when one will appear. Check the order amount, requirements and commission displayed before deciding whether to proceed.",
      "am": "A Lucky Order is an order our system assigns randomly during the task process. No one can predict in advance when one will appear. Check the order amount, requirements and commission displayed before deciding whether to proceed.",
      "om": "A Lucky Order is an order our system assigns randomly during the task process. No one can predict in advance when one will appear. Check the order amount, requirements and commission displayed before deciding whether to proceed.",
      "ar": "A Lucky Order is an order our system assigns randomly during the task process. No one can predict in advance when one will appear. Check the order amount, requirements and commission displayed before deciding whether to proceed.",
      "my": "Lucky Order ဆိုတာ Task လုပ်ငန်းစဉ်အတွင်း ကျွန်ုပ်တို့ရဲ့ System က ကျပန်းသတ်မှတ်ပေးတဲ့ Order ဖြစ်ပါတယ်။ ဘယ်အချိန်မှာ ပေါ်လာမယ်ဆိုတာ ကြိုတင်ခန့်မှန်းလို့ မရပါဘူး။ ဆက်လက်လုပ်ဆောင်ဖို့ မဆုံးဖြတ်မီ Order ပမာဏ၊ လိုအပ်ချက်နဲ့ ပြထားတဲ့ Commission ကို စစ်ဆေးပါ။"
    }
  },
  {
    "id": "task_assignment_source",
    "priority": 108,
    "patterns": {
      "en": [
        "who determines the tasks",
        "who assigns my tasks",
        "who decides which orders i receive",
        "are tasks assigned by merchants",
        "does the system assign tasks"
      ],
      "es": [
        "quien determina las tareas",
        "quién determina las tareas",
        "quien asigna mis tareas",
        "los comerciantes asignan las tareas"
      ],
      "fr": [
        "qui détermine les tâches",
        "qui attribue mes tâches",
        "les tâches sont-elles définies par les marchands"
      ],
      "am": [
        "ሥራዎቹን ማን ይወስናል",
        "ተግባሮቼን ማን ይመድባል"
      ],
      "om": [
        "hojii eenyutu murteessa",
        "hojii koo eenyutu ramada"
      ],
      "ar": [
        "من يحدد المهام",
        "من يعين مهامي",
        "هل يحدد التجار المهام"
      ],
      "my": [
        "လုပ်ငန်းတာဝန်တွေကို ဘယ်သူသတ်မှတ်တာလဲ",
        "task ကို ဘယ်သူပေးတာလဲ",
        "အော်ဒါကို ဘယ်သူသတ်မှတ်တာလဲ",
        "merchant က task သတ်မှတ်တာလား",
        "စနစ်က task ပေးတာလား"
      ]
    },
    "answers": {
      "en": "Merchants determine the tasks. You complete the assigned tasks through your work account by clicking the orders shown on the platform. The tasks are intended to help improve product visibility, sales conversion and quality.",
      "es": "Los comerciantes determinan las tareas. Completas las tareas asignadas desde tu cuenta de trabajo haciendo clic en los pedidos que aparecen en la plataforma. Las tareas tienen como objetivo mejorar la visibilidad de los productos, la conversión de ventas y la calidad.",
      "fr": "Les commerçants déterminent les tâches. Vous effectuez les tâches attribuées depuis votre compte de travail en cliquant sur les commandes affichées sur la plateforme. Ces tâches visent à améliorer la visibilité des produits, la conversion des ventes et leur qualité.",
      "am": "ተግባራቱን ነጋዴዎች ይወስናሉ። በመድረኩ ላይ የሚታዩትን ትዕዛዞች በመጫን ከሥራ መለያዎ የተመደቡትን ተግባራት ያጠናቅቃሉ። ተግባራቱ የምርት ታይነትን፣ የሽያጭ ልወጣን እና ጥራትን ለማሻሻል የታሰቡ ናቸው።",
      "om": "Daldaltoonni hojiiwwan murteessu. Ajajoota platformii irratti mul’atan cuqaasuun account hojii keessanii irraa hojiiwwan ramadaman xumurtu. Hojiiwwan kun mul’achuu oomishaa, jijjiirama gurgurtaa fi qulqullina fooyyessuuf yaadaman.",
      "ar": "يحدد التجار المهام. وتكمل المهام المخصصة من خلال حساب العمل الخاص بك بالنقر على الطلبات المعروضة على المنصة. وتهدف هذه المهام إلى تحسين ظهور المنتجات وتحويل المبيعات وجودتها.",
      "my": "Task များကို ကုန်သည်များက သတ်မှတ်ပေးပါသည်။ Platform ပေါ်တွင် ပြသထားသော Order များကို သင့် Work Account မှတစ်ဆင့် နှိပ်၍ သတ်မှတ်ထားသော Task များကို ပြီးမြောက်အောင် လုပ်ဆောင်ရပါသည်။ ထို Task များသည် ထုတ်ကုန်မြင်နိုင်စွမ်း၊ အရောင်းပြောင်းလဲနှုန်းနှင့် အရည်အသွေး တိုးတက်စေရန် ရည်ရွယ်ပါသည်။"
    }
  },
  {
    "id": "commission_expectations",
    "priority": 107,
    "patterns": {
      "en": [
        "how much commission can i earn",
        "can i earn a lot of commission",
        "is a high commission guaranteed",
        "will i make a large profit",
        "how much profit will i make",
        "is the commission guaranteed",
        "what commission does a lucky order pay",
        "can you guarantee my earnings"
      ],
      "es": [
        "cuanta comisión puedo ganar",
        "cuánta comisión puedo ganar",
        "puedo ganar mucha comisión",
        "la comisión está garantizada"
      ],
      "fr": [
        "combien de commission puis-je gagner",
        "puis-je gagner une commission élevée",
        "la commission est-elle garantie"
      ],
      "am": [
        "ምን ያህል ኮሚሽን ማግኘት እችላለሁ",
        "ኮሚሽኑ የተረጋገጠ ነው"
      ],
      "om": [
        "komishinii meeqa argachuu nan danda'a",
        "komishiniin guddaan mirkanaa'aa dha"
      ],
      "ar": [
        "كم عمولة يمكنني أن أكسب",
        "هل العمولة المرتفعة مضمونة",
        "هل يمكنكم ضمان أرباحي"
      ],
      "my": [
        "commission ဘယ်လောက်ရနိုင်လဲ",
        "ကော်မရှင်အများကြီး ရနိုင်လား",
        "အမြတ်သေချာရလား",
        "အမြတ်များများရမလား",
        "lucky order မှာ commission ဘယ်လောက်ရလဲ",
        "အမြတ်အာမခံထားလား",
        "ဝင်ငွေကို အာမခံပေးနိုင်လား"
      ]
    },
    "answers": {
      "en": "The job information says that store owners pay a daily commission for completed tasks. It does not specify a fixed commission rate or amount.",
      "es": "La información del trabajo indica que los propietarios de las tiendas pagan una comisión diaria por las tareas completadas. No especifica una tasa ni un importe fijo de comisión.",
      "fr": "Les informations sur le travail indiquent que les propriétaires de magasins versent une commission quotidienne pour les tâches terminées. Aucun taux ni montant fixe de commission n’est précisé.",
      "am": "የሥራው መረጃ የመደብር ባለቤቶች ለተጠናቀቁ ተግባራት ዕለታዊ ኮሚሽን እንደሚከፍሉ ይገልጻል። የተወሰነ የኮሚሽን መጠን ወይም መጠነ-ገንዘብ አልተገለጸም።",
      "om": "Odeeffannoon hojii abbootiin manneen daldalaa hojii xumurameef komishinii guyyaa guyyaa akka kaffalan ibsa. Reetiin ykn hammi komishinii murtaa’aan hin ibsamne.",
      "ar": "تذكر معلومات العمل أن أصحاب المتاجر يدفعون عمولة يومية مقابل المهام المكتملة. ولم يتم تحديد نسبة أو مبلغ ثابت للعمولة.",
      "my": "အလုပ်အချက်အလက်အရ ပြီးမြောက်သော Task များအတွက် စတိုးဆိုင်ပိုင်ရှင်များက နေ့စဉ် Commission ပေးကြောင်း ဖော်ပြထားပါသည်။ သတ်မှတ်ထားသော Commission Rate သို့မဟုတ် ပမာဏအတိအကျကို မဖော်ပြထားပါ။"
    }
  },
  {
    "id": "lucky_order_frequency",
    "priority": 106,
    "patterns": {
      "en": [
        "how often do lucky orders happen",
        "how many times a month do lucky orders happen",
        "are lucky orders rare",
        "how frequently will i get a lucky order",
        "how often will i receive a lucky order"
      ],
      "es": [
        "con que frecuencia aparecen los pedidos lucky",
        "con qué frecuencia aparecen los pedidos lucky",
        "son raros los pedidos lucky"
      ],
      "fr": [
        "à quelle fréquence les commandes lucky apparaissent-elles",
        "les commandes lucky sont-elles rares"
      ],
      "am": [
        "ሉኪ ትዕዛዞች ምን ያህል ጊዜ ይመጣሉ"
      ],
      "om": [
        "lucky order yeroo meeqa dhufa",
        "lucky order yeroo baay'ee ni dhufaa"
      ],
      "ar": [
        "كم مرة تظهر طلبات لاكي",
        "هل طلبات لاكي نادرة",
        "كم مرة سأحصل على طلب لاكي"
      ],
      "my": [
        "lucky order တစ်လ ဘယ်နှစ်ခါရလဲ",
        "lucky order မကြာခဏရလား",
        "lucky order ရှားပါးလား",
        "lucky order ဘယ်လောက်ကြာတစ်ခါရလဲ"
      ]
    },
    "answers": {
      "en": "Lucky Orders are assigned randomly. We can't say in advance how often one will appear for an individual member.",
      "es": "Lucky Orders are assigned randomly. We can't say in advance how often one will appear for an individual member.",
      "fr": "Lucky Orders are assigned randomly. We can't say in advance how often one will appear for an individual member.",
      "am": "Lucky Orders are assigned randomly. We can't say in advance how often one will appear for an individual member.",
      "om": "Lucky Orders are assigned randomly. We can't say in advance how often one will appear for an individual member.",
      "ar": "Lucky Orders are assigned randomly. We can't say in advance how often one will appear for an individual member.",
      "my": "Lucky Order တွေကို ကျပန်းသတ်မှတ်တာဖြစ်ပါတယ်။ Member တစ်ဦးချင်းစီအတွက် ဘယ်နှစ်ကြိမ်ပေါ်လာမယ်ဆိုတာ ကြိုတင်မပြောနိုင်ပါဘူး။"
    }
  },
  {
    "id": "deposit_and_initial_capital",
    "priority": 99,
    "patterns": {
      "en": [
        "do i need initial capital",
        "how much initial capital is needed",
        "how much do i need to deposit",
        "is an initial deposit required",
        "what amount is needed to start",
        "should i deposit",
        "should i deposit money",
        "does the platform require a deposit",
        "how much money is required to begin"
      ],
      "es": [
        "necesito capital inicial",
        "cuanto capital inicial se necesita",
        "cuánto capital inicial se necesita",
        "cuanto debo depositar",
        "cuánto debo depositar",
        "se requiere un deposito inicial",
        "se requiere un depósito inicial"
      ],
      "fr": [
        "faut il un capital initial",
        "faut-il un capital initial",
        "quel capital initial est necessaire",
        "quel capital initial est nécessaire",
        "combien dois je deposer",
        "combien dois-je déposer",
        "un depot initial est il requis"
      ],
      "am": [
        "የመጀመሪያ ካፒታል ያስፈልጋል",
        "ለመጀመር ስንት ገንዘብ ያስፈልጋል",
        "ስንት ተቀማጭ ማድረግ አለብኝ",
        "ተቀማጭ ያስፈልጋል"
      ],
      "om": [
        "kaappitaalli jalqabaa barbaachisaa",
        "jalqabuuf maallaqa meeqa barbaachisa",
        "maallaqa meeqa kuusuu qaba",
        "kuusaan jalqabaa barbaachisaa"
      ],
      "ar": [
        "هل أحتاج إلى رأس مال أولي",
        "كم رأس المال المطلوب للبدء",
        "كم يجب أن أودع",
        "هل يلزم إيداع أولي",
        "ما المبلغ المطلوب للبدء"
      ]
    },
    "keywords": {
      "en": [
        "initial capital",
        "deposit",
        "upfront capital",
        "starting capital",
        "required amount to start"
      ],
      "es": [
        "capital inicial",
        "deposito",
        "depósito",
        "dinero para empezar"
      ],
      "fr": [
        "capital initial",
        "depot",
        "dépôt",
        "somme pour commencer"
      ],
      "am": [
        "የመጀመሪያ ካፒታል",
        "ተቀማጭ",
        "ለመጀመር ገንዘብ"
      ],
      "om": [
        "kaappitaala jalqabaa",
        "kuusaa",
        "maallaqa jalqabaa"
      ],
      "ar": [
        "رأس مال أولي",
        "إيداع",
        "مبلغ البدء"
      ]
    },
    "answers": {
      "en": "To get started, our Onboarding Guide says you need a mobile phone, internet access and a little initial capital. It does not specify a fixed amount. Check the order amount and any additional amount displayed before accepting a task.",
      "es": "Nuestra Guía de incorporación indica que para empezar se necesita un teléfono móvil, conexión a Internet y «un pequeño capital inicial». Sin embargo, la página pública no especifica una cantidad exacta ni un requisito de depósito universal. La página de Acuerdos de participación indica que, antes de aceptar una tarea, el sistema debe mostrar los detalles del pedido, el importe requerido y cualquier diferencia. Esa es la información publicada actualmente en este sitio.",
      "fr": "Notre guide de démarrage indique qu’il faut un téléphone mobile, une connexion Internet et « un petit capital initial » pour commencer. Cependant, la page publique ne précise aucun montant exact ni obligation générale de dépôt. La page des accords de participation indique qu’avant l’acceptation d’une tâche, le système doit afficher les détails de la commande, le montant requis et toute différence. Ce sont les informations actuellement publiées sur ce site.",
      "am": "የእኛ የመጀመሪያ መመሪያ ለመጀመር ሞባይል ስልክ፣ የኢንተርኔት ግንኙነት እና “ትንሽ የመጀመሪያ ካፒታል” እንደሚያስፈልግ ይገልጻል። ነገር ግን ይፋዊው ገጽ ትክክለኛ መጠን ወይም ለሁሉም የሚሠራ የተቀማጭ መስፈርት አይገልጽም። የእኛ የተሳትፎ ስምምነቶች ተግባር ከመቀበል በፊት የትዕዛዝ ዝርዝር፣ የሚያስፈልገው መጠን እና ልዩነቱ በስርዓቱ ላይ መታየት እንዳለበት ይገልጻል።",
      "om": "Qajeelfamni keenya jalqabuuf bilbila harkaa, interneetii fi “kaappitaala jalqabaa xiqqoo” akka barbaachisu ibsa. Garuu fuulli uummataaf banaa ta’e maallaqa murtaa’e ykn kuusaa dirqamaa waliigalaa hin ibsu. Waliigalteen keenya hojii fudhachuu dura ibsa ajajaa, maallaqa barbaachisu fi garaagarummaa jiru sirnichi agarsiisuu qaba jedha. Kun odeeffannoo yeroo ammaa marsariitii kana irratti maxxanfame dha.",
      "ar": "يوضح دليل البدء لدينا أن البدء يتطلب هاتفًا محمولًا واتصالًا بالإنترنت و«رأس مال أوليًا بسيطًا». لكن الصفحة العامة لا تحدد مبلغًا دقيقًا أو شرط إيداع موحدًا. وتوضح اتفاقيات المشاركة لدينا أنه قبل قبول المهمة ينبغي أن يعرض النظام تفاصيل الطلب والمبلغ المطلوب وأي فرق. هذه هي المعلومات المنشورة حاليًا على الموقع.",
      "my": "စတင်အသုံးပြုဖို့ မိုဘိုင်းဖုန်း၊ အင်တာနက်နဲ့ အနည်းငယ်သော စတင်ရင်းနှီးငွေ လိုအပ်ကြောင်း ကျွန်ုပ်တို့ရဲ့ Onboarding Guide မှာ ဖော်ပြထားပါတယ်။ သတ်မှတ်ထားတဲ့ ပမာဏကိုတော့ မဖော်ပြထားပါဘူး။ Task ကို လက်မခံမီ Order ပမာဏနဲ့ ထပ်မံလိုအပ်နိုင်တဲ့ ပမာဏကို စစ်ဆေးပါ။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Onboarding & Participation Guidelines"
    }
  },
  {
    "id": "withdrawal_timing",
    "priority": 99,
    "patterns": {
      "en": [
        "how long does withdrawal take",
        "when will my withdrawal arrive",
        "how do i withdraw available funds",
        "my withdrawal has not arrived",
        "what is the withdrawal processing time",
        "how long does a claim transfer take",
        "when can i withdraw my available balance"
      ],
      "es": [
        "cuanto tarda un retiro",
        "cuánto tarda un retiro",
        "cuando llega mi retiro",
        "cuándo llega mi retiro",
        "cuanto tarda la transferencia",
        "cuánto tarda la transferencia"
      ],
      "fr": [
        "combien de temps prend un retrait",
        "quand arrivera mon retrait",
        "quel est le delai de traitement du retrait",
        "quel est le délai de traitement du retrait",
        "quand puis je retirer mes fonds"
      ],
      "am": [
        "ገንዘብ ማውጣት ስንት ጊዜ ይወስዳል",
        "ገንዘቤ መቼ ይደርሳል",
        "የገንዘብ ማውጣት ሂደት ስንት ጊዜ ነው"
      ],
      "om": [
        "maallaqa baasuun yeroo meeqa fudhata",
        "maallaqni koo yoom na ga'a",
        "dabarsi maallaqaa yeroo meeqa fudhata"
      ],
      "ar": [
        "كم يستغرق السحب",
        "متى يصل مبلغ السحب",
        "ما مدة معالجة السحب",
        "متى يمكنني سحب الرصيد المتاح"
      ]
    },
    "keywords": {
      "en": [
        "withdrawal time",
        "withdrawal processing",
        "same day withdrawal",
        "transfer processing time",
        "available funds"
      ],
      "es": [
        "tiempo de retiro",
        "procesamiento del retiro",
        "retiro el mismo dia",
        "retiro el mismo día"
      ],
      "fr": [
        "delai de retrait",
        "délai de retrait",
        "traitement du retrait",
        "retrait le meme jour",
        "retrait le même jour"
      ],
      "am": [
        "የማውጣት ጊዜ",
        "የዝውውር ጊዜ",
        "በዚያው ቀን ማውጣት"
      ],
      "om": [
        "yeroo baasii",
        "dabarsa maallaqaa",
        "guyyaa sana baasuu"
      ],
      "ar": [
        "مدة السحب",
        "معالجة السحب",
        "السحب في نفس اليوم",
        "مدة التحويل"
      ]
    },
    "answers": {
      "en": "For available funds, we advise submitting a withdrawal on the same day. After claim confirmation, our stated processing time is around 5–10 minutes, or up to 30 minutes during busy periods. Your bank may take additional time to show the funds.",
      "es": "Te recomendamos retirar los fondos disponibles el mismo día. Indica que, después de confirmar correctamente una solicitud, el tiempo de procesamiento de la transferencia indicado es de aproximadamente 5 a 10 minutos; en períodos de mayor actividad puede tardar hasta 30 minutos. También señala que la llegada real puede variar según el banco del usuario. Estos son los plazos publicados, no una comprobación en directo de una transferencia individual.",
      "fr": "Nous conseillons aux membres de retirer les fonds disponibles le jour même. Elle indique qu’après confirmation réussie d’une demande, le délai de traitement annoncé est d’environ 5 à 10 minutes ; en période de forte activité, il peut atteindre 30 minutes. Elle précise également que l’arrivée réelle peut varier selon la banque de l’utilisateur. Il s’agit des délais publiés sur le site, et non d’une vérification en direct d’un transfert individuel.",
      "am": "የእኛ የመድረክ መመሪያ አባላት ያሉ ገንዘቦችን በዚያው ቀን እንዲያወጡ ይመክራል። የጥያቄ ማረጋገጫ በተሳካ ሁኔታ ከተጠናቀቀ በኋላ የዝውውር ሂደት በግምት 5–10 ደቂቃ እንደሚወስድ ይገልጻል፤ በከፍተኛ ጊዜ እስከ 30 ደቂቃ ሊወስድ ይችላል። ትክክለኛው የመድረሻ ጊዜ በተጠቃሚው ባንክ ሊለያይ እንደሚችልም ይጠቅሳል።",
      "om": "Qajeelfamni keenya miseensonni maallaqa argamu guyyaa sana akka baasan gorsa. Gaaffiin erga milkaa’inaan mirkanaa’ee booda yeroo adeemsa dabarsaa tilmaamaan daqiiqaa 5–10 akka ta’e ibsa; yeroo hojii baay’atutti hanga daqiiqaa 30 fudhachuu danda’a. Yeroon maallaqni itti ga’u baankii fayyadamaa irratti hundaa’ee garaagarummaa qabaachuu danda’a jedhas. Kun yeroo marsariitii irratti maxxanfame dha; dabarsa dhuunfaa yeroo ammaa mirkaneessuu miti.",
      "ar": "تنصح صفحة معلومات المنصة الأعضاء بسحب الأموال المتاحة في اليوم نفسه. وتذكر أن وقت معالجة التحويل بعد تأكيد المطالبة بنجاح يبلغ نحو 5–10 دقائق، وقد يصل إلى 30 دقيقة في أوقات الذروة. كما تشير إلى أن وقت الوصول الفعلي قد يختلف حسب بنك المستخدم. هذه هي المدد المنشورة على الموقع، وليست فحصًا مباشرًا لتحويل فردي.",
      "my": "ထုတ်ယူနိုင်တဲ့ လက်ကျန်ငွေကို ထိုနေ့အတွင်း Withdrawal တင်ရန် ကျွန်ုပ်တို့က အကြံပြုထားပါတယ်။ Claim အတည်ပြုပြီးနောက် ကျွန်ုပ်တို့ဖော်ပြထားတဲ့ Processing Time က ၅–၁၀ မိနစ်ခန့်ဖြစ်ပြီး အလုပ်များတဲ့အချိန်မှာ ၃၀ မိနစ်အထိ ကြာနိုင်ပါတယ်။ ဘဏ်ပေါ်မူတည်ပြီး ငွေဝင်ချိန် ထပ်ကြာနိုင်ပါတယ်။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Platform Operations & Rules"
    }
  },
  {
    "id": "withdrawal_problem",
    "priority": 100,
    "patterns": {
      "en": [
        "why can't i withdraw money",
        "why cant i withdraw money",
        "why can't i withdraw",
        "why cant i withdraw",
        "why am i unable to withdraw",
        "why can i not withdraw",
        "i can't withdraw money",
        "i cant withdraw money",
        "i cannot withdraw my money",
        "i cannot withdraw my funds",
        "i am unable to withdraw money",
        "i am unable to withdraw my funds",
        "i can't withdraw my funds",
        "my withdrawal is blocked",
        "my withdrawal is unavailable",
        "why is my withdrawal blocked",
        "why is my money not withdrawable",
        "withdrawal problem",
        "problem withdrawing money",
        "ငွေထုတ်မရဘူး",
        "ဘာကြောင့် ငွေထုတ်လို့မရတာလဲ",
        "ဘာလို့ ငွေထုတ်မရတာလဲ",
        "ငွေထုတ်လို့မရဘူး",
        "ကျွန်တော် ငွေထုတ်မရဘူး",
        "ကျွန်မ ငွေထုတ်မရဘူး"
      ],
      "es": [
        "por que no puedo retirar dinero",
        "por qué no puedo retirar dinero",
        "no puedo retirar dinero",
        "no puedo retirar mis fondos",
        "mi retiro esta bloqueado",
        "mi retiro está bloqueado",
        "problema para retirar dinero"
      ],
      "fr": [
        "pourquoi je ne peux pas retirer d argent",
        "pourquoi ne puis je pas retirer",
        "je ne peux pas retirer d argent",
        "je ne peux pas retirer mes fonds",
        "mon retrait est bloque",
        "mon retrait est bloqué",
        "problème de retrait"
      ],
      "am": [
        "ለምን ገንዘብ ማውጣት አልችልም",
        "ገንዘብ ማውጣት አልችልም",
        "ገንዘቤን ማውጣት አልችልም",
        "የገንዘብ ማውጣት ችግር"
      ],
      "om": [
        "maaliif maallaqa baasuu hin danda'u",
        "maallaqa baasuu hin danda'u",
        "maallaqa koo baasuu hin danda'u",
        "rakkoo maallaqa baasuu"
      ],
      "ar": [
        "لماذا لا أستطيع سحب المال",
        "لا أستطيع سحب المال",
        "لا أستطيع سحب أموالي",
        "مشكلة في سحب الأموال",
        "السحب متوقف",
        "لماذا تم إيقاف السحب"
      ]
    },
    "keywords": {
      "en": [
        "can't withdraw",
        "cant withdraw",
        "cannot withdraw",
        "unable to withdraw",
        "withdrawal blocked",
        "withdrawal problem",
        "withdraw money",
        "withdraw funds"
      ],
      "es": [
        "no puedo retirar",
        "problema de retiro",
        "retiro bloqueado"
      ],
      "fr": [
        "ne peux pas retirer",
        "problème de retrait",
        "retrait bloqué"
      ],
      "am": [
        "ማውጣት አልችልም",
        "የማውጣት ችግር"
      ],
      "om": [
        "baasuu hin danda'u",
        "rakkoo maallaqa baasuu"
      ],
      "ar": [
        "لا أستطيع سحب",
        "مشكلة في السحب",
        "السحب متوقف"
      ]
    },
    "answers": {
      "en": "I'm sorry you're having trouble withdrawing. A pending order, funds not yet marked as available, or a request still being processed may be possible reasons. Under our rules, an order not submitted within 24 hours may be frozen and require review or resolution. Check your account status and order details; I can't view personal transactions in this chat.",
      "es": "Lamento que estés teniendo dificultades para retirar tus fondos. Puede haber varias razones, como una orden pendiente, un saldo de cuenta que aún no está disponible para retirar o una solicitud de retiro que todavía se está procesando.\n\nSegún las directrices publicadas de la plataforma, las órdenes que no se envían dentro de 24 horas pueden quedar congeladas y requieren el procedimiento de revisión o resolución aplicable antes de que se puedan liberar los fondos.\n\nRevisa el estado del retiro y los detalles de cualquier orden pendiente en tu cuenta. Tu guía/mentor asignado puede ayudarte a entender el estado específico y el procedimiento correspondiente.\n\nAsegúrate de comprender todos los requisitos indicados antes de tomar cualquier otra medida.",
      "fr": "Je suis désolé que vous rencontriez des difficultés pour retirer vos fonds. Plusieurs raisons sont possibles, notamment une commande en attente, un solde de compte qui n’est pas encore disponible au retrait ou une demande de retrait toujours en cours de traitement.\n\nSelon les directives publiées de la plateforme, les commandes qui ne sont pas soumises dans les 24 heures peuvent être gelées et nécessiter la procédure d’examen ou de résolution applicable avant que les fonds puissent être libérés.\n\nVeuillez vérifier le statut du retrait et les détails de toute commande en attente dans votre compte. Votre guide/mentor attitré peut vous aider à comprendre le statut précis et la procédure applicable.\n\nVeuillez vous assurer de comprendre toute exigence indiquée avant d’entreprendre d’autres démarches.",
      "am": "ገንዘብዎን ለማውጣት ችግር እያጋጠምዎት መሆኑ አሳዝኖኛል። ለዚህ ብዙ ምክንያቶች ሊኖሩ ይችላሉ፤ ለምሳሌ በመጠባበቅ ላይ ያለ ትዕዛዝ፣ ገና ለማውጣት የማይገኝ የመለያ ቀሪ ሂሳብ ወይም እየተሰራ ያለ የማውጣት ጥያቄ።\n\nበመድረኩ የታተሙ መመሪያዎች መሠረት፣ በ24 ሰዓታት ውስጥ ያልቀረቡ ትዕዛዞች ሊታገዱ ይችላሉ፤ ገንዘቡ ከመለቀቁ በፊትም ተገቢው የግምገማ ወይም የመፍትሄ ሂደት ሊያስፈልግ ይችላል።\n\nእባክዎ በመለያዎ ውስጥ የማውጣት ሁኔታን እና በመጠባበቅ ላይ ያሉ ትዕዛዞችን ዝርዝር ይመልከቱ። የተመደበልዎት መመሪያ ሰጪ/አማካሪ የተወሰነውን ሁኔታ እና ተገቢውን ሂደት ሊያብራራልዎት ይችላል።\n\nተጨማሪ እርምጃ ከመውሰድዎ በፊት የተገለጹትን መስፈርቶች በሙሉ መረዳትዎን ያረጋግጡ።",
      "om": "Maallaqa keessan baasuu irratti rakkoon isin mudachuun na gaddisiisa. Sababoonni garaagaraa jiraachuu danda’u; fakkeenyaaf ajaja eeggataa jiru, baalansiin account ammaaf baasuu hin dandeenye, ykn gaaffiin baasii ammallee adeemsa irra jiraachuu.\n\nQajeelfama waltajjichaa irratti maxxanfameen, ajajoonni sa’aatii 24 keessatti hin dhiyaanne ugguramuu danda’u; maallaqni akka gadhiifamuuf dura adeemsi qorannoo ykn furmaataa barbaachisaa ta’e raawwatamuu qaba.\n\nMaaloo account keessan keessatti haala baasii fi ibsa ajaja eeggataa jiru ilaalaa. Qajeelchaan/mentor isinitti ramadame haala addaa fi adeemsa barbaachisaa ta’e isinitti ibsuu danda’a.\n\nTarkaanfii dabalataa fudhachuu keessan dura ulaagaalee ibsaman hunda hubachuu keessan mirkaneeffadhaa.",
      "ar": "يؤسفني أنك تواجه صعوبة في سحب أموالك. قد تكون هناك عدة أسباب، مثل وجود طلب معلّق، أو أن رصيد الحساب غير متاح للسحب بعد، أو أن طلب السحب لا يزال قيد المعالجة.\n\nوفقًا للإرشادات المنشورة للمنصة، قد يتم تجميد الطلبات التي لا يتم تقديمها خلال 24 ساعة، وقد تتطلب إجراء المراجعة أو التسوية المعمول به قبل تحرير الأموال.\n\nيرجى التحقق من حالة السحب وتفاصيل أي طلب معلّق في حسابك. ويمكن للمرشد/الموجّه المخصص لك مساعدتك في فهم الحالة المحددة والإجراء المناسب.\n\nيرجى التأكد من فهم أي متطلبات مذكورة قبل اتخاذ أي إجراء آخر.",
      "my": "ငွေထုတ်ရာမှာ အခက်အခဲကြုံနေရတာ စိတ်မကောင်းပါဘူး။ မပြီးသေးတဲ့ Order ရှိခြင်း၊ လက်ကျန်ငွေကို ထုတ်ယူနိုင်တဲ့အခြေအနေ မဖြစ်သေးခြင်း၊ ဒါမှမဟုတ် Request ကို ဆောင်ရွက်နေဆဲဖြစ်ခြင်းတို့က ဖြစ်နိုင်တဲ့အကြောင်းရင်းတွေပါ။ ကျွန်ုပ်တို့ရဲ့ စည်းမျဉ်းအရ ၂၄ နာရီအတွင်း မတင်သွင်းတဲ့ Order ကို Freeze လုပ်ထားနိုင်ပါတယ်။ သင့် Account Status နဲ့ Order အသေးစိတ်ကို စစ်ဆေးပါ။ ဒီ Chat ကနေ ကိုယ်ပိုင် Transaction ကို မကြည့်နိုင်ပါဘူး။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Platform Operations & Rules"
    }
  },
  {
    "id": "frozen_orders",
    "priority": 100,
    "patterns": {
      "en": [
        "why is my order frozen",
        "why are my funds frozen",
        "what happens if an order is not submitted in 24 hours",
        "how can a frozen order be resolved",
        "when will frozen funds be released",
        "my order was frozen"
      ],
      "es": [
        "por que se congela mi pedido",
        "por qué se congela mi pedido",
        "por que se bloquean mis fondos",
        "por qué se bloquean mis fondos",
        "que pasa si no envio el pedido en 24 horas"
      ],
      "fr": [
        "pourquoi ma commande est elle bloquee",
        "pourquoi ma commande est-elle bloquée",
        "pourquoi mes fonds sont bloques",
        "pourquoi mes fonds sont bloqués",
        "que se passe t il apres 24 heures"
      ],
      "am": [
        "ትዕዛዜ ለምን ታገደ",
        "ገንዘቤ ለምን ታገደ",
        "በ24 ሰዓት ውስጥ ትዕዛዝ ካልተላከ ምን ይሆናል",
        "የታገደ ትዕዛዝ እንዴት ይፈታል"
      ],
      "om": [
        "ajajaan koo maaliif uggurame",
        "maallaqni koo maaliif uggurame",
        "sa'aatii 24 keessatti ajaja yoo hin ergine maal ta'a",
        "ajaja uggurame akkamitti hiikama"
      ],
      "ar": [
        "لماذا تم تجميد طلبي",
        "لماذا تم تجميد أموالي",
        "ماذا يحدث إذا لم يتم إرسال الطلب خلال 24 ساعة",
        "كيف تتم معالجة الطلب المجمد",
        "متى يتم تحرير الأموال المجمدة"
      ]
    },
    "keywords": {
      "en": [
        "frozen order",
        "order frozen",
        "funds frozen",
        "temporarily restricted",
        "24 hours",
        "order review",
        "settlement procedure"
      ],
      "es": [
        "pedido congelado",
        "fondos bloqueados",
        "restringidos temporalmente",
        "24 horas",
        "revision del pedido"
      ],
      "fr": [
        "commande bloquee",
        "commande bloquée",
        "fonds bloques",
        "fonds bloqués",
        "24 heures",
        "examen de commande"
      ],
      "am": [
        "የታገደ ትዕዛዝ",
        "ገንዘብ ታግዷል",
        "24 ሰዓት",
        "የትዕዛዝ ግምገማ"
      ],
      "om": [
        "ajaja uggurame",
        "maallaqa uggurame",
        "sa'aatii 24",
        "ilaalcha ajajaa"
      ],
      "ar": [
        "طلب مجمد",
        "أموال مجمدة",
        "مقيدة مؤقتًا",
        "24 ساعة",
        "مراجعة الطلب"
      ]
    },
    "answers": {
      "en": "Under our order rules, an order not submitted within 24 hours may be frozen, and funds linked to it may be temporarily restricted. The order must go through the stated review, cancellation or settlement process before those funds can be released. I can't check an individual order here.",
      "es": "La página de Descripción de reglas indica que un pedido que no se envíe en un plazo de 24 horas puede quedar congelado según el procedimiento de gestión de pedidos de la plataforma, y que los fondos asociados pueden restringirse temporalmente. Señala que el pedido debe completarse o resolverse formalmente mediante el procedimiento de revisión, cancelación o liquidación antes de liberar los fondos asociados. La página pública no muestra el estado de un pedido individual.",
      "fr": "La page Description des règles indique qu’une commande qui n’est pas soumise dans les 24 heures peut être gelée selon la procédure de gestion des commandes de la plateforme, et que les fonds associés peuvent être temporairement restreints. Elle précise que la commande doit être terminée ou résolue officiellement par la procédure d’examen, d’annulation ou de règlement avant la libération des fonds associés. La page publique n’indique pas l’état d’une commande individuelle.",
      "am": "የእኛ የትዕዛዝ ደንቦች ትዕዛዝ በ24 ሰዓት ውስጥ ካልቀረበ በመድረኩ የትዕዛዝ አስተዳደር ሂደት መሠረት ሊታገድ እንደሚችል እና ከዚያ ትዕዛዝ ጋር የተያያዘ ገንዘብ ለጊዜው ሊገደብ እንደሚችል ይገልጻል። ገንዘቡ ከመለቀቁ በፊት ትዕዛዙ መጠናቀቅ ወይም በግምገማ፣ በስረዛ ወይም በሰፈራ ሂደት በይፋ መፍታት እንዳለበት ይጠቅሳል።",
      "om": "Seerri keenya ajajni sa’aatii 24 keessatti yoo hin dhiyaanne akkaataa sirna bulchiinsa ajajaa waltajjichaatiin ugguramuu akka danda’u ibsa; maallaqni ajaja sanaan walqabatus yeroo muraasaaf daangeffamuu danda’a. Maallaqni gadhiifamuu dura ajajni xumuramuu ykn adeemsa qorannoo, haqaa ykn settlement tiin karaa idileetiin furamuu qaba jedha. Fuulli uummataaf banaa ta’e haala ajaja dhuunfaa hin agarsiisu.",
      "ar": "تذكر صفحة وصف القواعد أن الطلب الذي لا يُرسل خلال 24 ساعة قد يُجمّد وفق إجراء إدارة الطلبات في المنصة، وقد تُقيّد الأموال المرتبطة به مؤقتًا. وتقول إن الطلب يجب أن يكتمل أو يُحل رسميًا عبر إجراء المراجعة أو الإلغاء أو التسوية قبل تحرير الأموال المرتبطة به. لا تعرض الصفحة العامة حالة أي طلب فردي.",
      "my": "ကျွန်ုပ်တို့ရဲ့ Order စည်းမျဉ်းအရ ၂၄ နာရီအတွင်း မတင်သွင်းတဲ့ Order ကို Freeze လုပ်ထားနိုင်ပြီး အဲဒီ Order နဲ့ဆက်စပ်တဲ့ ငွေကို ယာယီကန့်သတ်ထားနိုင်ပါတယ်။ ငွေပြန်လည်ထုတ်ပေးနိုင်ဖို့ သတ်မှတ်ထားတဲ့ Review၊ Cancellation သို့မဟုတ် Settlement လုပ်ငန်းစဉ်ကို ဖြေရှင်းရပါမယ်။ ဒီ Chat ကနေ သီးခြား Order တစ်ခုရဲ့အခြေအနေကို မစစ်ဆေးနိုင်ပါဘူး။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Rule Description"
    }
  },
  {
    "id": "commission_and_task_levels",
    "priority": 98,
    "patterns": {
      "en": [
        "how are commissions calculated",
        "what commission rate can i receive",
        "what are high commission orders",
        "what is a vip task",
        "why is an order amount higher than my balance",
        "how are task levels assigned"
      ],
      "es": [
        "como se calculan las comisiones",
        "cómo se calculan las comisiones",
        "que porcentaje de comision puedo recibir",
        "qué porcentaje de comisión puedo recibir",
        "que son los pedidos de alta comision"
      ],
      "fr": [
        "comment les commissions sont elles calculees",
        "comment les commissions sont-elles calculées",
        "quel taux de commission",
        "que sont les commandes a commission elevee"
      ],
      "am": [
        "ኮሚሽን እንዴት ይሰላል",
        "ከፍተኛ ኮሚሽን ትዕዛዝ ምንድን ነው",
        "የVIP ተግባር ምንድን ነው",
        "የተግባር ደረጃ እንዴት ይመደባል"
      ],
      "om": [
        "komishiniin akkamitti shallagama",
        "ajaja komishinii ol'aanaa maal",
        "hojii VIP maal",
        "sadarkaan hojii akkamitti kennama"
      ],
      "ar": [
        "كيف يتم حساب العمولات",
        "ما نسبة العمولة",
        "ما هي الطلبات ذات العمولة المرتفعة",
        "ما هي مهمة VIP",
        "كيف يتم تحديد مستويات المهام"
      ]
    },
    "keywords": {
      "en": [
        "commission rate",
        "high commission",
        "vip tasks",
        "task level",
        "30% 50%",
        "current account balance"
      ],
      "es": [
        "tasa de comision",
        "tasa de comisión",
        "alta comision",
        "alta comisión",
        "tareas vip"
      ],
      "fr": [
        "taux de commission",
        "commission elevee",
        "commission élevée",
        "tâches vip"
      ],
      "am": [
        "የኮሚሽን መጠን",
        "ከፍተኛ ኮሚሽን",
        "የVIP ተግባር"
      ],
      "om": [
        "hamma komishinii",
        "komishinii ol'aanaa",
        "hojii VIP"
      ],
      "ar": [
        "نسبة العمولة",
        "عمولة مرتفعة",
        "مهام VIP",
        "مستوى المهمة"
      ]
    },
    "answers": {
      "en": "The job information does not specify task levels or fixed commission rates. It says that you complete platform orders through your work account to help merchants improve product visibility and sales performance, and that store owners pay a commission for completed tasks.",
      "es": "La información del trabajo no especifica niveles de tareas ni tasas fijas de comisión. Indica que completas pedidos de la plataforma desde tu cuenta de trabajo para ayudar a los comerciantes a mejorar la visibilidad de sus productos y sus ventas, y que los propietarios de las tiendas pagan una comisión por las tareas completadas.",
      "fr": "Les informations sur le travail ne précisent ni niveaux de tâches ni taux de commission fixes. Elles indiquent que vous effectuez les commandes de la plateforme depuis votre compte de travail pour aider les commerçants à améliorer la visibilité de leurs produits et leurs ventes, et que les propriétaires de magasins versent une commission pour les tâches terminées.",
      "am": "የሥራው መረጃ የተግባር ደረጃዎችን ወይም ቋሚ የኮሚሽን መጠኖችን አይገልጽም። በሥራ መለያዎ በኩል በመድረኩ ላይ ያሉ ትዕዛዞችን በማጠናቀቅ ነጋዴዎች የምርት ታይነትንና ሽያጭን እንዲያሻሽሉ እንደሚረዱ እና የመደብር ባለቤቶች ለተጠናቀቁ ተግባራት ኮሚሽን እንደሚከፍሉ ይገልጻል።",
      "om": "Odeeffannoon hojii sadarkaa hojii ykn reetii komishinii murtaa’e hin ibsu. Account hojii keessan irraa ajajoota platformii xumuruun daldaltoonni mul’achuu oomishaa fi gurgurtaa akka fooyyessan gargaaruu, akkasumas abbootiin manneen daldalaa hojii xumurameef komishinii kaffaluu akka qaban ibsa.",
      "ar": "لا تحدد معلومات العمل مستويات للمهام أو نسب عمولة ثابتة. وتذكر أنك تنجز طلبات المنصة من خلال حساب العمل لمساعدة التجار على تحسين ظهور منتجاتهم وأداء مبيعاتهم، وأن أصحاب المتاجر يدفعون عمولة مقابل المهام المكتملة.",
      "my": "အလုပ်အချက်အလက်တွင် Task Level သို့မဟုတ် ပုံသေ Commission Rate ကို သတ်မှတ်ဖော်ပြထားခြင်း မရှိပါ။ သင့် Work Account မှတစ်ဆင့် Platform ပေါ်ရှိ Order များကို လုပ်ဆောင်ခြင်းဖြင့် ကုန်သည်များ၏ ထုတ်ကုန်မြင်နိုင်စွမ်းနှင့် အရောင်းစွမ်းဆောင်ရည် တိုးတက်စေရန် ကူညီပေးပြီး ပြီးမြောက်သော Task များအတွက် စတိုးဆိုင်ပိုင်ရှင်များက Commission ပေးကြောင်း ဖော်ပြထားပါသည်။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Participation Agreements and Rules"
    }
  },
  {
    "id": "refund_and_cancellation",
    "priority": 97,
    "patterns": {
      "en": [
        "what is the refund policy",
        "can i cancel an order",
        "how do i cancel a task",
        "can i get my money back",
        "can i get a refund",
        "what happens if i cancel a task",
        "are commissions refundable"
      ],
      "es": [
        "cual es la politica de reembolso",
        "cuál es la política de reembolso",
        "puedo cancelar un pedido",
        "como cancelo una tarea",
        "cómo cancelo una tarea",
        "puedo recuperar mi dinero"
      ],
      "fr": [
        "quelle est la politique de remboursement",
        "puis je annuler une commande",
        "comment annuler une tâche",
        "puis je récupérer mon argent"
      ],
      "am": [
        "የገንዘብ መመለስ ፖሊሲ ምንድን ነው",
        "ትዕዛዝ መሰረዝ እችላለሁ",
        "ተግባር እንዴት እሰርዛለሁ",
        "ገንዘቤን መመለስ እችላለሁ"
      ],
      "om": [
        "imaammanni deebisanii kaffaluu maal",
        "ajaja haquu nan danda'a",
        "hojii akkamitti haqa",
        "maallaqa koo deebifachuu nan danda'a"
      ],
      "ar": [
        "ما سياسة استرداد الأموال",
        "هل يمكنني إلغاء الطلب",
        "كيف ألغي المهمة",
        "هل يمكنني استعادة أموالي",
        "هل يمكن استرداد العمولة"
      ]
    },
    "keywords": {
      "en": [
        "refund policy",
        "cancel order",
        "cancel task",
        "money back",
        "forfeit",
        "cancellation conditions"
      ],
      "es": [
        "politica de reembolso",
        "política de reembolso",
        "cancelar pedido",
        "devolver dinero"
      ],
      "fr": [
        "politique de remboursement",
        "annuler la commande",
        "remboursement",
        "annulation"
      ],
      "am": [
        "ገንዘብ መመለስ",
        "ትዕዛዝ መሰረዝ",
        "ተግባር መሰረዝ"
      ],
      "om": [
        "deebisanii kaffaluu",
        "ajaja haquu",
        "hojii haquu"
      ],
      "ar": [
        "استرداد الأموال",
        "إلغاء الطلب",
        "إلغاء المهمة",
        "شروط الإلغاء"
      ]
    },
    "answers": {
      "en": "If you need to cancel an order or stop a task early, follow the cancellation conditions shown for that order. Some high-commission orders have specific cancellation or modification rules. Our published terms do not promise a universal refund amount or timeframe.",
      "es": "Los Acuerdos de participación publicados indican que la cancelación o retirada anticipada debe seguir los procedimientos aplicables y que los pedidos de alta comisión están sujetos a las condiciones de cancelación y modificación que muestra la plataforma. La Descripción de reglas indica que los pedidos congelados se gestionan mediante procedimientos de revisión, cancelación o liquidación. Las páginas públicas actuales no establecen una garantía general de reembolso, una cantidad fija ni un plazo universal. Consulta las condiciones escritas de la tarea o pedido específico.",
      "fr": "Les Accords de participation publiés indiquent que toute annulation ou tout retrait anticipé doit suivre les procédures applicables et que les commandes à commission élevée sont soumises aux conditions d’annulation et de modification affichées par la plateforme. La Description des règles indique que les commandes gelées sont traitées par des procédures d’examen, d’annulation ou de règlement. Les pages publiques actuelles ne définissent pas de garantie générale de remboursement, de montant fixe ni de délai universel. Consultez les conditions écrites de la tâche ou de la commande concernée.",
      "am": "የታተሙት የተሳትፎ ስምምነቶች ስረዛ ወይም ቀድሞ መውጣት ተፈጻሚ የሆኑ ሂደቶችን መከተል እንዳለበት እና ከፍተኛ ኮሚሽን ትዕዛዞች በመድረኩ የሚታዩ የስረዛ እና የማሻሻያ ሁኔታዎች እንደሚመሩ ይገልጻሉ። የደንብ መግለጫው የታገዱ ትዕዛዞች በግምገማ፣ በስረዛ ወይም በሰፈራ ሂደት እንደሚፈቱ ይጠቅሳል። የአሁኑ ይፋዊ ገጾች የተለየ አጠቃላይ የገንዘብ መመለስ ዋስትና፣ ቋሚ መጠን ወይም ለሁሉም የሚሠራ ጊዜ አያስቀምጡም።",
      "om": "Waliigalleen Hirmaannaa maxxanfame haquun ykn hojii irraa yeroo dura bahuun adeemsa hojii irra jiru hordofuu qaba jedha; ajajoonni komishinii ol’aanaas haal-duree haqaa fi jijjiirama waltajjiin agarsiisu jalatti argamu. Seerri keenya ajajoonni ugguraman adeemsa qorannoo, haqaa ykn settlement tiin akka furaman ibsa. Fuulonni uummataaf banaa ta’an yeroo ammaa wabii deebisanii kaffaluu waliigalaa, hamma murtaa’e ykn yeroo deebisanii kaffaluu waliigalaa hin kaa’an. Haal-duree barreeffamaa hojii ykn ajaja sanaa ilaalaa.",
      "ar": "تذكر اتفاقيات المشاركة المنشورة أن الإلغاء أو الانسحاب المبكر يجب أن يتبع الإجراءات المعمول بها، وأن الطلبات ذات العمولة المرتفعة تخضع لشروط الإلغاء والتعديل التي تعرضها المنصة. وتذكر صفحة وصف القواعد أن الطلبات المجمدة تُعالج من خلال إجراءات المراجعة أو الإلغاء أو التسوية. لا تحدد الصفحات العامة الحالية ضمانًا عامًا مستقلًا لاسترداد الأموال أو مبلغًا ثابتًا أو مدة موحدة للاسترداد. يرجى الرجوع إلى الشروط المكتوبة للمهمة أو الطلب المعني.",
      "my": "Order ကို ပယ်ဖျက်လိုပါက သို့မဟုတ် Task ကို စောစီးစွာ ရပ်ဆိုင်းလိုပါက အဲဒီ Order မှာ ဖော်ပြထားတဲ့ Cancellation စည်းကမ်းချက်တွေကို လိုက်နာပါ။ High-Commission Order အချို့မှာ သီးခြားပယ်ဖျက်ခြင်းနဲ့ ပြင်ဆင်ခြင်းဆိုင်ရာ သတ်မှတ်ချက်တွေ ရှိနိုင်ပါတယ်။ ယေဘုယျ Refund ပမာဏ သို့မဟုတ် အချိန်ကာလတစ်ခုကို ကျွန်ုပ်တို့ရဲ့ ထုတ်ပြန်ထားတဲ့ စည်းကမ်းချက်တွေမှာ အာမခံမထားပါဘူး။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Participation Agreements and Rules"
    }
  },
  {
    "id": "personal_account_status",
    "priority": 96,
    "patterns": {
      "en": [
        "what is my account balance",
        "why is my account restricted",
        "what is my order status",
        "has my payment been received",
        "where is my commission",
        "can you check my account"
      ],
      "es": [
        "cual es el saldo de mi cuenta",
        "cuál es el saldo de mi cuenta",
        "por que mi cuenta esta restringida",
        "por qué mi cuenta está restringida",
        "cual es el estado de mi pedido",
        "puedes revisar mi cuenta"
      ],
      "fr": [
        "quel est le solde de mon compte",
        "pourquoi mon compte est restreint",
        "quel est le statut de ma commande",
        "pouvez vous vérifier mon compte"
      ],
      "am": [
        "የመለያዬ ቀሪ ሂሳብ ስንት ነው",
        "መለያዬ ለምን ተገደበ",
        "የትዕዛዜ ሁኔታ ምንድን ነው",
        "መለያዬን ማየት ትችላላችሁ"
      ],
      "om": [
        "hafeerri account koo meeqa",
        "account koo maaliif daangeffame",
        "haalli ajaja koo maal",
        "account koo ilaaluu dandeessaa"
      ],
      "ar": [
        "ما رصيد حسابي",
        "لماذا تم تقييد حسابي",
        "ما حالة طلبي",
        "هل وصل الدفع",
        "أين عمولتي",
        "هل يمكنك فحص حسابي"
      ]
    },
    "keywords": {
      "en": [
        "my account balance",
        "my order status",
        "my payment status",
        "my commission",
        "check my account",
        "account restricted"
      ],
      "es": [
        "saldo de mi cuenta",
        "estado de mi pedido",
        "estado de pago",
        "mi comision",
        "mi comisión"
      ],
      "fr": [
        "solde de mon compte",
        "statut de ma commande",
        "statut du paiement",
        "ma commission"
      ],
      "am": [
        "የመለያዬ ቀሪ ሂሳብ",
        "የትዕዛዜ ሁኔታ",
        "የክፍያ ሁኔታ"
      ],
      "om": [
        "hafeera account koo",
        "haala ajaja koo",
        "haala kaffaltii koo"
      ],
      "ar": [
        "رصيد حسابي",
        "حالة طلبي",
        "حالة الدفع",
        "عمولتي",
        "حسابي"
      ]
    },
    "answers": {
      "en": "I can explain our general procedures, but I can't access your personal account or transaction records through this chat. Please check your balance, order status and payment details in your account.",
      "es": "Puedo explicar los procedimientos publicados en el sitio, pero este asistente de información no está conectado a las cuentas personales ni a los registros de transacciones. No puede consultar el saldo individual, el estado de un pedido, la recepción de un pago ni el importe de una comisión. Para conocer el procedimiento aplicable, revisa los detalles de la tarea o pedido en tu cuenta y las pautas escritas de la plataforma y participación.",
      "fr": "Je peux expliquer les procédures publiées sur le site, mais cet assistant d’information n’est pas connecté aux comptes personnels des membres ni aux registres de transactions. Il ne peut pas consulter un solde individuel, l’état d’une commande, la réception d’un paiement ou le montant d’une commission. Pour connaître la procédure applicable, consultez les détails de la tâche ou de la commande dans votre compte et les directives écrites de la plateforme et de participation.",
      "am": "በድር ጣቢያው የታተሙ ሂደቶችን ማብራራት እችላለሁ፤ ነገር ግን ይህ የመረጃ ረዳት ከግል የአባላት መለያዎች ወይም የግብይት መዝገቦች ጋር አልተገናኘም። የግለሰብ ቀሪ ሂሳብ፣ የትዕዛዝ ሁኔታ፣ የክፍያ መድረስ ወይም የኮሚሽን መጠን ማየት አይችልም።",
      "om": "Adeemsa marsariitii irratti maxxanfame ibsuu nan danda’a; garuu gargaaraan odeeffannoo kun account dhuunfaa miseensotaa ykn galmee daldalaa waliin hin walqabne. Hafeera dhuunfaa, haala ajajaa, kaffaltiin ga’uu isaa ykn hamma komishinii ilaaluu hin danda’u. Adeemsa hojii irra jiruuf ibsa hojii ykn ajajaa account keessan keessa jiru fi qajeelfama barreeffamaa ilaalaa.",
      "ar": "يمكنني شرح الإجراءات المنشورة على الموقع، لكن مساعد المعلومات هذا غير متصل بحسابات الأعضاء الشخصية أو سجلات المعاملات. لا يستطيع الاطلاع على رصيد فردي أو حالة طلب أو استلام دفعة أو مبلغ عمولة. لمعرفة الإجراء المعمول به، راجع تفاصيل المهمة أو الطلب المعروضة في حسابك والإرشادات المكتوبة للمنصة والمشاركة.",
      "my": "ယေဘုယျလုပ်ငန်းစဉ်တွေကို ရှင်းပြပေးနိုင်ပေမဲ့ ဒီ Chat ကနေ သင့်ကိုယ်ပိုင် Account သို့မဟုတ် Transaction မှတ်တမ်းတွေကို ဝင်ကြည့်လို့ မရပါဘူး။ သင့် Account ထဲမှာ Balance၊ Order Status နဲ့ Payment အသေးစိတ်ကို စစ်ဆေးပါ။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Platform & Participation Guidelines"
    }
  },
  {
    "id": "platform_legitimacy_questions",
    "priority": 97,
    "patterns": {
      "en": [
        "is this a scam",
        "is it a scam",
        "is this fraud",
        "is this a fraud",
        "is this fraudulent",
        "is this a legitimate platform",
        "is this legitimate",
        "is craigslist mall legitimate",
        "is craigslist mall legit",
        "is craigslist mall a scam",
        "is this real",
        "are you a scam",
        "is this a fake platform",
        "is this a scam or fraud",
        "are you affiliated with amazon",
        "are you partnered with amazon",
        "လိမ်လည်မှုလား",
        "လိမ်လည်တာလား",
        "ဒါ လိမ်လည်မှုလား",
        "လိမ်လည်နေတာလား",
        "တကယ်ဟုတ်ရဲ့လား"
      ],
      "es": [
        "es una estafa",
        "esto es una estafa",
        "es fraude",
        "es un fraude",
        "es fraudulento",
        "es legitimo",
        "es legítimo",
        "es craigslist mall legítimo",
        "es esto real",
        "estan asociados con amazon"
      ],
      "fr": [
        "est ce une arnaque",
        "est-ce une arnaque",
        "est ce une fraude",
        "est-ce une fraude",
        "est ce legitime",
        "est-ce légitime",
        "craigslist mall est il legitime",
        "craigslist mall est-il légitime"
      ],
      "am": [
        "ማጭበርበሪያ ነው",
        "ማጭበርበር ነው",
        "እውነተኛ ነው",
        "ከአማዞን ጋር አጋር ናችሁ"
      ],
      "om": [
        "gowwoomsaa dha",
        "gowwoomsaa",
        "dhugaa dha",
        "amazon waliin hidhata qabduu"
      ],
      "ar": [
        "هل هذا احتيال",
        "هل هذا نصب",
        "هل هذا احتيالي",
        "هل المنصة شرعية",
        "هل هذا حقيقي",
        "هل أنتم شركاء أمازون"
      ]
    },
    "keywords": {
      "en": [
        "scam",
        "fraud",
        "fake",
        "legitimate",
        "deceptive",
        "dishonest",
        "affiliated",
        "partnership",
        "လိမ်လည်မှု",
        "လိမ်လည်တာ",
        "လှည့်စားမှု"
      ],
      "es": [
        "estafa",
        "fraude",
        "fraudulento",
        "legitimo",
        "legítimo",
        "afiliado",
        "asociados"
      ],
      "fr": [
        "arnaque",
        "fraude",
        "frauduleux",
        "legitime",
        "légitime",
        "partenaire"
      ],
      "am": [
        "ማጭበርበር",
        "እውነተኛ",
        "አጋር"
      ],
      "om": [
        "gowwoomsaa",
        "dhugaa",
        "hidhata"
      ],
      "ar": [
        "احتيال",
        "نصب",
        "شرعية",
        "احتيالي",
        "شراكة",
        "تابع"
      ]
    },
    "answers": {
      "en": "It's fair to ask. We provide information about our platform, participation guidelines and task process on this website. You can review those details here, and your assigned guide/mentor can explain anything you would like clarified.",
      "es": "Entiendo por qué querrías estar seguro antes de involucrarte. Nuestro sitio web ofrece información sobre la plataforma, sus directrices de participación y cómo funciona el proceso de tareas. Puedes revisar estos detalles aquí, y tu guía/mentor asignado puede explicarte cualquier parte que quieras comprender mejor.",
      "fr": "Je comprends que vous souhaitiez être sûr avant de vous engager. Notre site web présente des informations sur la plateforme, ses règles de participation et le fonctionnement des tâches. Vous pouvez consulter ces détails ici, et votre guide/mentor attitré peut vous expliquer toute partie que vous souhaitez mieux comprendre.",
      "am": "ከመሳተፍዎ በፊት እርግጠኛ መሆን ለምን እንደሚፈልጉ ይገባኛል። ድረ ገጻችን ስለ መድረኩ፣ የተሳትፎ መመሪያዎቹ እና የተግባር ሂደቱ አሠራር መረጃ ያቀርባል። እነዚህን ዝርዝሮች እዚህ ማየት ይችላሉ፤ በተሻለ ሁኔታ ለመረዳት የሚፈልጉትንም ክፍል የተመደበልዎት መመሪያ ሰጪ/አማካሪ ሊያብራራልዎት ይችላል።",
      "om": "Maaliif osoo hin hirmaatin dura mirkanaa'uu akka barbaaddan nan hubadha. Marsariitiin keenya waa’ee waltajjichaa, qajeelfama hirmaannaa fi akkaataa hojiiwwan itti hojjetaman odeeffannoo kenna. Odeeffannoo kana asitti ilaaluu dandeessu; qajeelchaan/mentor isinitti ramadames kutaa caalaatti hubachuu barbaaddan isinitti ibsuu danda’a.",
      "ar": "أتفهم رغبتك في التأكد قبل المشاركة. يقدم موقعنا معلومات عن المنصة وإرشادات المشاركة وكيفية سير المهام. يمكنك مراجعة هذه التفاصيل هنا، ويمكن للمرشد/الموجّه المخصص لك توضيح أي جزء ترغب في فهمه بشكل أفضل.",
      "my": "မေးမြန်းတာကို နားလည်ပါတယ်။ ကျွန်ုပ်တို့ရဲ့ Website မှာ Platform အကြောင်း၊ ပါဝင်ဆောင်ရွက်မှု လမ်းညွှန်ချက်တွေနဲ့ Task လုပ်ငန်းစဉ်ကို ဖော်ပြထားပါတယ်။ ဒီအသေးစိတ်တွေကို ပြန်လည်ကြည့်ရှုနိုင်ပြီး မရှင်းလင်းတဲ့အချက်တွေကို သင့် Guide/Mentor က ရှင်းပြပေးနိုင်ပါတယ်။"
    },
    "link": {
      "href": "index.html#overview",
      "label": "Platform Information"
    }
  },
  {
    "id": "accusations_of_scamming_or_cheating",
    "priority": 104,
    "patterns": {
      "en": [
        "you are a robber",
        "you are robber",
        "you are a thief",
        "you are thieves",
        "you are a scammer",
        "you are scammers",
        "you are a cheater",
        "you are cheating me",
        "you cheated me",
        "you are dishonest",
        "you stole from me",
        "you are stealing from me",
        "you are a fraud",
        "you people are scammers",
        "this platform is full of scammers"
      ],
      "es": [
        "son unos ladrones",
        "eres un ladrón",
        "ustedes son ladrones",
        "son estafadores",
        "eres un estafador",
        "me estás estafando",
        "me has engañado",
        "me están engañando",
        "son unos tramposos"
      ],
      "fr": [
        "vous êtes des voleurs",
        "tu es un voleur",
        "vous êtes des escrocs",
        "vous êtes un escroc",
        "vous m escroquez",
        "vous me trompez",
        "vous êtes des fraudeurs",
        "vous trichez"
      ],
      "am": [
        "እናንተ ሌቦች ናችሁ",
        "ሌባ ነህ",
        "አጭበርባሪዎች ናችሁ",
        "እያጭበረበራችሁኝ ነው",
        "እያታለላችሁኝ ነው"
      ],
      "om": [
        "isin hattuu dha",
        "hattuu dha",
        "gowwoomsitoota dha",
        "na gowwoomsaa jirtu",
        "na sobaa jirtu",
        "na saamtan"
      ],
      "ar": [
        "أنتم لصوص",
        "أنت لص",
        "أنتم محتالون",
        "أنت محتال",
        "أنتم نصابون",
        "أنتم تغشونني",
        "لقد خدعتموني",
        "أنتم تسرقونني"
      ]
    },
    "keywords": {
      "en": [
        "robber",
        "robbers",
        "thief",
        "thieves",
        "scammer",
        "scammers",
        "cheater",
        "cheaters",
        "fraudster"
      ],
      "es": [
        "ladron",
        "ladrones",
        "estafador",
        "estafadores",
        "tramposo",
        "tramposos"
      ],
      "fr": [
        "voleur",
        "voleurs",
        "escroc",
        "escrocs",
        "fraudeur",
        "fraudeurs"
      ],
      "am": [
        "ሌባ",
        "ሌቦች",
        "አጭበርባሪ",
        "አጭበርባሪዎች"
      ],
      "om": [
        "hattuu",
        "gowwoomsitoota",
        "saamtu"
      ],
      "ar": [
        "لص",
        "لصوص",
        "محتال",
        "محتالون",
        "نصاب",
        "نصابون"
      ]
    },
    "answers": {
      "en": "I understand you're upset. Tell me what happened with the order, payment or withdrawal, and I'll direct you to the relevant information. Your assigned guide/mentor can explain the applicable process.",
      "es": "Entiendo que estés molesto y quiero comprender el problema específico que estás planteando. Si se trata de un pedido, un pago o un retiro, explica qué ocurrió y consulta los detalles o el procedimiento publicado correspondiente. Tu guía/mentor asignado puede explicarte el proceso aplicable. Revisa la información cuidadosamente antes de decidir cualquier otra acción.",
      "fr": "Je comprends que vous soyez contrarié et je souhaite comprendre précisément le problème que vous soulevez. S’il concerne une commande, un paiement ou un retrait, veuillez expliquer ce qui s’est passé et consulter les détails ou la procédure publiée correspondante. Votre guide/mentor attitré peut vous expliquer la procédure applicable. Veuillez examiner attentivement les informations avant toute autre décision.",
      "am": "ቅር እንደተሰኙ ይገባኛል፣ ያነሱትን ችግርም በትክክል መረዳት እፈልጋለሁ። ጉዳዩ ከትዕዛዝ፣ ክፍያ ወይም ገንዘብ ማውጣት ጋር የተያያዘ ከሆነ፣ ምን እንደተፈጠረ ይግለጹ እና ተዛማጅ ዝርዝሮችን ወይም የታተመውን ሂደት ይመልከቱ። የተመደበልዎት መመሪያ ሰጪ/አማካሪ ተገቢውን ሂደት ሊያብራራልዎት ይችላል። ሌላ እርምጃ ከመውሰድዎ በፊት መረጃውን በጥንቃቄ ይመልከቱ።",
      "om": "Aarrii’uu keessan nan hubadha; rakkoo addatti kaasaa jirtan sirriitti hubachuu barbaada. Dhimmi kun ajaja, kaffaltii ykn maallaqa baasuu wajjin kan walqabatu yoo ta’e, maal akka ta’e ibsaa; ibsa barbaachisaa ykn adeemsa maxxanfame ilaalaa. Qajeelchaan/mentor isinitti ramadame adeemsa barbaachisaa ta’e isinitti ibsuu danda’a. Tarkaanfii biraa fudhachuu dura odeeffannoo sana of eeggannoodhaan ilaalaa.",
      "ar": "أتفهم أنك منزعج، وأريد فهم المشكلة المحددة التي تشير إليها. إذا كانت تتعلق بطلب أو دفعة أو سحب، فيرجى توضيح ما حدث والرجوع إلى التفاصيل أو الإجراء المنشور ذي الصلة. يمكن للمرشد/الموجّه المخصص لك شرح الإجراء المعمول به. يرجى مراجعة المعلومات بعناية قبل اتخاذ أي خطوة أخرى.",
      "my": "သင်စိတ်မကျေနပ်ဖြစ်နေတာကို နားလည်ပါတယ်။ Order၊ Payment သို့မဟုတ် Withdrawal နဲ့ပတ်သက်ပြီး ဘာဖြစ်ခဲ့တယ်ဆိုတာ ပြောပြပါ။ သက်ဆိုင်ရာ အချက်အလက်နဲ့ လုပ်ငန်းစဉ်ကို ညွှန်ပြပေးပါမယ်။ သင့် Guide/Mentor ကလည်း သက်ဆိုင်ရာလုပ်ထုံးလုပ်နည်းကို ရှင်းပြပေးနိုင်ပါတယ်။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Platform Guidelines"
    }
  },
  {
    "id": "abusive_or_insulting_language",
    "priority": 105,
    "patterns": {
      "en": [
        "fuck you",
        "fuck off",
        "you bitch",
        "you are a bitch",
        "bitch",
        "you asshole",
        "asshole",
        "you idiot",
        "you are an idiot",
        "you are stupid",
        "shut up",
        "go to hell",
        "you are useless",
        "piece of shit",
        "what the fuck",
        "you son of a bitch"
      ],
      "es": [
        "vete al diablo",
        "vete a la mierda",
        "cállate",
        "eres un idiota",
        "eres estúpido",
        "eres una puta",
        "eres un imbécil"
      ],
      "fr": [
        "va te faire voir",
        "ta gueule",
        "ferme ta gueule",
        "tu es idiot",
        "tu es stupide",
        "espèce d imbécile",
        "vous êtes stupide"
      ],
      "am": [
        "ዝም በል",
        "ዝም በይ",
        "ሞኝ",
        "ደደብ",
        "ከዚህ ጥፋ"
      ],
      "om": [
        "callisi",
        "callisaa",
        "gowwaa",
        "doofaa"
      ],
      "ar": [
        "تبًا لك",
        "اخرس",
        "اخرسي",
        "أنت غبي",
        "أنت غبية",
        "اذهب إلى الجحيم",
        "يا حقير",
        "يا كلب"
      ]
    },
    "keywords": {
      "en": [
        "bitch",
        "asshole",
        "idiot",
        "stupid",
        "useless",
        "fuck",
        "shit",
        "bastard"
      ],
      "es": [
        "puta",
        "idiota",
        "estupido",
        "estúpido",
        "imbecil",
        "imbécil"
      ],
      "fr": [
        "idiot",
        "stupide",
        "imbecile",
        "imbécile",
        "connard",
        "merde"
      ],
      "am": [
        "ሞኝ",
        "ደደብ",
        "ዝም"
      ],
      "om": [
        "gowwaa",
        "doofaa"
      ],
      "ar": [
        "غبي",
        "غبية",
        "حقير",
        "كلب",
        "تبًا"
      ]
    },
    "answers": {
      "en": "I'm here to help with your concern. I understand you may be frustrated, but please keep the conversation respectful so we can focus on the issue. Tell me whether this is about an order, payment or withdrawal.",
      "es": "Estoy aquí para ayudarte con tus inquietudes. Entiendo que puedas sentir frustración, pero te pido que mantengamos un trato respetuoso para poder centrarnos en el problema. Indícame si tu consulta se refiere a un pedido, un pago o un retiro, y te dirigiré a la información correspondiente.",
      "fr": "Je suis ici pour vous aider. Je comprends que vous puissiez être frustré, mais je vous prie de garder un ton respectueux afin que nous puissions nous concentrer sur le problème. Indiquez-moi si votre préoccupation concerne une commande, un paiement ou un retrait, et je vous orienterai vers les informations pertinentes.",
      "am": "ጉዳይዎን ለመርዳት እዚህ ነኝ። ቅር ሊሰኙ እንደሚችሉ ይገባኛል፣ ግን ችግሩ ላይ እንድናተኩር እባክዎ ውይይቱን በአክብሮት እንድናደርግ ይጠይቃል። ጉዳይዎ ከትዕዛዝ፣ ክፍያ ወይም ገንዘብ ማውጣት ጋር የተያያዘ መሆኑን ይንገሩኝ፤ ተዛማጅ መረጃውን እመራዎታለሁ።",
      "om": "Dhimma keessan irratti isin gargaaruuf as jira. Aaruu dandeessan nan hubadha; garuu rakkoo irratti xiyyeeffachuuf mariin keenya kabajaan akka ta’u nan gaafadha. Gaaffiin keessan ajaja, kaffaltii ykn maallaqa baasuu wajjin walqabataa ta’uu isaa natti himaa; gara odeeffannoo barbaachisaatti isin nan qajeelcha.",
      "ar": "أنا هنا لمساعدتك بشأن مخاوفك. أتفهم أنك قد تشعر بالإحباط، لكن يرجى الحفاظ على الاحترام في المحادثة حتى نتمكن من التركيز على المشكلة. أخبرني ما إذا كان استفسارك يتعلق بطلب أو دفعة أو سحب، وسأوجهك إلى المعلومات ذات الصلة.",
      "my": "သင့်ပြဿနာကို ကူညီဖြေရှင်းပေးဖို့ ဒီနေရာမှာ ရှိနေပါတယ်။ စိတ်မကျေနပ်တာကို နားလည်ပေမဲ့ အကြောင်းအရာကို ထိရောက်စွာ ဆွေးနွေးနိုင်ဖို့ အပြန်အလှန်လေးစားစွာ ပြောဆိုပေးပါ။ သင့်ကိစ္စက Order၊ Payment ဒါမှမဟုတ် Withdrawal နဲ့ သက်ဆိုင်တာလား ပြောပြပါ။"
    },
    "link": {
      "href": "contact.html",
      "label": "Contact & Support"
    }
  },
  {
    "id": "missing_or_stolen_funds_complaint",
    "priority": 106,
    "patterns": {
      "en": [
        "you stole my money",
        "you stole my funds",
        "my money was stolen",
        "my funds were stolen",
        "you took my money",
        "you took my funds",
        "my money is missing",
        "my funds are missing",
        "my money has disappeared",
        "i have not received my money",
        "i haven't received my money",
        "my funds have not been returned",
        "my money has not been returned",
        "where is my money",
        "where are my funds",
        "my payment is missing",
        "my withdrawal money is missing"
      ],
      "es": [
        "me robaron el dinero",
        "me robaron mis fondos",
        "se llevaron mi dinero",
        "mi dinero ha desaparecido",
        "no he recibido mi dinero",
        "no me han devuelto el dinero",
        "donde esta mi dinero",
        "dónde está mi dinero"
      ],
      "fr": [
        "vous avez volé mon argent",
        "mon argent a été volé",
        "mon argent a disparu",
        "je n ai pas reçu mon argent",
        "je n'ai pas reçu mon argent",
        "mon argent ne m a pas été rendu",
        "où est mon argent",
        "ou est mon argent"
      ],
      "am": [
        "ገንዘቤን ሰረቃችሁ",
        "ገንዘቤ ጠፍቷል",
        "ገንዘቤን አልተቀበልኩም",
        "ገንዘቤ አልተመለሰልኝም",
        "ገንዘቤ የት ነው"
      ],
      "om": [
        "maallaqa koo na irraa hatte",
        "maallaqni koo badeera",
        "maallaqa koo hin arganne",
        "maallaqni koo naaf hin deebine",
        "maallaqni koo eessa jira"
      ],
      "ar": [
        "سرقتم أموالي",
        "سرقتم مالي",
        "أين أموالي",
        "أين مالي",
        "لم أستلم أموالي",
        "لم يصلني مالي",
        "لم يتم إرجاع أموالي",
        "أموالي مفقودة",
        "اختفى مالي"
      ]
    },
    "keywords": {
      "en": [
        "stole my money",
        "stole my funds",
        "money is missing",
        "funds are missing",
        "not received my money",
        "not returned my money",
        "missing payment"
      ],
      "es": [
        "robaron mi dinero",
        "dinero desaparecido",
        "no recibí mi dinero"
      ],
      "fr": [
        "volé mon argent",
        "argent disparu",
        "pas reçu mon argent"
      ],
      "am": [
        "ገንዘቤን ሰረቃችሁ",
        "ገንዘቤ ጠፍቷል",
        "ገንዘቤ አልተመለሰልኝም"
      ],
      "om": [
        "maallaqa koo hatte",
        "maallaqni koo badeera",
        "maallaqa koo hin arganne"
      ],
      "ar": [
        "سرقتم أموالي",
        "مالي مفقود",
        "أموالي مفقودة",
        "لم أستلم أموالي"
      ]
    },
    "answers": {
      "en": "I'm sorry you're having a problem with your funds. Please check your transaction history and withdrawal status, and keep the related records. I can't inspect your account here; your assigned guide/mentor can explain the review process.",
      "es": "Lamento que estés teniendo un problema con tus fondos. Revisa el historial de transacciones y el estado del retiro en tu cuenta, y conserva los comprobantes pertinentes. Tu guía/mentor asignado puede explicarte el procedimiento de revisión o resolución aplicable. No puedo verificar transacciones de cuentas individuales a través de este chat. Revisa cuidadosamente cualquier requisito indicado antes de tomar otras medidas.",
      "fr": "Je suis désolé que vous rencontriez un problème avec vos fonds. Veuillez vérifier l’historique des transactions et le statut du retrait dans votre compte, et conserver les justificatifs pertinents. Votre guide/mentor attitré peut vous expliquer la procédure d’examen ou de résolution applicable. Je ne peux pas vérifier les transactions d’un compte individuel dans cette conversation. Veuillez examiner attentivement toute exigence indiquée avant d’entreprendre d’autres démarches.",
      "am": "በገንዘብዎ ላይ ችግር ማጋጠሙ አሳዝኖኛል። እባክዎ በመለያዎ ውስጥ ያለውን የግብይት ታሪክ እና የማውጣት ሁኔታ ይመልከቱ፤ ተዛማጅ የግብይት ማስረጃዎችንም ያስቀምጡ። የተመደበልዎት መመሪያ ሰጪ/አማካሪ ተገቢውን የግምገማ ወይም የመፍትሄ ሂደት ሊያብራራልዎት ይችላል። በዚህ ውይይት የግል መለያ ግብይቶችን ማረጋገጥ አልችልም። ተጨማሪ እርምጃ ከመውሰድዎ በፊት የተገለጹትን መስፈርቶች በጥንቃቄ ይመልከቱ።",
      "om": "Rakkoon maallaqa keessanii irratti isin mudachuun na gaddisiisa. Maaloo seenaa daldalaa account keessanii fi haala baasii ilaalaa; ragaa daldalaa barbaachisaa ta’es tursiisaa. Qajeelchaan/mentor isinitti ramadame adeemsa qorannoo ykn furmaataa barbaachisaa ta’e isinitti ibsuu danda’a. Chat kana keessatti daldala account dhuunfaa mirkaneessuu hin danda’u. Tarkaanfii dabalataa fudhachuu dura ulaagaalee ibsaman of eeggannoodhaan ilaalaa.",
      "ar": "يؤسفني أنك تواجه مشكلة تتعلق بأموالك. يرجى مراجعة سجل المعاملات وحالة السحب في حسابك، والاحتفاظ بأي سجلات ذات صلة. يمكن للمرشد/الموجّه المخصص لك شرح إجراء المراجعة أو الحل المعمول به. لا يمكنني التحقق من معاملات الحسابات الفردية عبر هذه المحادثة. يرجى مراجعة أي متطلبات مذكورة بعناية قبل اتخاذ أي إجراء آخر.",
      "my": "ငွေကြေးနဲ့ပတ်သက်ပြီး ပြဿနာကြုံနေရတာ စိတ်မကောင်းပါဘူး။ သင့် Transaction History နဲ့ Withdrawal Status ကို စစ်ဆေးပြီး သက်ဆိုင်ရာမှတ်တမ်းတွေကို သိမ်းထားပါ။ ဒီ Chat ကနေ သင့် Account ကို တိုက်ရိုက်မစစ်နိုင်ပါဘူး။ သင့် Guide/Mentor က ပြန်လည်စစ်ဆေးမှုလုပ်ငန်းစဉ်ကို ရှင်းပြပေးနိုင်ပါတယ်။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Platform Operations & Rules"
    }
  },
  {
    "id": "honesty_and_misrepresentation_concerns",
    "priority": 101,
    "patterns": {
      "en": [
        "are you liars",
        "are you a liar",
        "are you lying",
        "are you lying to me",
        "are you telling the truth",
        "are you telling me the truth",
        "why should i believe you",
        "why should i believe this",
        "how can i believe you",
        "you are lying",
        "you're lying",
        "you are not telling the truth",
        "you're not telling the truth",
        "you are deceiving me",
        "are you deceiving me",
        "is this a lie",
        "are these lies",
        "you lied to me",
        "you are dishonest",
        "ဒါက လိမ်တာလား",
        "မင်းတို့ လိမ်နေတာလား",
        "ငါ့ကို လိမ်နေတာလား",
        "အမှန်မပြောဘူး",
        "မင်းတို့ အမှန်ပြောနေတာလား"
      ],
      "es": [
        "son mentirosos",
        "eres un mentiroso",
        "me estas mintiendo",
        "me estás mintiendo",
        "están diciendo la verdad",
        "estas diciendo la verdad",
        "por que deberia creerte",
        "por qué debería creerte",
        "no estas diciendo la verdad",
        "no estás diciendo la verdad",
        "me estas engañando",
        "me estás engañando"
      ],
      "fr": [
        "êtes vous des menteurs",
        "vous êtes des menteurs",
        "tu me mens",
        "vous me mentez",
        "dites vous la vérité",
        "dites-vous la vérité",
        "pourquoi devrais je vous croire",
        "pourquoi devrais-je vous croire",
        "vous ne dites pas la vérité",
        "vous me trompez",
        "est ce un mensonge"
      ],
      "am": [
        "እናንተ ውሸታሞች ናችሁ",
        "እየዋሸኸኝ ነው",
        "እየዋሻችሁኝ ነው",
        "እውነት እየተናገራችሁ ነው",
        "ለምን ላምናችሁ"
      ],
      "om": [
        "isin sobduu dha",
        "na sobaa jirtaa",
        "dhugaa dubbachaa jirtuu",
        "maaliifan isin amana",
        "dhugaa hin dubbattan"
      ],
      "ar": [
        "هل أنتم كاذبون",
        "هل أنت تكذب علي",
        "هل تكذبون علي",
        "هل تقولون الحقيقة",
        "لماذا أصدقكم",
        "أنتم لا تقولون الحقيقة",
        "هل تخدعونني",
        "هل هذا كذب"
      ]
    },
    "keywords": {
      "en": [
        "liar",
        "liars",
        "lying",
        "lie",
        "lies",
        "dishonest",
        "deceiving",
        "deception",
        "truth"
      ],
      "es": [
        "mentiroso",
        "mentirosos",
        "mintiendo",
        "mentira",
        "engañando",
        "verdad"
      ],
      "fr": [
        "menteur",
        "menteurs",
        "mensonge",
        "mentez",
        "trompez",
        "vérité",
        "verite"
      ],
      "am": [
        "ውሸታም",
        "ውሸት",
        "እየዋሸ",
        "እውነት"
      ],
      "om": [
        "sobduu",
        "sobaa",
        "dhugaa",
        "gowwoomsaa"
      ],
      "ar": [
        "كاذب",
        "كاذبون",
        "تكذب",
        "كذب",
        "الحقيقة",
        "تخدعون"
      ]
    },
    "answers": {
      "en": "I want the information we provide to be clear and consistent. Please compare what you've been told with the relevant guidance on our website. If anything doesn't match, ask your assigned guide/mentor to explain the specific point before you decide how to proceed.",
      "es": "Entiendo por qué puedes tener dudas. Queremos que la información que recibas sea clara y coherente con lo publicado en este sitio web. Revisa las directrices pertinentes y compáralas con la información que te hayan proporcionado. Si algo no está claro o parece contradictorio, tu guía/mentor asignado puede explicártelo antes de que decidas cómo proceder.",
      "fr": "Je comprends pourquoi vous pouvez avoir des inquiétudes. Nous souhaitons que les informations que vous recevez soient claires et cohérentes avec celles publiées sur ce site. Veuillez consulter les directives pertinentes et les comparer aux informations qui vous ont été communiquées. Si quelque chose vous semble peu clair ou contradictoire, votre guide/mentor attitré peut vous l’expliquer avant que vous décidiez de la suite.",
      "am": "ለምን ጥያቄዎች እንዳሉዎት ይገባኛል። የሚያገኙት መረጃ ግልጽ እና በዚህ ድረ ገጽ ላይ ከታተመው መረጃ ጋር የሚጣጣም እንዲሆን እንፈልጋለን። እባክዎ ተዛማጅ መመሪያዎችን ይመልከቱ እና ከተሰጠዎት መረጃ ጋር ያነጻጽሩ። ግልጽ ያልሆነ ወይም የማይጣጣም ነገር ካለ፣ እርምጃ ከመወሰንዎ በፊት የተመደበልዎት መመሪያ ሰጪ/አማካሪ ሊያብራራልዎት ይችላል።",
      "om": "Maaliif shakkii qabaachuu akka dandeessan nan hubadha. Odeeffannoon isin argattan ifa ta’ee fi odeeffannoo marsariitii kana irratti maxxanfame waliin akka walsimu barbaanna. Maaloo qajeelfama barbaachisaa ta’e ilaalaa; odeeffannoo isinitti kenname waliin wal bira qabaa. Wanti ifa hin taane ykn wal hin simne yoo jiraate, osoo murtoo hin godhin dura qajeelchaan/mentor isinitti ramadame isinitti ibsuu danda’a.",
      "ar": "أتفهم سبب وجود مخاوف لديك. نريد أن تكون المعلومات التي تصلك واضحة ومتسقة مع ما هو منشور على هذا الموقع. يرجى مراجعة الإرشادات ذات الصلة ومقارنتها بأي معلومات تم تقديمها لك. وإذا بدا أي شيء غير واضح أو غير متسق، فيمكن للمرشد/الموجّه المخصص لك توضيحه قبل أن تقرر كيفية المتابعة.",
      "my": "ကျွန်ုပ်တို့ပေးတဲ့ အချက်အလက်တွေကို ရှင်းလင်းပြီး တစ်သမတ်တည်းဖြစ်စေချင်ပါတယ်။ သင့်ကို ပြောပြထားတဲ့အချက်တွေနဲ့ ကျွန်ုပ်တို့ Website ပေါ်က သက်ဆိုင်ရာလမ်းညွှန်ချက်တွေကို နှိုင်းယှဉ်ကြည့်ပါ။ မကိုက်ညီတာရှိရင် ဆက်မလုပ်ခင် သင့် Guide/Mentor ကို အဲဒီအချက်အတိအကျ ရှင်းပြခိုင်းပါ။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Platform Guidelines"
    }
  },
  {
    "id": "trust_and_confidence_followup",
    "priority": 100,
    "patterns": {
      "en": [
        "is it safe",
        "is this safe",
        "is this really safe",
        "is it really safe",
        "is this website safe",
        "is it safe to use",
        "how can i trust you",
        "how can i trust this",
        "how can i trust this platform",
        "how can i trust craigslist mall",
        "how do i know i can trust you",
        "how do i know i can trust this",
        "how do i know this is safe",
        "can i trust this",
        "can i trust you",
        "can i really trust you",
        "should i trust this",
        "why should i trust you",
        "how can i be sure",
        "is this trustworthy",
        "what makes this trustworthy",
        "ဒါက စိတ်ချရလား",
        "ဒါ စိတ်ချရလား",
        "ဒီဟာ စိတ်ချရလား",
        "ငါဘယ်လို ယုံကြည်ရမလဲ",
        "မင်းကို ဘယ်လို ယုံကြည်ရမလဲ",
        "ဘယ်လို ယုံကြည်ရမလဲ",
        "ငါဘယ်လို ယုံကြည်နိုင်မလဲ",
        "တကယ် စိတ်ချရတာလား",
        "ဘယ်လို ယုံရမလဲ"
      ],
      "es": [
        "es seguro",
        "esto es seguro",
        "es realmente seguro",
        "es segura esta plataforma",
        "es esta plataforma confiable",
        "como puedo confiar en ti",
        "como puedo confiar en esta plataforma",
        "puedo confiar en esto",
        "puedo confiar en craigslist mall",
        "como se que puedo confiar",
        "por que deberia confiar",
        "como puedo estar seguro"
      ],
      "fr": [
        "est ce sûr",
        "est-ce sûr",
        "est ce securise",
        "est-ce sécurisé",
        "est ce vraiment sur",
        "est-ce vraiment sûr",
        "ce site est il sur",
        "ce site est-il sûr",
        "comment puis je vous faire confiance",
        "comment puis-je vous faire confiance",
        "comment faire confiance a cette plateforme",
        "comment faire confiance à cette plateforme",
        "puis je faire confiance a cette plateforme",
        "puis-je faire confiance à cette plateforme",
        "est ce fiable",
        "est-ce fiable"
      ],
      "am": [
        "ይህ ደህንነቱ የተጠበቀ ነው",
        "ይህን ማመን እችላለሁ",
        "እንዴት ልታመናችሁ እችላለሁ",
        "በዚህ መድረክ እንዴት ልተማመን",
        "ይህ በእርግጥ ደህና ነው"
      ],
      "om": [
        "kun nageenya qaba",
        "kana amanachuu nan danda'a",
        "akkamittan isin amanuu danda'a",
        "waltajjii kana akkamittan amana",
        "kun dhugumaan nageenya qaba"
      ],
      "ar": [
        "هل هذا آمن",
        "هل هذا الموقع آمن",
        "هل الاستخدام آمن",
        "كيف يمكنني الوثوق بك",
        "كيف يمكنني الوثوق بهذه المنصة",
        "كيف أعرف أنني أستطيع الوثوق بك",
        "هل يمكنني الوثوق بهذا",
        "لماذا يجب أن أثق بك",
        "كيف أتأكد أن هذا آمن"
      ]
    },
    "keywords": {},
    "answers": {
      "en": "Trust is earned through transparency. You are welcome to independently review our published policies, procedures, and official information right here on this website. For any further questions, your assigned guide/mentor is available to assist you",
      "es": "Es completamente comprensible. Es importante sentirse cómodo con la información antes de tomar una decisión. Tómate tu tiempo para revisar los detalles de la plataforma; tu guía/mentor asignado estará disponible para explicar cualquier punto que no esté claro.",
      "fr": "C’est tout à fait compréhensible. Il est important d’être à l’aise avec les informations avant de prendre une décision. Prenez le temps de consulter les détails de la plateforme ; votre guide/mentor attitré pourra vous expliquer tout point qui n’est pas clair.",
      "am": "ይህ ሙሉ በሙሉ ሊገባ የሚችል ነው። ውሳኔ ከመወሰንዎ በፊት በመረጃው ላይ ምቾት እንዲሰማዎት አስፈላጊ ነው። የመድረኩን ዝርዝሮች ለመመርመር ጊዜዎን ይውሰዱ፤ ግልጽ ያልሆነውን ማንኛውንም ነጥብ የተመደበልዎት መመሪያ ሰጪ/አማካሪ ሊያብራራልዎት ዝግጁ ነው።",
      "om": "Kun guutummaatti hubatamuu danda’a. Murtoo gochuu dura odeeffannoo sana irratti mijataa ta’uun barbaachisaa dha. Odeeffannoo waltajjichaa sakatta’uuf yeroo fudhadhaa; qajeelchaan/mentor isinitti ramadame waan ifa hin taane isinitti ibsuuf ni jira.",
      "ar": "هذا أمر مفهوم تمامًا. من المهم أن تكون مرتاحًا للمعلومات قبل اتخاذ القرار. خذ وقتك لمراجعة تفاصيل المنصة، وسيكون المرشد/الموجّه المخصص لك متاحًا لشرح أي نقطة غير واضحة.",
      "my": "ယုံကြည်မှုဆိုတာ ပွင့်လင်းမြင်သာမှုကနေ တည်ဆောက်ရတာပါ။ ကျွန်ုပ်တို့ ထုတ်ပြန်ထားတဲ့ မူဝါဒတွေ၊ လုပ်ထုံးလုပ်နည်းတွေနဲ့ တရားဝင်အချက်အလက်တွေကို ဒီ Website မှာ ကိုယ်တိုင်လေ့လာနိုင်ပါတယ်။ ထပ်မံမေးမြန်းလိုတာရှိရင် သင့် Guide/Mentor က ကူညီပေးနိုင်ပါတယ်။"
    },
    "link": {
      "href": "index.html#overview",
      "label": "Platform Information"
    }
  },
  {
    "id": "operations_verification",
    "priority": 88,
    "patterns": {
      "en": [
        "how does mall wealth work",
        "how does the platform operate",
        "how do the assigned tasks work",
        "how are orders matched",
        "what is the task process",
        "what are the work procedures",
        "what is the job",
        "what work will i do",
        "do i need to buy or sell products",
        "can i work using my phone or computer",
        "is this a part time job",
        "how much time does the work take"
      ],
      "es": [
        "como funciona mall wealth",
        "cómo funciona mall wealth",
        "como opera la plataforma",
        "cómo opera la plataforma",
        "como funcionan las tareas",
        "cómo funcionan las tareas"
      ,
        "qué trabajo voy a hacer",
        "que trabajo voy a hacer",
        "en qué consiste el trabajo",
        "en que consiste el trabajo"
      ],
      "fr": [
        "comment fonctionne mall wealth",
        "comment fonctionne la plateforme",
        "comment fonctionnent les tâches",
        "comment les commandes sont elles associees"
      ,
        "comment fonctionne le travail",
        "quel travail vais-je faire",
        "en quoi consiste le travail"
      ],
      "am": [
        "mall wealth እንዴት ይሰራል",
        "መድረኩ እንዴት ይሰራል",
        "ተግባሮች እንዴት ይመደባሉ"
      ],
      "om": [
        "mall wealth akkamitti hojjetaa",
        "waltajjiin akkamitti hojjetaa",
        "hojiileen akkamitti kennamu"
      ],
      "ar": [
        "كيف يعمل mall wealth",
        "كيف تعمل المنصة",
        "كيف يتم تعيين المهام",
        "كيف تتم مطابقة الطلبات"
      ,
        "كيف يتم العمل",
        "ما طبيعة العمل",
        "ما المهام التي سأقوم بها"
      ],
      "my": [
        "ဒီအလုပ်က ဘာလုပ်ရတာလဲ",
        "ဘာအလုပ်လုပ်ရမှာလဲ",
        "အလုပ်မှာ ဘာလုပ်ရမှာလဲ",
        "ကုန်ပစ္စည်း ဝယ်ရောင်းလုပ်ရမှာလား",
        "ဖုန်းနဲ့ လုပ်လို့ရလား",
        "ကွန်ပျူတာနဲ့ လုပ်လို့ရလား",
        "အချိန်ပိုင်းအလုပ်လား",
        "အလုပ်လုပ်ဖို့ အချိန်ဘယ်လောက်လိုလဲ"
      ]
    },
    "keywords": {
      "en": [
        "mall wealth",
        "assigned tasks",
        "task process",
        "order matching model",
        "merchant orders"
      ],
      "es": [
        "mall wealth",
        "tareas asignadas",
        "proceso de tareas",
        "modelo de emparejamiento",
        "comisiones"
      ],
      "fr": [
        "mall wealth",
        "tâches attribuées",
        "processus des tâches",
        "mise en correspondance des commandes",
        "commissions"
      ],
      "am": [
        "mall wealth",
        "የተመደቡ ተግባሮች",
        "የትዕዛዝ ማዛመድ",
        "ኮሚሽን"
      ],
      "om": [
        "mall wealth",
        "hojii kenname",
        "ajaja walitti fiduu"
      ],
      "ar": [
        "mall wealth",
        "المهام المعينة",
        "مطابقة الطلبات",
        "نسبة العمولة"
      ]
    },
    "answers": {
      "en": "We mainly help merchants increase the visibility of their products and improve sales performance. You use your work account to complete the tasks shown on the platform, helping improve product visibility, sales conversion and quality. The work description says you do not need to buy or sell products; you complete the tasks by clicking the orders shown on the platform. Store owners are stated to pay a commission for completed tasks. The work can be done online using a phone or computer and is described as part-time, with a relatively small time commitment.",
      "es": "Ayudamos principalmente a los comerciantes a aumentar la visibilidad de sus productos y mejorar el rendimiento de sus ventas. Utilizas tu cuenta de trabajo para completar las tareas que aparecen en la plataforma y ayudar a mejorar la visibilidad de los productos, la conversión de ventas y la calidad. La descripción del trabajo indica que no necesitas comprar ni vender productos; completas las tareas haciendo clic en los pedidos que aparecen en la plataforma. Se indica que los propietarios de las tiendas pagan una comisión por las tareas completadas. El trabajo puede realizarse en línea desde un teléfono o una computadora y se describe como de tiempo parcial, con una dedicación relativamente reducida.",
      "fr": "Nous aidons principalement les commerçants à accroître la visibilité de leurs produits et à améliorer leurs ventes. Vous utilisez votre compte de travail pour effectuer les tâches affichées sur la plateforme, afin d’améliorer la visibilité des produits, la conversion des ventes et leur qualité. La description du travail précise qu’il n’est pas nécessaire d’acheter ou de vendre des produits ; les tâches sont effectuées en cliquant sur les commandes affichées sur la plateforme. Il est indiqué que les propriétaires de magasins versent une commission pour les tâches terminées. Ce travail peut être effectué en ligne avec un téléphone ou un ordinateur et est présenté comme un emploi à temps partiel demandant relativement peu de temps.",
      "am": "በዋናነት ነጋዴዎች የምርቶቻቸውን ታይነት እንዲጨምሩ እና የሽያጭ አፈጻጸማቸውን እንዲያሻሽሉ እንረዳለን። በመድረኩ ላይ የሚታዩትን ተግባራት ለማጠናቀቅ የሥራ መለያዎን ይጠቀማሉ፤ ዓላማውም የምርት ታይነትን፣ የሽያጭ ልወጣን እና ጥራትን ማሻሻል ነው። በተሰጠው የሥራ መግለጫ መሠረት ምርቶችን መግዛት ወይም መሸጥ አያስፈልግም፤ በመድረኩ ላይ የሚታዩትን ትዕዛዞች በመጫን ተግባሮቹን ያከናውናሉ። ተግባሮች ሲጠናቀቁ የመደብር ባለቤቶች ኮሚሽን እንደሚከፍሉ ተገልጿል። ሥራውን በስልክ ወይም በኮምፒውተር በኦንላይን ማከናወን ይቻላል፤ የትርፍ ጊዜ ሥራ ሲሆን አነስተኛ ጊዜ እንደሚፈልግ ተገልጿል።",
      "om": "Daldaltoonni oomisha isaanii caalaatti akka mul’atan fi gurgurtaan isaanii akka fooyya’u gargaaruun hojii keenya isa guddaa dha. Hojiiwwan platformii irratti mul’atan xumuruuf account hojii keessanii fayyadamtuu; kunis mul’achuu oomishaa, jijjiirama gurgurtaa fi qulqullina fooyyessuuf yaadame. Ibsi hojii kenname akka jedhu, oomisha bituun ykn gurguruun hin barbaachisu; ajajoota platformii irratti mul’atan cuqaasuun hojiiwwan xumurtu. Abbootiin manneen daldalaa hojii xumurameef komishinii akka kaffalan ibsameera. Hojii kana bilbila ykn kompiitara irratti online hojjechuun ni danda’ama; hojii yeroo muraasaa fi yeroo xiqqoo gaafatu jedhamee ibsameera.",
      "ar": "نساعد التجار بشكل أساسي على زيادة ظهور منتجاتهم وتحسين أداء مبيعاتهم. تستخدم حساب العمل الخاص بك لإكمال المهام المعروضة على المنصة، بهدف تحسين ظهور المنتجات وتحويل المبيعات وجودتها. يوضح وصف العمل أنك لست بحاجة إلى شراء المنتجات أو بيعها؛ بل تنجز المهام بالنقر على الطلبات المعروضة على المنصة. ويذكر الوصف أن أصحاب المتاجر يدفعون عمولة مقابل المهام المكتملة. يمكن أداء العمل عبر الإنترنت باستخدام هاتف أو كمبيوتر، وقد وُصف بأنه عمل بدوام جزئي لا يتطلب وقتًا كبيرًا.",
      "my": "ကျွန်ုပ်တို့သည် ကုန်သည်များ၏ ထုတ်ကုန်များကို ပိုမိုမြင်သာစေရန်နှင့် အရောင်းစွမ်းဆောင်ရည် တိုးတက်စေရန် အဓိက ကူညီပေးပါသည်။ Platform ပေါ်တွင် ပြသထားသော Task များကို သင့် Work Account မှတစ်ဆင့် လုပ်ဆောင်ပြီး ထုတ်ကုန်မြင်နိုင်စွမ်း၊ အရောင်းပြောင်းလဲနှုန်းနှင့် အရည်အသွေး တိုးတက်စေရန် ရည်ရွယ်ပါသည်။ ပေးထားသော အလုပ်ဖော်ပြချက်အရ ကုန်ပစ္စည်း ဝယ်ယူခြင်း သို့မဟုတ် ရောင်းချခြင်း မလိုအပ်ဘဲ Platform ပေါ်ရှိ Order များကို နှိပ်၍ Task များကို လုပ်ဆောင်ရပါသည်။ Task ပြီးဆုံးပါက စတိုးဆိုင်ပိုင်ရှင်များက Commission ပေးကြောင်း ဖော်ပြထားပါသည်။ ဖုန်း သို့မဟုတ် ကွန်ပျူတာဖြင့် Online မှ လုပ်ဆောင်နိုင်ပြီး အချိန်ပိုင်းအလုပ်ဖြစ်ကာ အချိန်များစွာ ပေးရန်မလိုကြောင်း ဖော်ပြထားပါသည်။"
    },
    "link": {
      "href": "index.html#guides",
      "label": "Platform information"
    }
  },
  {
    "id": "platform_overview",
    "priority": 85,
    "patterns": {
      "en": [
        "what is craigslist mall",
        "what is this website",
        "what is this platform",
        "tell me about this website",
        "about craigslist mall",
        "what does this website do",
        "what is the purpose of this site"
      ],
      "es": [
        "que es craigslist mall",
        "qué es craigslist mall",
        "que es este sitio web",
        "qué es esta plataforma",
        "informacion sobre el sitio",
        "información sobre el sitio"
      ],
      "fr": [
        "qu est ce que craigslist mall",
        "qu'est ce que craigslist mall",
        "qu'est-ce que ce site",
        "qu'est ce que cette plateforme",
        "a propos du site",
        "à propos du site"
      ],
      "am": [
        "craigslist mall ምንድን ነው",
        "ይህ ድር ጣቢያ ምንድን ነው",
        "ስለ መድረኩ ንገረኝ"
      ],
      "om": [
        "craigslist mall maal dha",
        "marsariitiin kun maal",
        "waltajjiin kun maal",
        "waa'ee marsariitichaa"
      ],
      "ar": [
        "ما هو craigslist mall",
        "ما هو هذا الموقع",
        "ما هي هذه المنصة",
        "أخبرني عن الموقع",
        "ما الغرض من الموقع"
      ]
    },
    "keywords": {
      "en": [
        "about this website",
        "platform overview",
        "information centre",
        "information center",
        "independent reference platform"
      ],
      "es": [
        "acerca del sitio",
        "centro de informacion",
        "centro de información",
        "plataforma de referencia"
      ],
      "fr": [
        "presentation du site",
        "présentation du site",
        "centre d information",
        "centre d’information"
      ],
      "am": [
        "ስለ ድር ጣቢያ",
        "የመረጃ ማዕከል"
      ],
      "om": [
        "giddugala odeeffannoo",
        "marsariitii odeeffannoo"
      ],
      "ar": [
        "مركز المعلومات",
        "موقع معلومات",
        "منصة مرجعية"
      ]
    },
    "answers": {
      "en": "We provide platform information, marketplace references and guidance for members participating in our task process. Our task model connects third-party merchant orders with eligible members who complete assigned store-related tasks. Merchants determine the tasks, and our system may randomly assign certain orders known as Lucky Orders.\n\nEach task may have different requirements, order amounts and commission rates.",
      "es": "Ofrecemos información sobre la plataforma, referencias de marketplaces y orientación para los miembros que participan en nuestro proceso de tareas. Nuestro modelo de tareas conecta los pedidos de comerciantes externos con miembros elegibles que completan tareas asignadas relacionadas con tiendas. Los comerciantes determinan las tareas y nuestro sistema puede asignar aleatoriamente ciertos pedidos conocidos como Lucky Orders.\n\nCada tarea puede tener requisitos, importes de pedido y tasas de comisión diferentes.",
      "fr": "Nous fournissons des informations sur la plateforme, des références aux marketplaces et des conseils aux membres qui participent à notre processus de tâches. Notre modèle de tâches met en relation les commandes de commerçants tiers avec des membres éligibles qui effectuent les tâches attribuées liées aux boutiques. Les commerçants déterminent les tâches, et notre système peut attribuer aléatoirement certaines commandes appelées Lucky Orders.\n\nChaque tâche peut avoir des exigences, des montants de commande et des taux de commission différents.",
      "am": "ለተግባር ሂደታችን ለሚሳተፉ አባላት የመድረክ መረጃ፣ የገበያ መድረኮች ማጣቀሻዎች እና መመሪያዎችን እናቀርባለን። የተግባር ሞዴላችን ከሶስተኛ ወገን ነጋዴዎች የሚመጡ ትዕዛዞችን የተመደቡ ከመደብር ጋር የተያያዙ ተግባራትን ከሚያጠናቅቁ ብቁ አባላት ጋር ያገናኛል። ተግባራቱን ነጋዴዎች ይወስናሉ፣ እና ስርዓታችን Lucky Orders ተብለው የሚታወቁ አንዳንድ ትዕዛዞችን በዘፈቀደ ሊመድብ ይችላል።\n\nእያንዳንዱ ተግባር የተለያዩ መስፈርቶች፣ የትዕዛዝ መጠኖች እና የኮሚሽን መጠኖች ሊኖሩት ይችላሉ။",
      "om": "Miseensota adeemsa hojii keenya keessatti hirmaataniif odeeffannoo platformii, wabii marketplace fi qajeelfama ni kennina. Moodeliin hojii keenyaa ajaja daldaltoota qaama sadaffaa irraa dhufu, miseensota ulaagaa guutanii hojiiwwan mana daldalaa wajjin walqabatan xumuran waliin wal qunnamsiisa. Daldaltoonni hojiiwwan murteessu; sirni keenya ajajoota tokko tokko kan Lucky Orders jedhaman tasaan ramaduu danda’a.\n\nHojii tokkoon tokkoon isaa ulaagaalee, hamma ajajaa fi reetii komishinii adda addaa qabaachuu danda’a.",
      "ar": "نقدم معلومات عن المنصة ومراجع للأسواق وإرشادات للأعضاء المشاركين في عملية المهام لدينا. يربط نموذج المهام لدينا طلبات التجار الخارجيين بالأعضاء المؤهلين الذين ينجزون مهامًا محددة مرتبطة بالمتاجر. يحدد التجار المهام، وقد يعيّن نظامنا عشوائيًا بعض الطلبات المعروفة باسم Lucky Orders.\n\nقد تختلف متطلبات كل مهمة ومبالغ الطلبات ومعدلات العمولة.",
      "my": "ကျွန်ုပ်တို့သည် Task လုပ်ငန်းစဉ်တွင် ပါဝင်သော Member များအတွက် Platform အချက်အလက်၊ Marketplace ဆိုင်ရာ ရည်ညွှန်းချက်များနှင့် လမ်းညွှန်ချက်များကို ပေးပါသည်။ ကျွန်ုပ်တို့၏ Task Model သည် ပြင်ပကုန်သည်များ၏ Order များကို သတ်မှတ်ပေးထားသော Store ဆိုင်ရာ Task များကို ပြီးမြောက်စေသော အရည်အချင်းပြည့်မီသည့် Member များနှင့် ချိတ်ဆက်ပေးပါသည်။ Task များကို ကုန်သည်များက သတ်မှတ်ပြီး Lucky Order ဟုခေါ်သော Order အချို့ကို ကျွန်ုပ်တို့၏ System က ကျပန်းသတ်မှတ်ပေးနိုင်ပါသည်။\n\nTask တစ်ခုချင်းစီတွင် လိုအပ်ချက်များ၊ Order ပမာဏများနှင့် Commission Rate များ ကွဲပြားနိုင်ပါသည်။"
    }
  },
  {
    "id": "marketplaces",
    "priority": 82,
    "patterns": {
      "en": [
        "which marketplaces are listed",
        "where are the marketplace links",
        "does craigslist mall own amazon",
        "is this affiliated with amazon",
        "are you partnered with amazon",
        "how do i visit amazon",
        "where can i find aliexpress",
        "where can i find shein"
      ],
      "es": [
        "que mercados aparecen",
        "qué mercados aparecen",
        "donde estan los enlaces",
        "dónde están los enlaces",
        "estan asociados con amazon",
        "están asociados con amazon",
        "como visitar amazon",
        "cómo visitar amazon"
      ],
      "fr": [
        "quelles marketplaces sont presentes",
        "quelles marketplaces sont présentes",
        "ou sont les liens",
        "où sont les liens",
        "êtes vous partenaire d amazon",
        "etes vous partenaire d amazon"
      ],
      "am": [
        "የገበያ አገናኞች የት ናቸው",
        "ከአማዞን ጋር አጋር ናችሁ",
        "የገበያ መድረኮች ምን ናቸው"
      ],
      "om": [
        "links gabaa eessa jiru",
        "amazon waliin hidhata qabduu",
        "gabaan kamtu tarreeffame"
      ],
      "ar": [
        "ما هي الأسواق المدرجة",
        "أين روابط الأسواق",
        "هل أنتم شركاء أمازون",
        "هل الموقع تابع لأمازون",
        "كيف أزور أمازون"
      ]
    },
    "keywords": {
      "en": [
        "amazon",
        "mercadolibre",
        "aliexpress",
        "shein",
        "marketplace",
        "marketplaces",
        "marketplace links"
      ],
      "es": [
        "amazon",
        "mercadolibre",
        "aliexpress",
        "shein",
        "mercado",
        "mercados"
      ],
      "fr": [
        "amazon",
        "mercadolibre",
        "aliexpress",
        "shein",
        "marketplace",
        "marché"
      ],
      "am": [
        "amazon",
        "aliexpress",
        "shein",
        "ገበያ"
      ],
      "om": [
        "amazon",
        "aliexpress",
        "shein",
        "gabaa"
      ],
      "ar": [
        "أمازون",
        "امازون",
        "علي إكسبريس",
        "شي إن",
        "السوق",
        "الأسواق"
      ]
    },
    "answers": {
      "en": "Our Marketplace section currently lists Amazon, MercadoLibre, AliExpress and SHEIN. Their names and logos belong to their respective owners and are shown for identification only; this does not mean we're affiliated with or endorsed by them. Our MercadoLibre card currently opens a Wikipedia information page, not the official shopping site.",
      "es": "La sección de mercados incluye actualmente Amazon, MercadoLibre, AliExpress y SHEIN. Indicamos que los nombres y logotipos pertenecen a sus respectivos propietarios y se muestran solo con fines de identificación; no se implica afiliación ni respaldo. Ten en cuenta que el enlace actual de MercadoLibre abre una página informativa de Wikipedia, no una tienda oficial de MercadoLibre.",
      "fr": "La section Marketplaces répertorie actuellement Amazon, MercadoLibre, AliExpress et SHEIN. Le site précise que les noms et logos appartiennent à leurs propriétaires respectifs et sont affichés uniquement à des fins d’identification ; aucune affiliation ni approbation n’est impliquée. À noter : le lien MercadoLibre actuel ouvre une page d’information Wikipédia, et non une boutique officielle MercadoLibre.",
      "am": "የገበያ ክፍሉ በአሁኑ ጊዜ Amazon፣ MercadoLibre፣ AliExpress እና SHEIN ይዘረዝራል። ድር ጣቢያው ስሞችና አርማዎች የየባለቤቶቻቸው እንደሆኑና ለመለየት ብቻ እንደሚታዩ ይገልጻል፤ ትብብር ወይም ድጋፍ እንዳለ አያመለክትም። የአሁኑ MercadoLibre አገናኝ ግን ወደ Wikipedia መረጃ ገጽ ይከፍታል፤ ኦፊሴላዊ የግዢ ገጽ አይደለም።",
      "om": "Kutaan Marketplace yeroo ammaa Amazon, MercadoLibre, AliExpress fi SHEIN tarreessa. Marsariitiin maqaanii fi loogoon isaanii kan abbootii qabeenyaa isaanii ta’uu fi adda baasuuf qofa akka agarsiifamu ibsa; walitti dhufeenya ykn deeggarsa hin mirkaneessu. Hubadhaa: linkiin MercadoLibre yeroo ammaa gara fuula odeeffannoo Wikipedia bana; marsariitii bittaa MercadoLibre idilee miti.",
      "ar": "يعرض قسم الأسواق حاليًا Amazon وMercadoLibre وAliExpress وSHEIN. يوضح الموقع أن أسماء الأسواق وشعاراتها ملك لأصحابها وتُعرض لأغراض التعريف فقط؛ ولا يعني ذلك وجود ارتباط أو تأييد. ملاحظة: يفتح رابط MercadoLibre الحالي صفحة معلومات في ويكيبيديا، وليس متجر MercadoLibre الرسمي.",
      "my": "ကျွန်ုပ်တို့ရဲ့ Marketplace အပိုင်းမှာ Amazon၊ MercadoLibre၊ AliExpress နဲ့ SHEIN တို့ကို ဖော်ပြထားပါတယ်။ အမည်နဲ့ Logo တွေဟာ သက်ဆိုင်ရာပိုင်ရှင်တွေရဲ့ ပိုင်ဆိုင်မှုဖြစ်ပြီး ခွဲခြားသိရှိရန်သာ ဖော်ပြထားတာပါ။ ပူးပေါင်းမှု သို့မဟုတ် ထောက်ခံမှုကို မဆိုလိုပါဘူး။ MercadoLibre Card က လက်ရှိမှာ တရားဝင် Shopping Website မဟုတ်ဘဲ Wikipedia ကို ဖွင့်ပေးပါတယ်။"
    },
    "link": {
      "href": "index.html#marketplace-references",
      "label": "Marketplace references"
    }
  },
  {
    "id": "getting_started",
    "priority": 78,
    "patterns": {
      "en": [
        "how do i get started",
        "how can i use this website",
        "where should i start",
        "how do i change language",
        "how can i find information",
        "how do i navigate the website"
      ],
      "es": [
        "como empiezo",
        "cómo empiezo",
        "como uso este sitio",
        "cómo uso este sitio",
        "donde empiezo",
        "dónde empiezo",
        "como cambio el idioma"
      ],
      "fr": [
        "comment commencer",
        "comment utiliser ce site",
        "par ou commencer",
        "par où commencer",
        "comment changer la langue",
        "comment trouver les informations"
      ],
      "am": [
        "እንዴት መጀመር እችላለሁ",
        "ድር ጣቢያውን እንዴት እጠቀማለሁ",
        "ቋንቋ እንዴት እቀይራለሁ"
      ],
      "om": [
        "akkamitti jalqaba",
        "marsariitii kana akkamitti fayyadama",
        "afaan akkamitti jijjiira"
      ],
      "ar": [
        "كيف أبدأ",
        "كيف أستخدم هذا الموقع",
        "من أين أبدأ",
        "كيف أغير اللغة",
        "كيف أجد المعلومات"
      ]
    },
    "keywords": {
      "en": [
        "getting started",
        "onboarding",
        "navigation",
        "language selector",
        "change language",
        "information section"
      ],
      "es": [
        "empezar",
        "guia",
        "guía",
        "navegacion",
        "navegación",
        "idioma"
      ],
      "fr": [
        "commencer",
        "guide",
        "navigation",
        "langue",
        "changer la langue"
      ],
      "am": [
        "መጀመር",
        "መመሪያ",
        "ቋንቋ",
        "አሰሳ"
      ],
      "om": [
        "jalqaba",
        "qajeelfama",
        "afaan",
        "navigation"
      ],
      "ar": [
        "البدء",
        "دليل",
        "التنقل",
        "اللغة",
        "تغيير اللغة"
      ]
    },
    "answers": {
      "en": "To find what you need, use the main navigation or the Information Centre topics on our homepage. Each topic opens its own guidance. Use the language selector in the header to change the display language.",
      "es": "Comienza con el menú principal o los temas del Centro de información en la página de inicio. Cada tema abre su propia explicación y guía. Usa el selector de idioma con el icono del globo en el encabezado para cambiar el idioma.",
      "fr": "Commencez par le menu principal ou les rubriques du Centre d’information sur la page d’accueil. Chaque rubrique ouvre ses propres explications et consignes. Utilisez le sélecteur de langue avec l’icône de globe dans l’en-tête pour changer la langue.",
      "am": "በመነሻ ገጽ ላይ ካለው ዋና ምናሌ ወይም የመረጃ ማዕከል ርዕሶች ይጀምሩ። እያንዳንዱ ርዕስ የራሱን ማብራሪያ እና መመሪያ ይከፍታል። ቋንቋ ለመቀየር በራስጌው ያለውን የግሎብ አዶ ይጠቀሙ።",
      "om": "Fuula jalqabaa irratti navigation guddaa ykn mata-dureewwan Giddugala Odeeffannoo irraa jalqabaa. Mata-dureen hundi ibsa fi qajeelfama mataa isaa qaba. Afaan jijjiiruuf mallattoo addunyaa kan mataa fuulaa irratti argamu fayyadamaa.",
      "ar": "ابدأ من قائمة التنقل الرئيسية أو موضوعات مركز المعلومات في الصفحة الرئيسية. يفتح كل موضوع شرحًا وإرشادات خاصة به. استخدم محدد اللغة ذي رمز الكرة الأرضية في رأس الصفحة لتغيير لغة العرض.",
      "my": "လိုအပ်တဲ့အချက်အလက်ကို ရှာဖို့ Homepage ရဲ့ Main Navigation သို့မဟုတ် Information Centre ခေါင်းစဉ်တွေကို အသုံးပြုပါ။ ခေါင်းစဉ်တစ်ခုစီမှာ သီးခြားလမ်းညွှန်ချက်တွေ ရှိပါတယ်။ ဘာသာစကားပြောင်းဖို့ Header ပေါ်က Language Selector ကို အသုံးပြုပါ။"
    },
    "link": {
      "href": "index.html#overview",
      "label": "Information Centre"
    }
  },
  {
    "id": "rules",
    "priority": 76,
    "patterns": {
      "en": [
        "where can i read the rules",
        "what are the website rules",
        "where are the terms and conditions",
        "what are my responsibilities",
        "what is the privacy policy"
      ],
      "es": [
        "donde puedo leer las normas",
        "dónde puedo leer las normas",
        "cuales son las reglas",
        "cuáles son las reglas",
        "donde estan los terminos",
        "dónde están los términos"
      ],
      "fr": [
        "ou lire les regles",
        "où lire les règles",
        "quelles sont les conditions",
        "ou sont les conditions",
        "où sont les conditions"
      ],
      "am": [
        "ደንቦቹን የት ማንበብ እችላለሁ",
        "የድር ጣቢያ ሕጎች ምንድን ናቸው",
        "የግላዊነት ፖሊሲ"
      ],
      "om": [
        "seera eessa dubbisuu danda",
        "shuruutni maal",
        "imaammata iccitii"
      ],
      "ar": [
        "أين أقرأ القواعد",
        "ما هي قواعد الموقع",
        "أين الشروط والأحكام",
        "ما مسؤولياتي",
        "ما سياسة الخصوصية"
      ]
    },
    "keywords": {
      "en": [
        "terms",
        "conditions",
        "rules",
        "agreement",
        "policy",
        "responsibilities"
      ],
      "es": [
        "terminos",
        "términos",
        "condiciones",
        "normas",
        "reglas",
        "politica",
        "política"
      ],
      "fr": [
        "conditions",
        "regles",
        "règles",
        "accord",
        "politique"
      ],
      "am": [
        "ደንብ",
        "ውሎች",
        "ፖሊሲ",
        "ኃላፊነት"
      ],
      "om": [
        "seera",
        "haal-duree",
        "waliigaltee",
        "imaammata"
      ],
      "ar": [
        "الشروط",
        "الأحكام",
        "القواعد",
        "السياسة",
        "المسؤوليات"
      ]
    },
    "answers": {
      "en": "Our Terms & Conditions explain website use, user responsibilities and participation guidelines. The page currently shows “Last Updated: March 2022.” Please review the wording on the page before relying on a particular term.",
      "es": "La página de Términos y condiciones describe el uso del sitio, las responsabilidades de los usuarios, las pautas de la plataforma y participación, y la conducta relacionada con la privacidad. Actualmente muestra “Última actualización: marzo de 2022”; consulta la página para verificar la versión publicada.",
      "fr": "La page Conditions générales décrit l’utilisation du site, les responsabilités des utilisateurs, les consignes de la plateforme et de participation ainsi que les règles de confidentialité. Elle affiche actuellement « Dernière mise à jour : mars 2022 » ; vérifiez la version publiée sur la page.",
      "am": "የውሎች እና ሁኔታዎች ገጽ የድር ጣቢያ አጠቃቀምን፣ የተጠቃሚ ኃላፊነቶችን፣ የመድረክ እና የተሳትፎ መመሪያዎችን ያብራራል። ገጹ በአሁኑ ጊዜ “Last Updated: March 2022” ይላል፤ ስለዚህ በሚታየው ስሪት ላይ ያለውን ቀን ይመልከቱ።",
      "om": "Fuulli Shuruutaa fi Haal-duree itti fayyadama marsariitii, itti gaafatamummaa fayyadamtootaa, qajeelfama waltajjii fi hirmaannaa ibsa. Fuulli kun yeroo ammaa “Last Updated: March 2022” jedha; kanaaf odeeffannoo irratti hirkachuu dura fuula ofii isaa ilaalaa.",
      "ar": "توضح صفحة الشروط والأحكام استخدام الموقع ومسؤوليات المستخدمين وإرشادات المنصة والمشاركة والسلوك المتعلق بالخصوصية. تعرض الصفحة حاليًا عبارة «آخر تحديث: مارس 2022»، لذا تحقق من النسخة المنشورة على الصفحة قبل الاعتماد على أي شرط مهم.",
      "my": "ကျွန်ုပ်တို့ရဲ့ Terms & Conditions မှာ Website အသုံးပြုမှု၊ အသုံးပြုသူတာဝန်နဲ့ ပါဝင်ဆောင်ရွက်မှုလမ်းညွှန်ချက်တွေကို ဖော်ပြထားပါတယ်။ စာမျက်နှာမှာ “Last Updated: March 2022” လို့ ပြထားတာကြောင့် စည်းကမ်းတစ်ခုကို အားကိုးမလုပ်ဆောင်မီ အဲဒီစာမျက်နှာမှာ စာသားအပြည့်အစုံကို စစ်ဆေးပါ။"
    },
    "link": {
      "href": "terms.html",
      "label": "Terms & Conditions"
    }
  },
  {
    "id": "privacy",
    "priority": 75,
    "patterns": {
      "en": [
        "how is my information used",
        "what information do you collect",
        "how do you protect my data",
        "where can i read privacy policy",
        "do you store chat messages"
      ],
      "es": [
        "como se usa mi informacion",
        "cómo se usa mi información",
        "que informacion recopilan",
        "qué información recopilan",
        "como protegen mis datos"
      ],
      "fr": [
        "comment mes informations sont elles utilisees",
        "comment mes informations sont-elles utilisées",
        "quelles informations collectez vous",
        "comment protégez vous mes données"
      ],
      "am": [
        "መረጃዬ እንዴት ይጠቀማል",
        "ምን መረጃ ትሰበስባላችሁ",
        "የግል መረጃዬን እንዴት ትጠብቃላችሁ"
      ],
      "om": [
        "odeeffannoon koo akkamitti fayyada",
        "odeeffannoo akkamii walitti qabdu",
        "odeeffannoo koo akkamitti eegdu"
      ],
      "ar": [
        "كيف تستخدمون معلوماتي",
        "ما المعلومات التي تجمعونها",
        "كيف تحمون بياناتي",
        "هل تحفظون رسائل المحادثة"
      ]
    },
    "keywords": {
      "en": [
        "privacy",
        "personal data",
        "information collection",
        "data protection",
        "chat messages"
      ],
      "es": [
        "privacidad",
        "datos personales",
        "proteccion de datos",
        "protección de datos"
      ],
      "fr": [
        "confidentialite",
        "confidentialité",
        "donnees personnelles",
        "données personnelles"
      ],
      "am": [
        "ግላዊነት",
        "የግል መረጃ",
        "የመረጃ ጥበቃ"
      ],
      "om": [
        "iccitii",
        "odeeffannoo dhuunfaa",
        "eegumsa odeeffannoo"
      ],
      "ar": [
        "الخصوصية",
        "البيانات الشخصية",
        "حماية البيانات"
      ]
    },
    "answers": {
      "en": "Our Privacy Policy explains how information submitted to our website and basic technical data may be used and protected. This support chat itself does not send messages to a server or save them in browser storage; messages clear when you close the chat or refresh the page.",
      "es": "La Política de privacidad del sitio indica que la información proporcionada por los usuarios y cierta información técnica básica pueden recopilarse, utilizarse, compartirse y protegerse según se describe en esa página. Este widget no envía los mensajes a un servidor ni los guarda en el almacenamiento del navegador; se eliminan al cerrar el chat o actualizar la página.",
      "fr": "La politique de confidentialité du site indique que les informations fournies par les utilisateurs et certaines données techniques de base peuvent être collectées, utilisées, partagées et protégées comme décrit sur cette page. Ce widget n’envoie pas les messages à un serveur et ne les enregistre pas dans le stockage du navigateur ; ils sont effacés à la fermeture du chat ou à l’actualisation de la page.",
      "am": "የድር ጣቢያው የግላዊነት ፖሊሲ በተጠቃሚዎች የሚሰጥ መረጃ እና መሠረታዊ የቴክኒክ መረጃ ሊሰበሰብ እንደሚችል ይገልጻል። ይህ የድጋፍ Widget የውይይት መልዕክቶችን ወደ Server አይልክም እና በBrowser Storage ውስጥ አያስቀምጥም፤ ውይይቱ ሲዘጋ ወይም ገጹ ሲደገም ይሰረዛሉ።",
      "om": "Imaammanni Iccitii marsariitii odeeffannoo fayyadamtoonni kennanii fi odeeffannoo teeknikaa bu’uuraa akka ibsame irratti walitti qabamuu, itti fayyadamuu, qoodamuu fi eegamuu danda’a jedha. Widget deeggarsaa kun ergaa chat gara serveritti hin ergu; browser storage keessattis hin kuusu. Chat yeroo cufamu ykn fuulli haaromfamu ergaan ni haqama.",
      "ar": "توضح سياسة الخصوصية للموقع أن المعلومات التي يقدمها المستخدمون وبعض المعلومات التقنية الأساسية قد تُجمع وتُستخدم وتُشارك وتُحمى كما هو موضح في الصفحة. لا يرسل عنصر الدعم هذا رسائل المحادثة إلى خادم ولا يحفظها في مساحة تخزين المتصفح؛ تبقى الرسائل في جلسة الصفحة الحالية وتُمسح عند إغلاق المحادثة أو تحديث الصفحة.",
      "my": "ကျွန်ုပ်တို့ရဲ့ Privacy Policy မှာ Website ကို ပေးပို့တဲ့ အချက်အလက်နဲ့ အခြေခံနည်းပညာဆိုင်ရာ အချက်အလက်တွေကို ဘယ်လိုအသုံးပြုကာ ကာကွယ်သလဲဆိုတာ ရှင်းပြထားပါတယ်။ ဒီ Support Chat က Message တွေကို Server ဆီမပို့သလို Browser Storage ထဲမှာလည်း မသိမ်းပါဘူး။ Chat ပိတ်တာ သို့မဟုတ် Page Refresh လုပ်တာနဲ့ Message တွေ ရှင်းသွားပါတယ်။"
    },
    "link": {
      "href": "privacy.html",
      "label": "Privacy Policy"
    }
  },
  {
    "id": "event_dates",
    "priority": 95,
    "patterns": {
      "en": [
        "when does the christmas lucky draw start",
        "what are the event dates",
        "when does the event end",
        "when will the winners be announced",
        "what is the lucky draw schedule",
        "when is the selection date"
      ],
      "es": [
        "cuando empieza el sorteo",
        "cuándo empieza el sorteo",
        "cuales son las fechas del evento",
        "cuáles son las fechas del evento",
        "cuando termina el evento",
        "cuándo se anuncian los ganadores"
      ],
      "fr": [
        "quand commence le tirage",
        "quelles sont les dates de l evenement",
        "quelles sont les dates de l’événement",
        "quand se termine l evenement",
        "quand les gagnants seront ils annonces"
      ],
      "am": [
        "የገና ዕጣ መቼ ይጀምራል",
        "የዝግጅቱ ቀናት ምንድን ናቸው",
        "አሸናፊዎች መቼ ይገለጻሉ"
      ],
      "om": [
        "carraan ayyaana qillee yoom jalqaba",
        "guyyoonni sagantaa maal",
        "injifattoonni yoom beeksifamu"
      ],
      "ar": [
        "متى يبدأ سحب جوائز عيد الميلاد",
        "ما تواريخ الفعالية",
        "متى تنتهي الفعالية",
        "متى سيتم إعلان الفائزين",
        "ما موعد الاختيار"
      ]
    },
    "keywords": {
      "en": [
        "event dates",
        "event period",
        "december 2026",
        "january 1 2027",
        "announcement time",
        "selection date"
      ],
      "es": [
        "fechas del evento",
        "periodo del evento",
        "diciembre de 2026",
        "enero de 2027"
      ],
      "fr": [
        "dates de l evenement",
        "dates de l’événement",
        "periode de l evenement",
        "période de l’événement"
      ],
      "am": [
        "የዝግጅት ቀናት",
        "ዲሴምበር 2026",
        "ጃንዋሪ 2027"
      ],
      "om": [
        "guyyoota sagantaa",
        "mudataa sagantaa",
        "December 2026",
        "January 2027"
      ],
      "ar": [
        "تواريخ الفعالية",
        "فترة البرنامج",
        "ديسمبر 2026",
        "يناير 2027"
      ]
    },
    "answers": {
      "en": "Our Christmas Lucky Draw program is scheduled for December 1–31, 2026. Winner selection and announcement are scheduled for January 1, 2027, with the announcement at 6:00 PM (18:00). Please check the event page for updates.",
      "es": "Según la página del Sorteo de Navidad, el período del programa es del 1 al 31 de diciembre de 2026. La selección está prevista para el 1 de enero de 2027 y el anuncio de ganadores para ese mismo día a las 18:00. Consulta la página del evento para ver avisos oficiales.",
      "fr": "Selon la page du Tirage de Noël, la période du programme va du 1er au 31 décembre 2026. La sélection est prévue le 1er janvier 2027 et l’annonce des gagnants le même jour à 18 h 00. Consultez la page de l’événement pour toute mise à jour officielle.",
      "am": "በገና ዕጣ ገጽ መሠረት የፕሮግራሙ ጊዜ ከዲሴምበር 1 እስከ 31፣ 2026 ነው። የምርጫ ቀኑ ጃንዋሪ 1፣ 2027 ሲሆን የአሸናፊዎች ማስታወቂያ በዚያው ቀን ከሰዓት 6:00 (18:00) እንዲደረግ ተይዟል።",
      "om": "Akka fuula Christmas Lucky Draw irratti ibsametti, yeroo sagantichaa December 1–31, 2026 dha. Guyyaan filannoo January 1, 2027 yoo ta’u, beeksisni injifattootaa guyyaa sana sa’aatii 6:00 galgala (18:00) irratti karoorfameera. Haaromsa idilee argachuuf fuula sagantichaa ilaalaa.",
      "ar": "وفقًا لصفحة سحب جوائز عيد الميلاد، تمتد فترة البرنامج من 1 إلى 31 ديسمبر 2026. وتاريخ الاختيار هو 1 يناير 2027، ومن المقرر إعلان الفائزين في اليوم نفسه الساعة 6:00 مساءً (18:00). يرجى مراجعة صفحة الفعالية للاطلاع على أي تحديثات رسمية.",
      "my": "ကျွန်ုပ်တို့ရဲ့ Christmas Lucky Draw အစီအစဉ်ကာလကို ၂၀၂၆ ဒီဇင်ဘာ ၁ ရက်မှ ၃၁ ရက်အထိ သတ်မှတ်ထားပါတယ်။ Winner ရွေးချယ်ခြင်းနဲ့ ကြေညာခြင်းကို ၂၀၂၇ ဇန်နဝါရီ ၁ ရက်မှာ ပြုလုပ်ရန် စီစဉ်ထားပြီး ညနေ ၆:၀၀ နာရီမှာ ကြေညာရန် သတ်မှတ်ထားပါတယ်။ ပြင်ဆင်ချက်ရှိမရှိ Event စာမျက်နှာကို ကြည့်ပါ။"
    },
    "link": {
      "href": "christmas-lucky-draw.html#program-overview",
      "label": "Event schedule"
    }
  },
  {
    "id": "event_prizes",
    "priority": 94,
    "patterns": {
      "en": [
        "what are the prizes",
        "what can i win",
        "how many winners are there",
        "list all the lucky draw prizes",
        "what is the cash prize",
        "how many iphones are available"
      ],
      "es": [
        "cuales son los premios",
        "cuáles son los premios",
        "que puedo ganar",
        "qué puedo ganar",
        "cuantos ganadores hay",
        "cuántos ganadores hay"
      ],
      "fr": [
        "quels sont les prix",
        "que puis je gagner",
        "que puis-je gagner",
        "combien y a t il de gagnants"
      ],
      "am": [
        "ሽልማቶቹ ምንድን ናቸው",
        "ስንት አሸናፊዎች አሉ",
        "ምን ማሸነፍ እችላለሁ"
      ],
      "om": [
        "badhaasni maal fa’a",
        "injifattoonni meeqa jiru",
        "maal mo’uu danda’a"
      ],
      "ar": [
        "ما هي الجوائز",
        "ماذا يمكنني أن أربح",
        "كم عدد الفائزين",
        "ما قيمة الجائزة النقدية"
      ]
    },
    "keywords": {
      "en": [
        "prizes",
        "winners",
        "iphone 18",
        "samsung tv",
        "refrigerator",
        "smartwatch",
        "airpods",
        "cash prize"
      ],
      "es": [
        "premios",
        "ganadores",
        "iphone",
        "televisor",
        "refrigerador",
        "reloj inteligente",
        "premio en efectivo"
      ],
      "fr": [
        "prix",
        "gagnants",
        "iphone",
        "television",
        "télévision",
        "refrigerateur",
        "réfrigérateur",
        "montre",
        "airpods"
      ],
      "am": [
        "ሽልማት",
        "አሸናፊ",
        "አይፎን",
        "ቴሌቪዥን",
        "ገንዘብ"
      ],
      "om": [
        "badhaasa",
        "injifataa",
        "iphone",
        "televiziyo",
        "sa'aatii",
        "maallaqa"
      ],
      "ar": [
        "الجوائز",
        "الفائزين",
        "آيفون",
        "ايفون",
        "سامسونج",
        "ثلاجة",
        "ساعة ذكية",
        "سماعات",
        "جائزة نقدية"
      ]
    },
    "answers": {
      "en": "Our Christmas Lucky Draw page lists prizes for 100 winners: 4 iPhone 18 Pro Max units, 4 Samsung 55-inch 4K Smart TVs, 4 refrigerators, 12 smartwatches, 16 pairs of AirPods and 60 cash prizes of 50 USD each. For full details, open the “VIEW PROGRAM DETAILS” section.",
      "es": "Nuestra página del evento enumera los premios para 100 ganadores en distintas categorías: 4 unidades de iPhone 18 Pro Max, 4 televisores inteligentes Samsung 4K de 55 pulgadas, 4 refrigeradores, 12 relojes inteligentes, 16 pares de AirPods y 60 premios en efectivo de 50 USD cada uno. Para más detalles, puedes visitar la sección “VIEW PROGRAM DETAILS”.",
      "fr": "Notre page d’événement présente les prix destinés à 100 gagnants dans différentes catégories : 4 iPhone 18 Pro Max, 4 téléviseurs intelligents Samsung 4K de 55 pouces, 4 réfrigérateurs, 12 montres connectées, 16 paires d’AirPods et 60 prix en espèces de 50 USD chacun. Pour plus de détails, vous pouvez consulter la section “VIEW PROGRAM DETAILS”.",
      "am": "የዝግጅቱ ድረ ገጽ ለ100 አሸናፊዎች የሚሰጡ ሽልማቶችን በተለያዩ ምድቦች ይዘረዝራል፦ 4 iPhone 18 Pro Max፣ 4 Samsung 55-inch 4K Smart TV፣ 4 ማቀዝቀዣዎች፣ 12 ስማርት ሰዓቶች፣ 16 ጥንድ AirPods እና 60 የገንዘብ ሽልማቶች እያንዳንዳቸው 50 USD። ለበለጠ ዝርዝር “VIEW PROGRAM DETAILS” የሚለသည့် ክፍልን ይመልከቱ።",
      "om": "Sagantaan keenya badhaasa namoota 100f ramadame gosoota garaagaraatiin tarreessa: iPhone 18 Pro Max 4, Samsung Smart TV 55-inch 4K 4, firijii 4, smartwatch 12, AirPods 16 fi badhaasa maallaqaa 60, tokkoon tokkoon isaanii 50 USD. Odeeffannoo dabalataaf kutaa “VIEW PROGRAM DETAILS” jedhu daawwadhaa.",
      "ar": "تعرض صفحة الفعالية جوائز 100 فائز ضمن فئات مختلفة كما يلي: 4 أجهزة iPhone 18 Pro Max، و4 تلفزيونات Samsung ذكية 4K مقاس 55 بوصة، و4 ثلاجات، و12 ساعة ذكية، و16 زوجًا من سماعات AirPods، و60 جائزة نقدية بقيمة 50 دولارًا لكل منها. لمزيد من التفاصيل، يمكنك زيارة قسم “VIEW PROGRAM DETAILS”.",
      "my": "ကျွန်ုပ်တို့ရဲ့ Christmas Lucky Draw စာမျက်နှာမှာ အနိုင်ရသူ ၁၀၀ ဦးအတွက် iPhone 18 Pro Max ၄ လုံး၊ Samsung 55-inch 4K Smart TV ၄ လုံး၊ ရေခဲသေတ္တာ ၄ လုံး၊ Smartwatch ၁၂ လုံး၊ AirPods ၁၆ စုံနဲ့ တစ်ဦးလျှင် 50 USD Cash Prize ၆၀ ဆုကို ဖော်ပြထားပါတယ်။ အသေးစိတ်အတွက် “VIEW PROGRAM DETAILS” ကို ဝင်ကြည့်ပါ။"
    },
    "link": {
      "href": "https://craigslist-mall.onrender.com/christmas-lucky-draw.html",
      "label": "VIEW PROGRAM DETAILS"
    }
  },
  {
    "id": "claim_deadline",
    "priority": 96,
    "patterns": {
      "en": [
        "what is the claim deadline",
        "when must winners claim prizes",
        "when do i need to claim",
        "how long do winners have to respond",
        "what happens if i miss the deadline"
      ],
      "es": [
        "cual es la fecha limite para reclamar",
        "cuál es la fecha límite para reclamar",
        "cuando deben reclamar los premios",
        "cuándo deben reclamar los premios",
        "cuanto tiempo tienen para responder"
      ],
      "fr": [
        "quelle est la date limite de reclamation",
        "quelle est la date limite de réclamation",
        "quand faut il réclamer les prix",
        "combien de temps pour répondre"
      ],
      "am": [
        "ሽልማቱን ለመጠየቅ የመጨረሻ ቀን መቼ ነው",
        "አሸናፊዎች መቼ መልስ መስጠት አለባቸው"
      ],
      "om": [
        "guyyaan badhaasa itti gaafatan yoom",
        "injifattoonni yoom deebisuu qabu",
        "yeroo meeqa qabu"
      ],
      "ar": [
        "ما الموعد النهائي للمطالبة",
        "متى يجب على الفائزين المطالبة بالجوائز",
        "كم مهلة الرد",
        "ماذا يحدث إذا فاتني الموعد"
      ]
    },
    "keywords": {
      "en": [
        "claim deadline",
        "january 4 2027",
        "jan 4",
        "72 hours",
        "three days",
        "claim prizes"
      ],
      "es": [
        "fecha limite",
        "fecha límite",
        "4 de enero",
        "72 horas",
        "reclamar premios"
      ],
      "fr": [
        "date limite",
        "date limite de réclamation",
        "4 janvier",
        "72 heures",
        "reclamer les prix"
      ],
      "am": [
        "የመጨረሻ ቀን",
        "ጃንዋሪ 4",
        "72 ሰዓት"
      ],
      "om": [
        "guyyaa xumuraa",
        "January 4",
        "sa'aatii 72",
        "badhaasa gaafachuu"
      ],
      "ar": [
        "الموعد النهائي",
        "4 يناير",
        "72 ساعة",
        "المطالبة بالجوائز"
      ]
    },
    "answers": {
      "en": "If you are selected, our event instructions ask you to complete the prize claim and delivery confirmation by January 4, 2027 at 6:00 PM (18:00). They also state that winners must respond and complete verification within 72 hours of the official notification.",
      "es": "Nuestra página del evento indica que los ganadores deben completar la reclamación del premio y la confirmación de entrega antes del 4 de enero de 2027 a las 18:00. También indica que deben responder y completar la verificación dentro de las 72 horas posteriores a la notificación oficial. Consulta la página del evento para ver el procedimiento completo.",
      "fr": "Les règles de notre événement indiquent que les gagnants doivent terminer la réclamation du prix et la confirmation de livraison avant le 4 janvier 2027 à 18 h 00. Elle précise également qu’ils doivent répondre et terminer la vérification dans les 72 heures suivant la notification officielle. Consultez la page officielle pour connaître la procédure complète.",
      "am": "የዝግጅቱ ገጽ አሸናፊዎች የሽልማት ጥያቄን እና የማድረስ ማረጋገጫን ከጃንዋሪ 4፣ 2027 ከሰዓት 6:00 (18:00) በፊት ማጠናቀቅ እንዳለባቸው ይገልጻል። ከይፋዊ ማሳወቂያ በኋላ በ72 ሰዓት ውስጥ መልስ መስጠትና ማረጋገጫ ማጠናቀቅ እንዳለባቸውም ይጠቅሳል።",
      "om": "Fuulli sagantichaa injifattoonni gaaffii badhaasaa fi mirkaneessa geejjibaa January 4, 2027 sa’aatii 6:00 galgala (18:00) dura xumuru qabu jedha. Beeksisa idilee erga argatanii booda sa’aatii 72 keessatti deebisuu fi mirkaneessa xumuruus qabu. Adeemsa guutuu argachuuf fuula sagantaa ilaalaa.",
      "ar": "تنص صفحة الفعالية على ضرورة إكمال إجراءات المطالبة بالجائزة وتأكيد التسليم قبل 4 يناير 2027 الساعة 6:00 مساءً (18:00). كما تنص على وجوب رد الفائزين وإكمال التحقق خلال 72 ساعة من استلام الإشعار الرسمي. راجع صفحة الفعالية للاطلاع على الإجراءات كاملة.",
      "my": "အနိုင်ရသူအဖြစ် ရွေးချယ်ခံရပါက ဆုလက်ခံခြင်းနဲ့ ပို့ဆောင်မှုအတည်ပြုခြင်းကို ၂၀၂၇ ဇန်နဝါရီ ၄ ရက် ညနေ ၆:၀၀ နာရီမတိုင်မီ ပြီးစီးရန် Event လမ်းညွှန်ချက်မှာ ဖော်ပြထားပါတယ်။ တရားဝင်အသိပေးချက်ရရှိပြီး ၇၂ နာရီအတွင်း ပြန်လည်တုံ့ပြန်ပြီး Verification ပြီးစီးရမယ်လို့လည်း ဖော်ပြထားပါတယ်။"
    },
    "link": {
      "href": "christmas-lucky-draw.html#prize-claiming",
      "label": "Claiming procedure"
    }
  },
  {
    "id": "eligibility",
    "priority": 90,
    "patterns": {
      "en": [
        "who can participate",
        "am i eligible for the lucky draw",
        "what are the participation requirements",
        "how many tickets can i enter",
        "can i enter more than once"
      ],
      "es": [
        "quien puede participar",
        "quién puede participar",
        "soy elegible para el sorteo",
        "cuales son los requisitos",
        "cuántos boletos puedo tener"
      ],
      "fr": [
        "qui peut participer",
        "suis je eligible",
        "suis-je éligible",
        "quelles sont les conditions de participation",
        "combien de tickets"
      ],
      "am": [
        "ማን መሳተፍ ይችላል",
        "የተሳትፎ መስፈርቶች ምንድን ናቸው",
        "ስንት ቲኬት ማግኘት እችላለሁ"
      ],
      "om": [
        "eenyu hirmaachuu danda’a",
        "ulaagaan hirmaannaa maal",
        "tikeetii meeqa argachuu danda’a"
      ],
      "ar": [
        "من يمكنه المشاركة",
        "هل أنا مؤهل للسحب",
        "ما شروط المشاركة",
        "كم تذكرة يمكنني الحصول عليها"
      ]
    },
    "keywords": {
      "en": [
        "eligibility",
        "eligible",
        "registered users",
        "regular member",
        "one ticket",
        "participation requirements"
      ],
      "es": [
        "elegibilidad",
        "elegible",
        "usuarios registrados",
        "un boleto",
        "requisitos de participacion"
      ],
      "fr": [
        "eligibilite",
        "éligibilité",
        "éligible",
        "un ticket",
        "conditions de participation"
      ],
      "am": [
        "ብቁነት",
        "የተመዘገቡ ተጠቃሚዎች",
        "አንድ ቲኬት"
      ],
      "om": [
        "ulaaga",
        "miseensa idilee",
        "tikeetii tokko"
      ],
      "ar": [
        "الأهلية",
        "مستخدمون مسجلون",
        "عضو عادي",
        "تذكرة واحدة"
      ]
    },
    "answers": {
      "en": "You may participate if you meet the event's account, Regular Member, age and delivery-region requirements. Our event rules state a maximum of one draw entry per eligible account unless an official notice says otherwise. I can't check your individual account eligibility here.",
      "es": "Nuestra página del evento indica que pueden participar usuarios registrados con una cuenta activa, verificada y en buen estado que cumplan los criterios de Miembro regular, la edad requerida y las condiciones de entrega en su región. Salvo que un aviso oficial indique lo contrario, se permite un máximo de un boleto por cuenta elegible. Este asistente no puede comprobar cuentas ni confirmar la elegibilidad individual.",
      "fr": "Les règles de notre événement indiquent que la participation est réservée aux utilisateurs inscrits possédant un compte actif, vérifié et en règle, qui satisfont aux critères de membre régulier, aux conditions d’âge et aux conditions de livraison dans leur région. Sauf avis officiel contraire, un seul ticket est prévu par compte admissible. Cet assistant ne peut pas vérifier un compte ni confirmer une éligibilité individuelle.",
      "am": "የዝግጅቱ ገጽ መሳተፍ የሚችሉት ንቁ፣ የተረጋገጠ እና በጥሩ ሁኔታ ያለ መለያ ያላቸው የተመዘገቡ ተጠቃሚዎች እንደሆኑ ይገልጻል። የRegular Member መስፈርት፣ የዕድሜ እና የማድረሻ ክልል ሁኔታዎችን ማሟላት ይጠይቃል። ይህ ረዳት የግለሰብ መለያን ማረጋገጥ አይችልም።",
      "om": "Fuulli sagantichaa hirmaannaan fayyadamtoota galmaa’an, account isaanii hojii irra jiru, mirkanaa’e fi haala gaarii qabu, ulaagaalee Regular Member, umurii fi naannoo geejjibaa guutan qofaaf akka ta’e ibsa. Beeksisni biraa yoo hin jirre account tokkoof tikeetii tokko qofa jedha. Gargaaraan kun account dhuunfaa ykn ulaagaa keessan mirkaneessuu hin danda’u.",
      "ar": "تذكر صفحة الفعالية أن المشاركة تقتصر على المستخدمين المسجلين الذين لديهم حساب نشط وموثق وبحالة جيدة، ويستوفون معايير العضو العادي ومتطلبات العمر وشروط التوصيل إلى منطقتهم. وما لم يرد إعلان رسمي بخلاف ذلك، يُذكر حد أقصى قدره تذكرة واحدة لكل حساب مؤهل. لا يستطيع هذا المساعد فحص الحسابات أو تأكيد أهلية شخص بعينه.",
      "my": "Event မှာ ပါဝင်ဖို့ Active ဖြစ်ပြီး Verified လုပ်ထားတဲ့ Account၊ Regular Member သတ်မှတ်ချက်၊ အသက်နဲ့ ပို့ဆောင်နိုင်တဲ့ဒေသဆိုင်ရာ လိုအပ်ချက်တွေကို ပြည့်မီရပါမယ်။ တရားဝင်ကြေညာချက်မှာ အခြားသတ်မှတ်ချက်မရှိပါက Account တစ်ခုလျှင် Entry တစ်ခုသာ ခွင့်ပြုထားပါတယ်။ ဒီ Chat ကနေ သင့် Account ရဲ့ အရည်အချင်းကို မစစ်နိုင်ပါဘူး။"
    },
    "link": {
      "href": "christmas-lucky-draw.html#participation-requirements",
      "label": "Participation requirements"
    }
  },
  {
    "id": "winner_selection",
    "priority": 89,
    "patterns": {
      "en": [
        "how are winners selected",
        "how does the lucky draw work",
        "is the winner selection random",
        "when will winners be notified",
        "how are winners contacted"
      ],
      "es": [
        "como se eligen los ganadores",
        "cómo se eligen los ganadores",
        "como funciona el sorteo",
        "cómo funciona el sorteo",
        "como se notifica a los ganadores"
      ],
      "fr": [
        "comment les gagnants sont ils selectionnes",
        "comment les gagnants sont-ils sélectionnés",
        "comment fonctionne le tirage",
        "comment les gagnants sont contactes"
      ],
      "am": [
        "አሸናፊዎች እንዴት ይመረጣሉ",
        "ዕጣው እንዴት ይሰራል",
        "አሸናፊዎች እንዴት ይነገራቸዋል"
      ],
      "om": [
        "injifattoonni akkamitti filatamu",
        "carraan akkamitti hojjetu",
        "injifattoonni akkamitti beeksifamu"
      ],
      "ar": [
        "كيف يتم اختيار الفائزين",
        "كيف يعمل السحب",
        "هل الاختيار عشوائي",
        "كيف يتم إخطار الفائزين"
      ]
    },
    "keywords": {
      "en": [
        "randomized draw",
        "winner selection",
        "official notice",
        "winner notification"
      ],
      "es": [
        "seleccion aleatoria",
        "selección aleatoria",
        "notificacion de ganadores",
        "notificación de ganadores"
      ],
      "fr": [
        "tirage aleatoire",
        "tirage aléatoire",
        "notification des gagnants"
      ],
      "am": [
        "በዕጣ ምርጫ",
        "አሸናፊ ማሳወቂያ"
      ],
      "om": [
        "filannoo carraa",
        "beeksisa injifattootaa"
      ],
      "ar": [
        "سحب عشوائي",
        "اختيار الفائزين",
        "إشعار الفائزين"
      ]
    },
    "answers": {
      "en": "We plan to select winners randomly from eligible entries after the program period ends. We plan to announce winners or winning entry IDs through an official platform notice and contact selected participants through official platform messages or their registered contact details. Verify any notification before sharing information.",
      "es": "Nuestra página del evento describe la selección como un sorteo aleatorio entre los participantes elegibles después de finalizar el período del programa. Indica que los ganadores o los identificadores de sus participaciones se anunciarán mediante un aviso oficial y se contactará con ellos por mensajes oficiales o los datos registrados. Verifica cualquier notificación antes de compartir información.",
      "fr": "Notre page d’événement décrit la sélection comme un tirage aléatoire parmi les participants admissibles après la fin du programme. Elle indique que les gagnants ou les identifiants des participations gagnantes seront annoncés par un avis officiel et que les personnes seront contactées par des messages officiels ou leurs coordonnées enregistrées. Vérifiez toute notification avant de transmettre des informations.",
      "am": "የዝግጅቱ ገጽ ፕሮግራሙ ከተጠናቀቀ በኋላ ከብቁ ተሳታፊዎች መካከል በዘፈቀደ ዕጣ እንደሚመረጡ ይገልጻል። አሸናፊዎች ወይም የአሸናፊ መግቢያ መለያዎች በይፋዊ ማስታወቂያ እንደሚገለጹ ይጠቅሳል።",
      "om": "Fuulli sagantichaa yeroo sagantichaa xumuramu booda hirmaattota ulaagaa guutan keessaa filannoo carraa akka raawwatamu ibsa. Injifattoonni ykn eenyummaan galmee injifate beeksisa idilee irratti akka maxxanfamu, akkasumas ergaa platform ykn odeeffannoo quunnamtii galmaa’e irratti akka qunnaman jedha. Odeeffannoo kennuu dura beeksisa mirkaneeffadhaa.",
      "ar": "تصف صفحة الفعالية الاختيار بأنه سحب عشوائي من بين المشاركين المؤهلين بعد انتهاء فترة البرنامج. وتذكر أن أسماء الفائزين أو معرّفات مشاركاتهم الفائزة ستُعلن عبر إشعار رسمي، وأنه سيتم التواصل معهم من خلال رسائل المنصة الرسمية أو بيانات الاتصال المسجلة. تحقق من أي إشعار بشكل مستقل قبل مشاركة المعلومات.",
      "my": "အစီအစဉ်ကာလပြီးဆုံးပြီးနောက် အရည်အချင်းပြည့်မီတဲ့ Entry တွေထဲက Winner တွေကို ကျပန်းရွေးချယ်ရန် စီစဉ်ထားပါတယ်။ အနိုင်ရသူ သို့မဟုတ် Entry ID ကို တရားဝင် Platform ကြေညာချက်မှာ ဖော်ပြပြီး Official Message သို့မဟုတ် မှတ်ပုံတင်ထားတဲ့ ဆက်သွယ်ရန်အချက်အလက်ကနေ အသိပေးရန် စီစဉ်ထားပါတယ်။ ကိုယ်ရေးအချက်အလက် မပေးမီ အသိပေးချက်ကို စစ်ဆေးပါ။"
    },
    "link": {
      "href": "christmas-lucky-draw.html#selection-process",
      "label": "Selection process"
    }
  },
  {
    "id": "website_troubleshooting",
    "priority": 84,
    "patterns": {
      "en": [
        "the website is not loading",
        "the page is not opening",
        "this link does not work",
        "i see an error on the website",
        "the website is not working",
        "i cannot open the page",
        "the page keeps loading"
      ],
      "es": [
        "el sitio no carga",
        "la pagina no abre",
        "la página no abre",
        "este enlace no funciona",
        "veo un error en el sitio",
        "no puedo abrir la pagina"
      ],
      "fr": [
        "le site ne charge pas",
        "la page ne s ouvre pas",
        "le lien ne fonctionne pas",
        "je vois une erreur sur le site",
        "je ne peux pas ouvrir la page"
      ],
      "am": [
        "ድር ጣቢያው አይከፈትም",
        "ገጹ አይከፈትም",
        "አገናኙ አይሰራም",
        "ስህተት ይታያል"
      ],
      "om": [
        "marsariitiin hin banamu",
        "fuulli hin banamu",
        "linkiin hin hojjetu",
        "dogoggorri mul'ata"
      ],
      "ar": [
        "الموقع لا يفتح",
        "الصفحة لا تفتح",
        "الرابط لا يعمل",
        "تظهر رسالة خطأ",
        "لا أستطيع فتح الصفحة"
      ]
    },
    "keywords": {
      "en": [
        "website error",
        "page error",
        "link not working",
        "site not loading",
        "cannot open page"
      ],
      "es": [
        "error del sitio",
        "enlace no funciona",
        "pagina no carga",
        "página no carga"
      ],
      "fr": [
        "erreur du site",
        "lien ne fonctionne pas",
        "page ne charge pas"
      ],
      "am": [
        "ድር ጣቢያ ስህተት",
        "ገጽ ስህተት",
        "አገናኝ"
      ],
      "om": [
        "dogoggora marsariitii",
        "fuula hin banamu",
        "linkii"
      ],
      "ar": [
        "خطأ الموقع",
        "خطأ الصفحة",
        "الرابط لا يعمل",
        "لا يفتح"
      ]
    },
    "answers": {
      "en": "If one of our pages isn't loading, try refreshing it, checking your internet connection and using an up-to-date browser. If an external marketplace link fails, visit that marketplace through an address you know to be official. I can't diagnose your device from this chat.",
      "es": "Prueba a actualizar la página, comprobar tu conexión a Internet y abrirla en un navegador actualizado. Si solo falla un enlace a un mercado externo, visita ese mercado mediante una dirección que sepas de forma independiente que es oficial. Este asistente no puede inspeccionar tu dispositivo ni confirmar una interrupción del sitio.",
      "fr": "Essayez d’actualiser la page, de vérifier votre connexion Internet et de l’ouvrir dans un navigateur à jour. Si seul un lien vers une marketplace externe échoue, accédez à cette marketplace via une adresse que vous savez être officielle. Cet assistant ne peut pas inspecter votre appareil ni confirmer une panne en direct.",
      "am": "ገጹን እንደገና ያድሱ፣ የኢንተርኔት ግንኙነትዎን ይፈትሹ እና በዘመናዊ Browser ይክፈቱት። ውጫዊ የገበያ አገናኝ ብቻ ካልሰራ፣ ኦፊሴላዊ መሆኑን በተናጠል የሚያውቁትን አድራሻ ይጠቀሙ።",
      "om": "Fuula haaromsaa, walitti dhufeenya interneetii keessan mirkaneessaa, browser yeroo ammaa fayyadamaa. Yoo linkiin gabaa alaa qofa hin hojjenne, teessoo idilee ta’uu isaa of danda’anii beektan fayyadamaa. Gargaaraan kun meeshaa keessan qorachuu ykn rakkoo tajaajila yeroo ammaa mirkaneessuu hin danda’u.",
      "ar": "جرّب تحديث الصفحة والتحقق من اتصال الإنترنت وفتحها في متصفح محدّث. إذا كان الرابط الخارجي إلى سوق إلكتروني فقط هو الذي لا يعمل، فانتقل إلى ذلك السوق عبر عنوان تعرف بشكل مستقل أنه رسمي. لا يستطيع هذا المساعد فحص جهازك أو تأكيد وجود انقطاع مباشر في الموقع.",
      "my": "ကျွန်ုပ်တို့ရဲ့ Page မဖွင့်ရင် Refresh လုပ်ပါ၊ Internet Connection ကို စစ်ဆေးပါ၊ Browser ကို Update လုပ်ပြီး ပြန်ဖွင့်ပါ။ ပြင်ပ Marketplace Link တစ်ခုတည်း မရတာဆိုရင် အဲဒီ Marketplace ရဲ့ တရားဝင် Address ကနေ ဝင်ပါ။ ဒီ Chat ကနေ သင့်စက်ပစ္စည်းကို မစစ်ဆေးနိုင်ပါဘူး။"
    },
    "link": {
      "href": "contact.html",
      "label": "Contact & Support"
    }
  },
  {
    "id": "contact",
    "priority": 87,
    "patterns": {
      "en": [
        "how do i contact support",
        "how can i speak to a person",
        "can i talk to a support agent",
        "where can i file a complaint",
        "how do i contact customer service",
        "i want to complain",
        "i need to complain",
        "i have a complaint",
        "i am not satisfied",
        "i am unhappy with the service"
      ],
      "es": [
        "como contacto con soporte",
        "cómo contacto con soporte",
        "como hablo con una persona",
        "donde puedo presentar una queja",
        "dónde puedo presentar una queja",
        "quiero quejarme",
        "no estoy satisfecho",
        "no estoy satisfecha"
      ],
      "fr": [
        "comment contacter le support",
        "comment parler a une personne",
        "comment parler à une personne",
        "ou deposer une reclamation",
        "où déposer une réclamation",
        "je veux me plaindre",
        "je ne suis pas satisfait"
      ],
      "am": [
        "ድጋፍን እንዴት ልገናኝ",
        "ከሰው ጋር መነጋገር እችላለሁ",
        "ቅሬታ የት ላቀርብ"
      ],
      "om": [
        "deeggarsa akkamitti qunnama",
        "nama waliin dubbachuu nan danda'a",
        "komii eessa dhiyeessa"
      ],
      "ar": [
        "كيف أتواصل مع الدعم",
        "كيف أتحدث مع شخص",
        "هل يمكنني التحدث مع موظف دعم",
        "أين أقدم شكوى"
      ]
    },
    "keywords": {
      "en": [
        "customer support",
        "contact support",
        "complaint",
        "complain",
        "complaining",
        "dissatisfied",
        "not satisfied",
        "unhappy with the service",
        "business inquiry",
        "support agent"
      ],
      "es": [
        "atencion al cliente",
        "atención al cliente",
        "soporte",
        "queja",
        "quejarme",
        "insatisfecho",
        "insatisfecha",
        "reclamacion",
        "reclamación"
      ],
      "fr": [
        "service client",
        "assistance",
        "reclamation",
        "réclamation",
        "plainte",
        "me plaindre",
        "insatisfait",
        "agent"
      ],
      "am": [
        "የደንበኛ ድጋፍ",
        "ቅሬታ",
        "እርዳታ"
      ],
      "om": [
        "deeggarsa maamilaa",
        "komii",
        "gargaarsa"
      ],
      "ar": [
        "خدمة العملاء",
        "الدعم",
        "شكوى",
        "موظف"
      ]
    },
    "answers": {
      "en": "You can find the Customer Support, Business Inquiries and Complaints & Assistance categories on our Contact & Support page. We don't currently list a direct email address, phone number or live-agent chat there, and this widget can't forward messages to a human agent. Please don't share sensitive account or payment details here.",
      "es": "La página Contacto y asistencia enumera Atención al cliente, Consultas comerciales y Quejas y asistencia. Sin embargo, actualmente no publica una dirección de correo, un número de teléfono ni una conexión de chat con un agente. Este widget no puede reenviar tu mensaje a una persona. No envíes aquí datos confidenciales de cuentas o pagos.",
      "fr": "La page Contact et assistance répertorie le service client, les demandes commerciales et les réclamations et l’assistance. Toutefois, elle ne publie actuellement aucune adresse e-mail directe, aucun numéro de téléphone ni aucune connexion à un agent en direct. Ce widget ne peut pas transmettre votre message à un représentant. Ne communiquez pas ici de données sensibles de compte ou de paiement.",
      "am": "የግንኙነት እና ድጋፍ ገጽ የደንበኛ ድጋፍ፣ የንግድ ጥያቄዎች እና ቅሬታዎች ምድቦችን ይዘረዝራል። ነገር ግን በአሁኑ ጊዜ ቀጥተኛ ኢሜይል፣ ስልክ ወይም የቀጥታ ወኪል ውይይት አልታተመም። ይህ Widget መልዕክትዎን ለሰው ወኪል ማስተላለፍ አይችልም።",
      "om": "Fuulli Quunnamtii fi Deeggarsaa Customer Support, Business Inquiries fi Complaints & Assistance tarreessa. Garuu email kallattii, lakkoofsa bilbilaa ykn chat agent kallattii amma hin maxxanfamne. Widget kun ergaa keessan nama deeggarsaaf dabarsuu hin danda’u. Odeeffannoo account ykn kaffaltii iccitii asitti hin erinaa.",
      "ar": "تعرض صفحة الاتصال والدعم فئات خدمة العملاء والاستفسارات التجارية والشكاوى والمساعدة. لكنها لا تنشر حاليًا عنوان بريد إلكتروني مباشرًا أو رقم هاتف أو اتصالًا بممثل دعم مباشر. لا يستطيع هذا العنصر تحويل رسالتك إلى موظف. لا ترسل هنا بيانات الحساب أو الدفع الحساسة.",
      "my": "ကျွန်ုပ်တို့ရဲ့ Contact & Support စာမျက်နှာမှာ Customer Support၊ Business Inquiries နဲ့ Complaints & Assistance အမျိုးအစားတွေကို တွေ့နိုင်ပါတယ်။ လက်ရှိမှာ တိုက်ရိုက် Email၊ ဖုန်းနံပါတ် ဒါမှမဟုတ် Live Agent Chat ကို မဖော်ပြထားသေးပါဘူး။ ဒီ Widget က လူကိုယ်တိုင်ဖြေကြားမယ့် ကိုယ်စားလှယ်ဆီ Message ပို့မပေးနိုင်ပါဘူး။"
    },
    "link": {
      "href": "contact.html",
      "label": "Contact & Support"
    }
  },
  {
    "id": "employee_salary",
    "priority": 106,
    "patterns": {
      "en": [
        "when do i receive a daily salary",
        "is there a daily salary",
        "do official employees get a daily salary",
        "when do i become an official employee",
        "does the job include a regular salary",
        "what salary do i get after becoming an employee"
      ],
      "es": [
        "cuando recibo un salario diario",
        "cuándo recibo un salario diario",
        "hay un salario diario",
        "los empleados oficiales reciben un salario diario",
        "cuando paso a ser empleado oficial"
      ],
      "fr": [
        "quand recevrai-je un salaire journalier",
        "y a-t-il un salaire journalier",
        "les employés officiels reçoivent-ils un salaire quotidien",
        "quand deviens-je un employé officiel"
      ],
      "am": [
        "የዕለት ደመወዝ መቼ አገኛለሁ",
        "መደበኛ የዕለት ደመወዝ አለ",
        "ይፋዊ ሠራተኛ ከሆንኩ ደመወዝ አገኛለሁ"
      ],
      "om": [
        "mindaa guyyaa guyyaa yoom argadha",
        "mindaan guyyaa guyyaa jiraa",
        "hojjetaan seera qabeessa mindaa argataa"
      ],
      "ar": [
        "متى أستلم الراتب اليومي",
        "هل يوجد راتب يومي",
        "هل يحصل الموظفون الرسميون على راتب يومي",
        "متى أصبح موظفًا رسميًا"
      ],
      "my": [
        "နေ့စဉ်လစာ ဘယ်တော့ရမလဲ",
        "ပုံမှန်လစာ ရှိလား",
        "တရားဝင်ဝန်ထမ်းဖြစ်ရင် လစာရလား",
        "တရားဝင်ဝန်ထမ်းဖြစ်ဖို့ ဘာလိုလဲ",
        "ဝန်ထမ်းဖြစ်ရင် ဘယ်လောက်လစာရမလဲ",
        "နေ့တိုင်းလစာ ပေးလား"
      ]
    },
    "keywords": {
      "en": [
        "daily salary",
        "official employee",
        "regular salary"
      ],
      "es": [
        "salario diario",
        "empleado oficial",
        "sueldo diario"
      ],
      "fr": [
        "salaire journalier",
        "employé officiel",
        "salaire quotidien"
      ],
      "am": [
        "የዕለት ደመወዝ",
        "ይፋዊ ሠራተኛ"
      ],
      "om": [
        "mindaa guyyaa",
        "hojjetaa seera qabeessa"
      ],
      "ar": [
        "الراتب اليومي",
        "موظف رسمي"
      ],
      "my": [
        "နေ့စဉ်လစာ",
        "ပုံမှန်လစာ",
        "တရားဝင်ဝန်ထမ်း"
      ]
    },
    "answers": {
      "en": "The job information states that daily commissions are paid for completed tasks and that a regular daily salary is provided once you become an official employee. It does not specify the salary amount or the conditions for becoming an official employee.",
      "es": "La información del trabajo indica que se pagan comisiones diarias por las tareas completadas y que se proporciona un salario diario regular cuando pasas a ser empleado oficial. No especifica el importe del salario ni las condiciones para obtener esa condición.",
      "fr": "Les informations sur le travail indiquent que des commissions quotidiennes sont versées pour les tâches terminées et qu’un salaire journalier régulier est fourni lorsque vous devenez employé officiel. Le montant du salaire et les conditions pour obtenir ce statut ne sont pas précisés.",
      "am": "የሥራው መረጃ ለተጠናቀቁ ተግባራት ዕለታዊ ኮሚሽን እንደሚከፈል እና ይፋዊ ሠራተኛ ከሆኑ በኋላ መደበኛ የዕለት ደመወዝ እንደሚሰጥ ይገልጻል። የደመወዙ መጠን እና ይፋዊ ሠራተኛ ለመሆን የሚያስፈልጉ መስፈርቶች አልተገለጹም።",
      "om": "Odeeffannoon hojii akka jedhu, hojii xumurameef komishiniin guyyaa guyyaa kaffalama; erga hojjetaa seera qabeessa taatanii booda mindaan guyyaa guyyaa idilee ni kennama. Hamma mindaa fi ulaagaaleen hojjetaa seera qabeessa ittiin taatan hin ibsamne.",
      "ar": "تذكر معلومات العمل أنه يتم دفع عمولات يومية مقابل المهام المكتملة، وأن راتبًا يوميًا منتظمًا يُمنح بعد أن تصبح موظفًا رسميًا. ولم يتم تحديد مبلغ الراتب أو شروط الحصول على صفة الموظف الرسمي.",
      "my": "အလုပ်အချက်အလက်အရ ပြီးမြောက်သော Task များအတွက် နေ့စဉ် Commission ရရှိပြီး တရားဝင်ဝန်ထမ်းအဖြစ် ရောက်ရှိပြီးနောက် နေ့စဉ်ပုံမှန်လစာကိုလည်း ရရှိမည်ဟု ဖော်ပြထားပါသည်။ လစာပမာဏနှင့် တရားဝင်ဝန်ထမ်းဖြစ်ရန် လိုအပ်ချက်များကို မဖော်ပြထားပါ။"
    }
  },
  {
    "id": "greeting",
    "priority": 10,
    "patterns": {
      "en": [
        "hello",
        "hi",
        "hey",
        "good morning",
        "good afternoon",
        "good evening"
      ],
      "es": [
        "hola",
        "buenos dias",
        "buenos días",
        "buenas tardes",
        "buenas noches"
      ],
      "fr": [
        "bonjour",
        "salut",
        "bonsoir"
      ],
      "am": [
        "ሰላም",
        "እንደምን አደሩ",
        "እንደምን ዋሉ"
      ],
      "om": [
        "akkam",
        "nagaa",
        "akkam jirtu"
      ],
      "ar": [
        "مرحبا",
        "أهلا",
        "السلام عليكم",
        "صباح الخير",
        "مساء الخير"
      ]
    },
    "keywords": {},
    "answers": {
      "en": "Hello! I can help you with our website information, task process, published guidelines and Christmas Lucky Draw details. What would you like to know?",
      "es": "¡Hola! Puedo ayudarte con información del sitio, referencias a mercados, normas publicadas y detalles del Sorteo de Navidad. ¿Qué te gustaría saber?",
      "fr": "Bonjour ! Je peux vous aider avec les informations du site, les références des marketplaces, les règles publiées et les détails du Tirage de Noël. Que souhaitez-vous savoir ?",
      "am": "ሰላም! ስለ ድር ጣቢያው መረጃ፣ የገበያ ማጣቀሻዎች፣ የታተሙ ደንቦች እና የገና ዕጣ ዝርዝሮች ልረዳዎት እችላለሁ። ምን ማወቅ ይፈልጋሉ?",
      "om": "Akkam! Odeeffannoo marsariitii, wabii gabaa, seera maxxanfame fi ibsa Christmas Lucky Draw irratti isin gargaaruu nan danda’a. Maal beekuu barbaaddu?",
      "ar": "مرحبًا! يمكنني مساعدتك في معلومات الموقع ومراجع الأسواق والقواعد المنشورة وتفاصيل سحب جوائز عيد الميلاد. ما الذي ترغب في معرفته؟",
      "my": "မင်္ဂလာပါ။ ကျွန်ုပ်တို့ရဲ့ Website အချက်အလက်၊ Task လုပ်ငန်းစဉ်၊ ထုတ်ပြန်ထားတဲ့ လမ်းညွှန်ချက်နဲ့ Christmas Lucky Draw အကြောင်း ကူညီဖြေကြားပေးနိုင်ပါတယ်။ ဘာသိချင်ပါသလဲ။"
    },
    "link": null
  }
],

    localizedAnswers: {
  "en": {
    "repeated_deposit_questions": "You don't need to add funds for every task. An additional amount may be needed when an assigned order is higher than your available balance. Please review the amount and terms shown for that order before deciding.",
    "lucky_order_random_assignment": "A Lucky Order is an order our system assigns randomly during the task process. No one can predict in advance when one will appear. Check the order amount, requirements and commission displayed before deciding whether to proceed.",
    "task_assignment_source": "Merchants determine the tasks. You complete the assigned tasks through your work account by clicking the orders shown on the platform. The tasks are intended to help improve product visibility, sales conversion and quality.",
    "commission_expectations": "The job information says that store owners pay a daily commission for completed tasks. It does not specify a fixed commission rate or amount.",
    "lucky_order_frequency": "Lucky Orders are assigned randomly. We can't say in advance how often one will appear for an individual member.",
    "deposit_and_initial_capital": "To get started, our Onboarding Guide says you need a mobile phone, internet access and a little initial capital. It does not specify a fixed amount. Check the order amount and any additional amount displayed before accepting a task.",
    "withdrawal_timing": "For available funds, we advise submitting a withdrawal on the same day. After claim confirmation, our stated processing time is around 5–10 minutes, or up to 30 minutes during busy periods. Your bank may take additional time to show the funds.",
    "withdrawal_problem": "I'm sorry you're having trouble withdrawing. A pending order, funds not yet marked as available, or a request still being processed may be possible reasons. Under our rules, an order not submitted within 24 hours may be frozen and require review or resolution. Check your account status and order details; I can't view personal transactions in this chat.",
    "frozen_orders": "Under our order rules, an order not submitted within 24 hours may be frozen, and funds linked to it may be temporarily restricted. The order must go through the stated review, cancellation or settlement process before those funds can be released. I can't check an individual order here.",
    "commission_and_task_levels": "The job information does not specify task levels or fixed commission rates. It says that you complete platform orders through your work account to help merchants improve product visibility and sales performance, and that store owners pay a commission for completed tasks.",
    "refund_and_cancellation": "If you need to cancel an order or stop a task early, follow the cancellation conditions shown for that order. Some high-commission orders have specific cancellation or modification rules. Our published terms do not promise a universal refund amount or timeframe.",
    "personal_account_status": "I can explain our general procedures, but I can't access your personal account or transaction records through this chat. Please check your balance, order status and payment details in your account.",
    "platform_legitimacy_questions": "It's fair to ask. We provide information about our platform, participation guidelines and task process on this website. You can review those details here, and your assigned guide/mentor can explain anything you would like clarified.",
    "accusations_of_scamming_or_cheating": "I understand you're upset. Tell me what happened with the order, payment or withdrawal, and I'll direct you to the relevant information. Your assigned guide/mentor can explain the applicable process.",
    "abusive_or_insulting_language": "I'm here to help with your concern. I understand you may be frustrated, but please keep the conversation respectful so we can focus on the issue. Tell me whether this is about an order, payment or withdrawal.",
    "missing_or_stolen_funds_complaint": "I'm sorry you're having a problem with your funds. Please check your transaction history and withdrawal status, and keep the related records. I can't inspect your account here; your assigned guide/mentor can explain the review process.",
    "honesty_and_misrepresentation_concerns": "I want the information we provide to be clear and consistent. Please compare what you've been told with the relevant guidance on our website. If anything doesn't match, ask your assigned guide/mentor to explain the specific point before you decide how to proceed.",
    "trust_and_confidence_followup": "Trust is earned through transparency. You are welcome to independently review our published policies, procedures, and official information right here on this website. For any further questions, your assigned guide/mentor is available to assist you",
    "operations_verification": "We mainly help merchants increase the visibility of their products and improve sales performance. You use your work account to complete the tasks shown on the platform, helping improve product visibility, sales conversion and quality. The work description says you do not need to buy or sell products; you complete the tasks by clicking the orders shown on the platform. Store owners are stated to pay a commission for completed tasks. The work can be done online using a phone or computer and is described as part-time, with a relatively small time commitment.",
    "platform_overview": "We provide platform information, marketplace references and guidance for members participating in our task process. Our task model connects third-party merchant orders with eligible members who complete assigned store-related tasks. Merchants determine the tasks, and our system may randomly assign certain orders known as Lucky Orders.\n\nEach task may have different requirements, order amounts and commission rates.",
    "marketplaces": "Our Marketplace section currently lists Amazon, MercadoLibre, AliExpress and SHEIN. Their names and logos belong to their respective owners and are shown for identification only; this does not mean we're affiliated with or endorsed by them. Our MercadoLibre card currently opens a Wikipedia information page, not the official shopping site.",
    "getting_started": "To find what you need, use the main navigation or the Information Centre topics on our homepage. Each topic opens its own guidance. Use the language selector in the header to change the display language.",
    "rules": "Our Terms & Conditions explain website use, user responsibilities and participation guidelines. The page currently shows “Last Updated: March 2022.” Please review the wording on the page before relying on a particular term.",
    "privacy": "Our Privacy Policy explains how information submitted to our website and basic technical data may be used and protected. This support chat itself does not send messages to a server or save them in browser storage; messages clear when you close the chat or refresh the page.",
    "event_dates": "Our Christmas Lucky Draw program is scheduled for December 1–31, 2026. Winner selection and announcement are scheduled for January 1, 2027, with the announcement at 6:00 PM (18:00). Please check the event page for updates.",
    "event_prizes": "Our Christmas Lucky Draw page lists prizes for 100 winners: 4 iPhone 18 Pro Max units, 4 Samsung 55-inch 4K Smart TVs, 4 refrigerators, 12 smartwatches, 16 pairs of AirPods and 60 cash prizes of 50 USD each. For full details, open the “VIEW PROGRAM DETAILS” section.",
    "claim_deadline": "If you are selected, our event instructions ask you to complete the prize claim and delivery confirmation by January 4, 2027 at 6:00 PM (18:00). They also state that winners must respond and complete verification within 72 hours of the official notification.",
    "eligibility": "You may participate if you meet the event's account, Regular Member, age and delivery-region requirements. Our event rules state a maximum of one draw entry per eligible account unless an official notice says otherwise. I can't check your individual account eligibility here.",
    "winner_selection": "We plan to select winners randomly from eligible entries after the program period ends. We plan to announce winners or winning entry IDs through an official platform notice and contact selected participants through official platform messages or their registered contact details. Verify any notification before sharing information.",
    "website_troubleshooting": "If one of our pages isn't loading, try refreshing it, checking your internet connection and using an up-to-date browser. If an external marketplace link fails, visit that marketplace through an address you know to be official. I can't diagnose your device from this chat.",
    "contact": "You can find the Customer Support, Business Inquiries and Complaints & Assistance categories on our Contact & Support page. We don't currently list a direct email address, phone number or live-agent chat there, and this widget can't forward messages to a human agent. Please don't share sensitive account or payment details here.",
    "greeting": "Hello! I can help you with our website information, task process, published guidelines and Christmas Lucky Draw details. What would you like to know?"
  },
  "es": {
    "deposit_and_initial_capital": "Nuestra Guía de incorporación indica que necesitas un móvil, Internet y un pequeño capital inicial. No fija una cantidad. Revisa el importe del pedido antes de aceptar una tarea.",
    "repeated_deposit_questions": "No necesitas añadir fondos para cada tarea. Puede hacer falta un importe adicional si el pedido asignado supera tu saldo disponible. Revisa el importe y las condiciones antes de decidir.",
    "lucky_order_random_assignment": "Un Pedido Lucky es un pedido que nuestro sistema asigna al azar durante el proceso de tareas. No se puede prever cuándo aparecerá. Revisa el importe, los requisitos y la comisión mostrada antes de continuar.",
    "task_assignment_source": "Los comerciantes determinan las tareas. Completas las tareas asignadas desde tu cuenta de trabajo haciendo clic en los pedidos que aparecen en la plataforma. Las tareas tienen como objetivo mejorar la visibilidad de los productos, la conversión de ventas y la calidad.",
    "commission_and_task_levels": "La información del trabajo no especifica niveles de tareas ni tasas fijas de comisión. Indica que completas pedidos de la plataforma desde tu cuenta de trabajo para ayudar a los comerciantes a mejorar la visibilidad de sus productos y sus ventas, y que los propietarios de las tiendas pagan una comisión por las tareas completadas.",
    "commission_expectations": "La información del trabajo indica que los propietarios de las tiendas pagan una comisión diaria por las tareas completadas. No especifica una tasa ni un importe fijo de comisión.",
    "operations_verification": "Ayudamos principalmente a los comerciantes a aumentar la visibilidad de sus productos y mejorar el rendimiento de sus ventas. Utilizas tu cuenta de trabajo para completar las tareas que aparecen en la plataforma y ayudar a mejorar la visibilidad de los productos, la conversión de ventas y la calidad. La descripción del trabajo indica que no necesitas comprar ni vender productos; completas las tareas haciendo clic en los pedidos que aparecen en la plataforma. Se indica que los propietarios de las tiendas pagan una comisión por las tareas completadas. El trabajo puede realizarse en línea desde un teléfono o una computadora y se describe como de tiempo parcial, con una dedicación relativamente reducida.",
    "lucky_order_frequency": "Los Pedidos Lucky se asignan al azar. No podemos anticipar con qué frecuencia aparecerán para cada miembro.",
    "withdrawal_problem": "Lamento que tengas problemas para retirar. Puede haber un pedido pendiente, saldo aún no disponible o una solicitud en proceso. Según nuestras reglas, un pedido no enviado en 24 horas puede congelarse y requerir revisión. No puedo ver tus transacciones personales desde este chat."
  },
  "fr": {
    "deposit_and_initial_capital": "Notre guide de démarrage indique qu’il faut un téléphone, Internet et un petit capital initial. Aucun montant fixe n’est précisé. Vérifie le montant de la commande avant de l’accepter.",
    "repeated_deposit_questions": "Tu n’as pas besoin d’ajouter des fonds pour chaque tâche. Un montant supplémentaire peut être nécessaire si la commande dépasse ton solde disponible. Vérifie le montant et les conditions avant de décider.",
    "lucky_order_random_assignment": "Une commande Lucky est une commande attribuée au hasard par notre système pendant le processus de tâches. Personne ne peut prévoir quand elle apparaîtra. Vérifie le montant, les exigences et la commission avant de continuer.",
    "task_assignment_source": "Les commerçants déterminent les tâches. Vous effectuez les tâches attribuées depuis votre compte de travail en cliquant sur les commandes affichées sur la plateforme. Ces tâches visent à améliorer la visibilité des produits, la conversion des ventes et leur qualité.",
    "commission_and_task_levels": "Les informations sur le travail ne précisent ni niveaux de tâches ni taux de commission fixes. Elles indiquent que vous effectuez les commandes de la plateforme depuis votre compte de travail pour aider les commerçants à améliorer la visibilité de leurs produits et leurs ventes, et que les propriétaires de magasins versent une commission pour les tâches terminées.",
    "commission_expectations": "Les informations sur le travail indiquent que les propriétaires de magasins versent une commission quotidienne pour les tâches terminées. Aucun taux ni montant fixe de commission n’est précisé.",
    "operations_verification": "Nous aidons principalement les commerçants à accroître la visibilité de leurs produits et à améliorer leurs ventes. Vous utilisez votre compte de travail pour effectuer les tâches affichées sur la plateforme, afin d’améliorer la visibilité des produits, la conversion des ventes et leur qualité. La description du travail précise qu’il n’est pas nécessaire d’acheter ou de vendre des produits ; les tâches sont effectuées en cliquant sur les commandes affichées sur la plateforme. Il est indiqué que les propriétaires de magasins versent une commission pour les tâches terminées. Ce travail peut être effectué en ligne avec un téléphone ou un ordinateur et est présenté comme un emploi à temps partiel demandant relativement peu de temps.",
    "lucky_order_frequency": "Les commandes Lucky sont attribuées au hasard. Nous ne pouvons pas prévoir leur fréquence pour chaque membre.",
    "withdrawal_problem": "Je suis désolé que tu rencontres des difficultés de retrait. Une commande en attente, des fonds non disponibles ou une demande en cours peuvent en être la cause. Selon nos règles, une commande non soumise dans les 24 heures peut être gelée et nécessiter un examen. Je ne peux pas consulter tes transactions ici."
  },
  "am": {
    "deposit_and_initial_capital": "የመጀመሪያ መመሪያችን ለመጀመር ሞባይል፣ ኢንተርኔትና ትንሽ የመጀመሪያ ካፒታል እንደሚያስፈልግ ይገልጻል። ቋሚ መጠን አልተገለጸም። ተግባር ከመቀበልዎ በፊት የትዕዛዙን መጠን ይመልከቱ።",
    "repeated_deposit_questions": "ለእያንዳንዱ ተግባር ተጨማሪ ገንዘብ ማስገባት አያስፈልግም። የተመደበው ትዕዛዝ ከቀሪ ሂሳብዎ ሲበልጥ ተጨማሪ ገንዘብ ሊያስፈልግ ይችላል። ከመወሰንዎ በፊት የታየውን መጠንና ሁኔታዎች ይመልከቱ።",
    "lucky_order_random_assignment": "Lucky Order በተግባር ሂደት ውስጥ በስርዓታችን በዘፈቀደ የሚመደብ ትዕዛዝ ነው። መቼ እንደሚመጣ አስቀድሞ ማወቅ አይቻልም። ከመቀጠልዎ በፊት የትዕዛዙን መጠን፣ መስፈርቶችና ኮሚሽን ይመልከቱ።",
    "task_assignment_source": "ተግባራቱን ነጋዴዎች ይወስናሉ። በመድረኩ ላይ የሚታዩትን ትዕዛዞች በመጫን ከሥራ መለያዎ የተመደቡትን ተግባራት ያጠናቅቃሉ። ተግባራቱ የምርት ታይነትን፣ የሽያጭ ልወጣን እና ጥራትን ለማሻሻል የታሰቡ ናቸው።",
    "commission_and_task_levels": "የሥራው መረጃ የተግባር ደረጃዎችን ወይም ቋሚ የኮሚሽን መጠኖችን አይገልጽም። በሥራ መለያዎ በኩል በመድረኩ ላይ ያሉ ትዕዛዞችን በማጠናቀቅ ነጋዴዎች የምርት ታይነትንና ሽያጭን እንዲያሻሽሉ እንደሚረዱ እና የመደብር ባለቤቶች ለተጠናቀቁ ተግባራት ኮሚሽን እንደሚከፍሉ ይገልጻል።",
    "commission_expectations": "የሥራው መረጃ የመደብር ባለቤቶች ለተጠናቀቁ ተግባራት ዕለታዊ ኮሚሽን እንደሚከፍሉ ይገልጻል። የተወሰነ የኮሚሽን መጠን ወይም መጠነ-ገንዘብ አልተገለጸም።",
    "operations_verification": "በዋናነት ነጋዴዎች የምርቶቻቸውን ታይነት እንዲጨምሩ እና የሽያጭ አፈጻጸማቸውን እንዲያሻሽሉ እንረዳለን። በመድረኩ ላይ የሚታዩትን ተግባራት ለማጠናቀቅ የሥራ መለያዎን ይጠቀማሉ፤ ዓላማውም የምርት ታይነትን፣ የሽያጭ ልወጣን እና ጥራትን ማሻሻል ነው። በተሰጠው የሥራ መግለጫ መሠረት ምርቶችን መግዛት ወይም መሸጥ አያስፈልግም፤ በመድረኩ ላይ የሚታዩትን ትዕዛዞች በመጫን ተግባሮቹን ያከናውናሉ። ተግባሮች ሲጠናቀቁ የመደብር ባለቤቶች ኮሚሽን እንደሚከፍሉ ተገልጿል። ሥራውን በስልክ ወይም በኮምፒውተር በኦንላይን ማከናወን ይቻላል፤ የትርፍ ጊዜ ሥራ ሲሆን አነስተኛ ጊዜ እንደሚፈልግ ተገልጿል።",
    "lucky_order_frequency": "Lucky Orders በዘፈቀደ ይመደባሉ። ለእያንዳንዱ አባል ምን ያህል ጊዜ እንደሚመጡ አስቀድሞ ማረጋገጥ አንችልም።",
    "withdrawal_problem": "ገንዘብ ማውጣት ላይ ችግር ስላጋጠመዎት አዝናለሁ። ያልተጠናቀቀ ትዕዛዝ፣ ያልተዘጋጀ ቀሪ ሂሳብ ወይም በሂደት ላይ ያለ ጥያቄ ምክንያት ሊሆን ይችላል። በደንቦቻችን መሠረት በ24 ሰዓት ያልተላከ ትዕዛዝ ሊታገድ ይችላል። የግል ግብይትዎን ከዚህ ማየት አልችልም።"
  },
  "om": {
    "deposit_and_initial_capital": "Qajeelfamni jalqabaa keenya jalqabuuf bilbila, interneetii fi kaappitaala jalqabaa xiqqoo akka barbaachisu ibsa. Maallaqa murtaa’e hin kennu. Hojii fudhachuu dura maallaqa ajajaa ilaalaa.",
    "repeated_deposit_questions": "Hojii hundaaf maallaqa dabalataa galchuun hin barbaachisu. Ajajni ramadame maallaqa jiru yoo caale maallaqa dabalataa barbaachisuu danda’a. Murteessuu dura maallaqa fi haalawwan ajaja sanaa ilaalaa.",
    "lucky_order_random_assignment": "Lucky Order ajaja sirni keenya adeemsa hojii keessatti tasaan ramadu dha. Yoom akka dhufu dursee tilmaamuun hin danda’amu. Itti fufuuf murteessuu dura maallaqa, ulaagaalee fi komishinii agarsiifame ilaalaa.",
    "task_assignment_source": "Daldaltoonni hojiiwwan murteessu. Ajajoota platformii irratti mul’atan cuqaasuun account hojii keessanii irraa hojiiwwan ramadaman xumurtu. Hojiiwwan kun mul’achuu oomishaa, jijjiirama gurgurtaa fi qulqullina fooyyessuuf yaadaman.",
    "commission_and_task_levels": "Odeeffannoon hojii sadarkaa hojii ykn reetii komishinii murtaa’e hin ibsu. Account hojii keessan irraa ajajoota platformii xumuruun daldaltoonni mul’achuu oomishaa fi gurgurtaa akka fooyyessan gargaaruu, akkasumas abbootiin manneen daldalaa hojii xumurameef komishinii kaffaluu akka qaban ibsa.",
    "commission_expectations": "Odeeffannoon hojii abbootiin manneen daldalaa hojii xumurameef komishinii guyyaa guyyaa akka kaffalan ibsa. Reetiin ykn hammi komishinii murtaa’aan hin ibsamne.",
    "operations_verification": "Daldaltoonni oomisha isaanii caalaatti akka mul’atan fi gurgurtaan isaanii akka fooyya’u gargaaruun hojii keenya isa guddaa dha. Hojiiwwan platformii irratti mul’atan xumuruuf account hojii keessanii fayyadamtuu; kunis mul’achuu oomishaa, jijjiirama gurgurtaa fi qulqullina fooyyessuuf yaadame. Ibsi hojii kenname akka jedhu, oomisha bituun ykn gurguruun hin barbaachisu; ajajoota platformii irratti mul’atan cuqaasuun hojiiwwan xumurtu. Abbootiin manneen daldalaa hojii xumurameef komishinii akka kaffalan ibsameera. Hojii kana bilbila ykn kompiitara irratti online hojjechuun ni danda’ama; hojii yeroo muraasaa fi yeroo xiqqoo gaafatu jedhamee ibsameera.",
    "lucky_order_frequency": "Lucky Orders tasaan ramadamu. Miseensa tokkoof yeroo meeqa akka dhufu dursee ibsuu hin dandeenyu.",
    "withdrawal_problem": "Maallaqa baasuu irratti rakkoon isin mudachuu isaaf nan gadda. Ajajni hin xumuramne, maallaqni ammaaf baasuun hin danda’amne ykn gaaffiin adeemsa irra jiru sababii ta’uu danda’a. Seera keenya jalatti ajajni sa’aatii 24 keessatti hin ergamne ni cufamuu danda’a. Galmee dhuunfaa keessan as irraa ilaaluu hin danda’u."
  },
  "ar": {
    "deposit_and_initial_capital": "يذكر دليل البدء لدينا أنك تحتاج إلى هاتف محمول واتصال بالإنترنت ورأس مال أولي بسيط. لا يحدد مبلغًا ثابتًا. راجع مبلغ الطلب قبل قبول المهمة.",
    "repeated_deposit_questions": "لا تحتاج إلى إضافة أموال لكل مهمة. قد تحتاج إلى مبلغ إضافي إذا تجاوز الطلب المعيّن رصيدك المتاح. راجع المبلغ والشروط الظاهرة قبل اتخاذ القرار.",
    "lucky_order_random_assignment": "طلب Lucky هو طلب يعيّنه نظامنا عشوائيًا أثناء تنفيذ المهام. لا يمكن التنبؤ مسبقًا بموعد ظهوره. راجع مبلغ الطلب ومتطلباته والعمولة المعروضة قبل المتابعة.",
    "task_assignment_source": "يحدد التجار المهام. وتكمل المهام المخصصة من خلال حساب العمل الخاص بك بالنقر على الطلبات المعروضة على المنصة. وتهدف هذه المهام إلى تحسين ظهور المنتجات وتحويل المبيعات وجودتها.",
    "commission_and_task_levels": "لا تحدد معلومات العمل مستويات للمهام أو نسب عمولة ثابتة. وتذكر أنك تنجز طلبات المنصة من خلال حساب العمل لمساعدة التجار على تحسين ظهور منتجاتهم وأداء مبيعاتهم، وأن أصحاب المتاجر يدفعون عمولة مقابل المهام المكتملة.",
    "commission_expectations": "تذكر معلومات العمل أن أصحاب المتاجر يدفعون عمولة يومية مقابل المهام المكتملة. ولم يتم تحديد نسبة أو مبلغ ثابت للعمولة.",
    "operations_verification": "نساعد التجار بشكل أساسي على زيادة ظهور منتجاتهم وتحسين أداء مبيعاتهم. تستخدم حساب العمل الخاص بك لإكمال المهام المعروضة على المنصة، بهدف تحسين ظهور المنتجات وتحويل المبيعات وجودتها. يوضح وصف العمل أنك لست بحاجة إلى شراء المنتجات أو بيعها؛ بل تنجز المهام بالنقر على الطلبات المعروضة على المنصة. ويذكر الوصف أن أصحاب المتاجر يدفعون عمولة مقابل المهام المكتملة. يمكن أداء العمل عبر الإنترنت باستخدام هاتف أو كمبيوتر، وقد وُصف بأنه عمل بدوام جزئي لا يتطلب وقتًا كبيرًا.",
    "lucky_order_frequency": "يتم تعيين طلبات Lucky عشوائيًا. لا يمكننا تحديد عدد مرات ظهورها مسبقًا لكل عضو.",
    "withdrawal_problem": "نأسف لأنك تواجه صعوبة في السحب. قد يكون السبب طلبًا معلقًا أو رصيدًا غير متاح بعد أو طلبًا قيد المعالجة. وفقًا لقواعدنا، قد يتم تجميد الطلب الذي لم يُرسل خلال 24 ساعة ويحتاج إلى مراجعة. لا أستطيع الاطلاع على معاملاتك الشخصية هنا."
  },
  "my": {
    "repeated_deposit_questions": "လုပ်ငန်းတိုင်းအတွက် ငွေထပ်သွင်းရန် မလိုအပ်ပါဘူး။ သတ်မှတ်ပေးထားတဲ့ Order ပမာဏက သင့်လက်ကျန်ငွေထက် ပိုများနေတဲ့အခါ ငွေထပ်လိုနိုင်ပါတယ်။ ဆုံးဖြတ်ချက်မချမီ အဲဒီ Order မှာ ပြထားတဲ့ ပမာဏနဲ့ စည်းကမ်းချက်တွေကို စစ်ဆေးပါ။",
    "lucky_order_random_assignment": "Lucky Order ဆိုတာ Task လုပ်ငန်းစဉ်အတွင်း ကျွန်ုပ်တို့ရဲ့ System က ကျပန်းသတ်မှတ်ပေးတဲ့ Order ဖြစ်ပါတယ်။ ဘယ်အချိန်မှာ ပေါ်လာမယ်ဆိုတာ ကြိုတင်ခန့်မှန်းလို့ မရပါဘူး။ ဆက်လက်လုပ်ဆောင်ဖို့ မဆုံးဖြတ်မီ Order ပမာဏ၊ လိုအပ်ချက်နဲ့ ပြထားတဲ့ Commission ကို စစ်ဆေးပါ။",
    "task_assignment_source": "Task များကို ကုန်သည်များက သတ်မှတ်ပေးပါသည်။ Platform ပေါ်တွင် ပြသထားသော Order များကို သင့် Work Account မှတစ်ဆင့် နှိပ်၍ သတ်မှတ်ထားသော Task များကို ပြီးမြောက်အောင် လုပ်ဆောင်ရပါသည်။ ထို Task များသည် ထုတ်ကုန်မြင်နိုင်စွမ်း၊ အရောင်းပြောင်းလဲနှုန်းနှင့် အရည်အသွေး တိုးတက်စေရန် ရည်ရွယ်ပါသည်။",
    "commission_expectations": "အလုပ်အချက်အလက်အရ ပြီးမြောက်သော Task များအတွက် စတိုးဆိုင်ပိုင်ရှင်များက နေ့စဉ် Commission ပေးကြောင်း ဖော်ပြထားပါသည်။ သတ်မှတ်ထားသော Commission Rate သို့မဟုတ် ပမာဏအတိအကျကို မဖော်ပြထားပါ။",
    "lucky_order_frequency": "Lucky Order တွေကို ကျပန်းသတ်မှတ်တာဖြစ်ပါတယ်။ Member တစ်ဦးချင်းစီအတွက် ဘယ်နှစ်ကြိမ်ပေါ်လာမယ်ဆိုတာ ကြိုတင်မပြောနိုင်ပါဘူး။",
    "deposit_and_initial_capital": "စတင်အသုံးပြုဖို့ မိုဘိုင်းဖုန်း၊ အင်တာနက်နဲ့ အနည်းငယ်သော စတင်ရင်းနှီးငွေ လိုအပ်ကြောင်း ကျွန်ုပ်တို့ရဲ့ Onboarding Guide မှာ ဖော်ပြထားပါတယ်။ သတ်မှတ်ထားတဲ့ ပမာဏကိုတော့ မဖော်ပြထားပါဘူး။ Task ကို လက်မခံမီ Order ပမာဏနဲ့ ထပ်မံလိုအပ်နိုင်တဲ့ ပမာဏကို စစ်ဆေးပါ။",
    "withdrawal_timing": "ထုတ်ယူနိုင်တဲ့ လက်ကျန်ငွေကို ထိုနေ့အတွင်း Withdrawal တင်ရန် ကျွန်ုပ်တို့က အကြံပြုထားပါတယ်။ Claim အတည်ပြုပြီးနောက် ကျွန်ုပ်တို့ဖော်ပြထားတဲ့ Processing Time က ၅–၁၀ မိနစ်ခန့်ဖြစ်ပြီး အလုပ်များတဲ့အချိန်မှာ ၃၀ မိနစ်အထိ ကြာနိုင်ပါတယ်။ ဘဏ်ပေါ်မူတည်ပြီး ငွေဝင်ချိန် ထပ်ကြာနိုင်ပါတယ်။",
    "withdrawal_problem": "ငွေထုတ်ရာမှာ အခက်အခဲကြုံနေရတာ စိတ်မကောင်းပါဘူး။ မပြီးသေးတဲ့ Order ရှိခြင်း၊ လက်ကျန်ငွေကို ထုတ်ယူနိုင်တဲ့အခြေအနေ မဖြစ်သေးခြင်း၊ ဒါမှမဟုတ် Request ကို ဆောင်ရွက်နေဆဲဖြစ်ခြင်းတို့က ဖြစ်နိုင်တဲ့အကြောင်းရင်းတွေပါ။ ကျွန်ုပ်တို့ရဲ့ စည်းမျဉ်းအရ ၂၄ နာရီအတွင်း မတင်သွင်းတဲ့ Order ကို Freeze လုပ်ထားနိုင်ပါတယ်။ သင့် Account Status နဲ့ Order အသေးစိတ်ကို စစ်ဆေးပါ။ ဒီ Chat ကနေ ကိုယ်ပိုင် Transaction ကို မကြည့်နိုင်ပါဘူး။",
    "frozen_orders": "ကျွန်ုပ်တို့ရဲ့ Order စည်းမျဉ်းအရ ၂၄ နာရီအတွင်း မတင်သွင်းတဲ့ Order ကို Freeze လုပ်ထားနိုင်ပြီး အဲဒီ Order နဲ့ဆက်စပ်တဲ့ ငွေကို ယာယီကန့်သတ်ထားနိုင်ပါတယ်။ ငွေပြန်လည်ထုတ်ပေးနိုင်ဖို့ သတ်မှတ်ထားတဲ့ Review၊ Cancellation သို့မဟုတ် Settlement လုပ်ငန်းစဉ်ကို ဖြေရှင်းရပါမယ်။ ဒီ Chat ကနေ သီးခြား Order တစ်ခုရဲ့အခြေအနေကို မစစ်ဆေးနိုင်ပါဘူး။",
    "commission_and_task_levels": "အလုပ်အချက်အလက်တွင် Task Level သို့မဟုတ် ပုံသေ Commission Rate ကို သတ်မှတ်ဖော်ပြထားခြင်း မရှိပါ။ သင့် Work Account မှတစ်ဆင့် Platform ပေါ်ရှိ Order များကို လုပ်ဆောင်ခြင်းဖြင့် ကုန်သည်များ၏ ထုတ်ကုန်မြင်နိုင်စွမ်းနှင့် အရောင်းစွမ်းဆောင်ရည် တိုးတက်စေရန် ကူညီပေးပြီး ပြီးမြောက်သော Task များအတွက် စတိုးဆိုင်ပိုင်ရှင်များက Commission ပေးကြောင်း ဖော်ပြထားပါသည်။",
    "refund_and_cancellation": "Order ကို ပယ်ဖျက်လိုပါက သို့မဟုတ် Task ကို စောစီးစွာ ရပ်ဆိုင်းလိုပါက အဲဒီ Order မှာ ဖော်ပြထားတဲ့ Cancellation စည်းကမ်းချက်တွေကို လိုက်နာပါ။ High-Commission Order အချို့မှာ သီးခြားပယ်ဖျက်ခြင်းနဲ့ ပြင်ဆင်ခြင်းဆိုင်ရာ သတ်မှတ်ချက်တွေ ရှိနိုင်ပါတယ်။ ယေဘုယျ Refund ပမာဏ သို့မဟုတ် အချိန်ကာလတစ်ခုကို ကျွန်ုပ်တို့ရဲ့ ထုတ်ပြန်ထားတဲ့ စည်းကမ်းချက်တွေမှာ အာမခံမထားပါဘူး။",
    "personal_account_status": "ယေဘုယျလုပ်ငန်းစဉ်တွေကို ရှင်းပြပေးနိုင်ပေမဲ့ ဒီ Chat ကနေ သင့်ကိုယ်ပိုင် Account သို့မဟုတ် Transaction မှတ်တမ်းတွေကို ဝင်ကြည့်လို့ မရပါဘူး။ သင့် Account ထဲမှာ Balance၊ Order Status နဲ့ Payment အသေးစိတ်ကို စစ်ဆေးပါ။",
    "platform_legitimacy_questions": "မေးမြန်းတာကို နားလည်ပါတယ်။ ကျွန်ုပ်တို့ရဲ့ Website မှာ Platform အကြောင်း၊ ပါဝင်ဆောင်ရွက်မှု လမ်းညွှန်ချက်တွေနဲ့ Task လုပ်ငန်းစဉ်ကို ဖော်ပြထားပါတယ်။ ဒီအသေးစိတ်တွေကို ပြန်လည်ကြည့်ရှုနိုင်ပြီး မရှင်းလင်းတဲ့အချက်တွေကို သင့် Guide/Mentor က ရှင်းပြပေးနိုင်ပါတယ်။",
    "accusations_of_scamming_or_cheating": "သင်စိတ်မကျေနပ်ဖြစ်နေတာကို နားလည်ပါတယ်။ Order၊ Payment သို့မဟုတ် Withdrawal နဲ့ပတ်သက်ပြီး ဘာဖြစ်ခဲ့တယ်ဆိုတာ ပြောပြပါ။ သက်ဆိုင်ရာ အချက်အလက်နဲ့ လုပ်ငန်းစဉ်ကို ညွှန်ပြပေးပါမယ်။ သင့် Guide/Mentor ကလည်း သက်ဆိုင်ရာလုပ်ထုံးလုပ်နည်းကို ရှင်းပြပေးနိုင်ပါတယ်။",
    "abusive_or_insulting_language": "သင့်ပြဿနာကို ကူညီဖြေရှင်းပေးဖို့ ဒီနေရာမှာ ရှိနေပါတယ်။ စိတ်မကျေနပ်တာကို နားလည်ပေမဲ့ အကြောင်းအရာကို ထိရောက်စွာ ဆွေးနွေးနိုင်ဖို့ အပြန်အလှန်လေးစားစွာ ပြောဆိုပေးပါ။ သင့်ကိစ္စက Order၊ Payment ဒါမှမဟုတ် Withdrawal နဲ့ သက်ဆိုင်တာလား ပြောပြပါ။",
    "missing_or_stolen_funds_complaint": "ငွေကြေးနဲ့ပတ်သက်ပြီး ပြဿနာကြုံနေရတာ စိတ်မကောင်းပါဘူး။ သင့် Transaction History နဲ့ Withdrawal Status ကို စစ်ဆေးပြီး သက်ဆိုင်ရာမှတ်တမ်းတွေကို သိမ်းထားပါ။ ဒီ Chat ကနေ သင့် Account ကို တိုက်ရိုက်မစစ်နိုင်ပါဘူး။ သင့် Guide/Mentor က ပြန်လည်စစ်ဆေးမှုလုပ်ငန်းစဉ်ကို ရှင်းပြပေးနိုင်ပါတယ်။",
    "honesty_and_misrepresentation_concerns": "ကျွန်ုပ်တို့ပေးတဲ့ အချက်အလက်တွေကို ရှင်းလင်းပြီး တစ်သမတ်တည်းဖြစ်စေချင်ပါတယ်။ သင့်ကို ပြောပြထားတဲ့အချက်တွေနဲ့ ကျွန်ုပ်တို့ Website ပေါ်က သက်ဆိုင်ရာလမ်းညွှန်ချက်တွေကို နှိုင်းယှဉ်ကြည့်ပါ။ မကိုက်ညီတာရှိရင် ဆက်မလုပ်ခင် သင့် Guide/Mentor ကို အဲဒီအချက်အတိအကျ ရှင်းပြခိုင်းပါ။",
    "trust_and_confidence_followup": "ယုံကြည်မှုဆိုတာ ပွင့်လင်းမြင်သာမှုကနေ တည်ဆောက်ရတာပါ။ ကျွန်ုပ်တို့ ထုတ်ပြန်ထားတဲ့ မူဝါဒတွေ၊ လုပ်ထုံးလုပ်နည်းတွေနဲ့ တရားဝင်အချက်အလက်တွေကို ဒီ Website မှာ ကိုယ်တိုင်လေ့လာနိုင်ပါတယ်။ ထပ်မံမေးမြန်းလိုတာရှိရင် သင့် Guide/Mentor က ကူညီပေးနိုင်ပါတယ်။",
    "operations_verification": "ကျွန်ုပ်တို့သည် ကုန်သည်များ၏ ထုတ်ကုန်များကို ပိုမိုမြင်သာစေရန်နှင့် အရောင်းစွမ်းဆောင်ရည် တိုးတက်စေရန် အဓိက ကူညီပေးပါသည်။ Platform ပေါ်တွင် ပြသထားသော Task များကို သင့် Work Account မှတစ်ဆင့် လုပ်ဆောင်ပြီး ထုတ်ကုန်မြင်နိုင်စွမ်း၊ အရောင်းပြောင်းလဲနှုန်းနှင့် အရည်အသွေး တိုးတက်စေရန် ရည်ရွယ်ပါသည်။ ပေးထားသော အလုပ်ဖော်ပြချက်အရ ကုန်ပစ္စည်း ဝယ်ယူခြင်း သို့မဟုတ် ရောင်းချခြင်း မလိုအပ်ဘဲ Platform ပေါ်ရှိ Order များကို နှိပ်၍ Task များကို လုပ်ဆောင်ရပါသည်။ Task ပြီးဆုံးပါက စတိုးဆိုင်ပိုင်ရှင်များက Commission ပေးကြောင်း ဖော်ပြထားပါသည်။ ဖုန်း သို့မဟုတ် ကွန်ပျူတာဖြင့် Online မှ လုပ်ဆောင်နိုင်ပြီး အချိန်ပိုင်းအလုပ်ဖြစ်ကာ အချိန်များစွာ ပေးရန်မလိုကြောင်း ဖော်ပြထားပါသည်။",
    "platform_overview": "ကျွန်ုပ်တို့သည် Task လုပ်ငန်းစဉ်တွင် ပါဝင်သော Member များအတွက် Platform အချက်အလက်၊ Marketplace ဆိုင်ရာ ရည်ညွှန်းချက်များနှင့် လမ်းညွှန်ချက်များကို ပေးပါသည်။ ကျွန်ုပ်တို့၏ Task Model သည် ပြင်ပကုန်သည်များ၏ Order များကို သတ်မှတ်ပေးထားသော Store ဆိုင်ရာ Task များကို ပြီးမြောက်စေသော အရည်အချင်းပြည့်မီသည့် Member များနှင့် ချိတ်ဆက်ပေးပါသည်။ Task များကို ကုန်သည်များက သတ်မှတ်ပြီး Lucky Order ဟုခေါ်သော Order အချို့ကို ကျွန်ုပ်တို့၏ System က ကျပန်းသတ်မှတ်ပေးနိုင်ပါသည်။\n\nTask တစ်ခုချင်းစီတွင် လိုအပ်ချက်များ၊ Order ပမာဏများနှင့် Commission Rate များ ကွဲပြားနိုင်ပါသည်။",
    "marketplaces": "ကျွန်ုပ်တို့ရဲ့ Marketplace အပိုင်းမှာ Amazon၊ MercadoLibre၊ AliExpress နဲ့ SHEIN တို့ကို ဖော်ပြထားပါတယ်။ အမည်နဲ့ Logo တွေဟာ သက်ဆိုင်ရာပိုင်ရှင်တွေရဲ့ ပိုင်ဆိုင်မှုဖြစ်ပြီး ခွဲခြားသိရှိရန်သာ ဖော်ပြထားတာပါ။ ပူးပေါင်းမှု သို့မဟုတ် ထောက်ခံမှုကို မဆိုလိုပါဘူး။ MercadoLibre Card က လက်ရှိမှာ တရားဝင် Shopping Website မဟုတ်ဘဲ Wikipedia ကို ဖွင့်ပေးပါတယ်။",
    "getting_started": "လိုအပ်တဲ့အချက်အလက်ကို ရှာဖို့ Homepage ရဲ့ Main Navigation သို့မဟုတ် Information Centre ခေါင်းစဉ်တွေကို အသုံးပြုပါ။ ခေါင်းစဉ်တစ်ခုစီမှာ သီးခြားလမ်းညွှန်ချက်တွေ ရှိပါတယ်။ ဘာသာစကားပြောင်းဖို့ Header ပေါ်က Language Selector ကို အသုံးပြုပါ။",
    "rules": "ကျွန်ုပ်တို့ရဲ့ Terms & Conditions မှာ Website အသုံးပြုမှု၊ အသုံးပြုသူတာဝန်နဲ့ ပါဝင်ဆောင်ရွက်မှုလမ်းညွှန်ချက်တွေကို ဖော်ပြထားပါတယ်။ စာမျက်နှာမှာ “Last Updated: March 2022” လို့ ပြထားတာကြောင့် စည်းကမ်းတစ်ခုကို အားကိုးမလုပ်ဆောင်မီ အဲဒီစာမျက်နှာမှာ စာသားအပြည့်အစုံကို စစ်ဆေးပါ။",
    "privacy": "ကျွန်ုပ်တို့ရဲ့ Privacy Policy မှာ Website ကို ပေးပို့တဲ့ အချက်အလက်နဲ့ အခြေခံနည်းပညာဆိုင်ရာ အချက်အလက်တွေကို ဘယ်လိုအသုံးပြုကာ ကာကွယ်သလဲဆိုတာ ရှင်းပြထားပါတယ်။ ဒီ Support Chat က Message တွေကို Server ဆီမပို့သလို Browser Storage ထဲမှာလည်း မသိမ်းပါဘူး။ Chat ပိတ်တာ သို့မဟုတ် Page Refresh လုပ်တာနဲ့ Message တွေ ရှင်းသွားပါတယ်။",
    "event_dates": "ကျွန်ုပ်တို့ရဲ့ Christmas Lucky Draw အစီအစဉ်ကာလကို ၂၀၂၆ ဒီဇင်ဘာ ၁ ရက်မှ ၃၁ ရက်အထိ သတ်မှတ်ထားပါတယ်။ Winner ရွေးချယ်ခြင်းနဲ့ ကြေညာခြင်းကို ၂၀၂၇ ဇန်နဝါရီ ၁ ရက်မှာ ပြုလုပ်ရန် စီစဉ်ထားပြီး ညနေ ၆:၀၀ နာရီမှာ ကြေညာရန် သတ်မှတ်ထားပါတယ်။ ပြင်ဆင်ချက်ရှိမရှိ Event စာမျက်နှာကို ကြည့်ပါ။",
    "event_prizes": "ကျွန်ုပ်တို့ရဲ့ Christmas Lucky Draw စာမျက်နှာမှာ အနိုင်ရသူ ၁၀၀ ဦးအတွက် iPhone 18 Pro Max ၄ လုံး၊ Samsung 55-inch 4K Smart TV ၄ လုံး၊ ရေခဲသေတ္တာ ၄ လုံး၊ Smartwatch ၁၂ လုံး၊ AirPods ၁၆ စုံနဲ့ တစ်ဦးလျှင် 50 USD Cash Prize ၆၀ ဆုကို ဖော်ပြထားပါတယ်။ အသေးစိတ်အတွက် “VIEW PROGRAM DETAILS” ကို ဝင်ကြည့်ပါ။",
    "claim_deadline": "အနိုင်ရသူအဖြစ် ရွေးချယ်ခံရပါက ဆုလက်ခံခြင်းနဲ့ ပို့ဆောင်မှုအတည်ပြုခြင်းကို ၂၀၂၇ ဇန်နဝါရီ ၄ ရက် ညနေ ၆:၀၀ နာရီမတိုင်မီ ပြီးစီးရန် Event လမ်းညွှန်ချက်မှာ ဖော်ပြထားပါတယ်။ တရားဝင်အသိပေးချက်ရရှိပြီး ၇၂ နာရီအတွင်း ပြန်လည်တုံ့ပြန်ပြီး Verification ပြီးစီးရမယ်လို့လည်း ဖော်ပြထားပါတယ်။",
    "eligibility": "Event မှာ ပါဝင်ဖို့ Active ဖြစ်ပြီး Verified လုပ်ထားတဲ့ Account၊ Regular Member သတ်မှတ်ချက်၊ အသက်နဲ့ ပို့ဆောင်နိုင်တဲ့ဒေသဆိုင်ရာ လိုအပ်ချက်တွေကို ပြည့်မီရပါမယ်။ တရားဝင်ကြေညာချက်မှာ အခြားသတ်မှတ်ချက်မရှိပါက Account တစ်ခုလျှင် Entry တစ်ခုသာ ခွင့်ပြုထားပါတယ်။ ဒီ Chat ကနေ သင့် Account ရဲ့ အရည်အချင်းကို မစစ်နိုင်ပါဘူး။",
    "winner_selection": "အစီအစဉ်ကာလပြီးဆုံးပြီးနောက် အရည်အချင်းပြည့်မီတဲ့ Entry တွေထဲက Winner တွေကို ကျပန်းရွေးချယ်ရန် စီစဉ်ထားပါတယ်။ အနိုင်ရသူ သို့မဟုတ် Entry ID ကို တရားဝင် Platform ကြေညာချက်မှာ ဖော်ပြပြီး Official Message သို့မဟုတ် မှတ်ပုံတင်ထားတဲ့ ဆက်သွယ်ရန်အချက်အလက်ကနေ အသိပေးရန် စီစဉ်ထားပါတယ်။ ကိုယ်ရေးအချက်အလက် မပေးမီ အသိပေးချက်ကို စစ်ဆေးပါ။",
    "website_troubleshooting": "ကျွန်ုပ်တို့ရဲ့ Page မဖွင့်ရင် Refresh လုပ်ပါ၊ Internet Connection ကို စစ်ဆေးပါ၊ Browser ကို Update လုပ်ပြီး ပြန်ဖွင့်ပါ။ ပြင်ပ Marketplace Link တစ်ခုတည်း မရတာဆိုရင် အဲဒီ Marketplace ရဲ့ တရားဝင် Address ကနေ ဝင်ပါ။ ဒီ Chat ကနေ သင့်စက်ပစ္စည်းကို မစစ်ဆေးနိုင်ပါဘူး။",
    "contact": "ကျွန်ုပ်တို့ရဲ့ Contact & Support စာမျက်နှာမှာ Customer Support၊ Business Inquiries နဲ့ Complaints & Assistance အမျိုးအစားတွေကို တွေ့နိုင်ပါတယ်။ လက်ရှိမှာ တိုက်ရိုက် Email၊ ဖုန်းနံပါတ် ဒါမှမဟုတ် Live Agent Chat ကို မဖော်ပြထားသေးပါဘူး။ ဒီ Widget က လူကိုယ်တိုင်ဖြေကြားမယ့် ကိုယ်စားလှယ်ဆီ Message ပို့မပေးနိုင်ပါဘူး။",
    "greeting": "မင်္ဂလာပါ။ ကျွန်ုပ်တို့ရဲ့ Website အချက်အလက်၊ Task လုပ်ငန်းစဉ်၊ ထုတ်ပြန်ထားတဲ့ လမ်းညွှန်ချက်နဲ့ Christmas Lucky Draw အကြောင်း ကူညီဖြေကြားပေးနိုင်ပါတယ်။ ဘာသိချင်ပါသလဲ။"
  }
},

    additionalPatterns: {
      my: {
              "deposit_and_initial_capital": [
                      "စတင်ဖို့ အရင်းအနှီးလိုလား",
                      "အရင်းအနှီး ဘယ်လောက်လိုလဲ",
                      "ငွေဘယ်လောက်သွင်းရမလဲ",
                      "ငွေသွင်းရမလား",
                      "deposit လုပ်ရမလား",
                      "စတင်ဖို့ ဘယ်လောက်လိုလဲ",
                      "စဖို့ ပိုက်ဆံလိုလား"
              ],
              "withdrawal_timing": [
                      "ငွေထုတ်ဖို့ ဘယ်လောက်ကြာမလဲ",
                      "ငွေဘယ်တော့ရမလဲ",
                      "ထုတ်ငွေ ဘယ်လောက်ကြာမလဲ",
                      "withdrawal ဘယ်လောက်ကြာမလဲ",
                      "ငွေလွှဲတာ ဘယ်လောက်ကြာမလဲ"
              ],
              "withdrawal_problem": [
                      "ဘာလို့ ငွေထုတ်မရတာလဲ",
                      "ဘာကြောင့် ငွေထုတ်လို့မရတာလဲ",
                      "ငွေထုတ်မရဘူး",
                      "ငွေထုတ်လို့မရဘူး",
                      "ငွေထုတ်တာ ပိတ်ထားတယ်",
                      "ငွေထုတ်ဖို့ အဆင်မပြေဘူး"
              ],
              "frozen_orders": [
                      "order freeze ဖြစ်တာ ဘာကြောင့်လဲ",
                      "order freeze ဖြစ်ရင် ဘာလုပ်ရမလဲ",
                      "၂၄ နာရီအတွင်း order မပြီးရင် ဘာဖြစ်မလဲ",
                      "order ကို freeze လုပ်ထားတယ်",
                      "ငွေတွေ freeze ဖြစ်နေတယ်"
              ],
              "commission_expectations": [
                      "ကော်မရှင် ဘယ်လောက်ရလဲ",
                      "commission ဘယ်လောက်ရနိုင်လဲ",
                      "ကော်မရှင် ဘယ်လောက်ရနိုင်လဲ"
              ],
              "commission_and_task_levels": [
                      "commission ဘယ်လိုတွက်တာလဲ",
                      "task level ဆိုတာဘာလဲ",
                      "အော်ဒါပမာဏက ဘာလို့များနေတာလဲ"
              ],
              "refund_and_cancellation": [
                      "ငွေပြန်အမ်းလို့ရလား",
                      "refund ရနိုင်လား",
                      "order ပယ်ဖျက်လို့ရလား",
                      "ငွေပြန်ရနိုင်မလား",
                      "အော်ဒါကို cancel လုပ်လို့ရလား"
              ],
              "personal_account_status": [
                      "ငါ့ account balance ဘယ်လောက်လဲ",
                      "ငါ့အကောင့်အခြေအနေ ဘယ်လိုရှိလဲ",
                      "ငါ့ order status ကို စစ်ပေးပါ",
                      "ငါ့ commission ဘယ်လောက်လဲ"
              ],
              "platform_legitimacy_questions": [
                      "ဒါ လိမ်လည်မှုလား",
                      "ဒီ platform က လိမ်တာလား",
                      "ဒါ scam လား",
                      "တကယ်ဟုတ်ရဲ့လား",
                      "ဒီလုပ်ငန်းက အစစ်လား"
              ],
              "accusations_of_scamming_or_cheating": [
                      "မင်းတို့ လိမ်လည်သူတွေပဲ",
                      "မင်းတို့ လိမ်စားနေတာ",
                      "မင်းတို့က လိမ်လည်သူတွေပဲ",
                      "မင်းတို့က လူလိမ်တွေပဲ"
              ],
              "abusive_or_insulting_language": [
                      "မင်းကို ဆဲချင်တယ်",
                      "မိုက်ရိုင်းတဲ့စကားလုံး",
                      "မင်းက မိုက်မဲတယ်"
              ],
              "missing_or_stolen_funds_complaint": [
                      "ငါ့ငွေကို ခိုးသွားတယ်",
                      "ငွေတွေ ပျောက်သွားတယ်",
                      "ငါ့ငွေ ဘယ်ရောက်သွားလဲ",
                      "ငွေပြန်မရသေးဘူး",
                      "ငါ့ငွေ မရသေးဘူး",
                      "ငွေကို ပြန်မပေးသေးဘူး"
              ],
              "honesty_and_misrepresentation_concerns": [
                      "မင်းတို့ လိမ်နေတာလား",
                      "ငါ့ကို လိမ်နေတာလား",
                      "အမှန်ပြောနေတာလား",
                      "မင်းတို့ အမှန်မပြောဘူး",
                      "မင်းတို့ကို ဘယ်လိုယုံရမလဲ"
              ],
              "trust_and_confidence_followup": [
                      "ဒါက စိတ်ချရလား",
                      "ဒါကို ယုံကြည်လို့ရလား",
                      "ဘယ်လို ယုံကြည်ရမလဲ",
                      "မင်းကို ဘယ်လိုယုံရမလဲ",
                      "တကယ် စိတ်ချရတာလား"
              ],
              "operations_verification": [
                      "ဒီ platform ဘယ်လိုအလုပ်လုပ်တာလဲ",
                      "အလုပ်လုပ်ပုံကို ရှင်းပြပါ",
                      "task တွေ ဘယ်လိုလုပ်ရတာလဲ",
                      "တစ်နေ့ ဘယ်လောက်အချိန်လိုလဲ",
                      "akkamitti platform kun hojjeta",
                      "platform kun akkamitti hojjeta",
                      "waltajjii kun akkamitti hojjeta"
              ],
              "platform_overview": [
                      "ဒီ website က ဘာလဲ",
                      "craigslist mall ဆိုတာဘာလဲ",
                      "ဒီ platform အကြောင်း ရှင်းပြပါ",
                      "ဒီဆိုဒ်က ဘာအတွက်လဲ"
              ],
              "marketplaces": [
                      "ဘယ် marketplace တွေ ပါလဲ",
                      "amazon link ဘယ်မှာလဲ",
                      "ဈေးဝယ်ဆိုဒ်တွေ ဘယ်မှာရှိလဲ",
                      "mercadolibre link က ဘာကိုဖွင့်တာလဲ"
              ],
              "getting_started": [
                      "ဘယ်လိုစရမလဲ",
                      "စတင်ဖို့ ဘာလုပ်ရမလဲ",
                      "ဒီ website ကို ဘယ်လိုသုံးရမလဲ"
              ],
              "rules": [
                      "စည်းမျဉ်းတွေ ဘယ်မှာလဲ",
                      "terms and conditions ကို ဘယ်မှာကြည့်ရမလဲ",
                      "platform rules တွေ ရှင်းပြပါ"
              ],
              "privacy": [
                      "ကိုယ်ရေးအချက်အလက်တွေ ဘယ်လိုသုံးလဲ",
                      "privacy policy ဘယ်မှာလဲ",
                      "chat မှတ်တမ်း သိမ်းထားလား",
                      "message တွေကို သိမ်းထားလား"
              ],
              "event_dates": [
                      "christmas lucky draw ဘယ်နေ့လဲ",
                      "အစီအစဉ်က ဘယ်နေ့ပြီးလဲ",
                      "winner ကို ဘယ်နေ့ကြေညာမလဲ",
                      "ကံစမ်းမဲကာလ ဘယ်အချိန်လဲ"
              ],
              "event_prizes": [
                      "ဆုတွေ ဘာတွေလဲ",
                      "ဆုဘယ်နှစ်ဆုရှိလဲ",
                      "အနိုင်ရသူ ဘယ်နှစ်ယောက်လဲ",
                      "christmas lucky draw မှာ ဘာဆုရမလဲ"
              ],
              "claim_deadline": [
                      "ဆုကို ဘယ်နေ့နောက်ဆုံးယူရမလဲ",
                      "ဆုလက်ခံဖို့ နောက်ဆုံးရက် ဘယ်နေ့လဲ",
                      "winner ဖြစ်ရင် ဘယ်လောက်အချိန်အတွင်း ပြန်ဖြေရမလဲ"
              ],
              "eligibility": [
                      "ဘယ်သူတွေ ပါဝင်ခွင့်ရှိလဲ",
                      "ကံစမ်းမဲမှာ ပါဝင်လို့ရလား",
                      "ကျွန်တော် ပါဝင်ခွင့်ရှိလား"
              ],
              "winner_selection": [
                      "winner ကို ဘယ်လိုရွေးတာလဲ",
                      "အနိုင်ရသူတွေကို ဘယ်လိုကြေညာမလဲ",
                      "ကံစမ်းမဲကို ဘယ်လိုရွေးချယ်တာလဲ"
              ],
              "website_troubleshooting": [
                      "website ဖွင့်မရဘူး",
                      "link အလုပ်မလုပ်ဘူး",
                      "page မတက်ဘူး",
                      "website error တက်နေတယ်"
              ],
              "contact": [
                      "support ကို ဘယ်လိုဆက်သွယ်ရမလဲ",
                      "ဘယ်သူ့ကို မေးရမလဲ",
                      "တိုင်ကြားချင်ပါတယ်",
                      "လူနဲ့ တိုက်ရိုက်စကားပြောလို့ရလား"
              ],
              "greeting": [
                      "မင်္ဂလာပါ",
                      "ဟယ်လို",
                      "နေကောင်းလား"
              ]
      }
    },


    fallback: {
      en: "I could not find a confirmed answer in the published information available to this assistant. Could you rephrase your question or choose one of the topics above? I will not guess about personal accounts, payments, deposits, withdrawals or promised earnings.",
      es: "No encontré una respuesta confirmada en la información publicada disponible para este asistente. ¿Puedes reformular la pregunta o elegir uno de los temas anteriores? No haré suposiciones sobre cuentas personales, pagos, depósitos, retiros ni ganancias prometidas.",
      fr: "Je n’ai pas trouvé de réponse confirmée dans les informations publiées disponibles pour cet assistant. Pourriez-vous reformuler votre question ou choisir l’un des sujets ci-dessus ? Je ne ferai aucune supposition concernant les comptes personnels, les paiements, les dépôts, les retraits ou les gains promis.",
      am: "ለዚህ ረዳት በሚገኘው የታተመ መረጃ ውስጥ የተረጋገጠ መልስ አላገኘሁም። ጥያቄዎን በሌላ መንገድ ይጻፉ ወይም ከላይ ካሉት ርዕሶች አንዱን ይምረጡ። ስለ ግል መለያ፣ ክፍያ፣ ተቀማጭ ወይም ገንዘብ ማውጣት ግምት አልሰጥም።",
      om: "Odeeffannoo maxxanfame gargaaraa kanaaf jiru keessatti deebii mirkanaa’e hin arganne. Gaaffii keessan irra deebitanii barreessaa ykn mata-duree armaan olitti argamu keessaa filadhaa. Account dhuunfaa, kaffaltii, kuusaa, baasii ykn galii waadaa galame irratti tilmaama hin kennu.",
      ar: "لم أجد إجابة مؤكدة ضمن المعلومات المنشورة المتاحة لهذا المساعد. هل يمكنك إعادة صياغة سؤالك أو اختيار أحد الموضوعات أعلاه؟ لن أخمّن بشأن الحسابات الشخصية أو المدفوعات أو الإيداعات أو السحوبات أو الأرباح الموعودة.",
      my: "ဒီ Assistant မှာ ရရှိနိုင်တဲ့ Website ထုတ်ပြန်ချက်များအတွင်း သင့်မေးခွန်းအတွက် အတည်ပြုထားတဲ့ အဖြေကို မတွေ့ပါဘူး။ မေးခွန်းကို အခြားနည်းနဲ့ ပြန်မေးပါ သို့မဟုတ် အပေါ်မှာရှိတဲ့ ခေါင်းစဉ်တစ်ခုကို ရွေးချယ်ပါ။ ကိုယ်ပိုင် Account၊ ငွေပေးချေမှု၊ Deposit၊ Withdrawal သို့မဟုတ် ကတိပြုထားတဲ့ ဝင်ငွေများအကြောင်းကို ခန့်မှန်းပြီး မဖြေပါဘူး။"
    },

    clarification: {
      en: "I want to make sure I understand correctly. Are you asking about the website, marketplace links, event details, published rules or a personal account/payment issue?",
      es: "Quiero asegurarme de entenderte correctamente. ¿Preguntas por el sitio web, los enlaces a mercados, los detalles del evento, las normas publicadas o un asunto personal de cuenta o pago?",
      fr: "Je veux m’assurer d’avoir bien compris. Votre question concerne-t-elle le site, les liens des marketplaces, l’événement, les règles publiées ou un problème personnel de compte ou de paiement ?",
      am: "በትክክል መረዳቴን ማረጋገጥ እፈልጋለሁ። ስለ ድር ጣቢያው፣ የገበያ አገናኞች፣ የዝግጅት ዝርዝሮች፣ የታተሙ ደንቦች ወይስ የግል መለያ/ክፍያ ጉዳይ ነው?",
      om: "Sirriitti hubachuu koo mirkaneeffachuu barbaada. Gaaffiin keessan waa’ee marsariitii, links gabaa, ibsa sagantaa, seera maxxanfame moo dhimma account ykn kaffaltii dhuunfaa ti?",
      ar: "أريد التأكد من فهم سؤالك بشكل صحيح. هل تسأل عن الموقع أو روابط الأسواق أو تفاصيل الفعالية أو القواعد المنشورة أم عن مسألة شخصية تتعلق بالحساب أو الدفع؟",
      my: "သင့်မေးခွန်းကို မှန်ကန်စွာ နားလည်ကြောင်း သေချာစေချင်ပါတယ်။ Website အကြောင်း၊ Marketplace Link များ၊ Event အသေးစိတ်၊ ထုတ်ပြန်ထားတဲ့ စည်းမျဉ်းများ ဒါမှမဟုတ် ကိုယ်ပိုင် Account/Payment ကိစ္စအကြောင်း မေးတာလား။"
    }
  };
})(window);