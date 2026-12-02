/*
 * GenHup optional AI path.
 *
 * With a Claude API key saved, the same fields are written up fresh by the
 * model instead of assembled from the template bank. Any failure — no key,
 * no internet, bad key, rate limit, odd response — falls back to the offline
 * engine, so the Generate button always produces a post.
 *
 * The footer and hashtags are never left to the model: they are appended by
 * the offline engine so the contact details stay exactly as typed.
 *
 * Browser: window.GenHup.ai   Node: module.exports
 */
(function (global) {
  "use strict";

  var isNode = typeof module === "object" && !!module.exports;
  var G = isNode ? require("./generator.js") : global.GenHup.generator;
  var T = isNode ? require("./templates.js") : global.GenHup.templates;

  var API_URL = "https://api.anthropic.com/v1/messages";
  var MODEL = "claude-opus-5";

  var LANG_RULES = {
    taglish: "Write in natural Filipino-English code-switching (Taglish) the way a Filipino online seller actually posts on Facebook.",
    tagalog: "Write in natural, conversational Tagalog. Avoid stiff or overly formal wording.",
    english: "Write in natural, conversational English."
  };

  var TONE_RULES = {
    chill: "Tone: warm, friendly, relaxed. A few emoji, used naturally.",
    hype: "Tone: high energy and excited, built to stop the scroll. Emoji are welcome, and some words may be capitalised for emphasis.",
    pro: "Tone: clean and professional. Absolutely no emoji."
  };

  var TYPE_RULES = {
    feedback: "The post shares a real customer feedback or testimonial and invites new buyers.",
    maintenance: "The post announces a temporary service downtime for maintenance, reassures people their orders and data are safe, and thanks them for understanding.",
    update: "The post announces a new update or improvement and explains why it is good for the reader.",
    online: "The post announces that the seller or developer is online now and taking orders or answering messages."
  };

  var LENGTH_RULES = {
    short: "Length: 2 to 3 short lines. No hashtags.",
    long: "Length: 5 to 7 short lines, separated by blank lines. No hashtags."
  };

  var FIELD_LABELS = {
    brand: "Shop or page name",
    item: "Product or service",
    client: "Customer who gave the feedback",
    window: "Maintenance window",
    reason: "Reason for the maintenance",
    whatsnew: "What is new in this update",
    hours: "Hours available online",
    slots: "Slots left"
  };

  function buildPrompt(opts) {
    var lang = opts.lang || "taglish";
    var tone = opts.tone || "chill";
    var length = opts.length || "short";
    var type = opts.type || "feedback";
    var fields = opts.fields || {};
    var lines = [];

    lines.push("You write social media posts for a Filipino online seller / small developer.");
    lines.push("");
    lines.push("Post type: " + type + ". " + (TYPE_RULES[type] || ""));
    lines.push(LANG_RULES[lang] || LANG_RULES.taglish);
    lines.push(TONE_RULES[tone] || TONE_RULES.chill);
    lines.push(LENGTH_RULES[length] || LENGTH_RULES.short);
    lines.push("");
    lines.push("Details to use (ignore any that are blank, never invent missing ones):");

    Object.keys(FIELD_LABELS).forEach(function (key) {
      var value = fields[key];
      if (value && String(value).trim()) {
        lines.push("- " + FIELD_LABELS[key] + ": " + String(value).trim());
      }
    });

    var mentions = G.formatMentions(opts.mentions, lang);
    if (mentions) {
      lines.push("- People to mention by name inside the post, written exactly like this: " + mentions);
    }

    lines.push("");
    lines.push("Rules:");
    lines.push("- Output the post text only. No preamble, no explanation, no quotation marks around it.");
    lines.push("- Do not add hashtags, contact details, price lists or a signature; those are appended afterwards.");
    lines.push("- Never invent prices, dates, discounts, numbers or customer quotes that are not in the details above.");
    lines.push("- Make it feel freshly written, not like a filled-in template.");
    if (mentions) lines.push("- Weave the mentioned names in naturally, keeping the @ exactly as given.");

    return lines.join("\n");
  }

  function extractText(payload) {
    if (!payload || !Array.isArray(payload.content)) return "";
    return payload.content
      .filter(function (block) { return block && block.type === "text" && block.text; })
      .map(function (block) { return block.text; })
      .join("\n")
      .trim();
  }

  /*
   * generateWithAI(opts, apiKey, fetchImpl) -> Promise<result>
   * The result has the same shape as generatePost(), plus:
   *   source: "ai" | "offline"
   *   error:  a human-readable reason when it fell back
   */
  function generateWithAI(opts, apiKey, fetchImpl) {
    opts = opts || {};
    var offline = function (error) {
      var result = G.generatePost(opts);
      if (error) result.error = error;
      return result;
    };

    if (!apiKey || !String(apiKey).trim()) {
      return Promise.resolve(offline("No API key saved — used the offline engine."));
    }

    var doFetch = fetchImpl || (typeof fetch === "function" ? fetch : null);
    if (!doFetch) {
      return Promise.resolve(offline("This browser cannot reach the API — used the offline engine."));
    }

    var body = {
      model: opts.model || MODEL,
      max_tokens: opts.length === "long" ? 900 : 500,
      temperature: 1,
      messages: [{ role: "user", content: buildPrompt(opts) }]
    };

    return Promise.resolve()
      .then(function () {
        return doFetch(API_URL, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-api-key": String(apiKey).trim(),
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true"
          },
          body: JSON.stringify(body)
        });
      })
      .then(function (response) {
        if (!response || !response.ok) {
          var status = response && response.status ? " (HTTP " + response.status + ")" : "";
          throw new Error("The API refused the request" + status + ".");
        }
        return response.json();
      })
      .then(function (payload) {
        var text = extractText(payload);
        if (!text) throw new Error("The API returned an empty post.");

        var lang = T.LANGS.indexOf(opts.lang) === -1 ? "taglish" : opts.lang;
        var type = T.TYPES.indexOf(opts.type) === -1 ? "feedback" : opts.type;
        var footer = G.buildFooter(opts.footer, lang);
        var hashtags = opts.hashtags === false
          ? ""
          : G.buildHashtags(type, Math.random, opts.length === "long" ? 6 : 4);

        var body2 = text;
        if (opts.tone === "pro") body2 = G.stripEmoji(body2);
        var caption = [body2, footer, hashtags].filter(Boolean).join("\n\n");

        return {
          type: type,
          lang: lang,
          tone: opts.tone,
          length: opts.length,
          badge: (T.BADGES[lang] || T.BADGES.english)[type],
          headline: body2.split("\n")[0] || "",
          body: body2,
          footer: footer,
          hashtags: hashtags,
          caption: caption,
          source: "ai"
        };
      })
      .catch(function (err) {
        return offline((err && err.message ? err.message : String(err)) + " Used the offline engine instead.");
      });
  }

  var api = {
    generateWithAI: generateWithAI,
    buildPrompt: buildPrompt,
    API_URL: API_URL,
    MODEL: MODEL
  };

  if (isNode) {
    module.exports = api;
  } else {
    global.GenHup = global.GenHup || {};
    global.GenHup.ai = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
