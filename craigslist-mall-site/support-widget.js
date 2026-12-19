(function () {
  "use strict";

  if (window.__craigslistMallSupportWidgetLoaded) return;
  window.__craigslistMallSupportWidgetLoaded = true;

  var COPY = {
    en: {
      title: "Customer Support",
      subtitle: "Automated website guide",
      greeting: "Hello! Welcome to Craigslist Mall.",
      intro: "I can help you find website information, marketplace references and published guidelines. Choose a topic or type your question below.",
      placeholder: "Type your question...",
      send: "Send message",
      close: "Close support chat",
      open: "Open customer support",
      topics: [
        ["Website overview", "overview"],
        ["Marketplace links", "marketplaces"],
        ["Getting started", "onboarding"],
        ["Rules & agreements", "rules"],
        ["Contact & Support", "contact"]
      ],
      linkLabels: {
        home: "View website overview",
        marketplaces: "Explore marketplace references",
        guides: "Read the getting started guide",
        terms: "Read Terms & Conditions",
        privacy: "Read Privacy Policy",
        event: "View event information",
        contact: "Open Contact & Support"
      },
      safety: "For your security, do not share passwords, one-time codes, bank details or payment information in this chat.",
      responses: {
        overview: "Craigslist Mall is an independent information and marketplace reference website. It brings together general website information, guidance and links to external marketplace websites. Purchases, payments and marketplace account activity are handled on the relevant third-party websites, not through this information website.",
        marketplaces: "The website provides reference links to marketplace websites. Marketplace names and logos are displayed for identification only; this does not imply affiliation with or endorsement by those companies. Please review the destination website's own terms before using it.",
        onboarding: "To get started, use the main navigation and the Information Centre topics to explore the website. The guides section brings together the published overview and participation guidance. You can also change the display language using the globe-shaped language selector in the header.",
        rules: "Please review the published Terms & Conditions before using this website. The terms explain website usage, user responsibilities, platform and participation guidelines, and privacy expectations.",
        privacy: "The Privacy Policy explains how information may be collected, used, shared and protected when visitors access this website. Please read it before submitting personal information through any channel.",
        event: "The Christmas Lucky Draw page contains the published event period, eligibility information, prize details, selection process and claim conditions. Please rely on the current page and official event notices for any updates; this assistant cannot confirm individual eligibility or winner status.",
        contact: "The Contact & Support page lists the available support categories. A direct email address, phone number or live-agent connection has not been configured on this website yet, so I cannot forward a message to a representative from this chat.",
        security: "This website assistant cannot access or verify personal accounts, orders, deposits, withdrawals, commissions, balances or payment status. Do not share passwords, one-time codes, identity documents or bank details here. Verify financial or account matters directly with the relevant service provider using a contact channel you already know to be official.",
        greeting: "Hello! I can help with general website information. Choose one of the topics below or type your question.",
        fallback: "I could not find a confirmed answer to that question in the website information available to me. Please try one of the suggested topics or review the relevant page. I will not guess about account-specific or financial matters."
      },
      labels: { assistant: "Assistant", you: "You", link: "Helpful page" }
    },
    es: {
      title: "Atención al cliente",
      subtitle: "Guía automática del sitio web",
      greeting: "¡Hola! Te damos la bienvenida a Craigslist Mall.",
      intro: "Puedo ayudarte a encontrar información del sitio web, referencias a mercados y guías publicadas. Elige un tema o escribe tu pregunta.",
      placeholder: "Escribe tu pregunta...",
      send: "Enviar mensaje",
      close: "Cerrar el chat de soporte",
      open: "Abrir atención al cliente",
      topics: [
        ["Información del sitio", "overview"],
        ["Enlaces a mercados", "marketplaces"],
        ["Cómo empezar", "onboarding"],
        ["Normas y acuerdos", "rules"],
        ["Contacto y asistencia", "contact"]
      ],
      linkLabels: {
        home: "Ver información del sitio",
        marketplaces: "Explorar referencias de mercados",
        guides: "Leer la guía para comenzar",
        terms: "Leer términos y condiciones",
        privacy: "Leer la política de privacidad",
        event: "Ver información del evento",
        contact: "Abrir contacto y asistencia"
      },
      safety: "Por tu seguridad, no compartas contraseñas, códigos de un solo uso, datos bancarios ni información de pago en este chat.",
      responses: {
        overview: "Craigslist Mall es un sitio web independiente de información y referencia de mercados. Reúne información general, guías y enlaces a sitios externos de mercados. Las compras, los pagos y la actividad de las cuentas de mercado se gestionan en los sitios web correspondientes de terceros, no en este sitio informativo.",
        marketplaces: "El sitio ofrece enlaces de referencia a sitios de mercados. Los nombres y logotipos se muestran únicamente con fines de identificación; esto no implica afiliación ni respaldo por parte de esas empresas. Revisa las condiciones del sitio de destino antes de utilizarlo.",
        onboarding: "Para comenzar, utiliza la navegación principal y los temas del Centro de información. La sección de guías reúne la información general y las orientaciones de participación publicadas. También puedes cambiar el idioma con el selector que tiene un icono de globo en el encabezado.",
        rules: "Lee los Términos y condiciones publicados antes de utilizar este sitio web. Explican el uso del sitio, las responsabilidades de los usuarios, las pautas de la plataforma y participación, y las expectativas de privacidad.",
        privacy: "La Política de privacidad explica cómo se puede recopilar, utilizar, compartir y proteger la información cuando los visitantes acceden a este sitio web. Léela antes de enviar información personal por cualquier canal.",
        event: "La página del Sorteo de Navidad contiene el período publicado del evento, los requisitos de participación, los premios, el proceso de selección y las condiciones para reclamarlos. Consulta la página vigente y los avisos oficiales para conocer las actualizaciones; este asistente no puede confirmar la elegibilidad individual ni el estado de un ganador.",
        contact: "La página de Contacto y asistencia muestra las categorías de soporte disponibles. Este sitio todavía no tiene configurada una dirección de correo electrónico, un teléfono ni una conexión con un agente en directo, por lo que no puedo enviar un mensaje a un representante desde este chat.",
        security: "Este asistente no puede acceder ni verificar cuentas personales, pedidos, depósitos, retiros, comisiones, saldos ni pagos. No compartas contraseñas, códigos de un solo uso, documentos de identidad ni datos bancarios aquí. Verifica los asuntos financieros o de cuenta directamente con el proveedor correspondiente mediante un canal que sepas que es oficial.",
        greeting: "¡Hola! Puedo ayudarte con información general del sitio web. Elige uno de los temas o escribe tu pregunta.",
        fallback: "No he encontrado una respuesta confirmada a esa pregunta en la información disponible del sitio web. Prueba uno de los temas sugeridos o consulta la página correspondiente. No haré suposiciones sobre cuentas personales ni asuntos financieros."
      },
      labels: { assistant: "Asistente", you: "Tú", link: "Página útil" }
    },
    fr: {
      title: "Service client",
      subtitle: "Guide automatisé du site",
      greeting: "Bonjour et bienvenue sur Craigslist Mall.",
      intro: "Je peux vous aider à trouver des informations sur le site, des références de places de marché et les guides publiés. Choisissez un sujet ou saisissez votre question.",
      placeholder: "Saisissez votre question...",
      send: "Envoyer",
      close: "Fermer le chat assistance",
      open: "Ouvrir l’assistance client",
      topics: [
        ["Présentation du site", "overview"],
        ["Liens des marketplaces", "marketplaces"],
        ["Bien commencer", "onboarding"],
        ["Règles et accords", "rules"],
        ["Contact et assistance", "contact"]
      ],
      linkLabels: {
        home: "Voir la présentation du site",
        marketplaces: "Explorer les références des marketplaces",
        guides: "Lire le guide de démarrage",
        terms: "Lire les conditions générales",
        privacy: "Lire la politique de confidentialité",
        event: "Voir les informations de l’événement",
        contact: "Ouvrir Contact et assistance"
      },
      safety: "Pour votre sécurité, ne partagez pas de mots de passe, de codes à usage unique, de coordonnées bancaires ni d’informations de paiement dans ce chat.",
      responses: {
        overview: "Craigslist Mall est un site indépendant d’information et de référence sur les marketplaces. Il rassemble des informations générales, des guides et des liens vers des sites de marketplaces externes. Les achats, les paiements et l’activité des comptes sont gérés sur les sites tiers concernés, et non sur ce site d’information.",
        marketplaces: "Le site fournit des liens de référence vers des marketplaces. Les noms et logos sont affichés uniquement à des fins d’identification ; cela n’implique aucune affiliation ni approbation de la part de ces entreprises. Veuillez consulter les conditions du site de destination avant de l’utiliser.",
        onboarding: "Pour commencer, utilisez la navigation principale et les rubriques du Centre d’information. La section des guides regroupe la présentation publiée et les conseils de participation. Vous pouvez également modifier la langue avec le sélecteur doté d’une icône de globe dans l’en-tête.",
        rules: "Veuillez consulter les Conditions générales publiées avant d’utiliser ce site. Elles expliquent l’utilisation du site, les responsabilités des utilisateurs, les règles de la plateforme et de participation ainsi que les attentes en matière de confidentialité.",
        privacy: "La Politique de confidentialité explique comment les informations peuvent être collectées, utilisées, partagées et protégées lorsque les visiteurs accèdent à ce site. Veuillez la lire avant de transmettre des informations personnelles par quelque canal que ce soit.",
        event: "La page du Tirage au sort de Noël présente la période de l’événement, les conditions d’éligibilité, les prix, le processus de sélection et les modalités de réclamation publiés. Consultez la page actuelle et les avis officiels pour toute mise à jour ; cet assistant ne peut pas confirmer l’éligibilité d’une personne ni le statut d’un gagnant.",
        contact: "La page Contact et assistance présente les catégories de support disponibles. Aucune adresse e-mail, aucun numéro de téléphone ni aucune connexion à un agent en direct n’est encore configuré sur ce site ; je ne peux donc pas transmettre un message à un représentant depuis ce chat.",
        security: "Cet assistant ne peut pas accéder aux comptes personnels ni vérifier les commandes, dépôts, retraits, commissions, soldes ou paiements. Ne partagez pas ici de mots de passe, de codes à usage unique, de pièces d’identité ni de coordonnées bancaires. Vérifiez les questions financières ou relatives à un compte directement auprès du prestataire concerné, via un canal dont vous savez qu’il est officiel.",
        greeting: "Bonjour ! Je peux vous aider avec les informations générales du site. Choisissez un sujet ci-dessous ou saisissez votre question.",
        fallback: "Je n’ai pas trouvé de réponse confirmée à cette question dans les informations du site dont je dispose. Essayez l’un des sujets proposés ou consultez la page correspondante. Je ne ferai aucune supposition concernant les comptes personnels ou les questions financières."
      },
      labels: { assistant: "Assistant", you: "Vous", link: "Page utile" }
    },
    am: {
      title: "የደንበኞች ድጋፍ",
      subtitle: "ራስ-ሰር የድር ጣቢያ መመሪያ",
      greeting: "ሰላም! ወደ Craigslist Mall እንኳን በደህና መጡ።",
      intro: "የድር ጣቢያ መረጃ፣ የገበያ መድረኮች ማጣቀሻዎች እና የታተሙ መመሪያዎችን እንዲያገኙ ልረዳዎት እችላለሁ። ርዕስ ይምረጡ ወይም ጥያቄዎን ይጻፉ።",
      placeholder: "ጥያቄዎን ይጻፉ...",
      send: "መልዕክት ላክ",
      close: "የድጋፍ ውይይቱን ዝጋ",
      open: "የደንበኞች ድጋፍን ክፈት",
      topics: [
        ["የድር ጣቢያ አጠቃላይ መረጃ", "overview"],
        ["የገበያ መድረክ አገናኞች", "marketplaces"],
        ["እንዴት መጀመር ይቻላል", "onboarding"],
        ["ደንቦች እና ስምምነቶች", "rules"],
        ["ያግኙን እና ድጋፍ", "contact"]
      ],
      linkLabels: {
        home: "የድር ጣቢያ አጠቃላይ መረጃን ይመልከቱ",
        marketplaces: "የገበያ ማጣቀሻዎችን ይመልከቱ",
        guides: "የመጀመሪያ መመሪያን ያንብቡ",
        terms: "ውሎችን እና ሁኔታዎችን ያንብቡ",
        privacy: "የግላዊነት ፖሊሲን ያንብቡ",
        event: "የዝግጅቱን መረጃ ይመልከቱ",
        contact: "የግንኙነት እና ድጋፍ ገጽን ክፈት"
      },
      safety: "ለደህንነትዎ የይለፍ ቃል፣ የአንድ ጊዜ ኮድ፣ የባንክ ዝርዝር ወይም የክፍያ መረጃ በዚህ ውይይት አያጋሩ።",
      responses: {
        overview: "Craigslist Mall ገለልተኛ የመረጃ እና የገበያ መድረኮች ማጣቀሻ ድር ጣቢያ ነው። አጠቃላይ መረጃዎችን፣ መመሪያዎችን እና ወደ ውጫዊ የገበያ ድር ጣቢያዎች የሚወስዱ አገናኞችን ያቀርባል። ግዢዎች፣ ክፍያዎች እና የገበያ መለያ እንቅስቃሴዎች በሚመለከታቸው የሶስተኛ ወገን ድር ጣቢያዎች ላይ ይከናወናሉ፤ በዚህ የመረጃ ድር ጣቢያ ላይ አይደሉም።",
        marketplaces: "ድር ጣቢያው ወደ ገበያ መድረኮች የሚወስዱ የማጣቀሻ አገናኞችን ያቀርባል። የገበያ መድረኮች ስሞችና አርማዎች ለመለየት ብቻ ይታያሉ፤ ይህ ከእነዚያ ኩባንያዎች ጋር ትብብር ወይም ድጋፍ እንዳለ አያመለክትም።",
        onboarding: "ለመጀመር ዋናውን የአሰሳ ምናሌ እና በመረጃ ማዕከሉ ያሉትን ርዕሶች ይጠቀሙ። የመመሪያዎች ክፍል የታተመውን አጠቃላይ መረጃ እና የተሳትፎ መመሪያዎችን ያቀርባል። በራስጌው ያለውን የግሎብ አዶ ያለውን የቋንቋ መምረጫ በመጠቀም ቋንቋውን መቀየር ይችላሉ።",
        rules: "ይህን ድር ጣቢያ ከመጠቀምዎ በፊት የታተሙትን ውሎች እና ሁኔታዎች ያንብቡ። ውሎቹ የድር ጣቢያ አጠቃቀምን፣ የተጠቃሚ ኃላፊነቶችን፣ የመድረክ እና የተሳትፎ መመሪያዎችን እንዲሁም የግላዊነት መርሆዎችን ያብራራሉ።",
        privacy: "የግላዊነት ፖሊሲው ጎብኚዎች ይህን ድር ጣቢያ ሲጠቀሙ መረጃ እንዴት ሊሰበሰብ፣ ሊጠቀምበት፣ ሊካፈል እና ሊጠበቅ እንደሚችል ያብራራል። የግል መረጃ ከመላክዎ በፊት ያንብቡት።",
        event: "የገና ዕጣ ሽልማት ገጽ የዝግጅቱን ጊዜ፣ የተሳትፎ መስፈርቶች፣ ሽልማቶችን፣ የምርጫ ሂደትን እና የሽልማት መቀበያ ሁኔታዎችን ያቀርባል። ለዝማኔዎች የአሁኑን ገጽ እና ይፋዊ ማሳወቂያዎችን ይመልከቱ። ይህ ረዳት የግለሰብ ብቁነትን ወይም አሸናፊነትን ማረጋገጥ አይችልም።",
        contact: "የግንኙነት እና ድጋፍ ገጽ የድጋፍ ምድቦችን ያሳያል። በዚህ ድር ጣቢያ ላይ ቀጥተኛ ኢሜይል፣ ስልክ ወይም የቀጥታ ድጋፍ ወኪል ግንኙነት ገና አልተዘጋጀም። ስለዚህ ከዚህ ውይይት መልዕክት ወደ ወኪል መላክ አልችልም።",
        security: "ይህ የድር ጣቢያ ረዳት የግል መለያዎችን መድረስ ወይም ትዕዛዞችን፣ ተቀማጭ ገንዘብን፣ ገንዘብ ማውጣትን፣ ኮሚሽንን፣ ቀሪ ሂሳብን ወይም ክፍያን ማረጋገጥ አይችልም። የይለፍ ቃል፣ የአንድ ጊዜ ኮድ፣ የመታወቂያ ሰነድ ወይም የባንክ መረጃ እዚህ አያጋሩ። የገንዘብ ወይም የመለያ ጉዳዮችን በይፋዊ መሆኑን በሚያውቁት የግንኙነት መንገድ በቀጥታ ከአገልግሎት ሰጪው ጋር ያረጋግጡ።",
        greeting: "ሰላም! ስለ ድር ጣቢያው አጠቃላይ መረጃ ልረዳዎት እችላለሁ። ከታች ርዕስ ይምረጡ ወይም ጥያቄዎን ይጻፉ።",
        fallback: "በእጄ ባለው የድር ጣቢያ መረጃ ውስጥ ለዚያ ጥያቄ የተረጋገጠ መልስ አላገኘሁም። ከተጠቆሙት ርዕሶች አንዱን ይምረጡ ወይም ተዛማጁን ገጽ ይመልከቱ።"
      },
      labels: { assistant: "ረዳት", you: "እርስዎ", link: "ጠቃሚ ገጽ" }
    },
    om: {
      title: "Deeggarsa Maamilaa",
      subtitle: "Qajeelfama marsariitii ofumaan hojjetu",
      greeting: "Akkam! Gara Craigslist Mall dhuftan.",
      intro: "Odeeffannoo marsariitii, wabii gabaa fi qajeelfama maxxanfame akka argattan isin gargaaruu nan danda’a. Mata-duree filadhaa ykn gaaffii keessan barreessaa.",
      placeholder: "Gaaffii keessan barreessaa...",
      send: "Ergaa ergaa",
      close: "Cufaa deeggarsa",
      open: "Deeggarsa maamilaa bani",
      topics: [
        ["Waliigala marsariitii", "overview"],
        ["Links gabaa", "marketplaces"],
        ["Akkamitti jalqabu", "onboarding"],
        ["Seeraa fi waliigaltee", "rules"],
        ["Quunnamtii fi deeggarsa", "contact"]
      ],
      linkLabels: {
        home: "Waliigala marsariitii ilaalaa",
        marketplaces: "Wabii gabaa qoradhaa",
        guides: "Qajeelfama jalqabaa dubbisaa",
        terms: "Shuruutaa fi haal-duree dubbisaa",
        privacy: "Imaammata iccitii dubbisaa",
        event: "Odeeffannoo sagantaa ilaalaa",
        contact: "Fuula quunnamtii fi deeggarsa bani"
      },
      safety: "Nageenya keessaniif jecha icciitii, koodii yeroo tokkoo, odeeffannoo baankii ykn kaffaltii chat kana keessatti hin qoodinaa.",
      responses: {
        overview: "Craigslist Mall marsariitii odeeffannoo fi wabii gabaa walaba dha. Odeeffannoo waliigalaa, qajeelfama fi links gara marsariitii gabaa alaa walitti qaba. Bittaa, kaffaltii fi sochiin account gabaa marsariitiiwwan qaama sadaffaa irratti raawwatamu; marsariitii odeeffannoo kana irratti miti.",
        marketplaces: "Marsariitiin kun links wabii gara marsariitiiwwan gabaa ni kenna. Maqaanii fi loogoon gabaa adda baasuuf qofa agarsiifamu; kun walitti dhufeenya daldalaa ykn deeggarsa dhaabbilee sanaa jechuu miti. Osoo hin fayyadamin dura haal-duree marsariitii itti deemtu dubbisaa.",
        onboarding: "Jalqabuuf navigation guddaa fi mata-dureewwan Giddugala Odeeffannoo fayyadamaa. Kutaan qajeelfamaa waliigala maxxanfame fi qajeelfama hirmaannaa qaba. Akkasumas mallattoo addunyaa fakkaatu kan filannoo afaanii mataa fuulaa irratti argamu fayyadamuun afaan jijjiiruu dandeessu.",
        rules: "Marsariitii kana fayyadamuu dura Shuruutaa fi Haal-duree maxxanfame dubbisaa. Inni kun itti fayyadama marsariitii, itti gaafatamummaa fayyadamtootaa, qajeelfama waltajjii fi hirmaannaa, akkasumas eegumsa iccitii ibsa.",
        privacy: "Imaammanni Iccitii odeeffannoon yeroo daawwattoonni marsariitii kana fayyadaman akkamitti walitti qabamuu, itti fayyadamuu, qoodamuu fi eegamuu akka danda’u ibsa. Odeeffannoo dhuunfaa karaa kamiinuu erguu dura dubbisaa.",
        event: "Fuulli Christmas Lucky Draw yeroo sagantaa, ulaagaa hirmaannaa, badhaasa, adeemsa filannoo fi haal-duree fudhannaa badhaasaa maxxanfame qaba. Odeeffannoo haarawaaf fuula ammaa fi beeksisa idilee ilaalaa; gargaaraan kun ulaagaa nama dhuunfaa ykn injifannoo mirkaneessuu hin danda’u.",
        contact: "Fuulli Quunnamtii fi Deeggarsaa gosoota deeggarsa ni tarreessa. Teessoon email, lakkoofsi bilbilaa ykn walitti hidhiinsi agent live kallattiin marsariitii kana irratti amma hin qophoofne; kanaaf chat kana irraa ergaa bakka bu’aatti erguu hin danda’u.",
        security: "Gargaaraan marsariitii kun account dhuunfaa arguu ykn ajaja, kuusaa maallaqaa, baasii maallaqaa, komishinii, hafeera ykn kaffaltii mirkaneessuu hin danda’u. Icciitii, koodii yeroo tokkoo, sanada eenyummaa ykn odeeffannoo baankii asitti hin qoodinaa. Dhimma maallaqaa ykn account tajaajila kennu waliin kallattiin karaa idilee ta’uu isaa beektan irratti mirkaneeffadhaa.",
        greeting: "Akkam! Odeeffannoo waliigalaa marsariitii irratti isin gargaaruu nan danda’a. Mata-duree armaan gadii keessaa filadhaa ykn gaaffii keessan barreessaa.",
        fallback: "Odeeffannoo marsariitii naaf jiru keessatti gaaffii kanaaf deebii mirkanaa’e hin arganne. Mata-duree yaadame keessaa tokko filadhaa ykn fuula barbaachisaa ilaalaa. Dhimma account dhuunfaa ykn maallaqaa irratti tilmaama hin kennu."
      },
      labels: { assistant: "Gargaaraa", you: "Isin", link: "Fuula faayidaa qabu" }
    },
    ar: {
      title: "خدمة العملاء",
      subtitle: "مساعد معلومات آلي للموقع",
      greeting: "مرحبًا بكم في Craigslist Mall.",
      intro: "يمكنني مساعدتكم في العثور على معلومات الموقع ومراجع الأسواق والإرشادات المنشورة. اختاروا موضوعًا أو اكتبوا سؤالكم أدناه.",
      placeholder: "اكتب سؤالك...",
      send: "إرسال",
      close: "إغلاق محادثة الدعم",
      open: "فتح خدمة العملاء",
      topics: [
        ["نبذة عن الموقع", "overview"],
        ["روابط الأسواق", "marketplaces"],
        ["كيفية البدء", "onboarding"],
        ["القواعد والاتفاقيات", "rules"],
        ["الاتصال والدعم", "contact"]
      ],
      linkLabels: {
        home: "عرض نبذة الموقع",
        marketplaces: "استكشاف مراجع الأسواق",
        guides: "قراءة دليل البدء",
        terms: "قراءة الشروط والأحكام",
        privacy: "قراءة سياسة الخصوصية",
        event: "عرض معلومات الفعالية",
        contact: "فتح صفحة الاتصال والدعم"
      },
      safety: "لحمايتك، لا تشارك كلمات المرور أو رموز الاستخدام لمرة واحدة أو البيانات المصرفية أو معلومات الدفع في هذه المحادثة.",
      responses: {
        overview: "Craigslist Mall هو موقع مستقل للمعلومات ومراجع الأسواق. يجمع معلومات عامة وإرشادات وروابط إلى مواقع الأسواق الخارجية. تتم عمليات الشراء والدفع وأنشطة حسابات الأسواق على مواقع الجهات الخارجية المعنية، وليس عبر هذا الموقع المعلوماتي.",
        marketplaces: "يوفر الموقع روابط مرجعية إلى مواقع الأسواق. تُعرض أسماء الأسواق وشعاراتها لأغراض التعريف فقط؛ ولا يعني ذلك وجود ارتباط أو تأييد من تلك الشركات. يرجى مراجعة شروط الموقع المقصود قبل استخدامه.",
        onboarding: "للبدء، استخدم قائمة التنقل الرئيسية وموضوعات مركز المعلومات. يجمع قسم الأدلة النظرة العامة المنشورة وإرشادات المشاركة. يمكنك أيضًا تغيير لغة العرض باستخدام محدد اللغة ذي رمز الكرة الأرضية في رأس الصفحة.",
        rules: "يرجى مراجعة الشروط والأحكام المنشورة قبل استخدام هذا الموقع. توضح الشروط استخدام الموقع ومسؤوليات المستخدمين وإرشادات المنصة والمشاركة ومتطلبات الخصوصية.",
        privacy: "توضح سياسة الخصوصية كيفية جمع المعلومات واستخدامها ومشاركتها وحمايتها عند زيارة هذا الموقع. يرجى قراءتها قبل إرسال أي معلومات شخصية عبر أي قناة.",
        event: "تحتوي صفحة سحب جوائز عيد الميلاد على فترة الفعالية المنشورة وشروط الأهلية وتفاصيل الجوائز وآلية الاختيار وشروط المطالبة. يرجى الرجوع إلى الصفحة الحالية والإعلانات الرسمية لمعرفة التحديثات؛ ولا يستطيع هذا المساعد تأكيد أهلية شخص بعينه أو حالة فوزه.",
        contact: "تعرض صفحة الاتصال والدعم فئات المساعدة المتاحة. لم يتم إعداد عنوان بريد إلكتروني مباشر أو رقم هاتف أو اتصال بموظف دعم مباشر على هذا الموقع حتى الآن؛ لذلك لا يمكنني تحويل رسالة إلى ممثل من خلال هذه المحادثة.",
        security: "لا يستطيع مساعد الموقع الوصول إلى الحسابات الشخصية أو التحقق من الطلبات أو الإيداعات أو السحوبات أو العمولات أو الأرصدة أو حالات الدفع. لا تشارك كلمات المرور أو رموز الاستخدام لمرة واحدة أو وثائق الهوية أو البيانات المصرفية هنا. تحقق من المسائل المالية أو المتعلقة بالحساب مباشرةً مع مزود الخدمة المعني عبر قناة تعرف أنها رسمية.",
        greeting: "مرحبًا! يمكنني المساعدة بمعلومات عامة عن الموقع. اختر أحد الموضوعات أدناه أو اكتب سؤالك.",
        fallback: "لم أجد إجابة مؤكدة عن هذا السؤال ضمن معلومات الموقع المتاحة لي. جرّب أحد الموضوعات المقترحة أو راجع الصفحة ذات الصلة. لن أخمّن بشأن الحسابات الشخصية أو المسائل المالية."
      },
      labels: { assistant: "المساعد", you: "أنت", link: "صفحة مفيدة" }
    }
  };

  var INTENTS = {
    security: {
      en: ["deposit", "withdraw", "withdrawal", "payment", "commission", "balance", "earnings", "wallet", "bank", "otp", "password", "account balance", "order status"],
      es: ["deposito", "depósito", "retirada", "retiro", "pago", "comision", "comisión", "saldo", "ganancias", "banco", "contrasena", "contraseña", "codigo", "código", "pedido"],
      fr: ["depot", "dépôt", "retrait", "paiement", "commission", "solde", "revenu", "banque", "mot de passe", "code", "commande"],
      am: ["ተቀማጭ", "ገንዘብ ማውጣት", "ክፍያ", "ኮሚሽን", "ቀሪ ሂሳብ", "ባንክ", "የይለፍ ቃል", "ትዕዛዝ"],
      om: ["kuusaa maallaqaa", "baasii maallaqaa", "kaffaltii", "komishinii", "baankii", "icciitii", "ajaja"],
      ar: ["إيداع", "سحب", "تحويل", "دفع", "عمولة", "رصيد", "أرباح", "محفظة", "بنك", "كلمة المرور", "رمز", "طلب"]
    },
    marketplaces: {
      en: ["marketplace", "marketplaces", "amazon", "aliexpress", "shein", "mercadolibre", "market links", "shopping link"],
      es: ["mercado", "marketplace", "amazon", "aliexpress", "shein", "enlace de compra", "mercadolibre"],
      fr: ["marketplace", "place de marche", "place de marché", "amazon", "aliexpress", "shein", "lien du marche", "lien du marché"],
      am: ["ገበያ", "amazon", "aliexpress", "shein", "mercadolibre"],
      om: ["gabaa", "amazon", "aliexpress", "shein", "mercadolibre"],
      ar: ["السوق", "الأسواق", "أمازون", "امازون", "علي إكسبريس", "شي إن", "روابط التسوق"]
    },
    onboarding: {
      en: ["getting started", "how to start", "how do i use", "begin", "onboarding", "guide", "language", "change language"],
      es: ["como empezar", "cómo empezar", "como usar", "cómo usar", "guia", "guía", "idioma", "cambiar idioma"],
      fr: ["commencer", "comment utiliser", "guide", "langue", "changer de langue", "débuter"],
      am: ["እንዴት መጀመር", "መመሪያ", "ቋንቋ", "ቋንቋ መቀየር"],
      om: ["akkamitti jalqabu", "qajeelfama", "afaan", "afaan jijjiiruu"],
      ar: ["كيف أبدأ", "كيفية البدء", "كيف استخدم", "دليل", "اللغة", "تغيير اللغة"]
    },
    rules: {
      en: ["terms", "conditions", "rules", "agreement", "policy", "participation"],
      es: ["terminos", "términos", "condiciones", "normas", "reglas", "acuerdo"],
      fr: ["conditions", "regles", "règles", "accord", "participation"],
      am: ["ደንብ", "ስምምነት", "ውሎች", "ሁኔታዎች"],
      om: ["seera", "waliigaltee", "haal-duree"],
      ar: ["الشروط", "الأحكام", "القواعد", "الاتفاقية", "المشاركة"]
    },
    privacy: {
      en: ["privacy", "personal information", "data protection", "my data"],
      es: ["privacidad", "informacion personal", "información personal", "proteccion de datos", "protección de datos"],
      fr: ["confidentialite", "confidentialité", "donnees personnelles", "données personnelles", "protection des donnees"],
      am: ["ግላዊነት", "የግል መረጃ", "የመረጃ ጥበቃ"],
      om: ["iccitii", "odeeffannoo dhuunfaa", "eegumsa odeeffannoo"],
      ar: ["الخصوصية", "البيانات الشخصية", "حماية البيانات"]
    },
    event: {
      en: ["lucky draw", "christmas", "prize", "winner", "event"],
      es: ["sorteo", "navidad", "premio", "ganador", "evento"],
      fr: ["tirage", "noel", "noël", "prix", "gagnant", "evenement", "événement"],
      am: ["ዕጣ", "ገና", "ሽልማት", "አሸናፊ", "ዝግጅት"],
      om: ["carraa", "ayyaana qillee", "badhaasa", "injifataa", "sagantaa"],
      ar: ["السحب", "عيد الميلاد", "جائزة", "الفائز", "الفعالية"]
    },
    contact: {
      en: ["contact", "support", "agent", "human", "representative", "complaint", "help desk"],
      es: ["contacto", "asistencia", "agente", "persona", "representante", "queja", "ayuda"],
      fr: ["contact", "assistance", "agent", "humain", "representant", "représentant", "reclamation", "réclamation"],
      am: ["ያግኙን", "ድጋፍ", "ወኪል", "ቅሬታ", "እርዳታ"],
      om: ["quunnamtii", "deeggarsa", "nama", "komii", "gargaarsa"],
      ar: ["اتصال", "دعم", "موظف", "ممثل", "شكوى", "مساعدة"]
    },
    overview: {
      en: ["about", "what is", "website", "craigslist mall", "overview", "information centre", "information center"],
      es: ["acerca", "que es", "qué es", "sitio web", "pagina web", "página web", "informacion general"],
      fr: ["a propos", "à propos", "qu'est ce", "site web", "presentation", "présentation", "centre d'information"],
      am: ["ስለ", "ድር ጣቢያ", "የመረጃ ማዕከል", "አጠቃላይ"],
      om: ["waa'ee", "marsariitii", "giddugala odeeffannoo", "waliigala"],
      ar: ["حول", "ما هو", "الموقع", "مركز المعلومات", "نظرة عامة"]
    }
  };

  var LINKS = {
    home: "index.html#overview",
    marketplaces: "index.html#marketplace-references",
    guides: "index.html#guides",
    terms: "terms.html",
    privacy: "privacy.html",
    event: "christmas-lucky-draw.html",
    contact: "contact.html"
  };

  function currentLanguage() {
    var code = document.documentElement.getAttribute("data-site-language") || document.documentElement.lang || "en";
    return COPY[code] ? code : "en";
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[’']/g, " ")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function findIntent(text) {
    var input = normalize(text);
    if (!input) return "fallback";
    var languages = ["en", "es", "fr", "am", "om", "ar"];
    var priority = ["security", "marketplaces", "onboarding", "rules", "privacy", "event", "contact", "overview"];
    for (var p = 0; p < priority.length; p += 1) {
      var intent = priority[p];
      for (var l = 0; l < languages.length; l += 1) {
        var words = (INTENTS[intent][languages[l]] || []).concat([]);
        for (var w = 0; w < words.length; w += 1) {
          if (input.indexOf(normalize(words[w])) !== -1) return intent;
        }
      }
    }
    if (/^(hi|hello|hey|hola|bonjour|salut|ሰላም|akkam|مرحبا|السلام عليكم)$/.test(input)) return "greeting";
    return "fallback";
  }

  function createElement(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function createWidget() {
    if (document.getElementById("cmSupportWidget")) return;
    var lang = currentLanguage();
    var copy = COPY[lang];

    var root = createElement("div", "cm-support-root");
    root.id = "cmSupportWidget";
    root.setAttribute("data-no-translate", "");
    root.setAttribute("lang", lang);
    root.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

    var launcher = createElement("button", "cm-support-launcher");
    launcher.type = "button";
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "cmSupportPanel");
    launcher.setAttribute("aria-label", copy.open);
    launcher.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.5A7.5 7.5 0 1 1 20 11.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11h8M8 14h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    var launcherText = createElement("span", "cm-support-launcher-label", copy.title);
    launcher.appendChild(launcherText);

    var panel = createElement("section", "cm-support-panel");
    panel.id = "cmSupportPanel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", copy.title);
    panel.hidden = true;

    var header = createElement("div", "cm-support-header");
    var avatar = createElement("div", "cm-support-avatar");
    avatar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a7.1 7.1 0 0 0-4.3 12.8v3.1l4.3-2.2a7.1 7.1 0 1 0 0-13.7Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 10.5h7M8.5 13.5h4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    var heading = createElement("div", "cm-support-heading");
    var title = createElement("strong", "", copy.title);
    var subtitle = createElement("span", "", copy.subtitle);
    heading.appendChild(title);
    heading.appendChild(subtitle);
    var close = createElement("button", "cm-support-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", copy.close);
    header.appendChild(avatar);
    header.appendChild(heading);
    header.appendChild(close);

    var body = createElement("div", "cm-support-body");
    body.setAttribute("aria-live", "polite");
    var welcome = createElement("div", "cm-support-welcome");
    welcome.appendChild(createElement("strong", "", copy.greeting));
    welcome.appendChild(createElement("p", "", copy.intro));
    var topicGrid = createElement("div", "cm-support-topics");
    var messages = createElement("div", "cm-support-messages");
    body.appendChild(welcome);
    body.appendChild(topicGrid);
    body.appendChild(messages);

    var safety = createElement("div", "cm-support-safety", copy.safety);
    var form = createElement("form", "cm-support-form");
    var input = createElement("input", "cm-support-input");
    input.type = "text";
    input.autocomplete = "off";
    input.maxLength = 500;
    input.placeholder = copy.placeholder;
    input.setAttribute("aria-label", copy.placeholder);
    var send = createElement("button", "cm-support-send");
    send.type = "submit";
    send.setAttribute("aria-label", copy.send);
    send.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-5.5 16-2.7-6.5L4 12Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m11.8 13.5 4.5-4.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    form.appendChild(input);
    form.appendChild(send);

    var footer = createElement("div", "cm-support-footer", "Automated information assistant · Messages are not sent to a live agent.");
    panel.appendChild(header);
    panel.appendChild(body);
    panel.appendChild(safety);
    panel.appendChild(form);
    panel.appendChild(footer);
    root.appendChild(launcher);
    root.appendChild(panel);
    document.body.appendChild(root);

    function addMessage(role, text, linkKey) {
      var wrap = createElement("div", "cm-support-message cm-support-message-" + role);
      var label = createElement("span", "cm-support-message-label", role === "user" ? COPY[currentLanguage()].labels.you : COPY[currentLanguage()].labels.assistant);
      var bubble = createElement("div", "cm-support-bubble", text);
      wrap.appendChild(label);
      wrap.appendChild(bubble);
      if (linkKey && LINKS[linkKey]) {
        var link = createElement("a", "cm-support-link", COPY[currentLanguage()].linkLabels[linkKey]);
        link.href = LINKS[linkKey];
        bubble.appendChild(document.createTextNode(" "));
        bubble.appendChild(link);
      }
      messages.appendChild(wrap);
      body.scrollTop = body.scrollHeight;
    }

    function answer(intent, question) {
      if (question) addMessage("user", question);
      var c = COPY[currentLanguage()];
      var text = c.responses[intent] || c.responses.fallback;
      var key = {
        overview: "home",
        marketplaces: "marketplaces",
        onboarding: "guides",
        rules: "terms",
        privacy: "privacy",
        event: "event",
        contact: "contact"
      }[intent];
      addMessage("assistant", text, key);
    }

    function renderTopics() {
      var c = COPY[currentLanguage()];
      topicGrid.textContent = "";
      c.topics.forEach(function (item) {
        var button = createElement("button", "cm-support-topic", item[0]);
        button.type = "button";
        button.addEventListener("click", function () {
          answer(item[1], item[0]);
          input.focus();
        });
        topicGrid.appendChild(button);
      });
    }

    function applyLanguage() {
      var code = currentLanguage();
      var c = COPY[code];
      root.setAttribute("lang", code);
      root.setAttribute("dir", code === "ar" ? "rtl" : "ltr");
      launcher.setAttribute("aria-label", c.open);
      launcherText.textContent = c.title;
      panel.setAttribute("aria-label", c.title);
      title.textContent = c.title;
      subtitle.textContent = c.subtitle;
      close.setAttribute("aria-label", c.close);
      input.placeholder = c.placeholder;
      input.setAttribute("aria-label", c.placeholder);
      send.setAttribute("aria-label", c.send);
      safety.textContent = c.safety;
      footer.textContent = code === "es"
        ? "Asistente automático · Los mensajes no se envían a un agente."
        : code === "fr"
        ? "Assistant automatique · Les messages ne sont pas transmis à un agent."
        : code === "am"
        ? "ራስ-ሰር ረዳት · መልዕክቶች ወደ ወኪል አይላኩም።"
        : code === "om"
        ? "Gargaaraa ofumaan hojjetu · Ergaan gara agentitti hin ergamu."
        : code === "ar"
        ? "مساعد آلي · لا تُرسل الرسائل إلى موظف دعم مباشر."
        : "Automated information assistant · Messages are not sent to a live agent.";
      welcome.textContent = "";
      welcome.appendChild(createElement("strong", "", c.greeting));
      welcome.appendChild(createElement("p", "", c.intro));
      renderTopics();
    }

    launcher.addEventListener("click", function () {
      var open = panel.hidden;
      panel.hidden = !open;
      launcher.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        input.focus();
        if (!messages.childNodes.length) {
          var c = COPY[currentLanguage()];
          addMessage("assistant", c.intro);
        }
      }
    });
    close.addEventListener("click", function () {
      panel.hidden = true;
      launcher.setAttribute("aria-expanded", "false");
      launcher.focus();
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = input.value.trim();
      if (!value) return;
      input.value = "";
      answer(findIntent(value), value);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) {
        panel.hidden = true;
        launcher.setAttribute("aria-expanded", "false");
        launcher.focus();
      }
    });

    renderTopics();
    applyLanguage();

    var observer = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i += 1) {
        if (records[i].attributeName === "data-site-language") {
          applyLanguage();
          return;
        }
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-site-language"] });
  }

  function injectStyles() {
    if (document.getElementById("cmSupportWidgetStyles")) return;
    var style = document.createElement("style");
    style.id = "cmSupportWidgetStyles";
    style.textContent = [
      ".cm-support-root{--cm-blue:#007fff;--cm-blue-dark:#0068cc;--cm-ink:#20394f;--cm-muted:#6b8094;position:fixed;right:24px;bottom:24px;z-index:9998;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:var(--cm-ink);direction:ltr}",
      ".cm-support-launcher{display:flex;align-items:center;justify-content:center;gap:9px;min-width:58px;height:58px;padding:0 19px;border:0;border-radius:999px;background:linear-gradient(135deg,#0788ff,#0068cc);color:#fff;box-shadow:0 12px 30px rgba(0,104,204,.28);cursor:pointer;transition:transform .18s ease,box-shadow .18s ease}",
      ".cm-support-launcher:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(0,104,204,.34)}",
      ".cm-support-launcher svg{width:23px;height:23px;flex:0 0 23px}",
      ".cm-support-launcher-label{font-size:12px;font-weight:750;white-space:nowrap}",
      ".cm-support-panel{position:absolute;right:0;bottom:72px;display:flex;flex-direction:column;width:min(380px,calc(100vw - 32px));height:min(590px,calc(100dvh - 120px));min-height:400px;overflow:hidden;border:1px solid #d9e6f2;border-radius:18px;background:#fff;box-shadow:0 24px 70px rgba(17,49,78,.22);transform-origin:bottom right;animation:cm-support-in .18s ease-out}",
      ".cm-support-panel[hidden]{display:none}",
      "@keyframes cm-support-in{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}",
      ".cm-support-header{display:flex;align-items:center;gap:11px;padding:16px 17px;background:linear-gradient(115deg,#0068cc,#0788ff);color:#fff}",
      ".cm-support-avatar{display:grid;place-items:center;width:39px;height:39px;flex:0 0 39px;border:1px solid rgba(255,255,255,.35);border-radius:12px;background:rgba(255,255,255,.14)}",
      ".cm-support-avatar svg{width:23px;height:23px}",
      ".cm-support-heading{display:flex;flex:1;min-width:0;flex-direction:column;gap:3px}",
      ".cm-support-heading strong{font-size:14px;font-weight:800;line-height:1.3}",
      ".cm-support-heading span{font-size:10px;color:rgba(255,255,255,.82)}",
      ".cm-support-close{display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:9px;background:rgba(255,255,255,.14);color:#fff;font-size:23px;line-height:1;cursor:pointer}",
      ".cm-support-body{flex:1;min-height:0;overflow-y:auto;padding:16px;background:linear-gradient(180deg,#f7fbff,#fff 48%)}",
      ".cm-support-welcome{padding:14px;border:1px solid #dceaf7;border-radius:13px;background:#fff;box-shadow:0 5px 16px rgba(30,75,115,.04)}",
      ".cm-support-welcome strong{display:block;margin-bottom:6px;font-size:13px;line-height:1.5}",
      ".cm-support-welcome p{margin:0;color:#657f95;font-size:11px;line-height:1.7}",
      ".cm-support-topics{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:12px 0 14px}",
      ".cm-support-topic{min-height:39px;padding:8px 9px;border:1px solid #dce9f5;border-radius:9px;background:#fff;color:#28506f;font:650 10px/1.4 system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;text-align:left;cursor:pointer;transition:border-color .15s,background .15s}",
      ".cm-support-topic:hover{border-color:#9bc8f2;background:#f1f8ff;color:#005fae}",
      ".cm-support-messages{display:flex;flex-direction:column;gap:11px}",
      ".cm-support-message{display:flex;max-width:95%;flex-direction:column;gap:4px}",
      ".cm-support-message-user{align-self:flex-end;align-items:flex-end}",
      ".cm-support-message-assistant{align-self:flex-start;align-items:flex-start}",
      ".cm-support-message-label{padding:0 4px;color:#8a9cad;font-size:9px;font-weight:700}",
      ".cm-support-bubble{padding:10px 12px;border:1px solid #e0eaf3;border-radius:12px;background:#fff;color:#3a566e;font-size:11px;line-height:1.75;overflow-wrap:anywhere}",
      ".cm-support-message-user .cm-support-bubble{border-color:#cfe5fa;background:#eaf5ff;color:#234d70}",
      ".cm-support-link{display:inline-block;margin-top:8px;color:#0068cc;font-size:10px;font-weight:800;text-decoration:underline;text-underline-offset:2px}",
      ".cm-support-safety{padding:8px 14px;border-top:1px solid #edf2f7;background:#fbfdff;color:#71869a;font-size:9px;line-height:1.5}",
      ".cm-support-form{display:flex;align-items:center;gap:8px;padding:10px 12px;border-top:1px solid #e6eef6;background:#fff}",
      ".cm-support-input{flex:1;min-width:0;height:42px;padding:0 13px;border:1px solid #d8e5f0;border-radius:10px;background:#f9fbfe;color:#20394f;font:12px system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;outline:none}",
      ".cm-support-input:focus{border-color:#86bdf0;box-shadow:0 0 0 3px rgba(0,127,255,.1)}",
      ".cm-support-send{display:grid;place-items:center;width:42px;height:42px;flex:0 0 42px;border:0;border-radius:10px;background:#007fff;color:#fff;cursor:pointer}",
      ".cm-support-send svg{width:20px;height:20px}",
      ".cm-support-footer{padding:0 13px 10px;background:#fff;color:#94a4b3;font-size:8px;text-align:center;line-height:1.45}",
      ".cm-support-root[dir='rtl'] .cm-support-panel{right:auto;left:0;transform-origin:bottom left}",
      ".cm-support-root[dir='rtl'] .cm-support-welcome,.cm-support-root[dir='rtl'] .cm-support-bubble,.cm-support-root[dir='rtl'] .cm-support-topic,.cm-support-root[dir='rtl'] .cm-support-input,.cm-support-root[dir='rtl'] .cm-support-safety{text-align:right;direction:rtl}",
      ".cm-support-root[dir='rtl'] .cm-support-message-user{align-self:flex-start;align-items:flex-start}",
      ".cm-support-root[dir='rtl'] .cm-support-message-assistant{align-self:flex-end;align-items:flex-end}",
      ".cm-support-root[dir='rtl'] .cm-support-topic{unicode-bidi:plaintext}",
      ".cm-support-root button:focus-visible,.cm-support-root a:focus-visible,.cm-support-root input:focus-visible{outline:2px solid #007fff;outline-offset:2px}",
      "@media(max-width:520px){.cm-support-root{right:15px;bottom:15px}.cm-support-launcher{height:54px;padding:0 16px}.cm-support-panel{right:0;bottom:65px;width:min(390px,calc(100vw - 30px));height:min(620px,calc(100dvh - 100px));min-height:360px;border-radius:16px}.cm-support-root[dir='rtl'] .cm-support-panel{left:0;right:auto}}",
      "@media(prefers-reduced-motion:reduce){.cm-support-panel{animation:none}.cm-support-launcher{transition:none}}"
    ].join("");
    document.head.appendChild(style);
  }

  function init() {
    injectStyles();
    createWidget();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();