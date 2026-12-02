"""Draw assets/genhup.ico, the icon for the Windows build.

Run it only when the look should change:

    python tools/make_icon.py
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "assets" / "genhup.ico"

SIZE = 512
BG = (11, 11, 15, 255)
ACCENT = (34, 197, 94, 255)
INK = (6, 18, 10, 255)
SIZES = [(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]


def draw_icon() -> Image.Image:
    image = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    # dark rounded tile
    draw.rounded_rectangle((0, 0, SIZE - 1, SIZE - 1), radius=SIZE // 5, fill=BG)

    # a megaphone: cone, body, and the sound lines coming out of it
    cone = [
        (SIZE * 0.17, SIZE * 0.42),
        (SIZE * 0.46, SIZE * 0.27),
        (SIZE * 0.46, SIZE * 0.70),
        (SIZE * 0.17, SIZE * 0.56),
    ]
    draw.polygon(cone, fill=ACCENT)
    draw.rounded_rectangle(
        (SIZE * 0.44, SIZE * 0.25, SIZE * 0.56, SIZE * 0.72),
        radius=SIZE * 0.06, fill=ACCENT,
    )
    # handle
    draw.rounded_rectangle(
        (SIZE * 0.22, SIZE * 0.56, SIZE * 0.30, SIZE * 0.80),
        radius=SIZE * 0.035, fill=ACCENT,
    )
    # three arcs of sound
    for index, radius in enumerate((0.10, 0.17, 0.24)):
        box = (
            SIZE * (0.60 - radius * 0.1), SIZE * (0.49 - radius),
            SIZE * (0.60 + radius * 1.6), SIZE * (0.49 + radius),
        )
        draw.arc(box, start=-58, end=58,
                 fill=ACCENT if index == 0 else (34, 197, 94, 210 - index * 55),
                 width=int(SIZE * 0.035))

    return image


def main() -> int:
    icon = draw_icon()
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    icon.save(TARGET, format="ICO", sizes=SIZES)
    print(f"wrote {TARGET.relative_to(ROOT)} ({TARGET.stat().st_size} bytes)")
    # a PNG next to it, handy for the README and any future packaging
    icon.resize((256, 256), Image.LANCZOS).save(ROOT / "assets" / "genhup.png")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
