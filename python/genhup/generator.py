"""The offline post generator.

Picks one line per slot from the template bank, drops lines whose data the user
did not provide, keeps a short memory so consecutive generates differ, then
assembles caption + footer + hashtags.

This mirrors assets/js/generator.js so both apps write the same kind of post.
"""

from __future__ import annotations

import json
import random
import re
from dataclasses import dataclass, field
from typing import Any, Callable, Dict, List, Sequence

from .templates import get_bank

PLACEHOLDER_RE = re.compile(r"\{(\w+)\}")

# The emoji we use, so the "pro" tone can take them back out.
EMOJI_RE = re.compile(
    "["
    "\U0001F300-\U0001FAFF"
    "\U0001F000-\U0001F2FF"
    "←-⇿"
    "⌀-⏿"
    "■-➿"
    "⬀-⯿"
    "〰〽㊗㊙"
    "️‍⃣"
    "]"
)

DIVIDER = "━━━━━━━━━━━━━━━"


@dataclass
class PostOptions:
    """Everything the generator needs. Every field is optional."""

    type: str = "feedback"
    lang: str = "taglish"
    tone: str = "chill"
    length: str = "short"
    fields: Dict[str, str] = field(default_factory=dict)
    mentions: str = ""
    footer: Dict[str, str] = field(default_factory=dict)
    hashtags: bool = True

    def key(self) -> str:
        return json.dumps([self.type, self.lang, self.tone, self.length])


@dataclass
class Post:
    """A finished post."""

    caption: str = ""
    body: str = ""
    footer: str = ""
    hashtags: str = ""
    badge: str = ""
    headline: str = ""
    type: str = "feedback"
    lang: str = "taglish"
    tone: str = "chill"
    length: str = "short"
    source: str = "offline"
    error: str = ""


def strip_emoji(text: str) -> str:
    cleaned = EMOJI_RE.sub("", text)
    lines = []
    for line in cleaned.split("\n"):
        line = re.sub(r"[ \t]{2,}", " ", line)
        line = re.sub(r"\s+([.,!?])", r"\1", line)
        lines.append(line.strip())
    return "\n".join(lines).strip()


def _title_case_name(name: str) -> str:
    return " ".join(
        word[:1].upper() + word[1:] for word in name.split() if word
    )


def format_mentions(raw: str, lang: str = "taglish", bank: Dict[str, Any] | None = None) -> str:
    """' ana, @ben ,, cj ' -> '@Ana, @Ben at @Cj'"""
    if not raw:
        return ""
    data = bank or get_bank()
    connector = data["CONNECTORS"].get(lang, data["CONNECTORS"]["english"])

    names = []
    for part in re.split(r"[,\n;]+", str(raw)):
        cleaned = part.strip().lstrip("@").strip()
        if cleaned:
            names.append("@" + _title_case_name(cleaned))

    if not names:
        return ""
    if len(names) == 1:
        return names[0]
    return ", ".join(names[:-1]) + f" {connector} " + names[-1]


def build_footer(config: Dict[str, str] | None, lang: str = "taglish",
                 bank: Dict[str, Any] | None = None) -> str:
    """Contact / reseller / payment / hours block. Empty config -> empty string."""
    data = bank or get_bank()
    config = config or {}
    labels = data["FOOTER_LABELS"].get(lang, data["FOOTER_LABELS"]["english"])
    lines: List[str] = []

    def section(label: str, value: str | None) -> None:
        if not value or not str(value).strip():
            return
        lines.append(label)
        for line in str(value).split("\n"):
            if line.strip():
                lines.append(line.strip())

    section(labels["inquiries"], config.get("contact"))
    section(labels["reseller"], config.get("reseller"))
    section(labels["payment"], config.get("payment"))
    section(labels["hours"], config.get("hours"))

    if not lines:
        return ""
    return DIVIDER + "\n" + "\n".join(lines)


