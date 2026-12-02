"""Tests for the offline generator — mirrors tests/generator.test.js."""

import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from genhup.generator import (  # noqa: E402
    Generator, PostOptions, build_footer, format_mentions, strip_emoji,
)
from genhup.templates import get_bank  # noqa: E402

BANK = get_bank()

BASE = dict(
    type="feedback",
    lang="taglish",
    tone="chill",
    length="long",
    fields={"brand": "GenHup Store", "item": "load wallet", "client": "Ate Jen"},
)


def options(**overrides) -> PostOptions:
    data = dict(BASE)
    data.update(overrides)
    return PostOptions(**data)


class MentionTests(unittest.TestCase):
    def test_cleans_up_and_joins(self):
        self.assertEqual(format_mentions(" ana, @ben ,, cj ", "taglish"), "@Ana, @Ben at @Cj")
        self.assertEqual(format_mentions("ana", "taglish"), "@Ana")
        self.assertEqual(format_mentions("ana, ben", "english"), "@Ana and @Ben")
        self.assertEqual(format_mentions("juan dela cruz", "english"), "@Juan Dela Cruz")

    def test_blank_input(self):
        self.assertEqual(format_mentions("", "taglish"), "")
        self.assertEqual(format_mentions("   ", "taglish"), "")
        self.assertEqual(format_mentions(",,,", "taglish"), "")


class FooterTests(unittest.TestCase):
    def test_empty_config_has_no_footer(self):
        self.assertEqual(build_footer({}, "taglish"), "")
        self.assertEqual(build_footer(None, "taglish"), "")
        self.assertEqual(build_footer({"contact": "   "}, "taglish"), "")

    def test_only_filled_sections_render(self):
        footer = build_footer({"contact": "0912 345 6789", "reseller": "DM for pricelist"}, "taglish")
        self.assertIn("0912 345 6789", footer)
        self.assertIn("DM for pricelist", footer)
        self.assertNotIn("Payment", footer)

    def test_multiline_contact_is_kept(self):
        footer = build_footer({"contact": "FB: fb.com/x\n0912 345 6789"}, "taglish")
        self.assertIn("FB: fb.com/x", footer)
        self.assertIn("0912 345 6789", footer)


