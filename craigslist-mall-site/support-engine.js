(function (window) {
  "use strict";

  /*
   * Craigslist Mall — Custom Reply Engine
   * Deterministic, local-only matching. No AI API, fetch, XHR, storage or logs.
   */

  var KB = window.CM_SUPPORT_KNOWLEDGE;
  if (!KB || !Array.isArray(KB.entries)) {
    window.CM_SUPPORT_ENGINE = null;
    return;
  }

  var STOP_WORDS = {
    en: "a an the is are was were be been being to of in on for from with about this that it i you we they he she do does did can could would should what when where why how please tell me more",
    es: "a al algo como con de del el ella en es esta este esto la las lo los me mi para por que se su un una y yo tu tú usted ustedes",
    fr: "a au aux avec ce ces de des du elle en est et il la le les ma mais me mon nous ou par pas pour que qui sa se son sur un une vous",
    am: "እና ነው ነች ነው ምን መቼ የ ስለ እንዴት እባክዎ",
    om: "fi kan maal yoom akkam eenyu eessa waa'ee",
    ar: "ما ماذا متى أين كيف هل من في على عن إلى مع هذا هذه ذلك التي الذي هو هي أنا نحن أن"
  };

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[’']/g, " ")
      .replace(/[^\p{L}\p{N}\p{M}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokens(value, language) {
    var ignored = new Set((STOP_WORDS[language] || STOP_WORDS.en).split(/\s+/));
    return normalize(value).split(" ").filter(function (token) {
      return token.length > 1 && !ignored.has(token);
    });
  }

  function unique(values) {
    return Array.from(new Set(values));
  }

  function overlapScore(a, b) {
    var left = unique(a);
    var right = unique(b);
    if (!left.length || !right.length) return 0;
    var count = left.filter(function (token) {
      return right.indexOf(token) !== -1;
    }).length;
    var dice = (2 * count) / (left.length + right.length);
    var containment = count / Math.min(left.length, right.length);
    return (dice * 0.65) + (containment * 0.35);
  }

  function phraseScore(question, phrase, language) {
    var q = normalize(question);
    var p = normalize(phrase);
    if (!q || !p) return 0;
    if (q === p) return 1;
    if (q.indexOf(p) !== -1) return 0.96;
    if (p.indexOf(q) !== -1 && tokens(q, language).length >= 2) return 0.88;
    return overlapScore(tokens(q, language), tokens(p, language));
  }

  function keywordScore(question, keywords, language) {
    if (!Array.isArray(keywords) || !keywords.length) return 0;
    var q = normalize(question);
    var matched = keywords.filter(function (word) {
      var keyword = normalize(word);
      if (!keyword) return false;
      if (keyword.indexOf(" ") !== -1) return q.indexOf(keyword) !== -1;
      return q.split(" ").indexOf(keyword) !== -1;
    });
    if (!matched.length) return 0;
    var distinct = unique(matched.map(normalize));
    if (distinct.length === 1) return q === distinct[0] ? 0.78 : 0.62;
    return Math.min(0.91, 0.50 + (distinct.length * 0.12));
  }

  function scoreEntry(question, entry) {
    var best = 0;
    if (entry.id === "greeting") {
      var normalizedGreeting = normalize(question);
      var exactGreeting = false;
      (KB.supportedLanguages || ["en"]).forEach(function (code) {
        var patterns = (entry.patterns && entry.patterns[code]) || [];
        var additional = (KB.additionalPatterns && KB.additionalPatterns[code] &&
          KB.additionalPatterns[code][entry.id]) || [];
        patterns.concat(additional).forEach(function (pattern) {
          if (normalizedGreeting === normalize(pattern)) exactGreeting = true;
        });
      });
      return exactGreeting ? 0.98 : 0;
    }
    var languages = KB.supportedLanguages || ["en"];
    languages.forEach(function (language) {
      var patterns = (entry.patterns && entry.patterns[language]) || [];
      var additional = (KB.additionalPatterns && KB.additionalPatterns[language] &&
        KB.additionalPatterns[language][entry.id]) || [];
      patterns.concat(additional).forEach(function (pattern) {
        best = Math.max(best, phraseScore(question, pattern, language));
      });

      var keywords = (entry.keywords && entry.keywords[language]) || [];
      best = Math.max(best, keywordScore(question, keywords, language));
    });
    return best;
  }

  function getLanguage() {
    var code = document.documentElement.getAttribute("data-site-language") ||
      document.documentElement.lang || KB.defaultLanguage || "en";
    return KB.supportedLanguages.indexOf(code) === -1 || code === "my" ?
      (KB.defaultLanguage || "en") : code;
  }

  function detectQuestionLanguage(question) {
    var raw = String(question || "");
    if (!raw.trim()) return null;

    if (/[\u1000-\u109F\uA9E0-\uA9FF\uAA60-\uAA7F]/u.test(raw)) return "my";
    if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/u.test(raw)) return "ar";
    if (/[\u1200-\u137F\u1380-\u139F\u2D80-\u2DDF]/u.test(raw)) return "am";

    var text = normalize(raw);
    var words = text.split(" ").filter(Boolean);

    var oromoTerms = [
      "akkam", "akkamitti", "maallaqa", "baasuu", "isin", "maaloo", "qajeelfama",
      "gaaffii", "guyyaa", "dhugaa", "amanachuu", "kuusaa", "hin",
      "danda", "jirtu", "keessan", "keenya", "eessa", "yoom", "maalif",
      "maaliif", "hojjeta", "barbaada", "barbaachisa", "badhaasni",
      "badhaasa", "injifattoonni", "moou", "fa", "ajaja", "ramadama", "ramada", "daldaltoota", "maal", "hojii", "eenyutu"
    ];
    var spanishTerms = [
      "hola", "gracias", "por que", "porque", "como", "cuando", "donde",
      "dinero", "retirar", "retiro", "cuenta", "pedido", "plataforma",
      "estafa", "puedo", "quiero", "necesito", "usted", "ustedes",
      "estoy", "tengo", "ayuda", "verdad", "seguro", "segura"
    ];
    var frenchTerms = [
      "bonjour", "merci", "pourquoi", "comment", "quand", "argent",
      "retirer", "retrait", "compte", "commande", "plateforme",
      "arnaque", "vous", "nous", "je", "suis", "est ce",
      "pas", "avec", "besoin", "aide", "vrai", "vraiment",
      "quels", "quelles", "sont", "les", "prix", "gagnants",
      "combien", "peux", "puis", "mon", "ma", "mes"
    ];
    var englishTerms = [
      "hello", "hi", "hey", "please", "thanks", "thank", "what", "why",
      "how", "when", "where", "who", "can", "could", "would", "should",
      "is", "are", "do", "does", "did", "you", "your", "my", "money",
      "withdraw", "withdrawal", "order", "account", "help", "tell",
      "explain", "believe", "truth", "scam", "liar", "liars", "fuck",
      "not", "this", "that", "it", "we", "they", "want", "need", "because",
      "working", "problem", "issue", "stolen", "missing", "safe"
    ];

    function countTerms(terms) {
      var count = 0;
      terms.forEach(function (term) {
        if (term.indexOf(" ") !== -1) {
          if (text.indexOf(term) !== -1) count += 2;
        } else if (words.indexOf(term) !== -1) {
          count += 1;
        }
      });
      return count;
    }

    var oromoScore = countTerms(oromoTerms);
    if (oromoScore >= 1) return "om";

    var spanishScore = countTerms(spanishTerms);
    var frenchScore = countTerms(frenchTerms);

    if (/[¿¡ñ]/iu.test(raw)) spanishScore += 3;
    if (/[œæ]/iu.test(raw)) frenchScore += 2;
    if (/[àâçèêëîïôùû]/iu.test(raw)) frenchScore += 1;
    if (/[áíóú]/iu.test(raw)) spanishScore += 1;

    if (spanishScore >= 1 && spanishScore > frenchScore) return "es";
    if (frenchScore >= 1 && frenchScore > spanishScore) return "fr";

    if (countTerms(englishTerms) >= 1) return "en";
    return null;
  }

  function findFollowUp(question) {
    var q = normalize(question);
    var patterns = [
      "tell me more", "more details", "explain more", "what about that",
      "and then", "what happens next", "can you explain", "please explain",
      "say more", "why is that", "how about it", "more information",
      "mas detalles", "más detalles", "plus de details", "plus de détails",
      "المزيد من التفاصيل", "مزيد من المعلومات",
      "ပိုရှင်းပြပါ", "အသေးစိတ်ပြောပြပါ", "ထပ်ရှင်းပြပါ", "နောက်ထပ်ရှင်းပြပါ"
    ].map(normalize);
    return patterns.some(function (pattern) {
      return q === pattern || q.indexOf(pattern) !== -1;
    });
  }

  function getEntry(id) {
    return KB.entries.find(function (entry) {
      return entry.id === id;
    }) || null;
  }

  function localizedAnswer(entry, language) {
    var translated = KB.localizedAnswers && KB.localizedAnswers[language] &&
      KB.localizedAnswers[language][entry.id];
    if (translated) return translated;
    return (entry.answers && (entry.answers[language] || entry.answers.en)) ||
      (KB.fallback && (KB.fallback[language] || KB.fallback.en));
  }

  function textForLanguage(section, language) {
    return (section && (section[language] || section.en)) || "";
  }

  function buildResult(entry, language, score, matchedByContext) {
    return {
      id: entry.id,
      answer: localizedAnswer(entry, language),
      link: entry.link || null,
      score: score || 0,
      language: language,
      matchedByContext: Boolean(matchedByContext)
    };
  }

  function resolve(question, context) {
    var detectedLanguage = detectQuestionLanguage(question);
    var language = detectedLanguage || (context && context.lastLanguage) || getLanguage();
    var q = normalize(question);
    if (!q) {
      return {
        type: "fallback",
        language: language,
        answers: [{
          answer: textForLanguage(KB.clarification, language) || KB.clarification.en,
          link: null
        }]
      };
    }

    if (findFollowUp(q) && context && context.lastIntent) {
      var previous = getEntry(context.lastIntent);
      if (previous) {
        return {
          type: "answer",
          language: language,
          answers: [buildResult(previous, language, 0.82, true)]
        };
      }
    }

    var scored = KB.entries.map(function (entry) {
      return {
        entry: entry,
        score: scoreEntry(q, entry)
      };
    }).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return (b.entry.priority || 0) - (a.entry.priority || 0);
    });

    var top = scored[0];
    if (!top || top.score < 0.34) {
      return {
        type: "fallback",
        language: language,
        answers: [{
          answer: textForLanguage(KB.fallback, language) || KB.fallback.en,
          link: null
        }]
      };
    }

    var second = scored[1];
    if (second && second.score >= 0.42 && (top.score - second.score) < 0.055) {
      return {
        type: "clarification",
        language: language,
        answers: [{
          answer: KB.clarification[language] || KB.clarification.en,
          link: null
        }]
      };
    }

    var selected = [top];
    var combinedHints = ["and", "also", "plus", "y", "et", "و", "እና", "fi"];
    var hasCombinedHint = combinedHints.some(function (word) {
      return (" " + q + " ").indexOf(" " + normalize(word) + " ") !== -1;
    });

    if (hasCombinedHint && second && second.score >= 0.48 && top.entry.id !== second.entry.id) {
      selected.push(second);
    }

    return {
      type: "answer",
      language: language,
      answers: selected.slice(0, 2).map(function (item) {
        return buildResult(item.entry, language, item.score, false);
      })
    };
  }

  window.CM_SUPPORT_ENGINE = {
    resolve: resolve,
    getLanguage: getLanguage,
    detectQuestionLanguage: detectQuestionLanguage,
    normalize: normalize
  };
})(window);