class Generator:
    """Holds the recent-pick memory, so a second Generate gives something new."""

    def __init__(self, bank: Dict[str, Any] | None = None,
                 rng: Callable[[], float] | None = None) -> None:
        self.bank = bank or get_bank()
        self.rng = rng or random.random
        self._picks: Dict[str, List[int]] = {}
        self._captions: Dict[str, str] = {}

    # ------------------------------------------------------------------ utils

    def reset_memory(self) -> None:
        self._picks.clear()
        self._captions.clear()

    def _pick_index(self, items: Sequence[Any]) -> int:
        return min(int(self.rng() * len(items)), len(items) - 1)

    def _pick_fresh(self, key: str, items: Sequence[Any]) -> Any:
        """Pick from items, avoiding the few most recently used."""
        if not items:
            return None
        recent = self._picks.get(key, [])
        fresh = [item for index, item in enumerate(items) if index not in recent]
        pool = fresh or list(items)
        value = pool[self._pick_index(pool)]
        chosen = list(items).index(value)
        keep = max(1, min(4, len(items) - 1))
        self._picks[key] = ([chosen] + recent)[:keep]
        return value

    @staticmethod
    def _placeholders_in(line: str) -> List[str]:
        seen: List[str] = []
        for name in PLACEHOLDER_RE.findall(line):
            if name not in seen:
                seen.append(name)
        return seen

    @staticmethod
    def _has_value(fields: Dict[str, Any], name: str) -> bool:
        value = fields.get(name)
        if value is None:
            return False
        if isinstance(value, str):
            return value.strip() != ""
        return True

    def _interpolate(self, line: str, fields: Dict[str, Any], lang: str) -> str:
        defaults = self.bank["DEFAULTS"].get(lang, {})

        def replace(match: re.Match) -> str:
            name = match.group(1)
            if self._has_value(fields, name):
                return str(fields[name]).strip()
            return defaults.get(name, "")

        return PLACEHOLDER_RE.sub(replace, line)

    # ----------------------------------------------------------------- slots

    def _render_slot(self, pool_id: str, pool: Sequence[str], fields: Dict[str, Any],
                     lang: str, key_prefix: str) -> str | None:
        """
        Preference order:
          1. a variant whose every placeholder the user actually filled in
          2. a variant whose gaps language defaults can cover
          3. nothing — the line is dropped (a thank-you with nobody to thank)
        """
        defaults = self.bank["DEFAULTS"].get(lang, {})
        strict: List[str] = []
        loose: List[str] = []

        for line in pool:
            needed = self._placeholders_in(line)
            if all(self._has_value(fields, name) for name in needed):
                strict.append(line)
                continue
            if all(
                self._has_value(fields, name) or (name != "mentions" and defaults.get(name))
                for name in needed
            ):
                loose.append(line)

        # If any variant can show what the user typed, only those are eligible:
        # a filled-in item or customer name should never be silently ignored.
        uses_user_data = [
            line for line in strict
            if any(self._has_value(fields, name) for name in self._placeholders_in(line))
        ]
        if uses_user_data:
            strict = uses_user_data

        if strict:
            chosen = self._pick_fresh(f"{key_prefix}|{pool_id}", strict)
        elif loose:
            chosen = self._pick_fresh(f"{key_prefix}|{pool_id}|loose", loose)
        else:
            return None

        text = re.sub(r"\s{2,}", " ", self._interpolate(chosen, fields, lang)).strip()
        return text or None

    def build_hashtags(self, post_type: str, count: int = 5) -> str:
        pool = list(self.bank["HASHTAGS"].get(post_type, []))
        picked: List[str] = []
        want = min(count, len(pool))
        while len(picked) < want and pool:
            picked.append(pool.pop(self._pick_index(pool)))
        return " ".join(picked)

    # -------------------------------------------------------------- assembly

    def _compose_once(self, options: PostOptions) -> Post:
        bank = self.bank["TEMPLATES"][options.type][options.lang]
        fields = dict(options.fields or {})

        mentions = format_mentions(options.mentions, options.lang, self.bank)
        if mentions:
            fields["mentions"] = mentions
        else:
            fields.pop("mentions", None)

        key_prefix = f"{options.type}|{options.lang}|{options.length}"
        structure = self._pick_fresh(f"{key_prefix}|structure", bank[options.length])

        lines: List[str] = []
        for pool_id in structure:
            rendered = self._render_slot(
                pool_id, bank["pools"][pool_id], fields, options.lang, key_prefix
            )
            if rendered:
                lines.append(rendered)

        # If the user named people, the post must actually mention them,
        # whatever structure came up.
        if mentions and mentions not in "\n".join(lines) and "thanks" in bank["pools"]:
            thanks = self._render_slot(
                "thanks", bank["pools"]["thanks"], fields, options.lang, key_prefix
            )
            if thanks:
                lines.insert(max(0, len(lines) - 1), thanks)

        if options.tone == "hype" and lines:
            flourish = self._pick_fresh(
                f"{key_prefix}|flourish", self.bank["EMOJI"]["hype"]["flourish"]
            )
            if flourish:
                lines[0] = lines[0] + " " + flourish

        body = ("\n\n" if options.length == "long" else "\n").join(lines)
        footer = build_footer(options.footer, options.lang, self.bank)
        hashtags = "" if not options.hashtags else self.build_hashtags(
            options.type, 6 if options.length == "long" else 4
        )

        caption = "\n\n".join(part for part in (body, footer, hashtags) if part)

        if self.bank["EMOJI"].get(options.tone, {}).get("strip"):
            caption = strip_emoji(caption)
            body = strip_emoji(body)
            footer = strip_emoji(footer)

        badges = self.bank["BADGES"].get(options.lang, self.bank["BADGES"]["english"])
        return Post(
            caption=caption,
            body=body,
            footer=footer,
            hashtags=hashtags,
            badge=badges[options.type],
            headline=lines[0] if lines else "",
            type=options.type,
            lang=options.lang,
            tone=options.tone,
            length=options.length,
            source="offline",
        )

    def normalize(self, options: PostOptions) -> PostOptions:
        """Unknown values fall back to safe defaults instead of raising."""
        return PostOptions(
            type=options.type if options.type in self.bank["TYPES"] else "feedback",
            lang=options.lang if options.lang in self.bank["LANGS"] else "taglish",
            tone=options.tone if options.tone in self.bank["TONES"] else "chill",
            length=options.length if options.length in self.bank["LENGTHS"] else "short",
            fields=dict(options.fields or {}),
            mentions=options.mentions or "",
            footer=dict(options.footer or {}),
            hashtags=options.hashtags,
        )

    def generate(self, options: PostOptions | None = None) -> Post:
        normalized = self.normalize(options or PostOptions())
        key = normalized.key()
        previous = self._captions.get(key)

        post = self._compose_once(normalized)
        tries = 0
        while previous and post.caption == previous and tries < 12:
            post = self._compose_once(normalized)
            tries += 1

        self._captions[key] = post.caption
        return post


_DEFAULT: Generator | None = None


def default_generator() -> Generator:
    global _DEFAULT
    if _DEFAULT is None:
        _DEFAULT = Generator()
    return _DEFAULT


def generate_post(options: PostOptions | None = None) -> Post:
    """Convenience wrapper around a module-level Generator."""
    return default_generator().generate(options)
