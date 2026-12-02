"use strict";

const test = require("node:test");
const assert = require("node:assert");
const AI = require("../assets/js/ai.js");
const G = require("../assets/js/generator.js");

const opts = {
  type: "feedback",
  lang: "taglish",
  tone: "chill",
  length: "short",
  fields: { brand: "SemShop", item: "load wallet", client: "Ate Jen" },
  mentions: "ate jen",
  footer: { contact: "0912 345 6789" }
};

function okResponse(text) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ content: [{ type: "text", text }] })
  };
}

test("the prompt carries the fields, language, tone and mentions", () => {
  const prompt = AI.buildPrompt({ ...opts, tone: "pro", length: "long" });
  assert.match(prompt, /load wallet/);
  assert.match(prompt, /Ate Jen/);
  assert.match(prompt, /@Ate Jen/);
  assert.match(prompt, /Taglish/);
  assert.match(prompt, /no emoji/i);
  assert.match(prompt, /5 to 7 short lines/);
  assert.match(prompt, /Never invent prices/);
});

test("the prompt omits fields the user left blank", () => {
  const prompt = AI.buildPrompt({ type: "online", lang: "english", fields: { hours: "8AM - 9PM" } });
  assert.match(prompt, /8AM - 9PM/);
  assert.ok(!prompt.includes("Slots left"), "blank field leaked into the prompt");
  assert.ok(!prompt.includes("{"), "placeholder leaked into the prompt");
});

test("no API key falls back to the offline engine", async () => {
  G.resetMemory();
  const out = await AI.generateWithAI(opts, "", () => {
    throw new Error("fetch should not be called");
  });
  assert.strictEqual(out.source, "offline");
  assert.match(out.error, /No API key/);
  assert.ok(out.caption.length > 0);
});

test("a network failure falls back to the offline engine", async () => {
  G.resetMemory();
  const out = await AI.generateWithAI(opts, "sk-test", async () => {
    throw new Error("network down");
  });
  assert.strictEqual(out.source, "offline");
  assert.match(out.error, /network down/);
  assert.ok(out.caption.length > 0);
});

test("an HTTP error falls back and reports the status", async () => {
  G.resetMemory();
  const out = await AI.generateWithAI(opts, "sk-test", async () => ({ ok: false, status: 401 }));
  assert.strictEqual(out.source, "offline");
  assert.match(out.error, /HTTP 401/);
  assert.ok(out.caption.length > 0);
});

test("an empty API response falls back", async () => {
  G.resetMemory();
  const out = await AI.generateWithAI(opts, "sk-test", async () => okResponse("   "));
  assert.strictEqual(out.source, "offline");
  assert.match(out.error, /empty/);
});

test("a good response is used, with footer and hashtags appended locally", async () => {
  G.resetMemory();
  const out = await AI.generateWithAI(opts, "sk-test", async () => okResponse("Salamat Ate Jen! 💖"));
  assert.strictEqual(out.source, "ai");
  assert.ok(!out.error);
  assert.match(out.caption, /Salamat Ate Jen/);
  assert.match(out.caption, /0912 345 6789/);
  assert.match(out.caption, /#/);
  assert.strictEqual(out.badge, "CLIENT FEEDBACK");
});

test("the request is addressed to the Claude API with browser access allowed", async () => {
  let seen = null;
  await AI.generateWithAI(opts, "  sk-spaces  ", async (url, init) => {
    seen = { url, init };
    return okResponse("post");
  });
  assert.strictEqual(seen.url, "https://api.anthropic.com/v1/messages");
  assert.strictEqual(seen.init.method, "POST");
  assert.strictEqual(seen.init.headers["x-api-key"], "sk-spaces");
  assert.strictEqual(seen.init.headers["anthropic-dangerous-direct-browser-access"], "true");
  assert.strictEqual(seen.init.headers["anthropic-version"], "2023-06-01");
  const body = JSON.parse(seen.init.body);
  assert.strictEqual(body.model, "claude-opus-5");
  assert.ok(body.max_tokens > 0);
});

test("pro tone strips emoji from the model output too", async () => {
  G.resetMemory();
  const out = await AI.generateWithAI(
    { ...opts, tone: "pro", hashtags: false, footer: {} },
    "sk-test",
    async () => okResponse("Thank you Ate Jen! 💖🔥")
  );
  assert.strictEqual(out.source, "ai");
  assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(out.caption), out.caption);
});
