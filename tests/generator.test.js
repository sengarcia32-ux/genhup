"use strict";

const test = require("node:test");
const assert = require("node:assert");
const T = require("../assets/js/templates.js");
const G = require("../assets/js/generator.js");

const base = {
  type: "feedback",
  lang: "taglish",
  tone: "chill",
  length: "long",
  fields: { brand: "GenHup Store", item: "load wallet", client: "Ate Jen" },
  mentions: "",
  footer: {}
};

test("mentions are cleaned up and joined", () => {
  assert.strictEqual(G.formatMentions(" ana, @ben ,, cj ", "taglish"), "@Ana, @Ben at @Cj");
  assert.strictEqual(G.formatMentions("ana", "taglish"), "@Ana");
  assert.strictEqual(G.formatMentions("ana, ben", "english"), "@Ana and @Ben");
  assert.strictEqual(G.formatMentions("juan dela cruz", "english"), "@Juan Dela Cruz");
  assert.strictEqual(G.formatMentions("", "taglish"), "");
  assert.strictEqual(G.formatMentions("   ", "taglish"), "");
});

test("an empty footer config produces no footer", () => {
  assert.strictEqual(G.buildFooter({}, "taglish"), "");
  assert.strictEqual(G.buildFooter(undefined, "taglish"), "");
  assert.strictEqual(G.buildFooter({ contact: "   " }, "taglish"), "");
});

test("footer renders only the sections that have values", () => {
  const footer = G.buildFooter({ contact: "0912 345 6789", reseller: "DM for pricelist" }, "taglish");
  assert.match(footer, /0912 345 6789/);
  assert.match(footer, /DM for pricelist/);
  assert.ok(!footer.includes("Payment"), "payment label should not appear");
});

test("no placeholder survives into the caption", () => {
  G.resetMemory();
  for (const type of T.TYPES) {
    for (const lang of T.LANGS) {
      for (const length of T.LENGTHS) {
        const out = G.generatePost({ type, lang, length, tone: "chill", fields: {} });
        assert.ok(out.caption.length > 0, `${type}.${lang}.${length} produced nothing`);
        assert.ok(
          !/\{\w+\}/.test(out.caption),
          `${type}.${lang}.${length} leaked a placeholder:\n${out.caption}`
        );
      }
    }
  }
});

test("lines needing data the user did not give are dropped", () => {
  G.resetMemory();
  // The thank-you lines are the only ones that need {mentions}; with nobody
  // mentioned, no caption may contain an "@".
  for (let i = 0; i < 40; i += 1) {
    const out = G.generatePost({ ...base, mentions: "" });
    assert.ok(!out.caption.includes("@"), `unexpected mention:\n${out.caption}`);
  }
});

test("mentioned names always appear, in every type and length", () => {
  G.resetMemory();
  for (const type of T.TYPES) {
    for (const length of T.LENGTHS) {
      for (let i = 0; i < 15; i += 1) {
        const out = G.generatePost({ ...base, type, length, mentions: "ate jen, kuya mark" });
        assert.ok(
          out.caption.includes("@Ate Jen at @Kuya Mark"),
          `${type}.${length} dropped the mentions:\n${out.caption}`
        );
      }
    }
  }
});

test("each language writes its own wording, in every type", () => {
  for (const type of T.TYPES) {
    for (const length of T.LENGTHS) {
      const byLang = {};
      for (const lang of T.LANGS) {
        G.resetMemory();
        byLang[lang] = new Set();
        for (let i = 0; i < 12; i += 1) {
          byLang[lang].add(G.generatePost({ ...base, type, length, lang, hashtags: false }).caption);
        }
      }
      for (const [a, b] of [["taglish", "tagalog"], ["taglish", "english"], ["tagalog", "english"]]) {
        for (const caption of byLang[a]) {
          assert.ok(
            !byLang[b].has(caption),
            `${type}.${length}: ${a} and ${b} produced the same caption:\n${caption}`
          );
        }
      }
    }
  }
});

test("switching language changes the post for the same inputs", () => {
  G.resetMemory();
  const fields = { brand: "SemGarcia Shop", window: "10PM - 12MN", reason: "server upgrade" };
  const seen = new Set();
  for (const lang of T.LANGS) {
    const out = G.generatePost({ type: "maintenance", length: "long", tone: "chill", lang, fields });
    assert.strictEqual(out.lang, lang);
    assert.match(out.caption, /10PM - 12MN/);
    seen.add(out.caption);
  }
  assert.strictEqual(seen.size, 3, "two languages produced the same maintenance post");
});

