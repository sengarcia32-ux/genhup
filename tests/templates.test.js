"use strict";

const test = require("node:test");
const assert = require("node:assert");
const T = require("../assets/js/templates.js");

test("every post type exists in every language", () => {
  for (const type of T.TYPES) {
    for (const lang of T.LANGS) {
      assert.ok(T.TEMPLATES[type][lang], `missing ${type}.${lang}`);
      assert.ok(Array.isArray(T.TEMPLATES[type][lang].short));
      assert.ok(Array.isArray(T.TEMPLATES[type][lang].long));
    }
  }
});

test("structures only reference pools that exist", () => {
  for (const type of T.TYPES) {
    for (const lang of T.LANGS) {
      const bank = T.TEMPLATES[type][lang];
      for (const length of T.LENGTHS) {
        for (const structure of bank[length]) {
          assert.ok(structure.length >= 2, `${type}.${lang}.${length} too short`);
          for (const poolId of structure) {
            assert.ok(
              Array.isArray(bank.pools[poolId]),
              `${type}.${lang}.${length} references missing pool "${poolId}"`
            );
          }
        }
      }
    }
  }
});

test("every pool has at least 4 variants and no empty lines", () => {
  for (const type of T.TYPES) {
    for (const lang of T.LANGS) {
      const pools = T.TEMPLATES[type][lang].pools;
      for (const [poolId, lines] of Object.entries(pools)) {
        assert.ok(lines.length >= 4, `${type}.${lang}.${poolId} has ${lines.length}`);
        for (const line of lines) {
          assert.strictEqual(typeof line, "string");
          assert.ok(line.trim().length > 0, `${type}.${lang}.${poolId} has a blank line`);
        }
      }
    }
  }
});

test("every placeholder used has a default, except mentions", () => {
  const known = new Set([...Object.keys(T.DEFAULTS.taglish), "mentions", "date"]);
  for (const type of T.TYPES) {
    for (const lang of T.LANGS) {
      const pools = T.TEMPLATES[type][lang].pools;
      for (const lines of Object.values(pools)) {
        for (const line of lines) {
          for (const match of line.matchAll(/\{(\w+)\}/g)) {
            assert.ok(known.has(match[1]), `unknown placeholder {${match[1]}} in ${type}.${lang}`);
          }
        }
      }
    }
  }
});

test("badges and hashtags cover every type", () => {
  for (const type of T.TYPES) {
    assert.ok(T.HASHTAGS[type].length >= 5, `few hashtags for ${type}`);
    for (const lang of T.LANGS) {
      assert.ok(T.BADGES[lang][type], `missing badge ${lang}.${type}`);
    }
  }
});
