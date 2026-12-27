#!/usr/bin/env python3
"""Build the social cards static/img/social-card.png and
static/img/social-card.zh-Hans.png (1200x630, the site's og:image).

Each card is one line of words over a screenshot of the homepage demo's
sessions overview (static/demo, sample data), in the card's language, with a few
more links drawn in (scripts/social-card/links.py says which). The screenshots
are committed beside this script's data:
    scripts/social-card/board.en.png       /demo/app.html?lang=en&theme=dark
    scripts/social-card/board.zh-Hans.png  /demo/app.html?lang=zh&theme=dark
To take them again: a 1380x860 window at device pixel ratio 1, the board's
fullscreen button, then + once (125%), and a PNG of the window. Then run
scripts/social-card/links.py, which writes board-links.*.png. If the board
moves on the page, CROP below and the numbers in links.py have to follow it.

Words come from the branding card 38c286b2 section 1 (the one source of the
positioning sentence). Change the words there first, then here.

X prints the page title over the bottom left of the picture (about x 25-650,
y 545-605), so nothing that has to be read may sit there; the board fades out
towards that edge.

Usage (needs Pillow)
    python3 scripts/social-card.py --write
        Overwrite the two files in static/img. After changing a picture, raise
        the ?v= number in docusaurus.config.ts and src/pages/index.tsx, so sites
        that keep a copy per address fetch the new one.
    python3 scripts/social-card.py --verify
        Exit 0 only if both files match what this script draws, pixel for pixel.
The Chinese line needs a CJK font: --cjk-font, default Hiragino Sans GB on macOS.
The committed zh card was drawn with Noto Sans SC Regular, so --verify matches
only with that font.
"""
import argparse
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "scripts" / "social-card"
OUT = ROOT / "static" / "img"
SIZE = (1200, 630)
BG = (18, 20, 24)  # the demo's dark --bg
INK = (236, 238, 242)  # --ink
MUTED = (184, 190, 201)
MARGIN = 38
HEAD = 122  # the band above the board
CROP_X = (72, 1320)  # the board's left label to its right card edge, in the screenshot
CROP_Y = 24  # just above the column names
FADE = (500, 640)  # the board fades to BG between these rows
JOST_500 = DATA / "jost-latin-500-normal.ttf"
JOST_400 = DATA / "jost-latin-400-normal.ttf"
CJK_DEFAULT = "/System/Library/Fonts/Hiragino Sans GB.ttc"

CARDS = {
    "social-card.png": ("board-links.en.png", "A private workspace for people and AI agents.", 41, 0),
    "social-card.zh-Hans.png": ("board-links.zh-Hans.png", "人与 AI agent 共用的私密工作空间。", 36, -1),
}


def mark(size):
    """The app's mark (static/img/favicon.svg's shapes), light on dark, drawn 8x and scaled down."""
    k = size * 8 / 64
    im = Image.new("RGBA", (size * 8, size * 8))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, 64 * k - 1, 64 * k - 1), 16 * k, fill=INK)
    d.arc((16 * k, 24 * k, 48 * k, 56 * k), 0, 180, fill=BG, width=round(8 * k))
    for x in (20, 44):
        d.rectangle(((x - 4) * k, 20 * k, (x + 4) * k, 40 * k), fill=BG)
        d.ellipse(((x - 4) * k, 16 * k, (x + 4) * k, 24 * k), fill=BG)
    d.ellipse((28 * k, 30 * k, 36 * k, 38 * k), fill=BG)
    return im.resize((size, size), Image.LANCZOS)


def draw(name, cjk_font):
    board, words, px, dy = CARDS[name]
    im = Image.new("RGB", SIZE, BG)
    shot = Image.open(DATA / board).convert("RGB")
    z = (SIZE[0] - 2 * MARGIN) / (CROP_X[1] - CROP_X[0])
    x0, h = CROP_X[0] - MARGIN / z, (SIZE[1] - HEAD) / z
    im.paste(shot.resize((SIZE[0], SIZE[1] - HEAD), Image.LANCZOS, (x0, CROP_Y, x0 + SIZE[0] / z, CROP_Y + h)), (0, HEAD))
    fade = Image.new("L", (1, SIZE[1]))
    for y in range(SIZE[1]):
        fade.putpixel((0, y), round(255 * min(1, max(0, (y - FADE[0]) / (FADE[1] - FADE[0])))))
    im.paste(Image.new("RGB", SIZE, BG), (0, 0), fade.resize(SIZE))
    d = ImageDraw.Draw(im)
    m = mark(60)
    im.paste(m, (MARGIN, 34), m)
    base = 84  # one baseline for the name and the sentence
    f = ImageFont.truetype(str(JOST_500), 66)
    x = MARGIN + 60 + 18
    d.text((x, base), "udctl", font=f, fill=INK, anchor="ls")
    x += d.textlength("udctl", font=f) + 34
    path = str(JOST_400) if words.isascii() else cjk_font
    d.text((x, base + dy), words, font=ImageFont.truetype(path, px), fill=MUTED, anchor="ls")
    return im


def main():
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--verify", action="store_true")
    g.add_argument("--write", action="store_true")
    ap.add_argument("--cjk-font", default=CJK_DEFAULT)
    args = ap.parse_args()
    ok = True
    for name in CARDS:
        im, target = draw(name, args.cjk_font), OUT / name
        if args.write:
            im.save(target, optimize=True)
            print(f"{name}: written, {target.stat().st_size // 1024} KB")
            continue
        cur = Image.open(target).convert("RGB")
        same = cur.size == im.size and cur.tobytes() == im.tobytes()
        ok &= same
        print(f"{name}: {'identical' if same else 'DIFFERENT'}")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
