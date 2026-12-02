"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const js = require("../assets/js/templates.js");
const json = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "data", "templates.json"), "utf8")
);

test("the generated JS bank matches data/templates.json exactly", () => {
  for (const key of ["TEMPLATES", "EMOJI", "HASHTAGS", "BADGES", "CONNECTORS",
                     "FOOTER_LABELS", "DEFAULTS", "TYPES", "LANGS", "TONES", "LENGTHS"]) {
    assert.deepStrictEqual(
      js[key], json[key],
      `${key} differs — run: python tools/build_templates.py`
    );
  }
});
