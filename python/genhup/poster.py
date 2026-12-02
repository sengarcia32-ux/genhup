"""Poster composer.

Draws the chosen photo into a 1080x1350 frame with a dark scrim, a badge, the
caption and the contact footer, ready to save as PNG.

Emoji are stripped from the poster text on purpose: desktop fonts draw them as
empty boxes. The caption you copy for Facebook keeps them.

Needs Pillow:  pip install -r python/requirements.txt
"""

from __future__ import annotations

import sys
from dataclasses import dataclass
from pathlib import Path
from typing import List, Sequence, Tuple

from PIL import Image, ImageDraw, ImageFont

from .generator import DIVIDER, strip_emoji

WIDTH, HEIGHT = 1080, 1350
PAD = 72
ACCENT = "#22c55e"
ACCENT_INK = "#06120a"

_FONT_CANDIDATES = {
    "regular": [
        r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arial.ttf",
        "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ],
    "bold": [
        r"C:\Windows\Fonts\segoeuib.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ],
}


@dataclass
class PosterText:
    """What goes on the image."""

    badge: str = ""
    caption: str = ""
    footer: str = ""


def font_path(weight: str = "regular") -> str | None:
    for candidate in _FONT_CANDIDATES.get(weight, []):
        if Path(candidate).is_file():
            return candidate
    return None


def load_font(size: int, weight: str = "regular") -> ImageFont.ImageFont:
    path = font_path(weight)
    if path:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            pass
    return ImageFont.load_default()


def text_width(draw: ImageDraw.ImageDraw, text: str, font) -> float:
    if not text:
        return 0.0
    return draw.textlength(text, font=font)


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font, max_width: float) -> List[str]:
    """Break text into lines that fit max_width, honouring existing newlines."""
    out: List[str] = []
    for paragraph in str(text or "").split("\n"):
        if not paragraph.strip():
            out.append("")
            continue
        line = ""
        for word in paragraph.split():
            candidate = f"{line} {word}".strip()
            if text_width(draw, candidate, font) <= max_width or not line:
                line = candidate
            else:
                out.append(line)
                line = word
        if line:
            out.append(line)
    return out


def fit_font(draw: ImageDraw.ImageDraw, text: str, box: Tuple[float, float],
             max_size: int = 52, min_size: int = 22, weight: str = "bold",
             line_height: float = 1.35) -> Tuple[object, List[str], float, bool]:
    """
    Largest font size between min and max at which the text still fits the box.
    Returns (font, lines, height, truncated).
    """
    box_width, box_height = box
    font = load_font(min_size, weight)
    lines: List[str] = []
    height = 0.0

    for size in range(max_size, min_size - 1, -2):
        font = load_font(size, weight)
        lines = wrap_text(draw, text, font, box_width)
        height = len(lines) * size * line_height
        if height <= box_height:
            return font, lines, height, False

    # Still too tall at the smallest size: trim and mark the cut.
    size = min_size
    max_lines = max(1, int(box_height // (size * line_height)))
    truncated = False
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        lines[-1] = lines[-1].rstrip(" .") + "…"
        height = len(lines) * size * line_height
        truncated = True
    return font, lines, height, truncated


def _draw_lines(draw: ImageDraw.ImageDraw, lines: Sequence[str], x: float, y: float,
                font, size: int, line_height: float, fill: str) -> float:
    cursor = y
    for line in lines:
        if line:
            draw.text((x, cursor), line, font=font, fill=fill)
        cursor += size * line_height
    return cursor


def _cover(image: Image.Image, width: int, height: int) -> Image.Image:
    """Fill the frame, cropping the overflow, never stretching."""
    source = image.convert("RGB")
    scale = max(width / source.width, height / source.height)
    new_size = (max(1, round(source.width * scale)), max(1, round(source.height * scale)))
    resized = source.resize(new_size, Image.LANCZOS)
    left = (resized.width - width) // 2
    top = (resized.height - height) // 2
    return resized.crop((left, top, left + width, top + height))


def _scrim(width: int, height: int) -> Image.Image:
    """Light at the top, heavy at the bottom where the text sits."""
    stops = [(0.0, 90), (0.42, 140), (0.68, 224), (1.0, 247)]
    mask = Image.new("L", (1, height))
    pixels = mask.load()
    for y in range(height):
        position = y / max(1, height - 1)
        for index in range(len(stops) - 1):
            start_pos, start_val = stops[index]
            end_pos, end_val = stops[index + 1]
            if start_pos <= position <= end_pos:
                span = end_pos - start_pos or 1
                ratio = (position - start_pos) / span
                pixels[0, y] = int(start_val + (end_val - start_val) * ratio)
                break
    layer = Image.new("RGBA", (width, height), (5, 5, 10, 255))
    layer.putalpha(mask.resize((width, height)))
    return layer


def _font_size(font) -> int:
    return getattr(font, "size", 20)


def render(text: PosterText, photo: Image.Image | Path | str | None = None,
           accent: str = ACCENT) -> Image.Image:
    """Compose the poster and return it as a Pillow image."""
    canvas = Image.new("RGB", (WIDTH, HEIGHT), "#0b0b0f")

    source: Image.Image | None = None
    if isinstance(photo, (str, Path)):
        with Image.open(photo) as opened:
            source = opened.copy()
    elif isinstance(photo, Image.Image):
        source = photo

    if source is not None:
        canvas.paste(_cover(source, WIDTH, HEIGHT), (0, 0))
        canvas = Image.alpha_composite(
            canvas.convert("RGBA"), _scrim(WIDTH, HEIGHT)
        ).convert("RGB")
    else:
        backdrop = Image.new("RGB", (WIDTH, HEIGHT), "#111827")
        gradient = Image.linear_gradient("L").resize((WIDTH, HEIGHT))
        canvas = Image.composite(Image.new("RGB", (WIDTH, HEIGHT), "#0b0b0f"),
                                 backdrop, gradient)

    draw = ImageDraw.Draw(canvas)
    caption = strip_emoji(text.caption or "")
    footer = strip_emoji((text.footer or "").replace(DIVIDER, "").strip())
    badge = strip_emoji(text.badge or "").upper()

    # Badge pill, top left.
    if badge:
        badge_font = load_font(30, "bold")
        pill_height = 64
        pill_width = text_width(draw, badge, badge_font) + 64
        draw.rounded_rectangle(
            (PAD, PAD, PAD + pill_width, PAD + pill_height),
            radius=pill_height // 2, fill=accent,
        )
        draw.text((PAD + 32, PAD + pill_height / 2), badge,
                  font=badge_font, fill=ACCENT_INK, anchor="lm")

    # Footer first, so the caption knows how much room is left.
    footer_bottom = HEIGHT - PAD
    footer_top = footer_bottom
    if footer:
        font, lines, height, _ = fit_font(
            draw, footer, (WIDTH - PAD * 2, HEIGHT * 0.26),
            max_size=30, min_size=18, weight="regular", line_height=1.4,
        )
        footer_top = footer_bottom - height
        _draw_lines(draw, lines, PAD, footer_top, font, _font_size(font), 1.4, "#e6e6ea")
        draw.line((PAD, footer_top - 34, PAD + 120, footer_top - 34), fill=accent, width=4)

    # Caption, growing upward from just above the footer.
    if caption:
        available = (WIDTH - PAD * 2, max(120, footer_top - PAD * 2 - 150))
        font, lines, height, _ = fit_font(
            draw, caption, available, max_size=52, min_size=22,
            weight="bold", line_height=1.35,
        )
        start = (footer_top - 70 if footer else footer_bottom) - height
        _draw_lines(draw, lines, PAD, start, font, _font_size(font), 1.35, "#ffffff")

    return canvas


def save(path: str | Path, text: PosterText, photo=None, accent: str = ACCENT) -> Path:
    target = Path(path)
    render(text, photo, accent).save(target, "PNG")
    return target


if __name__ == "__main__":  # pragma: no cover - manual smoke check
    out = save(
        sys.argv[1] if len(sys.argv) > 1 else "poster-preview.png",
        PosterText(
            badge="CLIENT FEEDBACK",
            caption="Salamat kay Ate Jen sa ganda ng feedback sa Netflix premium slot namin!",
            footer="For inquiries, message lang po:\nFB: fb.com/semgarcia\n0912 345 6789",
        ),
    )
    print(f"wrote {out}")
