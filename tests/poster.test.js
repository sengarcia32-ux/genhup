"use strict";

const test = require("node:test");
const assert = require("node:assert");
const P = require("../assets/js/poster.js");

/* A stub 2D context: every glyph is half the font size wide. */
function stubCtx(initialSize = 40) {
  return {
    font: `500 ${initialSize}px sans-serif`,
    measureText(text) {
      const size = Number((/(\d+(?:\.\d+)?)px/.exec(this.font) || [0, 40])[1]);
      return { width: text.length * size * 0.5 };
    }
  };
}

test("text wraps at the width limit", () => {
  const ctx = stubCtx(40); // 20px per character
  const lines = P.wrapText(ctx, "aaaa bbbb cccc dddd", 100); // 5 chars per line
  assert.ok(lines.length >= 4, `expected one word per line, got ${JSON.stringify(lines)}`);
  for (const line of lines) {
    assert.ok(ctx.measureText(line).width <= 100 || !line.includes(" "));
  }
});

test("existing newlines and blank lines are preserved", () => {
  const ctx = stubCtx(10);
  const lines = P.wrapText(ctx, "first line\n\nsecond line", 10000);
  assert.deepStrictEqual(lines, ["first line", "", "second line"]);
});

test("a word longer than the line is kept rather than dropped", () => {
  const ctx = stubCtx(40);
  const lines = P.wrapText(ctx, "supercalifragilistic", 20);
  assert.deepStrictEqual(lines, ["supercalifragilistic"]);
});

test("empty input wraps to nothing printable", () => {
  const ctx = stubCtx();
  assert.deepStrictEqual(P.wrapText(ctx, "", 500), [""]);
  assert.deepStrictEqual(P.wrapText(ctx, null, 500), [""]);
});

test("a short caption keeps the largest font", () => {
  const ctx = stubCtx();
  const fit = P.fitFont(ctx, "Short one", { width: 900, height: 600 }, { max: 52, min: 22 });
  assert.strictEqual(fit.fontSize, 52);
  assert.strictEqual(fit.lines.length, 1);
  assert.ok(!fit.truncated);
});

test("a long caption shrinks to fit the box", () => {
  const ctx = stubCtx();
  const long = "mahabang caption ".repeat(40);
  const fit = P.fitFont(ctx, long, { width: 900, height: 600 }, { max: 52, min: 22 });
  assert.ok(fit.fontSize < 52, "font did not shrink");
  assert.ok(fit.height <= 600 || fit.truncated, "did not fit and was not truncated");
});

test("an impossibly long caption is truncated with an ellipsis, never overflowing", () => {
  const ctx = stubCtx();
  const huge = "wala nang katapusan ".repeat(400);
  const box = { width: 900, height: 300 };
  const fit = P.fitFont(ctx, huge, box, { max: 52, min: 22, lineHeight: 1.35 });
  assert.ok(fit.truncated, "expected truncation");
  assert.ok(fit.height <= box.height, `height ${fit.height} exceeds ${box.height}`);
  assert.match(fit.lines[fit.lines.length - 1], /…$/);
});

test("the poster is a 1080x1350 frame", () => {
  assert.deepStrictEqual(P.SIZE, { width: 1080, height: 1350 });
});
