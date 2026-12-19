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
                        "en": "Not every task requires an additional deposit. Extra funds may be needed when an assigned order exceeds the available balance. The information does not guarantee that every added amount is immediately refundable; review the written amount and terms before deciding."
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
                              "how does the lucky order work"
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
                        "en": "A Lucky Order is described as an order assigned randomly by the system, so it cannot be predicted in advance. Review the order amount and requirements shown for that task."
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
                        "en": "The task information says merchants determine the tasks. A Lucky Order, when assigned, is described as being selected randomly by the system."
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
                        "en": "Commission depends on the assigned task. The published guidelines describe rates of 30%–50% for certain high-commission orders; this is not a guaranteed earning. Check the commission shown for the specific task."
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
                        "en": "The task information describes Lucky Orders as random but does not establish a guaranteed frequency. It cannot confirm how often a particular member will receive one."
                  }
            },
      {
        id: "deposit_and_initial_capital",
        priority: 99,
        patterns: {
          en: ["do i need initial capital", "how much initial capital is needed", "how much do i need to deposit", "is an initial deposit required", "what amount is needed to start", "should i deposit", "should i deposit money", "does the platform require a deposit", "how much money is required to begin"],
          es: ["necesito capital inicial", "cuanto capital inicial se necesita", "cuánto capital inicial se necesita", "cuanto debo depositar", "cuánto debo depositar", "se requiere un deposito inicial", "se requiere un depósito inicial"],
          fr: ["faut il un capital initial", "faut-il un capital initial", "quel capital initial est necessaire", "quel capital initial est nécessaire", "combien dois je deposer", "combien dois-je déposer", "un depot initial est il requis"],
          am: ["የመጀመሪያ ካፒታል ያስፈልጋል", "ለመጀመር ስንት ገንዘብ ያስፈልጋል", "ስንት ተቀማጭ ማድረግ አለብኝ", "ተቀማጭ ያስፈልጋል"],
          om: ["kaappitaalli jalqabaa barbaachisaa", "jalqabuuf maallaqa meeqa barbaachisa", "maallaqa meeqa kuusuu qaba", "kuusaan jalqabaa barbaachisaa"],
          ar: ["هل أحتاج إلى رأس مال أولي", "كم رأس المال المطلوب للبدء", "كم يجب أن أودع", "هل يلزم إيداع أولي", "ما المبلغ المطلوب للبدء"]
        },
        keywords: {
          en: ["initial capital", "deposit", "upfront capital", "starting capital", "required amount to start"],
          es: ["capital inicial", "deposito", "depósito", "dinero para empezar"],
          fr: ["capital initial", "depot", "dépôt", "somme pour commencer"],
          am: ["የመጀመሪያ ካፒታል", "ተቀማጭ", "ለመጀመር ገንዘብ"],
          om: ["kaappitaala jalqabaa", "kuusaa", "maallaqa jalqabaa"],
          ar: ["رأس مال أولي", "إيداع", "مبلغ البدء"]
        },
        answers: {
          en: "The Onboarding Guide says that getting started requires a mobile phone, an internet connection and “a little initial capital.” However, the public page does not specify an exact amount or a universal deposit requirement. The Participation Agreements page says that, before a task is accepted, the system should display the order details, required amount and any difference. Those are the details currently published on this website.",
          es: "La Guía de incorporación indica que para empezar se necesita un teléfono móvil, conexión a Internet y «un pequeño capital inicial». Sin embargo, la página pública no especifica una cantidad exacta ni un requisito de depósito universal. La página de Acuerdos de participación indica que, antes de aceptar una tarea, el sistema debe mostrar los detalles del pedido, el importe requerido y cualquier diferencia. Esa es la información publicada actualmente en este sitio.",
          fr: "Le guide de démarrage indique qu’il faut un téléphone mobile, une connexion Internet et « un petit capital initial » pour commencer. Cependant, la page publique ne précise aucun montant exact ni obligation générale de dépôt. La page des accords de participation indique qu’avant l’acceptation d’une tâche, le système doit afficher les détails de la commande, le montant requis et toute différence. Ce sont les informations actuellement publiées sur ce site.",
          am: "የመጀመሪያ መመሪያው ለመጀመር ሞባይል ስልክ፣ የኢንተርኔት ግንኙነት እና “ትንሽ የመጀመሪያ ካፒታል” እንደሚያስፈልግ ይገልጻል። ነገር ግን ይፋዊው ገጽ ትክክለኛ መጠን ወይም ለሁሉም የሚሠራ የተቀማጭ መስፈርት አይገልጽም። የተሳትፎ ስምምነቶች ገጽ ተግባር ከመቀበል በፊት የትዕዛዝ ዝርዝር፣ የሚያስፈልገው መጠን እና ልዩነቱ በስርዓቱ ላይ መታየት እንዳለበት ይገልጻል።",
          om: "Qajeelfamni Onboarding jalqabuuf bilbila harkaa, interneetii fi “kaappitaala jalqabaa xiqqoo” akka barbaachisu ibsa. Garuu fuulli uummataaf banaa ta’e maallaqa murtaa’e ykn kuusaa dirqamaa waliigalaa hin ibsu. Fuulli Waliigaltee Hirmaannaa hojii fudhachuu dura ibsa ajajaa, maallaqa barbaachisu fi garaagarummaa jiru sirnichi agarsiisuu qaba jedha. Kun odeeffannoo yeroo ammaa marsariitii kana irratti maxxanfame dha.",
          ar: "يذكر دليل البدء أن البدء يتطلب هاتفًا محمولًا واتصالًا بالإنترنت و«رأس مال أوليًا بسيطًا». لكن الصفحة العامة لا تحدد مبلغًا دقيقًا أو شرط إيداع موحدًا. وتذكر صفحة اتفاقيات المشاركة أنه قبل قبول المهمة ينبغي أن يعرض النظام تفاصيل الطلب والمبلغ المطلوب وأي فرق. هذه هي المعلومات المنشورة حاليًا على الموقع."
        },
        link: { href: "index.html#guides", label: "Onboarding & Participation Guidelines" }
      },
      {
        id: "withdrawal_timing",
        priority: 99,
        patterns: {
          en: ["how long does withdrawal take", "when will my withdrawal arrive", "how do i withdraw available funds", "my withdrawal has not arrived", "what is the withdrawal processing time", "how long does a claim transfer take", "when can i withdraw my available balance"],
          es: ["cuanto tarda un retiro", "cuánto tarda un retiro", "cuando llega mi retiro", "cuándo llega mi retiro", "cuanto tarda la transferencia", "cuánto tarda la transferencia"],
          fr: ["combien de temps prend un retrait", "quand arrivera mon retrait", "quel est le delai de traitement du retrait", "quel est le délai de traitement du retrait", "quand puis je retirer mes fonds"],
          am: ["ገንዘብ ማውጣት ስንት ጊዜ ይወስዳል", "ገንዘቤ መቼ ይደርሳል", "የገንዘብ ማውጣት ሂደት ስንት ጊዜ ነው"],
          om: ["maallaqa baasuun yeroo meeqa fudhata", "maallaqni koo yoom na ga'a", "dabarsi maallaqaa yeroo meeqa fudhata"],
          ar: ["كم يستغرق السحب", "متى يصل مبلغ السحب", "ما مدة معالجة السحب", "متى يمكنني سحب الرصيد المتاح"]
        },
        keywords: {
          en: ["withdrawal time", "withdrawal processing", "same day withdrawal", "transfer processing time", "available funds"],
          es: ["tiempo de retiro", "procesamiento del retiro", "retiro el mismo dia", "retiro el mismo día"],
          fr: ["delai de retrait", "délai de retrait", "traitement du retrait", "retrait le meme jour", "retrait le même jour"],
          am: ["የማውጣት ጊዜ", "የዝውውር ጊዜ", "በዚያው ቀን ማውጣት"],
          om: ["yeroo baasii", "dabarsa maallaqaa", "guyyaa sana baasuu"],
          ar: ["مدة السحب", "معالجة السحب", "السحب في نفس اليوم", "مدة التحويل"]
        },
        answers: {
          en: "The Platform Information page advises members to withdraw available funds on the same day. It states that, after successful claim confirmation, the stated transfer processing time is approximately 5–10 minutes; during peak periods it may take up to 30 minutes. It also notes that actual arrival time may vary depending on the user's bank. These are the processing details published on the website, not a live check of an individual transfer.",
          es: "La página de Información de la plataforma aconseja a los miembros retirar los fondos disponibles el mismo día. Indica que, después de confirmar correctamente una solicitud, el tiempo de procesamiento de la transferencia indicado es de aproximadamente 5 a 10 minutos; en períodos de mayor actividad puede tardar hasta 30 minutos. También señala que la llegada real puede variar según el banco del usuario. Estos son los plazos publicados, no una comprobación en directo de una transferencia individual.",
          fr: "La page d’information sur la plateforme conseille aux membres de retirer les fonds disponibles le jour même. Elle indique qu’après confirmation réussie d’une demande, le délai de traitement annoncé est d’environ 5 à 10 minutes ; en période de forte activité, il peut atteindre 30 minutes. Elle précise également que l’arrivée réelle peut varier selon la banque de l’utilisateur. Il s’agit des délais publiés sur le site, et non d’une vérification en direct d’un transfert individuel.",
          am: "የመድረክ መረጃ ገጽ አባላት ያሉ ገንዘቦችን በዚያው ቀን እንዲያወጡ ይመክራል። የጥያቄ ማረጋገጫ በተሳካ ሁኔታ ከተጠናቀቀ በኋላ የዝውውር ሂደት በግምት 5–10 ደቂቃ እንደሚወስድ ይገልጻል፤ በከፍተኛ ጊዜ እስከ 30 ደቂቃ ሊወስድ ይችላል። ትክክለኛው የመድረሻ ጊዜ በተጠቃሚው ባንክ ሊለያይ እንደሚችልም ይጠቅሳል።",
          om: "Fuulli Odeeffannoo Waltajjii miseensonni maallaqa argamu guyyaa sana akka baasan gorsa. Gaaffiin erga milkaa’inaan mirkanaa’ee booda yeroo adeemsa dabarsaa tilmaamaan daqiiqaa 5–10 akka ta’e ibsa; yeroo hojii baay’atutti hanga daqiiqaa 30 fudhachuu danda’a. Yeroon maallaqni itti ga’u baankii fayyadamaa irratti hundaa’ee garaagarummaa qabaachuu danda’a jedhas. Kun yeroo marsariitii irratti maxxanfame dha; dabarsa dhuunfaa yeroo ammaa mirkaneessuu miti.",
          ar: "تنصح صفحة معلومات المنصة الأعضاء بسحب الأموال المتاحة في اليوم نفسه. وتذكر أن وقت معالجة التحويل بعد تأكيد المطالبة بنجاح يبلغ نحو 5–10 دقائق، وقد يصل إلى 30 دقيقة في أوقات الذروة. كما تشير إلى أن وقت الوصول الفعلي قد يختلف حسب بنك المستخدم. هذه هي المدد المنشورة على الموقع، وليست فحصًا مباشرًا لتحويل فردي."
        },
        link: { href: "index.html#guides", label: "Platform Operations & Rules" }
      },
      {
        id: "withdrawal_problem",
        priority: 100,
        patterns: {
          en: [
            "why can't i withdraw money", "why cant i withdraw money", "why can't i withdraw",
            "why cant i withdraw", "why am i unable to withdraw", "why can i not withdraw",
            "i can't withdraw money", "i cant withdraw money", "i cannot withdraw my money",
            "i cannot withdraw my funds", "i am unable to withdraw money",
            "i am unable to withdraw my funds", "i can't withdraw my funds",
            "my withdrawal is blocked", "my withdrawal is unavailable",
            "why is my withdrawal blocked", "why is my money not withdrawable",
            "withdrawal problem", "problem withdrawing money", "ငွေထုတ်မရဘူး",
            "ဘာကြောင့် ငွေထုတ်လို့မရတာလဲ", "ဘာလို့ ငွေထုတ်မရတာလဲ",
            "ငွေထုတ်လို့မရဘူး", "ကျွန်တော် ငွေထုတ်မရဘူး", "ကျွန်မ ငွေထုတ်မရဘူး"
          ],
          es: [
            "por que no puedo retirar dinero", "por qué no puedo retirar dinero",
            "no puedo retirar dinero", "no puedo retirar mis fondos",
            "mi retiro esta bloqueado", "mi retiro está bloqueado",
            "problema para retirar dinero"
          ],
          fr: [
            "pourquoi je ne peux pas retirer d argent", "pourquoi ne puis je pas retirer",
            "je ne peux pas retirer d argent", "je ne peux pas retirer mes fonds",
            "mon retrait est bloque", "mon retrait est bloqué",
            "problème de retrait"
          ],
          am: [
            "ለምን ገንዘብ ማውጣት አልችልም", "ገንዘብ ማውጣት አልችልም",
            "ገንዘቤን ማውጣት አልችልም", "የገንዘብ ማውጣት ችግር"
          ],
          om: [
            "maaliif maallaqa baasuu hin danda'u", "maallaqa baasuu hin danda'u",
            "maallaqa koo baasuu hin danda'u", "rakkoo maallaqa baasuu"
          ],
          ar: [
            "لماذا لا أستطيع سحب المال", "لا أستطيع سحب المال",
            "لا أستطيع سحب أموالي", "مشكلة في سحب الأموال",
            "السحب متوقف", "لماذا تم إيقاف السحب"
          ]
        },
        keywords: {
          en: ["can't withdraw", "cant withdraw", "cannot withdraw", "unable to withdraw",
            "withdrawal blocked", "withdrawal problem", "withdraw money", "withdraw funds"],
          es: ["no puedo retirar", "problema de retiro", "retiro bloqueado"],
          fr: ["ne peux pas retirer", "problème de retrait", "retrait bloqué"],
          am: ["ማውጣት አልችልም", "የማውጣት ችግር"],
          om: ["baasuu hin danda'u", "rakkoo maallaqa baasuu"],
          ar: ["لا أستطيع سحب", "مشكلة في السحب", "السحب متوقف"]
        },
        answers: {
          en: "I’m sorry you're experiencing difficulty withdrawing your funds. There could be several reasons, such as a pending order, an account balance that is not yet available for withdrawal, or a withdrawal request that is still being processed.\n\nAccording to the platform's published guidelines, orders that are not submitted within 24 hours may be frozen and require the applicable review or resolution procedure before the funds can be released.\n\nPlease check the withdrawal status and any pending order details in your account. Your assigned guide/mentor can help explain the specific status and the relevant procedure.\n\nPlease make sure you understand any stated requirements before taking further action.",
          es: "Lamento que estés teniendo dificultades para retirar tus fondos. Puede haber varias razones, como una orden pendiente, un saldo de cuenta que aún no está disponible para retirar o una solicitud de retiro que todavía se está procesando.\n\nSegún las directrices publicadas de la plataforma, las órdenes que no se envían dentro de 24 horas pueden quedar congeladas y requieren el procedimiento de revisión o resolución aplicable antes de que se puedan liberar los fondos.\n\nRevisa el estado del retiro y los detalles de cualquier orden pendiente en tu cuenta. Tu guía/mentor asignado puede ayudarte a entender el estado específico y el procedimiento correspondiente.\n\nAsegúrate de comprender todos los requisitos indicados antes de tomar cualquier otra medida.",
          fr: "Je suis désolé que vous rencontriez des difficultés pour retirer vos fonds. Plusieurs raisons sont possibles, notamment une commande en attente, un solde de compte qui n’est pas encore disponible au retrait ou une demande de retrait toujours en cours de traitement.\n\nSelon les directives publiées de la plateforme, les commandes qui ne sont pas soumises dans les 24 heures peuvent être gelées et nécessiter la procédure d’examen ou de résolution applicable avant que les fonds puissent être libérés.\n\nVeuillez vérifier le statut du retrait et les détails de toute commande en attente dans votre compte. Votre guide/mentor attitré peut vous aider à comprendre le statut précis et la procédure applicable.\n\nVeuillez vous assurer de comprendre toute exigence indiquée avant d’entreprendre d’autres démarches.",
          am: "ገንዘብዎን ለማውጣት ችግር እያጋጠምዎት መሆኑ አሳዝኖኛል። ለዚህ ብዙ ምክንያቶች ሊኖሩ ይችላሉ፤ ለምሳሌ በመጠባበቅ ላይ ያለ ትዕዛዝ፣ ገና ለማውጣት የማይገኝ የመለያ ቀሪ ሂሳብ ወይም እየተሰራ ያለ የማውጣት ጥያቄ።\n\nበመድረኩ የታተሙ መመሪያዎች መሠረት፣ በ24 ሰዓታት ውስጥ ያልቀረቡ ትዕዛዞች ሊታገዱ ይችላሉ፤ ገንዘቡ ከመለቀቁ በፊትም ተገቢው የግምገማ ወይም የመፍትሄ ሂደት ሊያስፈልግ ይችላል።\n\nእባክዎ በመለያዎ ውስጥ የማውጣት ሁኔታን እና በመጠባበቅ ላይ ያሉ ትዕዛዞችን ዝርዝር ይመልከቱ። የተመደበልዎት መመሪያ ሰጪ/አማካሪ የተወሰነውን ሁኔታ እና ተገቢውን ሂደት ሊያብራራልዎት ይችላል።\n\nተጨማሪ እርምጃ ከመውሰድዎ በፊት የተገለጹትን መስፈርቶች በሙሉ መረዳትዎን ያረጋግጡ።",
          om: "Maallaqa keessan baasuu irratti rakkoon isin mudachuun na gaddisiisa. Sababoonni garaagaraa jiraachuu danda’u; fakkeenyaaf ajaja eeggataa jiru, baalansiin account ammaaf baasuu hin dandeenye, ykn gaaffiin baasii ammallee adeemsa irra jiraachuu.\n\nQajeelfama waltajjichaa irratti maxxanfameen, ajajoonni sa’aatii 24 keessatti hin dhiyaanne ugguramuu danda’u; maallaqni akka gadhiifamuuf dura adeemsi qorannoo ykn furmaataa barbaachisaa ta’e raawwatamuu qaba.\n\nMaaloo account keessan keessatti haala baasii fi ibsa ajaja eeggataa jiru ilaalaa. Qajeelchaan/mentor isinitti ramadame haala addaa fi adeemsa barbaachisaa ta’e isinitti ibsuu danda’a.\n\nTarkaanfii dabalataa fudhachuu keessan dura ulaagaalee ibsaman hunda hubachuu keessan mirkaneeffadhaa.",
          ar: "يؤسفني أنك تواجه صعوبة في سحب أموالك. قد تكون هناك عدة أسباب، مثل وجود طلب معلّق، أو أن رصيد الحساب غير متاح للسحب بعد، أو أن طلب السحب لا يزال قيد المعالجة.\n\nوفقًا للإرشادات المنشورة للمنصة، قد يتم تجميد الطلبات التي لا يتم تقديمها خلال 24 ساعة، وقد تتطلب إجراء المراجعة أو التسوية المعمول به قبل تحرير الأموال.\n\nيرجى التحقق من حالة السحب وتفاصيل أي طلب معلّق في حسابك. ويمكن للمرشد/الموجّه المخصص لك مساعدتك في فهم الحالة المحددة والإجراء المناسب.\n\nيرجى التأكد من فهم أي متطلبات مذكورة قبل اتخاذ أي إجراء آخر."
        },
        link: { href: "index.html#guides", label: "Platform Operations & Rules" }
      },
      {
        id: "frozen_orders",
        priority: 100,
        patterns: {
          en: ["why is my order frozen", "why are my funds frozen", "what happens if an order is not submitted in 24 hours", "how can a frozen order be resolved", "when will frozen funds be released", "my order was frozen"],
          es: ["por que se congela mi pedido", "por qué se congela mi pedido", "por que se bloquean mis fondos", "por qué se bloquean mis fondos", "que pasa si no envio el pedido en 24 horas"],
          fr: ["pourquoi ma commande est elle bloquee", "pourquoi ma commande est-elle bloquée", "pourquoi mes fonds sont bloques", "pourquoi mes fonds sont bloqués", "que se passe t il apres 24 heures"],
          am: ["ትዕዛዜ ለምን ታገደ", "ገንዘቤ ለምን ታገደ", "በ24 ሰዓት ውስጥ ትዕዛዝ ካልተላከ ምን ይሆናል", "የታገደ ትዕዛዝ እንዴት ይፈታል"],
          om: ["ajajaan koo maaliif uggurame", "maallaqni koo maaliif uggurame", "sa'aatii 24 keessatti ajaja yoo hin ergine maal ta'a", "ajaja uggurame akkamitti hiikama"],
          ar: ["لماذا تم تجميد طلبي", "لماذا تم تجميد أموالي", "ماذا يحدث إذا لم يتم إرسال الطلب خلال 24 ساعة", "كيف تتم معالجة الطلب المجمد", "متى يتم تحرير الأموال المجمدة"]
        },
        keywords: {
          en: ["frozen order", "order frozen", "funds frozen", "temporarily restricted", "24 hours", "order review", "settlement procedure"],
          es: ["pedido congelado", "fondos bloqueados", "restringidos temporalmente", "24 horas", "revision del pedido"],
          fr: ["commande bloquee", "commande bloquée", "fonds bloques", "fonds bloqués", "24 heures", "examen de commande"],
          am: ["የታገደ ትዕዛዝ", "ገንዘብ ታግዷል", "24 ሰዓት", "የትዕዛዝ ግምገማ"],
          om: ["ajaja uggurame", "maallaqa uggurame", "sa'aatii 24", "ilaalcha ajajaa"],
          ar: ["طلب مجمد", "أموال مجمدة", "مقيدة مؤقتًا", "24 ساعة", "مراجعة الطلب"]
        },
        answers: {
          en: "The Rule Description page states that an order not submitted within 24 hours may be frozen under the platform's order-management procedure, and funds associated with that order may be temporarily restricted. It says the order must be completed or formally resolved through the platform's review, cancellation or settlement procedure before associated funds can be released. The public page does not show the status or resolution of an individual order.",
          es: "La página de Descripción de reglas indica que un pedido que no se envíe en un plazo de 24 horas puede quedar congelado según el procedimiento de gestión de pedidos de la plataforma, y que los fondos asociados pueden restringirse temporalmente. Señala que el pedido debe completarse o resolverse formalmente mediante el procedimiento de revisión, cancelación o liquidación antes de liberar los fondos asociados. La página pública no muestra el estado de un pedido individual.",
          fr: "La page Description des règles indique qu’une commande qui n’est pas soumise dans les 24 heures peut être gelée selon la procédure de gestion des commandes de la plateforme, et que les fonds associés peuvent être temporairement restreints. Elle précise que la commande doit être terminée ou résolue officiellement par la procédure d’examen, d’annulation ou de règlement avant la libération des fonds associés. La page publique n’indique pas l’état d’une commande individuelle.",
          am: "የደንብ መግለጫ ገጽ ትዕዛዝ በ24 ሰዓት ውስጥ ካልቀረበ በመድረኩ የትዕዛዝ አስተዳደር ሂደት መሠረት ሊታገድ እንደሚችል እና ከዚያ ትዕዛዝ ጋር የተያያዘ ገንዘብ ለጊዜው ሊገደብ እንደሚችል ይገልጻል። ገንዘቡ ከመለቀቁ በፊት ትዕዛዙ መጠናቀቅ ወይም በግምገማ፣ በስረዛ ወይም በሰፈራ ሂደት በይፋ መፍታት እንዳለበት ይጠቅሳል።",
          om: "Fuulli Rule Description ajajni sa’aatii 24 keessatti yoo hin dhiyaanne akkaataa sirna bulchiinsa ajajaa waltajjichaatiin ugguramuu akka danda’u ibsa; maallaqni ajaja sanaan walqabatus yeroo muraasaaf daangeffamuu danda’a. Maallaqni gadhiifamuu dura ajajni xumuramuu ykn adeemsa qorannoo, haqaa ykn settlement tiin karaa idileetiin furamuu qaba jedha. Fuulli uummataaf banaa ta’e haala ajaja dhuunfaa hin agarsiisu.",
          ar: "تذكر صفحة وصف القواعد أن الطلب الذي لا يُرسل خلال 24 ساعة قد يُجمّد وفق إجراء إدارة الطلبات في المنصة، وقد تُقيّد الأموال المرتبطة به مؤقتًا. وتقول إن الطلب يجب أن يكتمل أو يُحل رسميًا عبر إجراء المراجعة أو الإلغاء أو التسوية قبل تحرير الأموال المرتبطة به. لا تعرض الصفحة العامة حالة أي طلب فردي."
        },
        link: { href: "index.html#guides", label: "Rule Description" }
      },
      {
        id: "commission_and_task_levels",
        priority: 98,
        patterns: {
          en: ["how are commissions calculated", "what commission rate can i receive", "what are high commission orders", "what is a vip task", "why is an order amount higher than my balance", "how are task levels assigned"],
          es: ["como se calculan las comisiones", "cómo se calculan las comisiones", "que porcentaje de comision puedo recibir", "qué porcentaje de comisión puedo recibir", "que son los pedidos de alta comision"],
          fr: ["comment les commissions sont elles calculees", "comment les commissions sont-elles calculées", "quel taux de commission", "que sont les commandes a commission elevee"],
          am: ["ኮሚሽን እንዴት ይሰላል", "ከፍተኛ ኮሚሽን ትዕዛዝ ምንድን ነው", "የVIP ተግባር ምንድን ነው", "የተግባር ደረጃ እንዴት ይመደባል"],
          om: ["komishiniin akkamitti shallagama", "ajaja komishinii ol'aanaa maal", "hojii VIP maal", "sadarkaan hojii akkamitti kennama"],
          ar: ["كيف يتم حساب العمولات", "ما نسبة العمولة", "ما هي الطلبات ذات العمولة المرتفعة", "ما هي مهمة VIP", "كيف يتم تحديد مستويات المهام"]
        },
        keywords: {
          en: ["commission rate", "high commission", "vip tasks", "task level", "30% 50%", "current account balance"],
          es: ["tasa de comision", "tasa de comisión", "alta comision", "alta comisión", "tareas vip"],
          fr: ["taux de commission", "commission elevee", "commission élevée", "tâches vip"],
          am: ["የኮሚሽን መጠን", "ከፍተኛ ኮሚሽን", "የVIP ተግባር"],
          om: ["hamma komishinii", "komishinii ol'aanaa", "hojii VIP"],
          ar: ["نسبة العمولة", "عمولة مرتفعة", "مهام VIP", "مستوى المهمة"]
        },
        answers: {
          en: "The Participation Agreements page says task assignments depend on the member's current mission level. It describes a limited number of high-commission orders during a task cycle and says their amounts may be greater than the member's current account balance. It states that commission rates may reach 30%–50%, depending on the task, and that the order details, required amount and difference should be displayed before acceptance. The separate Platform Operations page says compensation depends on country-specific arrangements and local payment terms, which should be communicated before participation. These are published descriptions, not a guarantee of earnings or a calculation for an individual account.",
          es: "La página de Acuerdos de participación indica que las tareas dependen del nivel actual del miembro. Describe un número limitado de pedidos de alta comisión por ciclo y señala que sus importes pueden superar el saldo actual de la cuenta. Indica que las tasas pueden alcanzar el 30 %–50 %, según la tarea, y que los detalles del pedido, el importe requerido y la diferencia deben mostrarse antes de aceptarlo. La página de operaciones indica que la compensación depende de acuerdos específicos de cada país y de las condiciones de pago locales, que deben comunicarse antes de participar. Esta información describe lo publicado y no garantiza ingresos ni calcula una cuenta individual.",
          fr: "La page des Accords de participation indique que les tâches dépendent du niveau de mission actuel du membre. Elle décrit un nombre limité de commandes à commission élevée par cycle et précise que leur montant peut dépasser le solde actuel du compte. Elle indique que les taux peuvent atteindre 30 % à 50 % selon la tâche et que les détails de la commande, le montant requis et la différence doivent être affichés avant l’acceptation. La page des opérations précise que la rémunération dépend d’accords propres à chaque pays et des conditions de paiement locales, qui doivent être communiqués avant la participation. Il s’agit des descriptions publiées, et non d’une garantie de revenus ni d’un calcul pour un compte individuel.",
          am: "የተሳትፎ ስምምነቶች ገጽ የተግባር ምደባ በአባሉ የአሁኑ የተግባር ደረጃ ላይ እንደሚመሠረት ይገልጻል። በእያንዳንዱ ዙር ውስጥ ውስን ቁጥር ያላቸው ከፍተኛ ኮሚሽን ትዕዛዞች ሊመደቡ እንደሚችሉ እና መጠናቸው ከአባሉ የአሁኑ ቀሪ ሂሳብ ሊበልጥ እንደሚችል ይጠቅሳል። እንደ ተግባሩ ኮሚሽኑ 30%–50% ሊደርስ እንደሚችል እና ትዕዛዙን ከመቀበል በፊት ዝርዝሩ፣ የሚያስፈልገው መጠን እና ልዩነቱ መታየት እንዳለበት ይገልጻል። ክፍያ በአገር ልዩ ዝግጅቶች እና በአካባቢያዊ የክፍያ ውሎች እንደሚወሰንም ይጠቅሳል።",
          om: "Fuulli Waliigaltee Hirmaannaa ramaddiin hojii sadarkaa miseensaa irratti hundaa’a jedha. Marsaa hojii tokko keessatti ajajoonni komishinii ol’aanaa muraasni kennamuu danda’u; maallaqni isaanii hafeera account miseensaa yeroo ammaa caaluu danda’a. Hamma komishinii hojii irratti hundaa’uun 30%–50% ga’uu danda’a jedha; akkasumas ajaja fudhachuu dura ibsi ajajaa, maallaqa barbaachisu fi garaagarummaan agarsiifamuu qaba. Fuulli hojii kaffaltiin akkaataa biyyattiifi haal-duree kaffaltii naannoo irratti hundaa’a jedha. Kun ibsa marsariitii irratti maxxanfame dha; galii mirkanaa’e ykn account dhuunfaa irratti shallaggii miti.",
          ar: "تذكر صفحة اتفاقيات المشاركة أن تعيين المهام يعتمد على مستوى المهمة الحالي للعضو. وتصف عددًا محدودًا من الطلبات ذات العمولة المرتفعة في كل دورة، وقد تتجاوز مبالغها رصيد الحساب الحالي للعضو. وتشير إلى أن نسب العمولة قد تصل إلى 30%–50% حسب المهمة، وأنه ينبغي عرض تفاصيل الطلب والمبلغ المطلوب والفرق قبل القبول. وتذكر صفحة عمليات المنصة أن التعويض يعتمد على ترتيبات خاصة بكل بلد وشروط الدفع المحلية، وينبغي إبلاغ الأعضاء بها قبل المشاركة. هذه أوصاف منشورة وليست ضمانًا للأرباح أو حسابًا لحساب فردي."
        },
        link: { href: "index.html#guides", label: "Participation Agreements and Rules" }
      },
      {
        id: "refund_and_cancellation",
        priority: 97,
        patterns: {
          en: ["what is the refund policy", "can i cancel an order", "how do i cancel a task", "can i get my money back", "can i get a refund", "what happens if i cancel a task", "are commissions refundable"],
          es: ["cual es la politica de reembolso", "cuál es la política de reembolso", "puedo cancelar un pedido", "como cancelo una tarea", "cómo cancelo una tarea", "puedo recuperar mi dinero"],
          fr: ["quelle est la politique de remboursement", "puis je annuler une commande", "comment annuler une tâche", "puis je récupérer mon argent"],
          am: ["የገንዘብ መመለስ ፖሊሲ ምንድን ነው", "ትዕዛዝ መሰረዝ እችላለሁ", "ተግባር እንዴት እሰርዛለሁ", "ገንዘቤን መመለስ እችላለሁ"],
          om: ["imaammanni deebisanii kaffaluu maal", "ajaja haquu nan danda'a", "hojii akkamitti haqa", "maallaqa koo deebifachuu nan danda'a"],
          ar: ["ما سياسة استرداد الأموال", "هل يمكنني إلغاء الطلب", "كيف ألغي المهمة", "هل يمكنني استعادة أموالي", "هل يمكن استرداد العمولة"]
        },
        keywords: {
          en: ["refund policy", "cancel order", "cancel task", "money back", "forfeit", "cancellation conditions"],
          es: ["politica de reembolso", "política de reembolso", "cancelar pedido", "devolver dinero"],
          fr: ["politique de remboursement", "annuler la commande", "remboursement", "annulation"],
          am: ["ገንዘብ መመለስ", "ትዕዛዝ መሰረዝ", "ተግባር መሰረዝ"],
          om: ["deebisanii kaffaluu", "ajaja haquu", "hojii haquu"],
          ar: ["استرداد الأموال", "إلغاء الطلب", "إلغاء المهمة", "شروط الإلغاء"]
        },
        answers: {
          en: "The published Participation Agreements say cancellation or early withdrawal must follow the applicable procedures and that high-commission orders are subject to the cancellation and modification conditions displayed by the platform. The Rule Description page says frozen orders are handled through review, cancellation or settlement procedures. The current public pages do not set out a separate general refund guarantee, fixed refund amount or universal refund timeframe. Please refer to the written conditions shown for the specific task or order.",
          es: "Los Acuerdos de participación publicados indican que la cancelación o retirada anticipada debe seguir los procedimientos aplicables y que los pedidos de alta comisión están sujetos a las condiciones de cancelación y modificación que muestra la plataforma. La Descripción de reglas indica que los pedidos congelados se gestionan mediante procedimientos de revisión, cancelación o liquidación. Las páginas públicas actuales no establecen una garantía general de reembolso, una cantidad fija ni un plazo universal. Consulta las condiciones escritas de la tarea o pedido específico.",
          fr: "Les Accords de participation publiés indiquent que toute annulation ou tout retrait anticipé doit suivre les procédures applicables et que les commandes à commission élevée sont soumises aux conditions d’annulation et de modification affichées par la plateforme. La Description des règles indique que les commandes gelées sont traitées par des procédures d’examen, d’annulation ou de règlement. Les pages publiques actuelles ne définissent pas de garantie générale de remboursement, de montant fixe ni de délai universel. Consultez les conditions écrites de la tâche ou de la commande concernée.",
          am: "የታተሙት የተሳትፎ ስምምነቶች ስረዛ ወይም ቀድሞ መውጣት ተፈጻሚ የሆኑ ሂደቶችን መከተል እንዳለበት እና ከፍተኛ ኮሚሽን ትዕዛዞች በመድረኩ የሚታዩ የስረዛ እና የማሻሻያ ሁኔታዎች እንደሚመሩ ይገልጻሉ። የደንብ መግለጫው የታገዱ ትዕዛዞች በግምገማ፣ በስረዛ ወይም በሰፈራ ሂደት እንደሚፈቱ ይጠቅሳል። የአሁኑ ይፋዊ ገጾች የተለየ አጠቃላይ የገንዘብ መመለስ ዋስትና፣ ቋሚ መጠን ወይም ለሁሉም የሚሠራ ጊዜ አያስቀምጡም።",
          om: "Waliigalleen Hirmaannaa maxxanfame haquun ykn hojii irraa yeroo dura bahuun adeemsa hojii irra jiru hordofuu qaba jedha; ajajoonni komishinii ol’aanaas haal-duree haqaa fi jijjiirama waltajjiin agarsiisu jalatti argamu. Fuulli Rule Description ajajoonni ugguraman adeemsa qorannoo, haqaa ykn settlement tiin akka furaman ibsa. Fuulonni uummataaf banaa ta’an yeroo ammaa wabii deebisanii kaffaluu waliigalaa, hamma murtaa’e ykn yeroo deebisanii kaffaluu waliigalaa hin kaa’an. Haal-duree barreeffamaa hojii ykn ajaja sanaa ilaalaa.",
          ar: "تذكر اتفاقيات المشاركة المنشورة أن الإلغاء أو الانسحاب المبكر يجب أن يتبع الإجراءات المعمول بها، وأن الطلبات ذات العمولة المرتفعة تخضع لشروط الإلغاء والتعديل التي تعرضها المنصة. وتذكر صفحة وصف القواعد أن الطلبات المجمدة تُعالج من خلال إجراءات المراجعة أو الإلغاء أو التسوية. لا تحدد الصفحات العامة الحالية ضمانًا عامًا مستقلًا لاسترداد الأموال أو مبلغًا ثابتًا أو مدة موحدة للاسترداد. يرجى الرجوع إلى الشروط المكتوبة للمهمة أو الطلب المعني."
        },
        link: { href: "index.html#guides", label: "Participation Agreements and Rules" }
      },
      {
        id: "personal_account_status",
        priority: 96,
        patterns: {
          en: ["what is my account balance", "why is my account restricted", "what is my order status", "has my payment been received", "where is my commission", "can you check my account"],
          es: ["cual es el saldo de mi cuenta", "cuál es el saldo de mi cuenta", "por que mi cuenta esta restringida", "por qué mi cuenta está restringida", "cual es el estado de mi pedido", "puedes revisar mi cuenta"],
          fr: ["quel est le solde de mon compte", "pourquoi mon compte est restreint", "quel est le statut de ma commande", "pouvez vous vérifier mon compte"],
          am: ["የመለያዬ ቀሪ ሂሳብ ስንት ነው", "መለያዬ ለምን ተገደበ", "የትዕዛዜ ሁኔታ ምንድን ነው", "መለያዬን ማየት ትችላላችሁ"],
          om: ["hafeerri account koo meeqa", "account koo maaliif daangeffame", "haalli ajaja koo maal", "account koo ilaaluu dandeessaa"],
          ar: ["ما رصيد حسابي", "لماذا تم تقييد حسابي", "ما حالة طلبي", "هل وصل الدفع", "أين عمولتي", "هل يمكنك فحص حسابي"]
        },
        keywords: {
          en: ["my account balance", "my order status", "my payment status", "my commission", "check my account", "account restricted"],
          es: ["saldo de mi cuenta", "estado de mi pedido", "estado de pago", "mi comision", "mi comisión"],
          fr: ["solde de mon compte", "statut de ma commande", "statut du paiement", "ma commission"],
          am: ["የመለያዬ ቀሪ ሂሳብ", "የትዕዛዜ ሁኔታ", "የክፍያ ሁኔታ"],
          om: ["hafeera account koo", "haala ajaja koo", "haala kaffaltii koo"],
          ar: ["رصيد حسابي", "حالة طلبي", "حالة الدفع", "عمولتي", "حسابي"]
        },
        answers: {
          en: "I can explain the procedures published on the website, but this information assistant is not connected to personal member accounts or transaction records. It cannot look up an individual balance, order status, payment receipt or commission amount. For the applicable process, review the task or order details shown in your account and the written Platform & Participation Guidelines.",
          es: "Puedo explicar los procedimientos publicados en el sitio, pero este asistente de información no está conectado a las cuentas personales ni a los registros de transacciones. No puede consultar el saldo individual, el estado de un pedido, la recepción de un pago ni el importe de una comisión. Para conocer el procedimiento aplicable, revisa los detalles de la tarea o pedido en tu cuenta y las pautas escritas de la plataforma y participación.",
          fr: "Je peux expliquer les procédures publiées sur le site, mais cet assistant d’information n’est pas connecté aux comptes personnels des membres ni aux registres de transactions. Il ne peut pas consulter un solde individuel, l’état d’une commande, la réception d’un paiement ou le montant d’une commission. Pour connaître la procédure applicable, consultez les détails de la tâche ou de la commande dans votre compte et les directives écrites de la plateforme et de participation.",
          am: "በድር ጣቢያው የታተሙ ሂደቶችን ማብራራት እችላለሁ፤ ነገር ግን ይህ የመረጃ ረዳት ከግል የአባላት መለያዎች ወይም የግብይት መዝገቦች ጋር አልተገናኘም። የግለሰብ ቀሪ ሂሳብ፣ የትዕዛዝ ሁኔታ፣ የክፍያ መድረስ ወይም የኮሚሽን መጠን ማየት አይችልም።",
          om: "Adeemsa marsariitii irratti maxxanfame ibsuu nan danda’a; garuu gargaaraan odeeffannoo kun account dhuunfaa miseensotaa ykn galmee daldalaa waliin hin walqabne. Hafeera dhuunfaa, haala ajajaa, kaffaltiin ga’uu isaa ykn hamma komishinii ilaaluu hin danda’u. Adeemsa hojii irra jiruuf ibsa hojii ykn ajajaa account keessan keessa jiru fi qajeelfama barreeffamaa ilaalaa.",
          ar: "يمكنني شرح الإجراءات المنشورة على الموقع، لكن مساعد المعلومات هذا غير متصل بحسابات الأعضاء الشخصية أو سجلات المعاملات. لا يستطيع الاطلاع على رصيد فردي أو حالة طلب أو استلام دفعة أو مبلغ عمولة. لمعرفة الإجراء المعمول به، راجع تفاصيل المهمة أو الطلب المعروضة في حسابك والإرشادات المكتوبة للمنصة والمشاركة."
        },
        link: { href: "index.html#guides", label: "Platform & Participation Guidelines" }
      },
      {
        id: "platform_legitimacy_questions",
        priority: 97,
        patterns: {
          en: [
            "is this a scam", "is it a scam", "is this fraud", "is this a fraud",
            "is this fraudulent", "is this a legitimate platform", "is this legitimate",
            "is craigslist mall legitimate", "is craigslist mall legit", "is craigslist mall a scam",
            "is this real", "are you a scam", "is this a fake platform", "is this a scam or fraud",
            "are you affiliated with amazon", "are you partnered with amazon",
            "လိမ်လည်မှုလား", "လိမ်လည်တာလား", "ဒါ လိမ်လည်မှုလား", "လိမ်လည်နေတာလား",
            "တကယ်ဟုတ်ရဲ့လား"
          ],
          es: [
            "es una estafa", "esto es una estafa", "es fraude", "es un fraude",
            "es fraudulento", "es legitimo", "es legítimo", "es craigslist mall legítimo",
            "es esto real", "estan asociados con amazon"
          ],
          fr: [
            "est ce une arnaque", "est-ce une arnaque", "est ce une fraude", "est-ce une fraude",
            "est ce legitime", "est-ce légitime", "craigslist mall est il legitime",
            "craigslist mall est-il légitime"
          ],
          am: [
            "ማጭበርበሪያ ነው", "ማጭበርበር ነው", "እውነተኛ ነው",
            "ከአማዞን ጋር አጋር ናችሁ"
          ],
          om: [
            "gowwoomsaa dha", "gowwoomsaa", "dhugaa dha",
            "amazon waliin hidhata qabduu"
          ],
          ar: [
            "هل هذا احتيال", "هل هذا نصب", "هل هذا احتيالي", "هل المنصة شرعية",
            "هل هذا حقيقي", "هل أنتم شركاء أمازون"
          ]
        },
        keywords: {
          en: ["scam", "fraud", "fake", "legitimate", "deceptive", "dishonest", "affiliated", "partnership",
            "လိမ်လည်မှု", "လိမ်လည်တာ", "လှည့်စားမှု"],
          es: ["estafa", "fraude", "fraudulento", "legitimo", "legítimo", "afiliado", "asociados"],
          fr: ["arnaque", "fraude", "frauduleux", "legitime", "légitime", "partenaire"],
          am: ["ማጭበርበር", "እውነተኛ", "አጋር"],
          om: ["gowwoomsaa", "dhugaa", "hidhata"],
          ar: ["احتيال", "نصب", "شرعية", "احتيالي", "شراكة", "تابع"]
        },
        answers: {
          en: "I understand why you would want to be sure before getting involved. Our website provides information about the platform, its participation guidelines, and how the task process works. You can review these details here, and your assigned guide/mentor can walk you through any part you would like to understand better.",
          es: "Entiendo por qué querrías estar seguro antes de involucrarte. Nuestro sitio web ofrece información sobre la plataforma, sus directrices de participación y cómo funciona el proceso de tareas. Puedes revisar estos detalles aquí, y tu guía/mentor asignado puede explicarte cualquier parte que quieras comprender mejor.",
          fr: "Je comprends que vous souhaitiez être sûr avant de vous engager. Notre site web présente des informations sur la plateforme, ses règles de participation et le fonctionnement des tâches. Vous pouvez consulter ces détails ici, et votre guide/mentor attitré peut vous expliquer toute partie que vous souhaitez mieux comprendre.",
          am: "ከመሳተፍዎ በፊት እርግጠኛ መሆን ለምን እንደሚፈልጉ ይገባኛል። ድረ ገጻችን ስለ መድረኩ፣ የተሳትፎ መመሪያዎቹ እና የተግባር ሂደቱ አሠራር መረጃ ያቀርባል። እነዚህን ዝርዝሮች እዚህ ማየት ይችላሉ፤ በተሻለ ሁኔታ ለመረዳት የሚፈልጉትንም ክፍል የተመደበልዎት መመሪያ ሰጪ/አማካሪ ሊያብራራልዎት ይችላል።",
          om: "Maaliif osoo hin hirmaatin dura mirkanaa'uu akka barbaaddan nan hubadha. Marsariitiin keenya waa’ee waltajjichaa, qajeelfama hirmaannaa fi akkaataa hojiiwwan itti hojjetaman odeeffannoo kenna. Odeeffannoo kana asitti ilaaluu dandeessu; qajeelchaan/mentor isinitti ramadames kutaa caalaatti hubachuu barbaaddan isinitti ibsuu danda’a.",
          ar: "أتفهم رغبتك في التأكد قبل المشاركة. يقدم موقعنا معلومات عن المنصة وإرشادات المشاركة وكيفية سير المهام. يمكنك مراجعة هذه التفاصيل هنا، ويمكن للمرشد/الموجّه المخصص لك توضيح أي جزء ترغب في فهمه بشكل أفضل."
        },
        link: { href: "index.html#overview", label: "Platform Information" }
      },

      {
        id: "accusations_of_scamming_or_cheating",
        priority: 104,
        patterns: {
          en: [
            "you are a robber", "you are robber", "you are a thief", "you are thieves",
            "you are a scammer", "you are scammers", "you are a cheater",
            "you are cheating me", "you cheated me", "you are dishonest",
            "you stole from me", "you are stealing from me", "you are a fraud",
            "you people are scammers", "this platform is full of scammers"
          ],
          es: [
            "son unos ladrones", "eres un ladrón", "ustedes son ladrones",
            "son estafadores", "eres un estafador", "me estás estafando",
            "me has engañado", "me están engañando", "son unos tramposos"
          ],
          fr: [
            "vous êtes des voleurs", "tu es un voleur", "vous êtes des escrocs",
            "vous êtes un escroc", "vous m escroquez", "vous me trompez",
            "vous êtes des fraudeurs", "vous trichez"
          ],
          am: [
            "እናንተ ሌቦች ናችሁ", "ሌባ ነህ", "አጭበርባሪዎች ናችሁ",
            "እያጭበረበራችሁኝ ነው", "እያታለላችሁኝ ነው"
          ],
          om: [
            "isin hattuu dha", "hattuu dha", "gowwoomsitoota dha",
            "na gowwoomsaa jirtu", "na sobaa jirtu", "na saamtan"
          ],
          ar: [
            "أنتم لصوص", "أنت لص", "أنتم محتالون", "أنت محتال",
            "أنتم نصابون", "أنتم تغشونني", "لقد خدعتموني",
            "أنتم تسرقونني"
          ]
        },
        keywords: {
          en: ["robber", "robbers", "thief", "thieves", "scammer", "scammers", "cheater", "cheaters", "fraudster"],
          es: ["ladron", "ladrones", "estafador", "estafadores", "tramposo", "tramposos"],
          fr: ["voleur", "voleurs", "escroc", "escrocs", "fraudeur", "fraudeurs"],
          am: ["ሌባ", "ሌቦች", "አጭበርባሪ", "አጭበርባሪዎች"],
          om: ["hattuu", "gowwoomsitoota", "saamtu"],
          ar: ["لص", "لصوص", "محتال", "محتالون", "نصاب", "نصابون"]
        },
        answers: {
          en: "I understand that you're upset, and I want to understand the specific issue you're raising. If this concerns an order, payment, or withdrawal, please describe what happened and refer to the relevant details or published procedure. Your assigned guide/mentor can explain the applicable process. Please review the information carefully before deciding on any further action.",
          es: "Entiendo que estés molesto y quiero comprender el problema específico que estás planteando. Si se trata de un pedido, un pago o un retiro, explica qué ocurrió y consulta los detalles o el procedimiento publicado correspondiente. Tu guía/mentor asignado puede explicarte el proceso aplicable. Revisa la información cuidadosamente antes de decidir cualquier otra acción.",
          fr: "Je comprends que vous soyez contrarié et je souhaite comprendre précisément le problème que vous soulevez. S’il concerne une commande, un paiement ou un retrait, veuillez expliquer ce qui s’est passé et consulter les détails ou la procédure publiée correspondante. Votre guide/mentor attitré peut vous expliquer la procédure applicable. Veuillez examiner attentivement les informations avant toute autre décision.",
          am: "ቅር እንደተሰኙ ይገባኛል፣ ያነሱትን ችግርም በትክክል መረዳት እፈልጋለሁ። ጉዳዩ ከትዕዛዝ፣ ክፍያ ወይም ገንዘብ ማውጣት ጋር የተያያዘ ከሆነ፣ ምን እንደተፈጠረ ይግለጹ እና ተዛማጅ ዝርዝሮችን ወይም የታተመውን ሂደት ይመልከቱ። የተመደበልዎት መመሪያ ሰጪ/አማካሪ ተገቢውን ሂደት ሊያብራራልዎት ይችላል። ሌላ እርምጃ ከመውሰድዎ በፊት መረጃውን በጥንቃቄ ይመልከቱ።",
          om: "Aarrii’uu keessan nan hubadha; rakkoo addatti kaasaa jirtan sirriitti hubachuu barbaada. Dhimmi kun ajaja, kaffaltii ykn maallaqa baasuu wajjin kan walqabatu yoo ta’e, maal akka ta’e ibsaa; ibsa barbaachisaa ykn adeemsa maxxanfame ilaalaa. Qajeelchaan/mentor isinitti ramadame adeemsa barbaachisaa ta’e isinitti ibsuu danda’a. Tarkaanfii biraa fudhachuu dura odeeffannoo sana of eeggannoodhaan ilaalaa.",
          ar: "أتفهم أنك منزعج، وأريد فهم المشكلة المحددة التي تشير إليها. إذا كانت تتعلق بطلب أو دفعة أو سحب، فيرجى توضيح ما حدث والرجوع إلى التفاصيل أو الإجراء المنشور ذي الصلة. يمكن للمرشد/الموجّه المخصص لك شرح الإجراء المعمول به. يرجى مراجعة المعلومات بعناية قبل اتخاذ أي خطوة أخرى."
        },
        link: { href: "index.html#guides", label: "Platform Guidelines" }
      },

      {
        id: "abusive_or_insulting_language",
        priority: 105,
        patterns: {
          en: [
            "fuck you", "fuck off", "you bitch", "you are a bitch", "bitch",
            "you asshole", "asshole", "you idiot", "you are an idiot",
            "you are stupid", "shut up", "go to hell", "you are useless",
            "piece of shit", "what the fuck", "you son of a bitch"
          ],
          es: [
            "vete al diablo", "vete a la mierda", "cállate", "eres un idiota",
            "eres estúpido", "eres una puta", "eres un imbécil"
          ],
          fr: [
            "va te faire voir", "ta gueule", "ferme ta gueule", "tu es idiot",
            "tu es stupide", "espèce d imbécile", "vous êtes stupide"
          ],
          am: [
            "ዝም በል", "ዝም በይ", "ሞኝ", "ደደብ", "ከዚህ ጥፋ"
          ],
          om: [
            "callisi", "callisaa", "gowwaa", "doofaa"
          ],
          ar: [
            "تبًا لك", "اخرس", "اخرسي", "أنت غبي", "أنت غبية",
            "اذهب إلى الجحيم", "يا حقير", "يا كلب"
          ]
        },
        keywords: {
          en: ["bitch", "asshole", "idiot", "stupid", "useless", "fuck", "shit", "bastard"],
          es: ["puta", "idiota", "estupido", "estúpido", "imbecil", "imbécil"],
          fr: ["idiot", "stupide", "imbecile", "imbécile", "connard", "merde"],
          am: ["ሞኝ", "ደደብ", "ዝም"],
          om: ["gowwaa", "doofaa"],
          ar: ["غبي", "غبية", "حقير", "كلب", "تبًا"]
        },
        answers: {
          en: "I'm here to help with your concerns. I understand you may be frustrated, but please keep the conversation respectful so we can focus on the issue. Please let me know whether your concern is about an order, payment, or withdrawal, and I'll direct you to the relevant information.",
          es: "Estoy aquí para ayudarte con tus inquietudes. Entiendo que puedas sentir frustración, pero te pido que mantengamos un trato respetuoso para poder centrarnos en el problema. Indícame si tu consulta se refiere a un pedido, un pago o un retiro, y te dirigiré a la información correspondiente.",
          fr: "Je suis ici pour vous aider. Je comprends que vous puissiez être frustré, mais je vous prie de garder un ton respectueux afin que nous puissions nous concentrer sur le problème. Indiquez-moi si votre préoccupation concerne une commande, un paiement ou un retrait, et je vous orienterai vers les informations pertinentes.",
          am: "ጉዳይዎን ለመርዳት እዚህ ነኝ። ቅር ሊሰኙ እንደሚችሉ ይገባኛል፣ ግን ችግሩ ላይ እንድናተኩር እባክዎ ውይይቱን በአክብሮት እንድናደርግ ይጠይቃል። ጉዳይዎ ከትዕዛዝ፣ ክፍያ ወይም ገንዘብ ማውጣት ጋር የተያያዘ መሆኑን ይንገሩኝ፤ ተዛማጅ መረጃውን እመራዎታለሁ።",
          om: "Dhimma keessan irratti isin gargaaruuf as jira. Aaruu dandeessan nan hubadha; garuu rakkoo irratti xiyyeeffachuuf mariin keenya kabajaan akka ta’u nan gaafadha. Gaaffiin keessan ajaja, kaffaltii ykn maallaqa baasuu wajjin walqabataa ta’uu isaa natti himaa; gara odeeffannoo barbaachisaatti isin nan qajeelcha.",
          ar: "أنا هنا لمساعدتك بشأن مخاوفك. أتفهم أنك قد تشعر بالإحباط، لكن يرجى الحفاظ على الاحترام في المحادثة حتى نتمكن من التركيز على المشكلة. أخبرني ما إذا كان استفسارك يتعلق بطلب أو دفعة أو سحب، وسأوجهك إلى المعلومات ذات الصلة."
        },
        link: { href: "contact.html", label: "Contact & Support" }
      },

      {
        id: "missing_or_stolen_funds_complaint",
        priority: 106,
        patterns: {
          en: [
            "you stole my money", "you stole my funds", "my money was stolen",
            "my funds were stolen", "you took my money", "you took my funds",
            "my money is missing", "my funds are missing", "my money has disappeared",
            "i have not received my money", "i haven't received my money",
            "my funds have not been returned", "my money has not been returned",
            "where is my money", "where are my funds", "my payment is missing",
            "my withdrawal money is missing"
          ],
          es: [
            "me robaron el dinero", "me robaron mis fondos", "se llevaron mi dinero",
            "mi dinero ha desaparecido", "no he recibido mi dinero",
            "no me han devuelto el dinero", "donde esta mi dinero", "dónde está mi dinero"
          ],
          fr: [
            "vous avez volé mon argent", "mon argent a été volé", "mon argent a disparu",
            "je n ai pas reçu mon argent", "je n'ai pas reçu mon argent",
            "mon argent ne m a pas été rendu", "où est mon argent", "ou est mon argent"
          ],
          am: [
            "ገንዘቤን ሰረቃችሁ", "ገንዘቤ ጠፍቷል", "ገንዘቤን አልተቀበልኩም",
            "ገንዘቤ አልተመለሰልኝም", "ገንዘቤ የት ነው"
          ],
          om: [
            "maallaqa koo na irraa hatte", "maallaqni koo badeera",
            "maallaqa koo hin arganne", "maallaqni koo naaf hin deebine",
            "maallaqni koo eessa jira"
          ],
          ar: [
            "سرقتم أموالي", "سرقتم مالي", "أين أموالي", "أين مالي",
            "لم أستلم أموالي", "لم يصلني مالي", "لم يتم إرجاع أموالي",
            "أموالي مفقودة", "اختفى مالي"
          ]
        },
        keywords: {
          en: ["stole my money", "stole my funds", "money is missing", "funds are missing",
            "not received my money", "not returned my money", "missing payment"],
          es: ["robaron mi dinero", "dinero desaparecido", "no recibí mi dinero"],
          fr: ["volé mon argent", "argent disparu", "pas reçu mon argent"],
          am: ["ገንዘቤን ሰረቃችሁ", "ገንዘቤ ጠፍቷል", "ገንዘቤ አልተመለሰልኝም"],
          om: ["maallaqa koo hatte", "maallaqni koo badeera", "maallaqa koo hin arganne"],
          ar: ["سرقتم أموالي", "مالي مفقود", "أموالي مفقودة", "لم أستلم أموالي"]
        },
        answers: {
          en: "I'm sorry you're experiencing a problem with your funds. Please check your account's transaction history and withdrawal status, and keep any relevant transaction records. Your assigned guide/mentor can help explain the applicable review or resolution procedure. I can't verify individual account transactions through this chat. Please review any stated requirements carefully before taking further action.",
          es: "Lamento que estés teniendo un problema con tus fondos. Revisa el historial de transacciones y el estado del retiro en tu cuenta, y conserva los comprobantes pertinentes. Tu guía/mentor asignado puede explicarte el procedimiento de revisión o resolución aplicable. No puedo verificar transacciones de cuentas individuales a través de este chat. Revisa cuidadosamente cualquier requisito indicado antes de tomar otras medidas.",
          fr: "Je suis désolé que vous rencontriez un problème avec vos fonds. Veuillez vérifier l’historique des transactions et le statut du retrait dans votre compte, et conserver les justificatifs pertinents. Votre guide/mentor attitré peut vous expliquer la procédure d’examen ou de résolution applicable. Je ne peux pas vérifier les transactions d’un compte individuel dans cette conversation. Veuillez examiner attentivement toute exigence indiquée avant d’entreprendre d’autres démarches.",
          am: "በገንዘብዎ ላይ ችግር ማጋጠሙ አሳዝኖኛል። እባክዎ በመለያዎ ውስጥ ያለውን የግብይት ታሪክ እና የማውጣት ሁኔታ ይመልከቱ፤ ተዛማጅ የግብይት ማስረጃዎችንም ያስቀምጡ። የተመደበልዎት መመሪያ ሰጪ/አማካሪ ተገቢውን የግምገማ ወይም የመፍትሄ ሂደት ሊያብራራልዎት ይችላል። በዚህ ውይይት የግል መለያ ግብይቶችን ማረጋገጥ አልችልም። ተጨማሪ እርምጃ ከመውሰድዎ በፊት የተገለጹትን መስፈርቶች በጥንቃቄ ይመልከቱ።",
          om: "Rakkoon maallaqa keessanii irratti isin mudachuun na gaddisiisa. Maaloo seenaa daldalaa account keessanii fi haala baasii ilaalaa; ragaa daldalaa barbaachisaa ta’es tursiisaa. Qajeelchaan/mentor isinitti ramadame adeemsa qorannoo ykn furmaataa barbaachisaa ta’e isinitti ibsuu danda’a. Chat kana keessatti daldala account dhuunfaa mirkaneessuu hin danda’u. Tarkaanfii dabalataa fudhachuu dura ulaagaalee ibsaman of eeggannoodhaan ilaalaa.",
          ar: "يؤسفني أنك تواجه مشكلة تتعلق بأموالك. يرجى مراجعة سجل المعاملات وحالة السحب في حسابك، والاحتفاظ بأي سجلات ذات صلة. يمكن للمرشد/الموجّه المخصص لك شرح إجراء المراجعة أو الحل المعمول به. لا يمكنني التحقق من معاملات الحسابات الفردية عبر هذه المحادثة. يرجى مراجعة أي متطلبات مذكورة بعناية قبل اتخاذ أي إجراء آخر."
        },
        link: { href: "index.html#guides", label: "Platform Operations & Rules" }
      },

      {
        id: "honesty_and_misrepresentation_concerns",
        priority: 101,
        patterns: {
          en: [
            "are you liars", "are you a liar", "are you lying", "are you lying to me",
            "are you telling the truth", "are you telling me the truth",
            "why should i believe you", "why should i believe this", "how can i believe you",
            "you are lying", "you're lying", "you are not telling the truth",
            "you're not telling the truth", "you are deceiving me",
            "are you deceiving me", "is this a lie", "are these lies",
            "you lied to me", "you are dishonest",
            "ဒါက လိမ်တာလား", "မင်းတို့ လိမ်နေတာလား", "ငါ့ကို လိမ်နေတာလား",
            "အမှန်မပြောဘူး", "မင်းတို့ အမှန်ပြောနေတာလား"
          ],
          es: [
            "son mentirosos", "eres un mentiroso", "me estas mintiendo",
            "me estás mintiendo", "están diciendo la verdad", "estas diciendo la verdad",
            "por que deberia creerte", "por qué debería creerte",
            "no estas diciendo la verdad", "no estás diciendo la verdad",
            "me estas engañando", "me estás engañando"
          ],
          fr: [
            "êtes vous des menteurs", "vous êtes des menteurs", "tu me mens",
            "vous me mentez", "dites vous la vérité", "dites-vous la vérité",
            "pourquoi devrais je vous croire", "pourquoi devrais-je vous croire",
            "vous ne dites pas la vérité", "vous me trompez", "est ce un mensonge"
          ],
          am: [
            "እናንተ ውሸታሞች ናችሁ", "እየዋሸኸኝ ነው", "እየዋሻችሁኝ ነው",
            "እውነት እየተናገራችሁ ነው", "ለምን ላምናችሁ"
          ],
          om: [
            "isin sobduu dha", "na sobaa jirtaa", "dhugaa dubbachaa jirtuu",
            "maaliifan isin amana", "dhugaa hin dubbattan"
          ],
          ar: [
            "هل أنتم كاذبون", "هل أنت تكذب علي", "هل تكذبون علي",
            "هل تقولون الحقيقة", "لماذا أصدقكم", "أنتم لا تقولون الحقيقة",
            "هل تخدعونني", "هل هذا كذب"
          ]
        },
        keywords: {
          en: ["liar", "liars", "lying", "lie", "lies", "dishonest", "deceiving", "deception", "truth"],
          es: ["mentiroso", "mentirosos", "mintiendo", "mentira", "engañando", "verdad"],
          fr: ["menteur", "menteurs", "mensonge", "mentez", "trompez", "vérité", "verite"],
          am: ["ውሸታም", "ውሸት", "እየዋሸ", "እውነት"],
          om: ["sobduu", "sobaa", "dhugaa", "gowwoomsaa"],
          ar: ["كاذب", "كاذبون", "تكذب", "كذب", "الحقيقة", "تخدعون"]
        },
        answers: {
          en: "I understand why you may have concerns. We want the information you receive to be clear and consistent with what is published on this website. Please review the relevant guidelines and compare them with any information you've been given. If anything seems unclear or inconsistent, your assigned guide/mentor can help explain it before you decide how to proceed.",
          es: "Entiendo por qué puedes tener dudas. Queremos que la información que recibas sea clara y coherente con lo publicado en este sitio web. Revisa las directrices pertinentes y compáralas con la información que te hayan proporcionado. Si algo no está claro o parece contradictorio, tu guía/mentor asignado puede explicártelo antes de que decidas cómo proceder.",
          fr: "Je comprends pourquoi vous pouvez avoir des inquiétudes. Nous souhaitons que les informations que vous recevez soient claires et cohérentes avec celles publiées sur ce site. Veuillez consulter les directives pertinentes et les comparer aux informations qui vous ont été communiquées. Si quelque chose vous semble peu clair ou contradictoire, votre guide/mentor attitré peut vous l’expliquer avant que vous décidiez de la suite.",
          am: "ለምን ጥያቄዎች እንዳሉዎት ይገባኛል። የሚያገኙት መረጃ ግልጽ እና በዚህ ድረ ገጽ ላይ ከታተመው መረጃ ጋር የሚጣጣም እንዲሆን እንፈልጋለን። እባክዎ ተዛማጅ መመሪያዎችን ይመልከቱ እና ከተሰጠዎት መረጃ ጋር ያነጻጽሩ። ግልጽ ያልሆነ ወይም የማይጣጣም ነገር ካለ፣ እርምጃ ከመወሰንዎ በፊት የተመደበልዎት መመሪያ ሰጪ/አማካሪ ሊያብራራልዎት ይችላል።",
          om: "Maaliif shakkii qabaachuu akka dandeessan nan hubadha. Odeeffannoon isin argattan ifa ta’ee fi odeeffannoo marsariitii kana irratti maxxanfame waliin akka walsimu barbaanna. Maaloo qajeelfama barbaachisaa ta’e ilaalaa; odeeffannoo isinitti kenname waliin wal bira qabaa. Wanti ifa hin taane ykn wal hin simne yoo jiraate, osoo murtoo hin godhin dura qajeelchaan/mentor isinitti ramadame isinitti ibsuu danda’a.",
          ar: "أتفهم سبب وجود مخاوف لديك. نريد أن تكون المعلومات التي تصلك واضحة ومتسقة مع ما هو منشور على هذا الموقع. يرجى مراجعة الإرشادات ذات الصلة ومقارنتها بأي معلومات تم تقديمها لك. وإذا بدا أي شيء غير واضح أو غير متسق، فيمكن للمرشد/الموجّه المخصص لك توضيحه قبل أن تقرر كيفية المتابعة."
        },
        link: { href: "index.html#guides", label: "Platform Guidelines" }
      },

      {
        id: "trust_and_confidence_followup",
        priority: 100,
        patterns: {
          en: [
            "is it safe", "is this safe", "is this really safe", "is it really safe",
            "is this website safe", "is it safe to use", "how can i trust you",
            "how can i trust this", "how can i trust this platform",
            "how can i trust craigslist mall", "how do i know i can trust you",
            "how do i know i can trust this", "how do i know this is safe",
            "can i trust this", "can i trust you", "can i really trust you",
            "should i trust this", "why should i trust you", "how can i be sure",
             "is this trustworthy", "what makes this trustworthy",
            "ဒါက စိတ်ချရလား", "ဒါ စိတ်ချရလား", "ဒီဟာ စိတ်ချရလား",
            "ငါဘယ်လို ယုံကြည်ရမလဲ", "မင်းကို ဘယ်လို ယုံကြည်ရမလဲ",
            "ဘယ်လို ယုံကြည်ရမလဲ", "ငါဘယ်လို ယုံကြည်နိုင်မလဲ",
            "တကယ် စိတ်ချရတာလား", "ဘယ်လို ယုံရမလဲ"
          ],
          es: [
            "es seguro", "esto es seguro", "es realmente seguro", "es segura esta plataforma",
            "es esta plataforma confiable", "como puedo confiar en ti",
            "como puedo confiar en esta plataforma", "puedo confiar en esto",
            "puedo confiar en craigslist mall", "como se que puedo confiar",
            "por que deberia confiar", "como puedo estar seguro"
          ],
          fr: [
            "est ce sûr", "est-ce sûr", "est ce securise", "est-ce sécurisé",
            "est ce vraiment sur", "est-ce vraiment sûr", "ce site est il sur",
            "ce site est-il sûr", "comment puis je vous faire confiance",
            "comment puis-je vous faire confiance", "comment faire confiance a cette plateforme",
            "comment faire confiance à cette plateforme", "puis je faire confiance a cette plateforme",
            "puis-je faire confiance à cette plateforme", "est ce fiable", "est-ce fiable"
          ],
          am: [
            "ይህ ደህንነቱ የተጠበቀ ነው", "ይህን ማመን እችላለሁ",
            "እንዴት ልታመናችሁ እችላለሁ", "በዚህ መድረክ እንዴት ልተማመን",
            "ይህ በእርግጥ ደህና ነው"
          ],
          om: [
            "kun nageenya qaba", "kana amanachuu nan danda'a",
            "akkamittan isin amanuu danda'a", "waltajjii kana akkamittan amana",
            "kun dhugumaan nageenya qaba"
          ],
          ar: [
            "هل هذا آمن", "هل هذا الموقع آمن", "هل الاستخدام آمن",
            "كيف يمكنني الوثوق بك", "كيف يمكنني الوثوق بهذه المنصة",
            "كيف أعرف أنني أستطيع الوثوق بك", "هل يمكنني الوثوق بهذا",
            "لماذا يجب أن أثق بك", "كيف أتأكد أن هذا آمن"
          ]
        },
        keywords: {},
        answers: {
          en: "That's completely understandable. It's important to feel comfortable with the information before making a decision. Please take your time to review the platform details, and your assigned guide/mentor will be available to explain anything that is unclear.",
          es: "Es completamente comprensible. Es importante sentirse cómodo con la información antes de tomar una decisión. Tómate tu tiempo para revisar los detalles de la plataforma; tu guía/mentor asignado estará disponible para explicar cualquier punto que no esté claro.",
          fr: "C’est tout à fait compréhensible. Il est important d’être à l’aise avec les informations avant de prendre une décision. Prenez le temps de consulter les détails de la plateforme ; votre guide/mentor attitré pourra vous expliquer tout point qui n’est pas clair.",
          am: "ይህ ሙሉ በሙሉ ሊገባ የሚችል ነው። ውሳኔ ከመወሰንዎ በፊት በመረጃው ላይ ምቾት እንዲሰማዎት አስፈላጊ ነው። የመድረኩን ዝርዝሮች ለመመርመር ጊዜዎን ይውሰዱ፤ ግልጽ ያልሆነውን ማንኛውንም ነጥብ የተመደበልዎት መመሪያ ሰጪ/አማካሪ ሊያብራራልዎት ዝግጁ ነው።",
          om: "Kun guutummaatti hubatamuu danda’a. Murtoo gochuu dura odeeffannoo sana irratti mijataa ta’uun barbaachisaa dha. Odeeffannoo waltajjichaa sakatta’uuf yeroo fudhadhaa; qajeelchaan/mentor isinitti ramadame waan ifa hin taane isinitti ibsuuf ni jira.",
          ar: "هذا أمر مفهوم تمامًا. من المهم أن تكون مرتاحًا للمعلومات قبل اتخاذ القرار. خذ وقتك لمراجعة تفاصيل المنصة، وسيكون المرشد/الموجّه المخصص لك متاحًا لشرح أي نقطة غير واضحة."
        },
        link: { href: "index.html#overview", label: "Platform Information" }
      },
      {
        id: "operations_verification",
        priority: 88,
        patterns: {
          en: ["how does mall wealth work", "how does the platform operate", "how do the assigned tasks work", "how are orders matched", "what is the task process", "what are the work procedures"],
          es: ["como funciona mall wealth", "cómo funciona mall wealth", "como opera la plataforma", "cómo opera la plataforma", "como funcionan las tareas", "cómo funcionan las tareas"],
          fr: ["comment fonctionne mall wealth", "comment fonctionne la plateforme", "comment fonctionnent les tâches", "comment les commandes sont elles associees"],
          am: ["mall wealth እንዴት ይሰራል", "መድረኩ እንዴት ይሰራል", "ተግባሮች እንዴት ይመደባሉ"],
          om: ["mall wealth akkamitti hojjetaa", "waltajjiin akkamitti hojjetaa", "hojiileen akkamitti kennamu"],
          ar: ["كيف يعمل mall wealth", "كيف تعمل المنصة", "كيف يتم تعيين المهام", "كيف تتم مطابقة الطلبات"]
        },
        keywords: {
          en: ["mall wealth", "assigned tasks", "task process", "order matching model", "merchant orders"],
          es: ["mall wealth", "tareas asignadas", "proceso de tareas", "modelo de emparejamiento", "comisiones"],
          fr: ["mall wealth", "tâches attribuées", "processus des tâches", "mise en correspondance des commandes", "commissions"],
          am: ["mall wealth", "የተመደቡ ተግባሮች", "የትዕዛዝ ማዛመድ", "ኮሚሽን"],
          om: ["mall wealth", "hojii kenname", "ajaja walitti fiduu"],
          ar: ["mall wealth", "المهام المعينة", "مطابقة الطلبات", "نسبة العمولة"]
        },
        answers: {
          en: "The Platform Information page describes a third-party order-matching model and assigned store-related tasks. It says eligible regular members may spend approximately 10–30 minutes per day completing assigned tasks. The Participation Agreements describe task levels, a limited number of high-commission orders during a task cycle, VIP-level task assignments and the requirement to follow assigned instructions. The site says compensation depends on country-specific arrangements and local payment terms, which are to be communicated before participation. See the specific sections for details about required amounts, commissions and withdrawals.",
          es: "La página de Información de la plataforma describe un modelo de correspondencia de pedidos de terceros y tareas relacionadas con tiendas. Indica que los miembros regulares que cumplen los requisitos pueden dedicar aproximadamente de 10 a 30 minutos al día a las tareas asignadas. Los Acuerdos de participación describen los niveles de tareas, un número limitado de pedidos con comisiones altas por ciclo, asignaciones de nivel VIP y la obligación de seguir las instrucciones asignadas. El sitio indica que la compensación depende de acuerdos específicos de cada país y de las condiciones de pago locales, que deben comunicarse antes de participar. Consulta las secciones específicas para conocer los importes, las comisiones y los retiros.",
          fr: "La page d’information sur la plateforme décrit un modèle de mise en relation de commandes par un tiers et des tâches liées aux magasins. Elle indique que les membres réguliers admissibles peuvent consacrer environ 10 à 30 minutes par jour aux tâches attribuées. Les Accords de participation décrivent les niveaux de tâches, un nombre limité de commandes à commission élevée par cycle, les affectations de niveau VIP et l’obligation de suivre les instructions attribuées. Le site indique que la rémunération dépend d’accords propres à chaque pays et des conditions de paiement locales, qui doivent être communiqués avant la participation. Consultez les sections spécifiques pour connaître les montants requis, les commissions et les retraits.",
          am: "የመድረክ መረጃ ገጽ የሶስተኛ ወገን የትዕዛዝ ማዛመድ ሞዴልን እና ከመደብር ጋር የተያያዙ ተግባሮችን ይገልጻል። መስፈርቱን የሚያሟሉ መደበኛ አባላት በቀን በግምት 10–30 ደቂቃ ለተመደቡ ተግባሮች ሊያውሉ እንደሚችሉ ይጠቅሳል። የተሳትፎ ስምምነቶች የተግባር ደረጃዎችን፣ በአንድ ዙር ውስጥ የሚመደቡ ውስን ከፍተኛ ኮሚሽን ትዕዛዞችን፣ የVIP ተግባር ምደባዎችን እና የተመደቡ መመሪያዎችን መከተልን ይገልጻሉ። ክፍያ በአገር ልዩ ዝግጅቶች እና በአካባቢያዊ የክፍያ ውሎች እንደሚወሰን፣ እነዚህም ከተሳትፎ በፊት እንደሚገለጹ ይጠቅሳል።",
          om: "Fuulli Odeeffannoo Waltajjii moodeela ajaja qaama sadaffaa walitti fiduu fi hojiiwwan mana daldalaa waliin walqabatan ibsa. Miseensonni idilee ulaagaalee guutan guyyaatti daqiiqaa 10–30 hojii ramadame irratti dabarsuu akka danda’an jedha. Waliigalleen Hirmaannaa sadarkaa hojii, marsaa tokko keessatti ajajoota komishinii ol’aanaa muraasa, hojii sadarkaa VIP fi qajeelfama kenname hordofuu ibsa. Marsariitiin kaffaltiin akkaataa waliigaltee biyya tokkoo fi haal-duree kaffaltii naannoo irratti hundaa’a; odeeffannoon kun hirmaannaa dura kennamuu qaba jedha. Maallaqa barbaachisu, komishinii fi baasii ilaalchisee kutaa addaa ilaalaa.",
          ar: "تصف صفحة معلومات المنصة نموذجًا لمطابقة الطلبات عبر طرف ثالث ومهامًا مرتبطة بالمتاجر. وتذكر أن الأعضاء العاديين المؤهلين قد يقضون نحو 10–30 دقيقة يوميًا في إكمال المهام المعينة. وتشرح اتفاقيات المشاركة مستويات المهام والعدد المحدود من الطلبات ذات العمولة المرتفعة في كل دورة وتعيينات مهام مستوى VIP وضرورة اتباع التعليمات المخصصة. ويذكر الموقع أن التعويض يعتمد على ترتيبات خاصة بكل بلد وشروط الدفع المحلية، وأنه ينبغي توضيحها قبل المشاركة. راجع الأقسام المحددة لمعرفة المبالغ المطلوبة والعمولات وعمليات السحب."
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
          en: "The event webpage lists the prizes for 100 winners across various categories as follows: 4 iPhone 18 Pro Max units, 4 Samsung 55-inch 4K Smart TVs, 4 refrigerators, 12 smartwatches, 16 pairs of AirPods, and 60 cash prizes of 50 USD each. For further details, you may visit the “VIEW PROGRAM DETAILS” section.",
          es: "La página del evento enumera los premios para 100 ganadores en distintas categorías: 4 unidades de iPhone 18 Pro Max, 4 televisores inteligentes Samsung 4K de 55 pulgadas, 4 refrigeradores, 12 relojes inteligentes, 16 pares de AirPods y 60 premios en efectivo de 50 USD cada uno. Para más detalles, puedes visitar la sección “VIEW PROGRAM DETAILS”.",
          fr: "La page de l’événement présente les prix destinés à 100 gagnants dans différentes catégories : 4 iPhone 18 Pro Max, 4 téléviseurs intelligents Samsung 4K de 55 pouces, 4 réfrigérateurs, 12 montres connectées, 16 paires d’AirPods et 60 prix en espèces de 50 USD chacun. Pour plus de détails, vous pouvez consulter la section “VIEW PROGRAM DETAILS”.",
          am: "የዝግጅቱ ድረ ገጽ ለ100 አሸናፊዎች የሚሰጡ ሽልማቶችን በተለያዩ ምድቦች ይዘረዝራል፦ 4 iPhone 18 Pro Max፣ 4 Samsung 55-inch 4K Smart TV፣ 4 ማቀዝቀዣዎች፣ 12 ስማርት ሰዓቶች፣ 16 ጥንድ AirPods እና 60 የገንዘብ ሽልማቶች እያንዳንዳቸው 50 USD። ለበለጠ ዝርዝር “VIEW PROGRAM DETAILS” የሚለသည့် ክፍልን ይመልከቱ።",
          om: "Fuulli sagantaa badhaasa namoota 100f ramadame gosoota garaagaraatiin tarreessa: iPhone 18 Pro Max 4, Samsung Smart TV 55-inch 4K 4, firijii 4, smartwatch 12, AirPods 16 fi badhaasa maallaqaa 60, tokkoon tokkoon isaanii 50 USD. Odeeffannoo dabalataaf kutaa “VIEW PROGRAM DETAILS” jedhu daawwadhaa.",
          ar: "تعرض صفحة الفعالية جوائز 100 فائز ضمن فئات مختلفة كما يلي: 4 أجهزة iPhone 18 Pro Max، و4 تلفزيونات Samsung ذكية 4K مقاس 55 بوصة، و4 ثلاجات، و12 ساعة ذكية، و16 زوجًا من سماعات AirPods، و60 جائزة نقدية بقيمة 50 دولارًا لكل منها. لمزيد من التفاصيل، يمكنك زيارة قسم “VIEW PROGRAM DETAILS”."
        },
        link: { href: "https://craigslist-mall.onrender.com/christmas-lucky-draw.html", label: "VIEW PROGRAM DETAILS" }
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

    localizedAnswers: {
            "en": {
                  "deposit_and_initial_capital": "The Onboarding Guide mentions “a little initial capital” but does not specify a fixed amount. Check the assigned order amount and any required difference shown before accepting a task.",
                  "repeated_deposit_questions": "Not every task requires an additional deposit. Extra funds may be needed when an assigned order exceeds the available balance. The information does not guarantee that every added amount is immediately refundable; review the written amount and terms before deciding.",
                  "lucky_order_random_assignment": "A Lucky Order is described as an order assigned randomly by the system, so it cannot be predicted in advance. Review the order amount and requirements shown for that task.",
                  "task_assignment_source": "The task information says merchants determine the tasks. A Lucky Order, when assigned, is described as being selected randomly by the system.",
                  "commission_and_task_levels": "Task assignments depend on the member's mission level. The published guidelines say certain high-commission orders may exceed the available balance and describe rates of 30%–50% for some tasks. The rate and order amount should be shown before acceptance; earnings are not guaranteed.",
                  "commission_expectations": "Commission depends on the assigned task. The published guidelines describe rates of 30%–50% for certain high-commission orders; this is not a guaranteed earning. Check the commission shown for the specific task.",
                  "operations_verification": "The website describes a third-party order-matching model. Merchants determine tasks, and some orders may be assigned randomly by the system as Lucky Orders. Review each task's displayed details.",
                  "lucky_order_frequency": "The task information describes Lucky Orders as random but does not establish a guaranteed frequency. It cannot confirm how often a particular member will receive one."
            },
            "es": {
                  "deposit_and_initial_capital": "La Guía de incorporación menciona «un pequeño capital inicial», pero no fija una cantidad. Revisa el importe del pedido asignado y cualquier diferencia indicada antes de aceptar una tarea.",
                  "repeated_deposit_questions": "No todas las tareas requieren un depósito adicional. Puede necesitarse saldo extra cuando el pedido asignado supera el saldo disponible. La información no garantiza que todo importe añadido sea reembolsable de inmediato; revisa por escrito el importe y las condiciones antes de decidir.",
                  "lucky_order_random_assignment": "Un Pedido Lucky se describe como un pedido asignado aleatoriamente por el sistema, por lo que no se puede predecir de antemano. Revisa el importe y los requisitos mostrados para esa tarea.",
                  "task_assignment_source": "La información indica que los comerciantes determinan las tareas. Cuando se asigna un Pedido Lucky, el sistema lo selecciona aleatoriamente.",
                  "commission_and_task_levels": "Las tareas dependen del nivel de misión del miembro. Las directrices indican que ciertos pedidos de alta comisión pueden superar el saldo disponible y mencionan tasas del 30 % al 50 % para algunas tareas. El importe y la tasa deben mostrarse antes de aceptar; las ganancias no están garantizadas.",
                  "commission_expectations": "La comisión depende de la tarea asignada. Las directrices describen tasas del 30 % al 50 % para ciertos pedidos de alta comisión; no es una ganancia garantizada. Revisa la comisión indicada para la tarea concreta.",
                  "operations_verification": "El sitio describe un modelo de correspondencia de pedidos de terceros. Los comerciantes determinan las tareas y algunos pedidos pueden asignarse aleatoriamente como Pedidos Lucky. Revisa los detalles mostrados para cada tarea.",
                  "lucky_order_frequency": "La información describe los Pedidos Lucky como aleatorios, pero no establece una frecuencia garantizada. No permite confirmar cuántas veces lo recibirá un miembro concreto."
            },
            "fr": {
                  "deposit_and_initial_capital": "Le guide de démarrage mentionne « un petit capital initial », sans préciser de montant fixe. Vérifiez le montant de la commande attribuée et tout écart indiqué avant d’accepter une tâche.",
                  "repeated_deposit_questions": "Toutes les tâches ne nécessitent pas un dépôt supplémentaire. Un solde additionnel peut être indiqué lorsque le montant d’une commande dépasse le solde disponible. Les informations ne garantissent pas le remboursement immédiat de chaque somme ajoutée ; vérifiez les montants et conditions écrits avant de décider.",
                  "lucky_order_random_assignment": "Une commande Lucky est décrite comme une commande attribuée au hasard par le système ; elle ne peut donc pas être prévue à l’avance. Vérifiez le montant et les exigences affichés pour cette tâche.",
                  "task_assignment_source": "Les informations indiquent que les marchands déterminent les tâches. Lorsqu’une commande Lucky est attribuée, elle est sélectionnée aléatoirement par le système.",
                  "commission_and_task_levels": "Les tâches dépendent du niveau de mission du membre. Les règles publiées indiquent que certaines commandes à commission élevée peuvent dépasser le solde disponible et mentionnent des taux de 30 % à 50 % pour certaines tâches. Le montant et le taux doivent être affichés avant acceptation ; les gains ne sont pas garantis.",
                  "commission_expectations": "La commission dépend de la tâche attribuée. Les règles publiées indiquent des taux de 30 % à 50 % pour certaines commandes à commission élevée ; il ne s’agit pas d’un revenu garanti. Vérifiez la commission affichée pour la tâche concernée.",
                  "operations_verification": "Le site décrit un modèle de mise en relation de commandes de tiers. Les marchands déterminent les tâches et certaines commandes peuvent être attribuées aléatoirement comme commandes Lucky. Vérifiez les détails affichés pour chaque tâche.",
                  "lucky_order_frequency": "Les informations décrivent les commandes Lucky comme aléatoires, sans fixer de fréquence garantie. Elles ne permettent pas de confirmer combien de fois un membre donné en recevra."
            },
            "am": {
                  "deposit_and_initial_capital": "የመጀመሪያ መመሪያው «ትንሽ የመጀመሪያ ካፒታል» እንደሚያስፈልግ ይጠቅሳል፣ ግን ቋሚ መጠን አይገልጽም። ተግባር ከመቀበልዎ በፊት የተመደበውን ትዕዛዝ መጠንና የሚታየውን ልዩነት ይመልከቱ።",
                  "repeated_deposit_questions": "እያንዳንዱ ተግባር ተጨማሪ ተቀማጭ አይፈልግም። የተመደበው ትዕዛዝ መጠን ካለው ቀሪ ሂሳብ ሲበልጥ ተጨማሪ ገንዘብ ሊያስፈልግ እንደሚችል የተግባር መረጃው ይገልጻል። የተጨመረው ገንዘብ ወዲያውኑ እንደሚመለስ አያረጋግጥም፤ ከመወሰንዎ በፊት የተጻፉትን መጠኖችና ውሎች ይመልከቱ።",
                  "lucky_order_random_assignment": "Lucky Order በስርዓቱ በዘፈቀደ የሚመደብ ትዕዛዝ ተብሎ ተገልጿል፤ ስለዚህ አስቀድሞ መተንበይ አይቻልም። ለዚያ ተግባር የሚታየውን መጠንና መስፈርቶች ይመልከቱ።",
                  "task_assignment_source": "የተግባር መረጃው ነጋዴዎች ተግባሮቹን እንደሚወስኑ ይገልጻል። Lucky Order ሲመደብ በስርዓቱ በዘፈቀደ እንደሚመረጥ ተገልጿል።",
                  "commission_and_task_levels": "የተግባር ምደባ በአባሉ የMission Level ላይ ይመሰረታል። የታተሙት መመሪያዎች አንዳንድ ከፍተኛ ኮሚሽን ትዕዛዞች ካለው ቀሪ ሂሳብ ሊበልጡ እንደሚችሉና ለአንዳንድ ተግባሮች 30%–50% መጠን እንዳለ ይጠቅሳሉ። ከመቀበልዎ በፊት መጠኑና ኮሚሽኑ መታየት አለባቸው፤ ገቢ ዋስትና የለውም።",
                  "commission_expectations": "ኮሚሽኑ በተመደበው ተግባር ላይ ይመሰረታል። የታተሙት መመሪያዎች ለአንዳንድ ከፍተኛ ኮሚሽን ትዕዛዞች 30%–50% መጠን ይጠቅሳሉ፤ ይህ የተረጋገጠ ገቢ አይደለም። ለተወሰነው ተግባር የታየውን ኮሚሽን ይመልከቱ።",
                  "operations_verification": "ድረ-ገጹ የሶስተኛ ወገን ትዕዛዝ ማዛመድ ሞዴልን ይገልጻል። ነጋዴዎች ተግባሮቹን ይወስናሉ፣ አንዳንድ ትዕዛዞችም Lucky Order በሚል ስም በስርዓቱ በዘፈቀደ ሊመደቡ ይችላሉ። የእያንዳንዱን ተግባር ዝርዝር ይመልከቱ።",
                  "lucky_order_frequency": "መረጃው Lucky Orders በዘፈቀደ እንደሚመደቡ ይገልጻል፣ ግን የተረጋገጠ ድግግሞሽ አይገልጽም። አንድ አባል ስንት ጊዜ እንደሚያገኝ ማረጋገጥ አይቻልም።"
            },
            "om": {
                  "deposit_and_initial_capital": "Qajeelfamni jalqabaa “kaappitaala jalqabaa xiqqoo” akka barbaachisu ibsa, garuu maallaqa murtaa’e hin kennu. Hojii fudhachuu dura maallaqa ajaja ramadameefi garaagarummaa barbaachisu agarsiifame ilaalaa.",
                  "repeated_deposit_questions": "Hojii hundaaf kuusaan dabalataa hin barbaachisu. Ajajni ramadame maallaqa jiru yoo caale maallaqa dabalataa barbaachisuu akka danda’u odeeffannoon hojii ibsa. Maallaqni dabalame hundi battalumatti akka deebi’u hin mirkaneessu; murteessuu dura maallaqa fi haalawwan barreeffaman ilaalaa.",
                  "lucky_order_random_assignment": "Lucky Order ajaja sirnichi tasaan ramadu jedhamee ibsameera; kanaaf dursee tilmaamuun hin danda’amu. Maallaqa fi ulaagaalee hojii sanaaf agarsiifaman ilaalaa.",
                  "task_assignment_source": "Odeeffannoon hojii daldaltoonni hojiiwwan murteessu jedha. Lucky Order yoo ramadame, sirnichi tasaan akka filatu ibsameera.",
                  "commission_and_task_levels": "Ramaddiin hojii sadarkaa miseensaa irratti hundaa’a. Qajeelfamni maxxanfame ajajni komishinii olaanaa tokko tokko maallaqa jiru caaluu akka danda’u fi hojiiwwan tokko tokkoof 30%–50% akka ta’u ibsa. Maallaqaa fi komishiniin fudhachuu dura agarsiifamuu qabu; galiin hin mirkanaa’u.",
                  "commission_expectations": "Komishiniin hojii ramadame irratti hundaa’a. Qajeelfamni maxxanfame ajaja komishinii olaanaa tokko tokkoof 30%–50% ibsa; kun galii mirkanaa’e miti. Komishinii hojii sanaaf agarsiifame ilaalaa.",
                  "operations_verification": "Marsariitichi sirna ajaja qaama sadaffaa walitti firoomsuu ibsa. Daldaltoonni hojii murteessu; ajajni tokko tokko Lucky Order jedhamee sirnaan tasaan ramadamuu danda’a. Bal’ina hojii hunda ilaalaa.",
                  "lucky_order_frequency": "Odeeffannoon Lucky Orders tasaan akka ramadaman ibsa, garuu yeroo murtaa’e hin kennu. Miseensi tokko yeroo meeqa akka argatu mirkaneessuun hin danda’amu."
            },
            "ar": {
                  "deposit_and_initial_capital": "يذكر دليل البدء الحاجة إلى «رأس مال أولي بسيط»، لكنه لا يحدد مبلغًا ثابتًا. راجع مبلغ الطلب المعيّن وأي فرق مطلوب ظاهر قبل قبول المهمة.",
                  "repeated_deposit_questions": "لا تتطلب كل مهمة إيداعًا إضافيًا. قد تكون هناك حاجة إلى رصيد إضافي عندما يتجاوز مبلغ الطلب المعيّن رصيدك المتاح. لا توجد ضمانة بأن كل مبلغ إضافي سيُرد فورًا؛ راجع المبلغ والشروط المكتوبة قبل اتخاذ القرار.",
                  "lucky_order_random_assignment": "يوصف طلب Lucky بأنه طلب يعيّنه النظام عشوائيًا، لذلك لا يمكن التنبؤ به مسبقًا. راجع المبلغ والمتطلبات الظاهرة لهذه المهمة.",
                  "task_assignment_source": "تذكر معلومات المهام أن التجار يحددون المهام. وعندما يُعيّن طلب Lucky، يوضّح الوصف أن النظام يختاره عشوائيًا.",
                  "commission_and_task_levels": "تعتمد المهام على مستوى العضو. وتذكر الإرشادات المنشورة أن بعض الطلبات ذات العمولة المرتفعة قد تتجاوز الرصيد المتاح، وتشير إلى نسب 30%–50% لبعض المهام. يجب عرض المبلغ والعمولة قبل القبول؛ ولا توجد أرباح مضمونة.",
                  "commission_expectations": "تعتمد العمولة على المهمة المعيّنة. وتذكر الإرشادات نسبًا من 30% إلى 50% لبعض الطلبات ذات العمولة المرتفعة؛ وهذا لا يضمن الربح. راجع العمولة المعروضة للمهمة المحددة.",
                  "operations_verification": "يصف الموقع نموذجًا لمطابقة طلبات أطراف ثالثة. يحدد التجار المهام، وقد يعيّن النظام بعض الطلبات عشوائيًا باعتبارها طلبات Lucky. راجع تفاصيل كل مهمة معروضة.",
                  "lucky_order_frequency": "تصف المعلومات طلبات Lucky بأنها عشوائية، لكنها لا تحدد معدل تكرار مضمونًا. ولا يمكنها تأكيد عدد المرات التي سيحصل عليها عضو معين."
            },
      my: {
              "deposit_and_initial_capital": "Onboarding Guide မှာ စတင်ရန် “အနည်းငယ်သော စတင်ရင်းနှီးငွေ” လိုအပ်ကြောင်း ဖော်ပြထားပေမဲ့ သတ်မှတ်ပမာဏ မပေးထားပါဘူး။ Task ကို လက်မခံမီ သတ်မှတ်ပေးထားတဲ့ Order ပမာဏနဲ့ လိုအပ်နိုင်တဲ့ ကွာဟချက်ကို စစ်ဆေးပါ။",
              "withdrawal_timing": "Platform Information စာမျက်နှာမှာ ထုတ်ယူနိုင်တဲ့ လက်ကျန်ငွေကို ထိုနေ့အတွင်း ထုတ်ယူရန် အကြံပြုထားပါတယ်။ Claim အတည်ပြုမှု အောင်မြင်ပြီးနောက် ငွေလွှဲဆောင်ရွက်ချိန်မှာ ခန့်မှန်းခြေ ၅ မိနစ်မှ ၁၀ မိနစ်ဖြစ်ပြီး၊ အလုပ်များတဲ့အချိန်မှာ ၃၀ မိနစ်အထိ ကြာနိုင်ကြောင်း ဖော်ပြထားပါတယ်။ အမှန်တကယ် ငွေရောက်ရှိချိန်ကတော့ အသုံးပြုသူရဲ့ ဘဏ်ပေါ်မူတည်ပြီး ကွာခြားနိုင်ပါတယ်။ ဒီအချိန်တွေဟာ Website မှာ ဖော်ပြထားတဲ့ လုပ်ငန်းစဉ်အချိန်တွေဖြစ်ပြီး သီးခြားငွေလွှဲမှုတစ်ခုရဲ့ လက်ရှိအခြေအနေကို စစ်ဆေးထားတာ မဟုတ်ပါဘူး။",
              "withdrawal_problem": "ငွေထုတ်ယူရာမှာ အခက်အခဲကြုံနေရတာ စိတ်မကောင်းပါဘူး။ ဖြစ်နိုင်တဲ့ အကြောင်းရင်းတွေထဲမှာ မပြီးသေးတဲ့ Order ရှိနေခြင်း၊ Account လက်ကျန်ငွေက ထုတ်ယူနိုင်တဲ့ အခြေအနေ မရောက်သေးခြင်း၊ ဒါမှမဟုတ် Withdrawal Request ကို ဆောင်ရွက်နေဆဲဖြစ်ခြင်းတို့ ပါဝင်နိုင်ပါတယ်။\n\nPlatform ရဲ့ ထုတ်ပြန်ထားတဲ့ စည်းမျဉ်းအရ ၂၄ နာရီအတွင်း မတင်သွင်းရသေးတဲ့ Order တွေကို Freeze လုပ်ထားနိုင်ပြီး၊ သက်ဆိုင်ရာ ပြန်လည်စစ်ဆေးခြင်း သို့မဟုတ် ဖြေရှင်းခြင်းလုပ်ငန်းစဉ် ပြီးမြောက်မှသာ အဲဒီငွေတွေကို ပြန်လည်လွှတ်ပေးနိုင်တယ်လို့ ဖော်ပြထားပါတယ်။\n\nကျေးဇူးပြုပြီး သင့် Account ထဲက Withdrawal Status နဲ့ မပြီးသေးတဲ့ Order အသေးစိတ်တွေကို စစ်ဆေးပါ။ သင့်အတွက် တာဝန်ပေးထားတဲ့ Guide/Mentor က သီးခြားအခြေအနေနဲ့ သက်ဆိုင်ရာ လုပ်ငန်းစဉ်ကို ရှင်းပြပေးနိုင်ပါတယ်။\n\nနောက်ထပ် လုပ်ဆောင်မှုမပြုမီ ဖော်ပြထားတဲ့ သတ်မှတ်ချက်တွေကို သေချာနားလည်ထားပါ။",
              "frozen_orders": "Rule Description စာမျက်နှာအရ ၂၄ နာရီအတွင်း မတင်သွင်းရသေးတဲ့ Order ကို Platform ရဲ့ Order စီမံခန့်ခွဲမှုလုပ်ငန်းစဉ်အရ Freeze လုပ်ထားနိုင်ပြီး၊ အဲဒီ Order နဲ့ သက်ဆိုင်တဲ့ ငွေတွေကိုလည်း ယာယီကန့်သတ်ထားနိုင်ပါတယ်။ သက်ဆိုင်ရာငွေတွေ ပြန်လည်ထုတ်ပေးနိုင်ဖို့ Order ကို ပြီးမြောက်စေရန် သို့မဟုတ် Platform ရဲ့ ပြန်လည်စစ်ဆေးခြင်း၊ ပယ်ဖျက်ခြင်း၊ ညှိနှိုင်းဖြေရှင်းခြင်း လုပ်ငန်းစဉ်အတိုင်း တရားဝင်ဖြေရှင်းရန် လိုအပ်ကြောင်း ဖော်ပြထားပါတယ်။ အများပြည်သူကြည့်ရှုနိုင်တဲ့ စာမျက်နှာကတော့ သီးခြား Order တစ်ခုရဲ့ လက်ရှိအခြေအနေ သို့မဟုတ် ဖြေရှင်းပြီးစီးမှုကို မပြသထားပါဘူး။",
              "commission_and_task_levels": "Task ခွဲဝေပေးမှုဟာ Member ရဲ့ Mission Level ပေါ်မူတည်ပါတယ်။ အချို့ High-Commission Order တွေက လက်ကျန်ငွေထက် ပိုများနိုင်ပြီး အချို့ Task များအတွက် Commission Rate ၃၀%–၅၀% ရှိနိုင်ကြောင်း Website မှာ ဖော်ပြထားပါတယ်။ လက်မခံမီ Order ပမာဏနဲ့ Commission ကို စစ်ဆေးပါ။ ဝင်ငွေကို အာမခံထားခြင်း မဟုတ်ပါဘူး။",
              "refund_and_cancellation": "ထုတ်ပြန်ထားတဲ့ Participation Agreements အရ Order ပယ်ဖျက်ခြင်း သို့မဟုတ် အချိန်မတိုင်မီ ရပ်ဆိုင်းခြင်းကို သက်ဆိုင်ရာ လုပ်ထုံးလုပ်နည်းအတိုင်း ဆောင်ရွက်ရပါတယ်။ Commission မြင့်တဲ့ Order တွေမှာလည်း Platform က ပြသထားတဲ့ ပယ်ဖျက်ခြင်းနဲ့ ပြင်ဆင်ခြင်းဆိုင်ရာ သတ်မှတ်ချက်တွေကို လိုက်နာရပါတယ်။ Rule Description စာမျက်နှာမှာ Freeze ဖြစ်နေတဲ့ Order တွေကို ပြန်လည်စစ်ဆေးခြင်း၊ ပယ်ဖျက်ခြင်း သို့မဟုတ် ညှိနှိုင်းဖြေရှင်းခြင်း လုပ်ငန်းစဉ်များအတိုင်း ကိုင်တွယ်ကြောင်း ဖော်ပြထားပါတယ်။ လက်ရှိ အများပြည်သူကြည့်ရှုနိုင်တဲ့ စာမျက်နှာတွေမှာ ယေဘုယျ Refund အာမခံချက်၊ သတ်မှတ်ထားတဲ့ ပြန်အမ်းငွေပမာဏ သို့မဟုတ် လူတိုင်းအတွက် တူညီတဲ့ Refund အချိန်ကာလကို မဖော်ပြထားပါဘူး။ သက်ဆိုင်ရာ Task သို့မဟုတ် Order အတွက် ဖော်ပြထားတဲ့ စာဖြင့်ရေးသားထားသော စည်းကမ်းချက်တွေကို ကိုးကားစစ်ဆေးပါ။",
              "personal_account_status": "Website မှာ ထုတ်ပြန်ထားတဲ့ လုပ်ထုံးလုပ်နည်းတွေကို ရှင်းပြပေးနိုင်ပေမဲ့ ဒီ Information Assistant ဟာ Member တစ်ဦးချင်းစီရဲ့ Account သို့မဟုတ် Transaction မှတ်တမ်းတွေနဲ့ ချိတ်ဆက်ထားတာ မဟုတ်ပါဘူး။ ဒါကြောင့် ကိုယ်ပိုင်လက်ကျန်ငွေ၊ Order Status၊ ငွေပေးချေမှုအထောက်အထား သို့မဟုတ် Commission ပမာဏတွေကို ဒီနေရာကနေ တိုက်ရိုက်စစ်ဆေးမပေးနိုင်ပါဘူး။ သက်ဆိုင်ရာလုပ်ငန်းစဉ်အတွက် သင့် Account ထဲမှာ ပြသထားတဲ့ Task/Order အသေးစိတ်နဲ့ Platform & Participation Guidelines ကို ပြန်လည်စစ်ဆေးပါ။",
              "platform_legitimacy_questions": "စတင်ပါဝင်မလုပ်ဆောင်မီ သေချာသိရှိလိုတာကို နားလည်ပါတယ်။ ကျွန်ုပ်တို့ရဲ့ Website မှာ Platform အကြောင်းအရာ၊ ပါဝင်ဆောင်ရွက်မှု လမ်းညွှန်ချက်များနဲ့ Task လုပ်ငန်းစဉ် ဘယ်လိုအလုပ်လုပ်တယ်ဆိုတဲ့ အချက်အလက်တွေကို ဖော်ပြထားပါတယ်။ ဒီအသေးစိတ်တွေကို ဒီနေရာမှာ ပြန်လည်ကြည့်ရှုနိုင်ပြီး ပိုမိုနားလည်လိုတဲ့ အပိုင်းတွေကို သင့် Guide/Mentor က ရှင်းပြပေးနိုင်ပါတယ်။",
              "accusations_of_scamming_or_cheating": "စိတ်မကျေနပ်ဖြစ်နေတယ်ဆိုတာ နားလည်ပါတယ်။ သင်ပြောပြနေတဲ့ ပြဿနာကို တိတိကျကျ နားလည်ချင်ပါတယ်။ Order၊ Payment သို့မဟုတ် Withdrawal နဲ့ သက်ဆိုင်တဲ့ ကိစ္စဖြစ်ပါက ဘာတွေဖြစ်ခဲ့တယ်ဆိုတာ ရှင်းပြပြီး သက်ဆိုင်ရာ အသေးစိတ်အချက်အလက် သို့မဟုတ် ထုတ်ပြန်ထားတဲ့ လုပ်ထုံးလုပ်နည်းကို ကိုးကားကြည့်ရှုပါ။ သင့် Guide/Mentor က သက်ဆိုင်ရာ လုပ်ငန်းစဉ်ကို ရှင်းပြပေးနိုင်ပါတယ်။ နောက်ထပ် လုပ်ဆောင်မှုမပြုမီ အချက်အလက်တွေကို သေချာစစ်ဆေးပါ။",
              "abusive_or_insulting_language": "သင့်ရဲ့ စိုးရိမ်ချက်တွေကို ကူညီဖြေရှင်းပေးဖို့ ဒီနေရာမှာ ရှိနေပါတယ်။ စိတ်မကျေနပ်ဖြစ်နေနိုင်တာကို နားလည်ပေမဲ့ ပြဿနာကို အာရုံစိုက်ဖြေရှင်းနိုင်ဖို့ အပြန်အလှန် လေးစားမှုရှိစွာ ပြောဆိုပေးပါ။ သင့်ကိစ္စက Order၊ Payment သို့မဟုတ် Withdrawal နဲ့ သက်ဆိုင်တာလား ပြောပြပေးပါ။ သက်ဆိုင်ရာ အချက်အလက်ဆီ ညွှန်ပြပေးပါမယ်။",
              "missing_or_stolen_funds_complaint": "သင့်ငွေကြေးနဲ့ ပတ်သက်ပြီး ပြဿနာကြုံနေရတာ စိတ်မကောင်းပါဘူး။ ကျေးဇူးပြုပြီး သင့် Account ရဲ့ Transaction History နဲ့ Withdrawal Status ကို စစ်ဆေးပြီး သက်ဆိုင်တဲ့ ငွေလွှဲမှတ်တမ်းတွေကို သိမ်းဆည်းထားပါ။ သင့် Guide/Mentor က သက်ဆိုင်ရာ ပြန်လည်စစ်ဆေးခြင်း သို့မဟုတ် ဖြေရှင်းခြင်းလုပ်ငန်းစဉ်ကို ရှင်းပြပေးနိုင်ပါတယ်။ ဒီ Chat ကနေ ကိုယ်ပိုင် Account Transaction တွေကို တိုက်ရိုက်အတည်ပြုပေးလို့ မရပါဘူး။ နောက်ထပ် လုပ်ဆောင်မှုမပြုမီ ဖော်ပြထားတဲ့ သတ်မှတ်ချက်တွေကို သေချာစစ်ဆေးပါ။",
              "honesty_and_misrepresentation_concerns": "သင့်မှာ စိုးရိမ်ချက်တွေရှိနေတာကို နားလည်ပါတယ်။ သင်ရရှိတဲ့ အချက်အလက်တွေဟာ ဒီ Website မှာ ထုတ်ပြန်ထားတဲ့ အကြောင်းအရာတွေနဲ့ ရှင်းလင်းစွာ ကိုက်ညီနေစေဖို့ ကျွန်ုပ်တို့ လိုလားပါတယ်။ သက်ဆိုင်ရာ လမ်းညွှန်ချက်တွေကို ပြန်လည်ဖတ်ရှုပြီး သင့်ကို ပေးထားတဲ့ အချက်အလက်တွေနဲ့ နှိုင်းယှဉ်ကြည့်ပါ။ မရှင်းလင်းတာ သို့မဟုတ် မကိုက်ညီတာရှိပါက ဆုံးဖြတ်ချက်မချမီ သင့် Guide/Mentor က ရှင်းပြပေးနိုင်ပါတယ်။",
              "trust_and_confidence_followup": "အဲဒီလို စဉ်းစားမိတာကို နားလည်ပါတယ်။ ဆုံးဖြတ်ချက်မချမီ အချက်အလက်တွေကို သေချာနားလည်ပြီး စိတ်ကျေနပ်မှုရှိဖို့ အရေးကြီးပါတယ်။ Platform အသေးစိတ်တွေကို အချိန်ယူပြီး ပြန်လည်ကြည့်ရှုပါ။ မရှင်းလင်းတဲ့ အချက်တစ်ခုခုရှိရင် သင့် Guide/Mentor က ရှင်းပြပေးနိုင်ပါတယ်။",
              "operations_verification": "Website မှာ တတိယအဖွဲ့အစည်း Order များကို ချိတ်ဆက်ပေးတဲ့ လုပ်ငန်းပုံစံကို ဖော်ပြထားပါတယ်။ ကုန်သည်တွေက Task များကို သတ်မှတ်ပြီး အချို့ Order များကို စနစ်က Lucky Order အဖြစ် ကျပန်းသတ်မှတ်နိုင်ပါတယ်။ Task တစ်ခုချင်းစီရဲ့ အသေးစိတ်ကို စစ်ဆေးပါ။",
              "platform_overview": "Craigslist Mall က မိမိကိုယ်ကို လွတ်လပ်သော Information and Marketplace Reference Website အဖြစ် ဖော်ပြထားပါတယ်။ ဒီ Website မှာ Platform အထွေထွေအချက်အလက်၊ ထုတ်ပြန်ထားတဲ့ လမ်းညွှန်ချက်များ၊ စည်းမျဉ်းများနဲ့ ပြင်ပ Marketplace Website များသို့ ချိတ်ဆက်ထားတဲ့ Link များကို စုစည်းဖော်ပြထားပါတယ်။ ၎င်းဟာ ပြင်ပ Marketplace များရဲ့ Checkout သို့မဟုတ် ငွေပေးချေမှု ဝန်ဆောင်မှု မဟုတ်ပါဘူး။",
              "marketplaces": "Marketplace အပိုင်းမှာ လက်ရှိ Amazon၊ MercadoLibre၊ AliExpress နဲ့ SHEIN တို့ကို ဖော်ပြထားပါတယ်။ Marketplace အမည်နဲ့ Logo တွေဟာ သက်ဆိုင်ရာပိုင်ရှင်တွေရဲ့ ပိုင်ဆိုင်မှုဖြစ်ပြီး အမည်ခွဲခြားသိရှိနိုင်ရန်သာ ဖော်ပြထားကြောင်း၊ ပူးပေါင်းဆောင်ရွက်မှု သို့မဟုတ် ထောက်ခံမှုရှိတယ်လို့ မဆိုလိုကြောင်း Website မှာ ရှင်းပြထားပါတယ်။ သတိပြုရန်မှာ လက်ရှိ MercadoLibre Card ကိုနှိပ်ပါက တရားဝင် MercadoLibre Shopping Website မဟုတ်ဘဲ Wikipedia အချက်အလက်စာမျက်နှာကို ဖွင့်ပေးပါတယ်။ Link တစ်ခုချင်းစီကို အသုံးမပြုမီ သေချာစစ်ဆေးပါ။",
              "getting_started": "Homepage ပေါ်ရှိ Main Navigation သို့မဟုတ် Information Centre ခေါင်းစဉ်များမှ စတင်ကြည့်ရှုနိုင်ပါတယ်။ ခေါင်းစဉ်တစ်ခုစီကို ဖွင့်ပါက သီးခြားရှင်းလင်းချက်နဲ့ လမ်းညွှန်ချက်တွေကို တွေ့ရပါမယ်။ Website ရဲ့ ပြသဘာသာစကားကို ပြောင်းလိုပါက Header ပေါ်ရှိ ကမ္ဘာလုံးပုံ Language Selector ကို အသုံးပြုပါ။ ပြင်ပ Marketplace အချက်အလက်များအတွက် Marketplace အပိုင်းကို ဖွင့်ကြည့်ပါ။",
              "rules": "Terms & Conditions စာမျက်နှာမှာ Website အသုံးပြုမှု၊ အသုံးပြုသူ၏ တာဝန်များ၊ Platform နှင့် Participation Guidelines၊ Privacy ဆိုင်ရာ လိုက်နာရမည့်အချက်များကို ဖော်ပြထားပါတယ်။ လက်ရှိစာမျက်နှာမှာ “Last Updated: March 2022” လို့ ပြသထားတာကြောင့် စည်းမျဉ်းတစ်ခုခုကို အခြေခံပြီး ဆုံးဖြတ်မလုပ်ဆောင်မီ စာမျက်နှာပေါ်က ထုတ်ပြန်ထားတဲ့ Version ကို စစ်ဆေးပြီး မရှင်းလင်းတာရှိရင် မေးမြန်းပါ။",
              "privacy": "Website ရဲ့ Privacy Policy မှာ အသုံးပြုသူက ပေးတဲ့ အချက်အလက်များနဲ့ အခြေခံနည်းပညာဆိုင်ရာ အချက်အလက်များကို အဲဒီစာမျက်နှာမှာ ဖော်ပြထားတဲ့အတိုင်း စုဆောင်းခြင်း၊ အသုံးပြုခြင်း၊ မျှဝေခြင်းနဲ့ ကာကွယ်ခြင်းတို့ကို ရှင်းပြထားပါတယ်။ ဒီ Support Widget ကိုယ်တိုင်က Chat Message တွေကို Server ဆီ မပို့သလို Browser Storage ထဲမှာလည်း မသိမ်းဆည်းပါဘူး။ Message တွေဟာ လက်ရှိ Page Session အတွင်းမှာသာ ရှိပြီး Chat ပိတ်လိုက်တာ သို့မဟုတ် Page ကို Refresh လုပ်လိုက်တာနဲ့ ရှင်းလင်းသွားပါတယ်။",
              "event_dates": "Christmas Lucky Draw စာမျက်နှာအရ အစီအစဉ်ကာလဟာ ၂၀၂၆ ခုနှစ် ဒီဇင်ဘာ ၁ ရက်မှ ၃၁ ရက်အထိ ဖြစ်ပါတယ်။ Winner ရွေးချယ်မယ့်ရက်က ၂၀၂၇ ခုနှစ် ဇန်နဝါရီ ၁ ရက်ဖြစ်ပြီး၊ အနိုင်ရသူများကိုလည်း ၂၀၂၇ ခုနှစ် ဇန်နဝါရီ ၁ ရက် ညနေ ၆:၀၀ နာရီ (18:00) မှာ ကြေညာရန် စီစဉ်ထားပါတယ်။ တရားဝင် ပြင်ဆင်ချက်ရှိမရှိ Event စာမျက်နှာကို စစ်ဆေးပါ။",
              "event_prizes": "Event webpage မှာ စုစုပေါင်း အနိုင်ရသူ ၁၀၀ ဦးအတွက် ဆုတွေကို အမျိုးအစားအလိုက် အောက်ပါအတိုင်း ဖော်ပြထားပါတယ် — iPhone 18 Pro Max ၄ လုံး၊ Samsung 55-inch 4K Smart TV ၄ လုံး၊ ရေခဲသေတ္တာ ၄ လုံး၊ Smartwatch ၁၂ လုံး၊ AirPods ၁၆ စုံနဲ့ တစ်ဦးလျှင် 50 USD တန် Cash Prize ၆၀ ဆု ဖြစ်ပါတယ်။ အသေးစိတ်အချက်အလက်များအတွက် \"VIEW PROGRAM DETAILS\" အပိုင်းကို ကြည့်ရှုပါ။",
              "claim_deadline": "Event စာမျက်နှာအရ အနိုင်ရသူတွေဟာ ဆုလက်ခံခြင်းနဲ့ ပို့ဆောင်မှုအတည်ပြုခြင်း အဆင့်တွေကို ၂၀၂၇ ခုနှစ် ဇန်နဝါရီ ၄ ရက် ညနေ ၆:၀၀ နာရီ (18:00) မတိုင်မီ ပြီးစီးရပါမယ်။ တရားဝင် အသိပေးချက်ကို လက်ခံရရှိပြီးနောက် ၇၂ နာရီအတွင်း ပြန်လည်တုံ့ပြန်ပြီး Verification ပြီးစီးရမယ်လို့လည်း ဖော်ပြထားပါတယ်။ လုပ်ငန်းစဉ်အပြည့်အစုံကို တရားဝင် Event စာမျက်နှာမှာ ကြည့်ရှုပါ။",
              "eligibility": "Event စာမျက်နှာအရ ပါဝင်ခွင့်ဟာ မှတ်ပုံတင်ထားပြီး Active ဖြစ်ကာ Verified လုပ်ထားတဲ့ Account၊ စည်းကမ်းလိုက်နာမှု ကောင်းမွန်ခြင်း၊ Regular Member သတ်မှတ်ချက်၊ သက်ဆိုင်ရာ အသက်ကန့်သတ်ချက်နဲ့ ပို့ဆောင်နိုင်တဲ့ဒေသ သတ်မှတ်ချက်များကို ပြည့်မီသူများအတွက် ဖြစ်ပါတယ်။ တရားဝင် အသိပေးချက်မှာ အခြားသတ်မှတ်ချက် မဖော်ပြထားပါက အရည်အချင်းပြည့်မီတဲ့ Account တစ်ခုလျှင် Draw Ticket တစ်စောင်သာ ရရှိနိုင်တယ်လို့ ဆိုထားပါတယ်။ ဒီ Assistant က ကိုယ်ပိုင် Account ကို စစ်ဆေးခြင်း သို့မဟုတ် တစ်ဦးချင်း ပါဝင်ခွင့်ကို အတည်ပြုခြင်း မလုပ်နိုင်ပါဘူး။",
              "winner_selection": "Event စာမျက်နှာအရ Program ကာလပြီးဆုံးပြီးနောက် အရည်အချင်းပြည့်မီသူများထဲမှ ကျပန်းရွေးချယ်တဲ့ Draw စနစ်ဖြင့် အနိုင်ရသူများကို ရွေးချယ်မယ်လို့ ဖော်ပြထားပါတယ်။ အနိုင်ရသူများ သို့မဟုတ် အနိုင်ရတဲ့ Entry ID များကို Platform ရဲ့ တရားဝင်ကြေညာချက်မှတစ်ဆင့် ကြေညာပြီး၊ တရားဝင် Platform Message သို့မဟုတ် Account မှာ မှတ်ပုံတင်ထားတဲ့ ဆက်သွယ်ရန်အချက်အလက်မှတစ်ဆင့် ဆက်သွယ်မယ်လို့ ဆိုထားပါတယ်။ အချက်အလက်မမျှဝေမီ ရရှိလာတဲ့ အသိပေးချက်ကို သီးခြားစစ်ဆေးပါ။",
              "website_troubleshooting": "Page ကို Refresh လုပ်ကြည့်ပါ၊ Internet Connection ကို စစ်ဆေးပါ၊ ပြီးတော့ Browser Version အသစ်တစ်ခုနဲ့ ဖွင့်ကြည့်ပါ။ ပြင်ပ Marketplace Link တစ်ခုတည်း အလုပ်မလုပ်တာဖြစ်ပါက တရားဝင် Website လို့ သီးခြားသိရှိထားတဲ့ Address ကနေ အဲဒီ Marketplace ကို ဝင်ရောက်ပါ။ ဒီ Assistant က သင့် Device ကို စစ်ဆေးခြင်း သို့မဟုတ် Website လက်ရှိ ရပ်တန့်နေမှုကို အတည်ပြုခြင်း မလုပ်နိုင်ပါဘူး။",
              "contact": "Contact & Support စာမျက်နှာမှာ Customer Support၊ Business Inquiries နဲ့ Complaints & Assistance ဆိုတဲ့ ဆက်သွယ်ရေးအမျိုးအစားတွေကို ဖော်ပြထားပါတယ်။ ဒါပေမဲ့ လက်ရှိစာမျက်နှာမှာ တိုက်ရိုက် Email Address၊ ဖုန်းနံပါတ် သို့မဟုတ် Live Agent Chat ကို မဖော်ပြထားပါဘူး။ ဒီ Widget က သင့် Message ကို လူကိုယ်တိုင်ဖြေကြားမယ့် ကိုယ်စားလှယ်ထံ ပို့ပေးနိုင်တာ မဟုတ်ပါဘူး။ ကိုယ်ရေးကိုယ်တာ Account သို့မဟုတ် ငွေပေးချေမှုဆိုင်ရာ လျှို့ဝှက်အချက်အလက်တွေကို ဒီနေရာမှာ မပေးပို့ပါနဲ့။",
              "greeting": "မင်္ဂလာပါ။ Craigslist Mall Website အချက်အလက်များ၊ Marketplace အညွှန်းများ၊ ထုတ်ပြန်ထားသော စည်းမျဉ်းများနဲ့ Christmas Lucky Draw အသေးစိတ်များကို ကူညီဖြေကြားပေးနိုင်ပါတယ်။ ဘာအကြောင်း သိလိုပါသလဲ။",
              "repeated_deposit_questions": "လုပ်ငန်းတိုင်းအတွက် ငွေထပ်သွင်းရန် မလိုအပ်ပါ။ သတ်မှတ်ပေးထားတဲ့ Order ပမာဏက လက်ကျန်ငွေထက် ကျော်လွန်တဲ့အခါ ထပ်မံငွေလိုနိုင်ကြောင်း Task အချက်အလက်မှာ ဖော်ပြထားပါတယ်။ ထပ်ထည့်တဲ့ငွေတိုင်း ချက်ချင်းပြန်ရမယ်လို့ အာမခံမထားတဲ့အတွက် မဆုံးဖြတ်မီ ပမာဏနဲ့ စည်းကမ်းချက်တွေကို စာဖြင့်စစ်ဆေးပါ။",
              "lucky_order_random_assignment": "Lucky Order ဆိုတာ စနစ်က ကျပန်းသတ်မှတ်ပေးတဲ့ Order ဖြစ်တယ်လို့ ဖော်ပြထားတာကြောင့် ကြိုတင်ခန့်မှန်းလို့ မရပါဘူး။ အဲဒီ Task အတွက် ပြသထားတဲ့ Order ပမာဏနဲ့ လိုအပ်ချက်တွေကို စစ်ဆေးပါ။",
              "task_assignment_source": "Task အချက်အလက်အရ လုပ်ငန်းတာဝန်တွေကို ကုန်သည်တွေက သတ်မှတ်ပေးပါတယ်။ Lucky Order ပါဝင်လာပါက စနစ်က ကျပန်းရွေးချယ်သတ်မှတ်တယ်လို့ ဖော်ပြထားပါတယ်။",
              "commission_expectations": "Commission ဟာ သတ်မှတ်ပေးထားတဲ့ Task ပေါ်မူတည်ပါတယ်။ အချို့ High-Commission Order များအတွက် ၃၀%–၅၀% အထိ ရှိနိုင်ကြောင်း Website မှာ ဖော်ပြထားပေမဲ့ အဲဒီနှုန်းထားက ဝင်ငွေအာမခံချက် မဟုတ်ပါဘူး။ သက်ဆိုင်ရာ Task မှာ ပြထားတဲ့ Commission ကို စစ်ဆေးပါ။",
              "lucky_order_frequency": "Task အချက်အလက်မှာ Lucky Order တွေကို ကျပန်းသတ်မှတ်တယ်လို့ ဖော်ပြထားပေမဲ့ ဘယ်နှစ်ကြိမ်ရမယ်ဆိုတဲ့ အာမခံထားတဲ့ အကြိမ်ရေ မရှိပါဘူး။ Member တစ်ဦးချင်းစီ ဘယ်နှစ်ကြိမ်ရမယ်ဆိုတာ အတည်မပြုနိုင်ပါဘူး။"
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
              "commission_and_task_levels": [
                      "commission ဘယ်လိုတွက်တာလဲ",
                      "ကော်မရှင် ဘယ်လောက်ရလဲ",
                      "commission ဘယ်လောက်ရနိုင်လဲ",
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