class GenerateTests(unittest.TestCase):
    def setUp(self):
        self.gen = Generator(BANK)

    def test_no_placeholder_survives(self):
        for post_type in BANK["TYPES"]:
            for lang in BANK["LANGS"]:
                for length in BANK["LENGTHS"]:
                    self.gen.reset_memory()
                    post = self.gen.generate(
                        PostOptions(type=post_type, lang=lang, length=length, fields={})
                    )
                    self.assertTrue(post.caption, f"{post_type}.{lang}.{length} produced nothing")
                    self.assertIsNone(
                        re.search(r"\{\w+\}", post.caption),
                        f"{post_type}.{lang}.{length} leaked a placeholder:\n{post.caption}",
                    )

    def test_lines_needing_missing_data_are_dropped(self):
        for _ in range(40):
            post = self.gen.generate(options(mentions=""))
            self.assertNotIn("@", post.caption, f"unexpected mention:\n{post.caption}")

    def test_mentions_always_appear(self):
        for post_type in BANK["TYPES"]:
            for length in BANK["LENGTHS"]:
                for _ in range(12):
                    post = self.gen.generate(
                        options(type=post_type, length=length, mentions="ate jen, kuya mark")
                    )
                    self.assertIn(
                        "@Ate Jen at @Kuya Mark", post.caption,
                        f"{post_type}.{length} dropped the mentions:\n{post.caption}",
                    )

    def test_consecutive_generates_differ(self):
        previous = None
        for _ in range(30):
            post = self.gen.generate(options())
            self.assertNotEqual(post.caption, previous, "same caption twice in a row")
            previous = post.caption

    def test_variety(self):
        seen = {self.gen.generate(options()).caption for _ in range(60)}
        self.assertGreaterEqual(len(seen), 40, f"only {len(seen)} distinct captions out of 60")

    def test_each_language_writes_its_own_wording(self):
        for post_type in BANK["TYPES"]:
            by_lang = {}
            for lang in BANK["LANGS"]:
                self.gen.reset_memory()
                by_lang[lang] = {
                    self.gen.generate(
                        options(type=post_type, lang=lang, hashtags=False)
                    ).caption
                    for _ in range(12)
                }
            for first, second in (("taglish", "tagalog"), ("taglish", "english"), ("tagalog", "english")):
                overlap = by_lang[first] & by_lang[second]
                self.assertFalse(overlap, f"{post_type}: {first} and {second} overlap: {overlap}")

    def test_switching_language_changes_the_post(self):
        fields = {"brand": "SemGarcia Shop", "window": "10PM - 12MN", "reason": "server upgrade"}
        captions = set()
        for lang in BANK["LANGS"]:
            post = self.gen.generate(
                PostOptions(type="maintenance", length="long", lang=lang, fields=fields)
            )
            self.assertEqual(post.lang, lang)
            self.assertIn("10PM - 12MN", post.caption)
            captions.add(post.caption)
        self.assertEqual(len(captions), 3, "two languages produced the same post")

    def test_pro_tone_removes_emoji(self):
        post = self.gen.generate(options(tone="pro"))
        self.assertIsNone(
            re.search(r"[\U0001F300-\U0001FAFF]", post.caption),
            f"emoji left in pro tone:\n{post.caption}",
        )
        self.assertNotIn("️", post.caption)
        self.assertIsNone(re.search(r" {2,}", post.caption), "double space")
        self.assertIsNone(re.search(r"\s[.,!?]", post.caption), "space before punctuation")

    def test_chill_tone_keeps_emoji(self):
        found = sum(
            1 for _ in range(10)
            if re.search(r"[\U0001F300-\U0001FAFF]", self.gen.generate(options(tone="chill")).caption)
        )
        self.assertGreater(found, 0, "chill tone lost all emoji")

    def test_long_posts_are_longer(self):
        short_total = sum(len(self.gen.generate(options(length="short")).caption) for _ in range(20))
        long_total = sum(len(self.gen.generate(options(length="long")).caption) for _ in range(20))
        self.assertGreater(long_total, short_total)

    def test_user_fields_are_used(self):
        hits = 0
        for _ in range(30):
            post = self.gen.generate(
                options(fields={"brand": "ZZTopShop", "item": "Netflix slot", "client": "Mang Tonio"})
            )
            if any(word in post.caption for word in ("ZZTopShop", "Netflix slot", "Mang Tonio")):
                hits += 1
        self.assertGreaterEqual(hits, 28, f"fields rarely used ({hits}/30)")

    def test_hashtags_can_be_switched_off(self):
        self.assertNotIn("#", self.gen.generate(options(hashtags=False)).caption)
        self.assertIn("#", self.gen.generate(options(hashtags=True)).caption)

    def test_maintenance_carries_window_and_reason(self):
        post = self.gen.generate(PostOptions(
            type="maintenance", lang="taglish", length="long",
            fields={"brand": "GenHup", "window": "10PM - 12MN ngayong gabi", "reason": "server upgrade"},
        ))
        self.assertIn("10PM - 12MN ngayong gabi", post.caption)
        self.assertEqual(post.badge, "MAINTENANCE")

    def test_online_carries_hours_and_slots(self):
        hit = False
        for _ in range(30):
            post = self.gen.generate(PostOptions(
                type="online", lang="taglish", tone="hype", length="long",
                fields={"brand": "GenHup", "hours": "8AM - 9PM", "slots": "3"},
            ))
            if "8AM - 9PM" in post.caption and "3" in post.caption:
                hit = True
                break
        self.assertTrue(hit, "hours and slots never made it into an online post")

    def test_unknown_options_fall_back(self):
        post = self.gen.generate(PostOptions(type="nope", lang="klingon", tone="???", length="medium"))
        self.assertEqual(post.type, "feedback")
        self.assertEqual(post.lang, "taglish")
        self.assertEqual(post.length, "short")
        self.assertTrue(post.caption)

    def test_injected_rng_is_reproducible(self):
        def make_rng():
            state = {"seed": 1}

            def rng():
                state["seed"] = (state["seed"] * 16807) % 2147483647
                return state["seed"] / 2147483647

            return rng

        first = Generator(BANK, make_rng()).generate(options()).caption
        second = Generator(BANK, make_rng()).generate(options()).caption
        self.assertEqual(first, second)


class StripEmojiTests(unittest.TestCase):
    def test_keeps_filipino_text_intact(self):
        self.assertEqual(strip_emoji("Salamat sa iyo! 🥰"), "Salamat sa iyo!")
        self.assertEqual(strip_emoji("Mabilis, maayos 📦 at sulit."), "Mabilis, maayos at sulit.")
        self.assertEqual(strip_emoji("Walang emoji dito."), "Walang emoji dito.")


if __name__ == "__main__":
    unittest.main()
