"""Tests for the optional AI path, the poster composer and the shared bank."""

import json
import re
import sys
import unittest
import urllib.error
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from PIL import Image, ImageDraw  # noqa: E402

from genhup import ai, poster  # noqa: E402
from genhup.generator import Generator, PostOptions  # noqa: E402
from genhup.templates import TemplateBankError, get_bank, load_bank  # noqa: E402

BANK = get_bank()

OPTIONS = PostOptions(
    type="feedback",
    lang="taglish",
    tone="chill",
    length="short",
    fields={"brand": "SemShop", "item": "load wallet", "client": "Ate Jen"},
    mentions="ate jen",
    footer={"contact": "0912 345 6789"},
)


def ok_response(text: str):
    def transport(url, body, headers):
        return {"content": [{"type": "text", "text": text}]}
    return transport


class PromptTests(unittest.TestCase):
    def test_prompt_carries_the_details(self):
        prompt = ai.build_prompt(PostOptions(**{**OPTIONS.__dict__, "tone": "pro", "length": "long"}))
        self.assertIn("load wallet", prompt)
        self.assertIn("@Ate Jen", prompt)
        self.assertIn("Taglish", prompt)
        self.assertIn("no emoji", prompt.lower())
        self.assertIn("5 to 7 short lines", prompt)
        self.assertIn("Never invent prices", prompt)

    def test_blank_fields_are_left_out(self):
        prompt = ai.build_prompt(PostOptions(type="online", lang="english", fields={"hours": "8AM - 9PM"}))
        self.assertIn("8AM - 9PM", prompt)
        self.assertNotIn("Slots left", prompt)
        self.assertNotIn("{", prompt)


class FallbackTests(unittest.TestCase):
    def setUp(self):
        self.gen = Generator(BANK)

    def test_no_key_uses_offline(self):
        def boom(*_args):
            raise AssertionError("must not call the API without a key")

        post = ai.generate_with_ai(OPTIONS, "", self.gen, boom)
        self.assertEqual(post.source, "offline")
        self.assertIn("API key", post.error)
        self.assertTrue(post.caption)

    def test_network_failure_uses_offline(self):
        def fail(*_args):
            raise urllib.error.URLError("network down")

        post = ai.generate_with_ai(OPTIONS, "sk-test", self.gen, fail)
        self.assertEqual(post.source, "offline")
        self.assertIn("network down", post.error)
        self.assertTrue(post.caption)

    def test_http_error_reports_the_status(self):
        def unauthorized(*_args):
            raise urllib.error.HTTPError("url", 401, "Unauthorized", {}, None)

        post = ai.generate_with_ai(OPTIONS, "sk-test", self.gen, unauthorized)
        self.assertEqual(post.source, "offline")
        self.assertIn("401", post.error)
        self.assertTrue(post.caption)

    def test_empty_response_uses_offline(self):
        post = ai.generate_with_ai(OPTIONS, "sk-test", self.gen, ok_response("   "))
        self.assertEqual(post.source, "offline")
        self.assertTrue(post.caption)

    def test_good_response_is_used_with_local_footer(self):
        post = ai.generate_with_ai(OPTIONS, "sk-test", self.gen, ok_response("Salamat Ate Jen! 💖"))
        self.assertEqual(post.source, "ai")
        self.assertFalse(post.error)
        self.assertIn("Salamat Ate Jen", post.caption)
        self.assertIn("0912 345 6789", post.caption)
        self.assertIn("#", post.caption)
        self.assertEqual(post.badge, "CLIENT FEEDBACK")

    def test_request_is_addressed_to_the_claude_api(self):
        seen = {}

        def transport(url, body, headers):
            seen.update(url=url, body=body, headers=headers)
            return {"content": [{"type": "text", "text": "post"}]}

        ai.generate_with_ai(OPTIONS, "  sk-spaces  ", self.gen, transport)
        self.assertEqual(seen["url"], "https://api.anthropic.com/v1/messages")
        self.assertEqual(seen["headers"]["x-api-key"], "sk-spaces")
        self.assertEqual(seen["headers"]["anthropic-version"], "2023-06-01")
        self.assertEqual(seen["body"]["model"], "claude-opus-5")
        self.assertGreater(seen["body"]["max_tokens"], 0)
        json.dumps(seen["body"])  # must be serialisable

    def test_pro_tone_strips_emoji_from_model_output(self):
        pro = PostOptions(**{**OPTIONS.__dict__, "tone": "pro", "hashtags": False, "footer": {}})
        post = ai.generate_with_ai(pro, "sk-test", self.gen, ok_response("Thank you Ate Jen! 💖🔥"))
        self.assertEqual(post.source, "ai")
        self.assertIsNone(re.search(r"[\U0001F300-\U0001FAFF]", post.caption))


