"""Regenerate assets/js/templates.js from data/templates.json.

The template bank lives in one place, data/templates.json, so the web app and
the Python desktop app can never drift apart. The browser cannot fetch a JSON
file when the page is opened straight from disk (file://), so the bank is baked
into a JavaScript file instead — this script does the baking.

Run it after editing data/templates.json:

    python tools/build_templates.py

tests/sync.test.js fails if the two ever disagree.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "data" / "templates.json"
TARGET = ROOT / "assets" / "js" / "templates.js"

HEADER = """/*
 * GenHup template bank — GENERATED FILE, DO NOT EDIT BY HAND.
 *
 * Source of truth:  data/templates.json
 * Regenerate with:  python tools/build_templates.py
 *
 * The same JSON is loaded directly by the Python desktop app, so a line added
 * there shows up in both apps.
 *
 * Structure, per post type and language:
 *   short / long : arrays of "structures". A structure is a list of pool ids,
 *                  rendered in order, one line each.
 *   pools        : pool id -> array of line variants.
 *
 * Placeholders: {brand} {item} {client} {mentions} {window} {reason}
 *               {whatsnew} {hours} {slots} {date}
 * A line whose placeholder has no value is dropped by the generator, unless no
 * variant in that pool survives (then sensible defaults are filled in).
 */
"""

BODY = """(function (global) {
  "use strict";

  var DATA = %s;

  if (typeof module === "object" && module.exports) {
    module.exports = DATA;
  } else {
    global.GenHup = global.GenHup || {};
    global.GenHup.templates = DATA;
  }
})(typeof window !== "undefined" ? window : globalThis);
"""

REQUIRED_KEYS = [
    "TEMPLATES", "EMOJI", "HASHTAGS", "BADGES", "CONNECTORS",
    "FOOTER_LABELS", "DEFAULTS", "TYPES", "LANGS", "TONES", "LENGTHS",
]


def load_bank() -> dict:
    with SOURCE.open(encoding="utf-8") as handle:
        data = json.load(handle)

    missing = [key for key in REQUIRED_KEYS if key not in data]
    if missing:
        raise SystemExit(f"{SOURCE.name} is missing: {', '.join(missing)}")

    for post_type in data["TYPES"]:
        for lang in data["LANGS"]:
            bank = data["TEMPLATES"].get(post_type, {}).get(lang)
            if not bank:
                raise SystemExit(f"missing bank for {post_type}.{lang}")
            for length in data["LENGTHS"]:
                for structure in bank[length]:
                    for pool_id in structure:
                        if pool_id not in bank["pools"]:
                            raise SystemExit(
                                f"{post_type}.{lang}.{length} references "
                                f"missing pool '{pool_id}'"
                            )
    return data


def main() -> int:
    data = load_bank()
    # Indented to sit inside the IIFE, so the generated file reads normally.
    payload = json.dumps(data, ensure_ascii=False, indent=2)
    payload = payload.replace("\n", "\n  ")
    TARGET.write_text(HEADER + BODY % payload, encoding="utf-8", newline="\n")

    pools = sum(
        len(data["TEMPLATES"][t][l]["pools"])
        for t in data["TYPES"] for l in data["LANGS"]
    )
    lines = sum(
        len(variants)
        for t in data["TYPES"] for l in data["LANGS"]
        for variants in data["TEMPLATES"][t][l]["pools"].values()
    )
    print(f"wrote {TARGET.relative_to(ROOT)} — {pools} pools, {lines} lines")
    return 0


if __name__ == "__main__":
    sys.exit(main())