test("two consecutive generates with identical input differ", () => {
  G.resetMemory();
  let previous = null;
  for (let i = 0; i < 30; i += 1) {
    const out = G.generatePost(base);
    assert.notStrictEqual(out.caption, previous, "same caption twice in a row");
    previous = out.caption;
  }
});

test("variety across many generates", () => {
  G.resetMemory();
  const seen = new Set();
  for (let i = 0; i < 60; i += 1) seen.add(G.generatePost(base).caption);
  assert.ok(seen.size >= 40, `only ${seen.size} distinct captions out of 60`);
});

test("pro tone removes emoji, chill keeps them", () => {
  G.resetMemory();
  const pro = G.generatePost({ ...base, tone: "pro" });
  assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(pro.caption), `emoji left in pro tone:\n${pro.caption}`);
  assert.ok(!pro.caption.includes("️"));

  G.resetMemory();
  let withEmoji = 0;
  for (let i = 0; i < 10; i += 1) {
    if (/[\u{1F300}-\u{1FAFF}]/u.test(G.generatePost({ ...base, tone: "chill" }).caption)) {
      withEmoji += 1;
    }
  }
  assert.ok(withEmoji > 0, "chill tone lost all emoji");
});

test("pro tone leaves no double spaces or space-before-punctuation", () => {
  G.resetMemory();
  for (const type of T.TYPES) {
    const out = G.generatePost({ ...base, type, tone: "pro", fields: {} });
    assert.ok(!/ {2,}/.test(out.caption), `double space:\n${out.caption}`);
    assert.ok(!/\s[.,!?]/.test(out.caption), `space before punctuation:\n${out.caption}`);
    assert.ok(!/^\s|\s$/.test(out.caption), "untrimmed caption");
  }
});

test("short captions are shorter than long ones", () => {
  G.resetMemory();
  let shortTotal = 0;
  let longTotal = 0;
  for (let i = 0; i < 20; i += 1) {
    shortTotal += G.generatePost({ ...base, length: "short" }).caption.length;
    longTotal += G.generatePost({ ...base, length: "long" }).caption.length;
  }
  assert.ok(longTotal > shortTotal, "long posts are not longer than short ones");
});

test("user fields are used verbatim", () => {
  G.resetMemory();
  let hits = 0;
  for (let i = 0; i < 30; i += 1) {
    const out = G.generatePost({
      ...base,
      fields: { brand: "ZZTopShop", item: "Netflix slot", client: "Mang Tonio" }
    });
    if (out.caption.includes("Netflix slot") || out.caption.includes("Mang Tonio") ||
        out.caption.includes("ZZTopShop")) hits += 1;
  }
  assert.ok(hits >= 25, `fields rarely used (${hits}/30)`);
});

test("hashtags can be switched off", () => {
  G.resetMemory();
  const off = G.generatePost({ ...base, hashtags: false });
  assert.ok(!off.caption.includes("#"), `hashtags present:\n${off.caption}`);
  const on = G.generatePost({ ...base, hashtags: true });
  assert.ok(on.caption.includes("#"));
});

test("maintenance post carries the window and reason given", () => {
  G.resetMemory();
  const out = G.generatePost({
    type: "maintenance",
    lang: "taglish",
    tone: "chill",
    length: "long",
    fields: { brand: "GenHup", window: "10PM - 12MN ngayong gabi", reason: "server upgrade" }
  });
  assert.match(out.caption, /10PM - 12MN ngayong gabi/);
  assert.strictEqual(out.badge, "MAINTENANCE");
});

test("online post carries hours and slots", () => {
  G.resetMemory();
  let hit = false;
  for (let i = 0; i < 30 && !hit; i += 1) {
    const out = G.generatePost({
      type: "online",
      lang: "taglish",
      tone: "hype",
      length: "long",
      fields: { brand: "GenHup", hours: "8AM - 9PM", slots: "3" }
    });
    if (out.caption.includes("8AM - 9PM") && out.caption.includes("3")) hit = true;
  }
  assert.ok(hit, "hours and slots never made it into an online post");
});

test("unknown options fall back to safe defaults", () => {
  G.resetMemory();
  const out = G.generatePost({ type: "nope", lang: "klingon", tone: "???", length: "medium" });
  assert.strictEqual(out.type, "feedback");
  assert.strictEqual(out.lang, "taglish");
  assert.strictEqual(out.length, "short");
  assert.ok(out.caption.length > 0);
});

test("an injected rng makes output reproducible", () => {
  let seed = 1;
  const rng = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  G.resetMemory();
  const a = G.generatePost({ ...base, rng });
  seed = 1;
  G.resetMemory();
  const b = G.generatePost({ ...base, rng });
  assert.strictEqual(a.caption, b.caption);
});