class PosterTests(unittest.TestCase):
    def setUp(self):
        self.draw = ImageDraw.Draw(Image.new("RGB", (10, 10)))
        self.font = poster.load_font(40, "regular")

    def test_wrap_respects_the_width(self):
        lines = poster.wrap_text(self.draw, "a " * 60, self.font, 200)
        self.assertGreater(len(lines), 1)
        for line in lines:
            self.assertLessEqual(poster.text_width(self.draw, line, self.font), 200 + 1)

    def test_newlines_are_preserved(self):
        self.assertEqual(
            poster.wrap_text(self.draw, "first\n\nsecond", self.font, 10_000),
            ["first", "", "second"],
        )

    def test_short_caption_keeps_the_largest_font(self):
        font, lines, _height, truncated = poster.fit_font(
            self.draw, "Short one", (900, 600), max_size=52, min_size=22
        )
        self.assertEqual(font.size, 52)
        self.assertEqual(len(lines), 1)
        self.assertFalse(truncated)

    def test_long_caption_shrinks(self):
        font, _lines, height, _trunc = poster.fit_font(
            self.draw, "mahabang caption " * 40, (900, 600), max_size=52, min_size=22
        )
        self.assertLess(font.size, 52)
        self.assertLessEqual(height, 600)

    def test_impossible_caption_is_truncated_not_overflowing(self):
        _font, lines, height, truncated = poster.fit_font(
            self.draw, "wala nang katapusan " * 400, (900, 300),
            max_size=52, min_size=22, line_height=1.35,
        )
        self.assertTrue(truncated)
        self.assertLessEqual(height, 300)
        self.assertTrue(lines[-1].endswith("…"))

    def test_renders_a_1080x1350_image_without_a_photo(self):
        image = poster.render(poster.PosterText(
            badge="CLIENT FEEDBACK",
            caption="Salamat kay Ate Jen sa feedback! 💕",
            footer="For inquiries:\n0912 345 6789",
        ))
        self.assertEqual(image.size, (1080, 1350))

    def test_renders_with_a_photo_and_keeps_the_frame(self):
        photo = Image.new("RGB", (640, 480), "#3344ff")
        image = poster.render(poster.PosterText(badge="ONLINE NOW", caption="Online na ako!"), photo)
        self.assertEqual(image.size, (1080, 1350))
        self.assertGreater(len(image.getcolors(maxcolors=1_000_000) or []), 1)

    def test_a_tall_photo_is_cropped_not_stretched(self):
        photo = Image.new("RGB", (200, 2000), "#ff0000")
        image = poster.render(poster.PosterText(caption=""), photo)
        self.assertEqual(image.size, (1080, 1350))


class BankTests(unittest.TestCase):
    def test_python_and_web_read_the_same_file(self):
        root = Path(__file__).resolve().parent.parent.parent
        self.assertTrue((root / "data" / "templates.json").is_file())
        self.assertEqual(
            sum(len(v) for t in BANK["TYPES"] for l in BANK["LANGS"]
                for v in BANK["TEMPLATES"][t][l]["pools"].values()),
            539,
        )

    def test_a_broken_bank_is_reported_clearly(self):
        broken = Path(__file__).resolve().parent / "_broken.json"
        broken.write_text('{"TYPES": ["feedback"]}', encoding="utf-8")
        try:
            with self.assertRaises(TemplateBankError):
                load_bank(broken)
        finally:
            broken.unlink(missing_ok=True)


if __name__ == "__main__":
    unittest.main()
