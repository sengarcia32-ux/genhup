/*
 * GenHup offline generator engine.
 *
 * Picks one line per slot from the template bank, drops lines whose data the
 * user did not provide, keeps a short memory so consecutive generates differ,
 * then assembles caption + footer + hashtags.
 *
 * Browser: window.GenHup.generator   Node: module.exports
 */
(function (global) {
  "use strict";

  var T = (typeof module === "object" && module.exports)
    ? require("./templates.js")
    : global.GenHup.templates;

  // Matches the emoji we use, so "pro" tone can strip them.
  var EMOJI_RE = new RegExp(
    "([\\u2190-\\u21FF\\u2300-\\u23FF\\u25A0-\\u27BF\\u2B00-\\u2BFF\\u3030" +
    "\\u303D\\u3297\\u3299]|\\uD83C[\\uDC00-\\uDFFF]|\\uD83D[\\uDC00-\\uDFFF]" +
    "|\\uD83E[\\uDC00-\\uDFFF]|\\uFE0F|\\u200D|\\u20E3)",
    "g"
  );

  var PLACEHOLDER_RE = /\{(\w+)\}/g;

  // Remembers recent picks per pool and the last caption per option set, so a
  // second press of Generate does not hand back the same post.
  var memory = { picks: {}, captions: {} };

  function resetMemory() {
    memory = { picks: {}, captions: {} };
  }

  function defaultRng() {
    return Math.random();
  }

  function pickIndex(list, rng) {
    return Math.floor(rng() * list.length) % list.length;
  }

  /* Pick from `list`, avoiding the few most recently used entries. */
  function pickFresh(key, list, rng) {
    if (!list || list.length === 0) return null;
    var recent = memory.picks[key] || [];
    var fresh = list.filter(function (_, i) {
      return recent.indexOf(i) === -1;
    });
    var pool = fresh.length ? fresh : list;
    var value = pool[pickIndex(pool, rng)];
    var chosenIndex = list.indexOf(value);
    var keep = Math.max(1, Math.min(4, list.length - 1));
    memory.picks[key] = [chosenIndex].concat(recent).slice(0, keep);
    return value;
  }

  function placeholdersIn(line) {
    var found = [];
    var match;
    PLACEHOLDER_RE.lastIndex = 0;
    while ((match = PLACEHOLDER_RE.exec(line)) !== null) {
      if (found.indexOf(match[1]) === -1) found.push(match[1]);
    }
    return found;
  }

  function hasValue(fields, name) {
    var v = fields[name];
    return typeof v === "string" ? v.trim() !== "" : v !== undefined && v !== null;
  }

  function interpolate(line, fields, lang) {
    var defaults = T.DEFAULTS[lang] || {};
    return line.replace(PLACEHOLDER_RE, function (_, name) {
      if (hasValue(fields, name)) return String(fields[name]).trim();
      return defaults[name] || "";
    });
  }

  /*
   * Render one slot. Preference order:
   *   1. a variant whose every placeholder the user actually filled in
   *   2. a variant whose gaps can be covered by language defaults
   *   3. nothing at all (the line is dropped) — e.g. a thank-you line with
   *      nobody to thank
   */
  function renderSlot(poolId, pool, fields, lang, keyPrefix, rng) {
    var strict = [];
    var loose = [];
    var defaults = T.DEFAULTS[lang] || {};

    pool.forEach(function (line) {
      var needed = placeholdersIn(line);
      var allFilled = needed.every(function (n) { return hasValue(fields, n); });
      if (allFilled) {
        strict.push(line);
        return;
      }
      var coverable = needed.every(function (n) {
        return hasValue(fields, n) || (n !== "mentions" && defaults[n]);
      });
      if (coverable) loose.push(line);
    });

    // If any variant of this slot can show what the user actually typed, only
    // those variants are eligible — a filled-in item or customer name should
    // never be silently ignored.
    var usesUserData = strict.filter(function (line) {
      return placeholdersIn(line).some(function (n) { return hasValue(fields, n); });
    });
    if (usesUserData.length) strict = usesUserData;

    var chosen = strict.length
      ? pickFresh(keyPrefix + "|" + poolId, strict, rng)
      : (loose.length ? pickFresh(keyPrefix + "|" + poolId + "|loose", loose, rng) : null);

    if (!chosen) return null;
    var text = interpolate(chosen, fields, lang).replace(/\s{2,}/g, " ").trim();
    return text || null;
  }

  function stripEmoji(text) {
    return text
      .replace(EMOJI_RE, "")
      .replace(/[ \t]{2,}/g, " ")
      .split("\n")
      .map(function (line) { return line.replace(/\s+([.,!?])/g, "$1").trim(); })
      .join("\n")
      .trim();
  }

  function titleCaseName(name) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .map(function (word) { return word.charAt(0).toUpperCase() + word.slice(1); })
      .join(" ");
  }

  /* " ana, @ben ,, cj " -> "@Ana, @Ben at @Cj" */
  function formatMentions(raw, lang) {
    if (!raw) return "";
    var connector = T.CONNECTORS[lang] || T.CONNECTORS.english;
    var names = String(raw)
      .split(/[,\n;]+/)
      .map(function (part) { return part.trim().replace(/^@+/, "").trim(); })
      .filter(Boolean)
      .map(function (name) { return "@" + titleCaseName(name); });

    if (names.length === 0) return "";
    if (names.length === 1) return names[0];
    return names.slice(0, -1).join(", ") + " " + connector + " " + names[names.length - 1];
  }

  /*
   * cfg: { contact, reseller, payment, hours }
   * Every field is optional; an empty config produces an empty footer.
   */
  function buildFooter(cfg, lang) {
    cfg = cfg || {};
    var labels = T.FOOTER_LABELS[lang] || T.FOOTER_LABELS.english;
    var lines = [];

    function section(label, value) {
      if (!value || !String(value).trim()) return;
      lines.push(label);
      String(value).split("\n").forEach(function (line) {
        if (line.trim()) lines.push(line.trim());
      });
    }

    section(labels.inquiries, cfg.contact);
    section(labels.reseller, cfg.reseller);
    section(labels.payment, cfg.payment);
    section(labels.hours, cfg.hours);

    if (lines.length === 0) return "";
    return "━━━━━━━━━━━━━━━\n" + lines.join("\n");
  }

  function buildHashtags(type, rng, count) {
    var pool = (T.HASHTAGS[type] || []).slice();
    var picked = [];
    var want = Math.min(count || 5, pool.length);
    while (picked.length < want && pool.length) {
      picked.push(pool.splice(pickIndex(pool, rng), 1)[0]);
    }
    return picked.join(" ");
  }

  function composeOnce(opts, rng) {
    var type = opts.type;
    var lang = opts.lang;
    var tone = opts.tone;
    var length = opts.length;
    var bank = T.TEMPLATES[type][lang];
    var fields = Object.assign({}, opts.fields || {});

    var mentions = formatMentions(opts.mentions, lang);
    if (mentions) fields.mentions = mentions;
    else delete fields.mentions;

    var keyPrefix = [type, lang, length].join("|");
    var structures = bank[length];
    var structure = pickFresh(keyPrefix + "|structure", structures, rng);

    var lines = structure
      .map(function (poolId) {
        return renderSlot(poolId, bank.pools[poolId], fields, lang, keyPrefix, rng);
      })
      .filter(Boolean);

    // If the user named people, the post must actually mention them, whatever
    // structure came up. Slide the thank-you line in just above the closing.
    if (mentions && lines.join("\n").indexOf(mentions) === -1 && bank.pools.thanks) {
      var thanksLine = renderSlot("thanks", bank.pools.thanks, fields, lang, keyPrefix, rng);
      if (thanksLine) {
        lines.splice(Math.max(0, lines.length - 1), 0, thanksLine);
      }
    }

    if (tone === "hype") {
      var flourish = pickFresh(
        keyPrefix + "|flourish",
        T.EMOJI.hype.flourish,
        rng
      );
      if (flourish && lines.length) lines[0] = lines[0] + " " + flourish;
    }

    var body = lines.join(length === "long" ? "\n\n" : "\n");
    var footer = buildFooter(opts.footer, lang);
    var hashtags = opts.hashtags === false ? "" : buildHashtags(type, rng, length === "long" ? 6 : 4);

    var caption = [body, footer, hashtags].filter(Boolean).join("\n\n");
    if (T.EMOJI[tone] && T.EMOJI[tone].strip) {
      caption = stripEmoji(caption);
      body = stripEmoji(body);
      footer = stripEmoji(footer);
    }

    return {
      type: type,
      lang: lang,
      tone: tone,
      length: length,
      badge: (T.BADGES[lang] || T.BADGES.english)[type],
      headline: lines.length ? lines[0] : "",
      body: body,
      footer: footer,
      hashtags: hashtags,
      caption: caption,
      source: "offline"
    };
  }

  /*
   * generatePost({ type, lang, tone, length, fields, mentions, footer,
   *                hashtags, rng })
   * -> { caption, body, footer, hashtags, badge, headline, source }
   */
  function generatePost(opts) {
    opts = opts || {};
    var normalized = {
      type: T.TYPES.indexOf(opts.type) === -1 ? "feedback" : opts.type,
      lang: T.LANGS.indexOf(opts.lang) === -1 ? "taglish" : opts.lang,
      tone: T.TONES.indexOf(opts.tone) === -1 ? "chill" : opts.tone,
      length: T.LENGTHS.indexOf(opts.length) === -1 ? "short" : opts.length,
      fields: opts.fields || {},
      mentions: opts.mentions || "",
      footer: opts.footer || {},
      hashtags: opts.hashtags
    };
    var rng = typeof opts.rng === "function" ? opts.rng : defaultRng;

    var key = JSON.stringify([
      normalized.type, normalized.lang, normalized.tone, normalized.length
    ]);
    var previous = memory.captions[key];
    var result = composeOnce(normalized, rng);

    for (var tries = 0; tries < 12 && previous && result.caption === previous; tries += 1) {
      result = composeOnce(normalized, rng);
    }
    memory.captions[key] = result.caption;
    return result;
  }

  var api = {
    generatePost: generatePost,
    formatMentions: formatMentions,
    buildFooter: buildFooter,
    buildHashtags: buildHashtags,
    stripEmoji: stripEmoji,
    resetMemory: resetMemory
  };

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    global.GenHup = global.GenHup || {};
    global.GenHup.generator = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
