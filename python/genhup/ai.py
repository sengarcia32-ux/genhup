"""Optional Claude path.

With an API key saved, the same fields are written up fresh by the model instead
of assembled from the template bank. Any failure — no key, no internet, bad key,
rate limit, odd response — falls back to the offline generator, so Generate
always produces a post.

The footer and hashtags are never left to the model: they are appended locally
so the contact details stay exactly as typed.

Only the standard library is used, so there is nothing extra to install.
"""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from typing import Any, Callable, Dict

from .generator import Generator, Post, PostOptions, build_footer, format_mentions, strip_emoji
from .templates import get_bank

API_URL = "https://api.anthropic.com/v1/messages"
MODEL = "claude-opus-5"
API_VERSION = "2023-06-01"
TIMEOUT_SECONDS = 60

LANG_RULES = {
    "taglish": "Write in natural Filipino-English code-switching (Taglish) the way a Filipino online seller actually posts on Facebook.",
    "tagalog": "Write in natural, conversational Tagalog. Avoid stiff or overly formal wording.",
    "english": "Write in natural, conversational English.",
}

TONE_RULES = {
    "chill": "Tone: warm, friendly, relaxed. A few emoji, used naturally.",
    "hype": "Tone: high energy and excited, built to stop the scroll. Emoji are welcome, and some words may be capitalised for emphasis.",
    "pro": "Tone: clean and professional. Absolutely no emoji.",
}

TYPE_RULES = {
    "feedback": "The post shares a real customer feedback or testimonial and invites new buyers.",
    "maintenance": "The post announces a temporary service downtime for maintenance, reassures people their orders and data are safe, and thanks them for understanding.",
    "update": "The post announces a new update or improvement and explains why it is good for the reader.",
    "online": "The post announces that the seller or developer is online now and taking orders or answering messages.",
}

LENGTH_RULES = {
    "short": "Length: 2 to 3 short lines. No hashtags.",
    "long": "Length: 5 to 7 short lines, separated by blank lines. No hashtags.",
}

FIELD_LABELS = {
    "brand": "Shop or page name",
    "item": "Product or service",
    "client": "Customer who gave the feedback",
    "window": "Maintenance window",
    "reason": "Reason for the maintenance",
    "whatsnew": "What is new in this update",
    "hours": "Hours available online",
    "slots": "Slots left",
}


def build_prompt(options: PostOptions) -> str:
    lines = [
        "You write social media posts for a Filipino online seller / small developer.",
        "",
        f"Post type: {options.type}. {TYPE_RULES.get(options.type, '')}",
        LANG_RULES.get(options.lang, LANG_RULES["taglish"]),
        TONE_RULES.get(options.tone, TONE_RULES["chill"]),
        LENGTH_RULES.get(options.length, LENGTH_RULES["short"]),
        "",
        "Details to use (ignore any that are blank, never invent missing ones):",
    ]

    for key, label in FIELD_LABELS.items():
        value = (options.fields or {}).get(key)
        if value and str(value).strip():
            lines.append(f"- {label}: {str(value).strip()}")

    mentions = format_mentions(options.mentions, options.lang)
    if mentions:
        lines.append(
            "- People to mention by name inside the post, written exactly like this: "
            + mentions
        )

    lines += [
        "",
        "Rules:",
        "- Output the post text only. No preamble, no explanation, no quotation marks around it.",
        "- Do not add hashtags, contact details, price lists or a signature; those are appended afterwards.",
        "- Never invent prices, dates, discounts, numbers or customer quotes that are not in the details above.",
        "- Make it feel freshly written, not like a filled-in template.",
    ]
    if mentions:
        lines.append("- Weave the mentioned names in naturally, keeping the @ exactly as given.")

    return "\n".join(lines)


def _extract_text(payload: Dict[str, Any]) -> str:
    blocks = payload.get("content") if isinstance(payload, dict) else None
    if not isinstance(blocks, list):
        return ""
    parts = [
        block.get("text", "")
        for block in blocks
        if isinstance(block, dict) and block.get("type") == "text"
    ]
    return "\n".join(part for part in parts if part).strip()


def _post_json(url: str, body: Dict[str, Any], headers: Dict[str, str]) -> Dict[str, Any]:
    request = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
        return json.loads(response.read().decode("utf-8"))


def generate_with_ai(
    options: PostOptions,
    api_key: str,
    generator: Generator | None = None,
    transport: Callable[[str, Dict[str, Any], Dict[str, str]], Dict[str, Any]] | None = None,
) -> Post:
    """
    Ask Claude to write the post. `transport` is injectable so the tests never
    touch the network. Always returns a Post — on failure, the offline one with
    `error` set.
    """
    engine = generator or Generator()

    def offline(reason: str) -> Post:
        post = engine.generate(options)
        post.error = reason
        return post

    if not api_key or not str(api_key).strip():
        return offline("Walang naka-save na API key — offline engine ang ginamit.")

    send = transport or _post_json
    body = {
        "model": MODEL,
        "max_tokens": 900 if options.length == "long" else 500,
        "temperature": 1,
        "messages": [{"role": "user", "content": build_prompt(options)}],
    }
    headers = {
        "content-type": "application/json",
        "x-api-key": str(api_key).strip(),
        "anthropic-version": API_VERSION,
    }

    try:
        payload = send(API_URL, body, headers)
        text = _extract_text(payload)
        if not text:
            raise ValueError("Walang laman ang sagot ng API.")
    except urllib.error.HTTPError as err:
        return offline(f"Tinanggihan ng API (HTTP {err.code}). Offline engine ang ginamit.")
    except urllib.error.URLError as err:
        return offline(f"Hindi maabot ang API ({err.reason}). Offline engine ang ginamit.")
    except Exception as err:  # noqa: BLE001 - any failure must still produce a post
        return offline(f"{err} Offline engine ang ginamit.")

    bank = get_bank()
    lang = options.lang if options.lang in bank["LANGS"] else "taglish"
    post_type = options.type if options.type in bank["TYPES"] else "feedback"

    body_text = strip_emoji(text) if options.tone == "pro" else text
    footer = build_footer(options.footer, lang, bank)
    hashtags = "" if not options.hashtags else engine.build_hashtags(
        post_type, 6 if options.length == "long" else 4
    )
    caption = "\n\n".join(part for part in (body_text, footer, hashtags) if part)

    return Post(
        caption=caption,
        body=body_text,
        footer=footer,
        hashtags=hashtags,
        badge=bank["BADGES"].get(lang, bank["BADGES"]["english"])[post_type],
        headline=body_text.split("\n")[0] if body_text else "",
        type=post_type,
        lang=lang,
        tone=options.tone,
        length=options.length,
        source="ai",
    )
