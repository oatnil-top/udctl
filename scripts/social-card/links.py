#!/usr/bin/env python3
"""Add links to the board: board.<lang>.png -> board-links.<lang>.png.

The demo's data links three agents in one line and gives each thread one session. For the
social card the board gets more, all of it from agents already there. These are the parts
of the card that are drawn rather than a plain screenshot:

1. The agent graph has branches: designer and release join in. Positions and paths are what
   the layout gives for these links (static/demo/sessions.js layoutAgentGraph; the product's
   agent-graph.ts at v0.212.0 gives the same numbers):
       Alfred > dev, Alfred > designer, designer > dev, dev > tester, dev > release
   Alfred, dev, tester and their lines keep the screenshot's pixels. The "No exchanges" row
   goes (nobody is left in it) and the list under it moves up.
2. Two sessions on one thread: Alfred's session is also on the thread dev answers in,
   "Export button hidden on small screens". Its line looks the same as dev's (dashed green),
   and Alfred's avatar stands beside dev's in that row. The demo has no such line yet.

    python3 scripts/social-card/links.py     (then social-card.py --write)
"""
import colorsys
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

DATA = Path(__file__).resolve().parent
Z = 1.25  # the board's zoom in the screenshot
OX, OY = 32.5, 18.75  # the board's top left in the screenshot
SS = 8  # drawn this many times larger, then scaled down
BG, INK, MUTED = (18, 20, 24), (236, 238, 242), (160, 166, 177)
LINE, GREEN = (96, 165, 250), (16, 185, 129)
R, GAP = 17, 4
ALFRED, DESIGNER, RELEASE = (177, 57), (284, 164), (70, 164)
# ends of each line, the control point of the curved one, and the arrow's tip and direction
STRAIGHT = [((265, 164), (199, 164)), ((158, 164), (92, 164))]
CURVE = ((195.6, 61.1), (264.7, 76.3), (279.3, 142.5))
# Alfred's block to dev's thread row (overview-layout.ts edgePath), and the card's left edge it goes under
SUB, CARD_X = ((620, 98), (688, 98), (688, 189), (756, 189)), 744
AVATAR = {"en": 1198, "zh-Hans": 1213}  # centre of the thread rows' avatars in the screenshot
PHASE = {"en": -3, "zh-Hans": 4}  # where the moving dashes of Alfred's other line start
ROW_1, ROW_2 = 158, 256  # their y: Alfred's own thread, dev's thread
OLD_REST, NEW_REST = 403, 320  # top of the "No session now" list, before and after


def px(v, o):
    return v * Z + o


def hsl(h, s, l):
    return tuple(round(c * 255) for c in colorsys.hls_to_rgb(h / 360, l / 100, s / 100))


def mix(a, b, t):
    return tuple(round(x * t + y * (1 - t)) for x, y in zip(a, b))


def font(weight, size):
    return ImageFont.truetype(str(DATA / f"inter-latin-{weight}-normal.ttf"), size * Z * SS)


def lines(im):
    layer = Image.new("L", (im.width * SS, 420 * SS))
    d = ImageDraw.Draw(layer)
    to = lambda p: (px(p[0], OX) * SS, px(p[1], OY) * SS)
    w = round(1.7 * Z * SS)

    def arrow(end, dx, dy):
        n = math.hypot(dx, dy)
        ux, uy = dx / n, dy / n
        tx, ty = end[0] + 3 * ux, end[1] + 3 * uy
        bx, by = tx - 12 * ux, ty - 12 * uy
        d.polygon([to((tx, ty)), to((bx - 6 * uy, by + 6 * ux)), to((bx + 6 * uy, by - 6 * ux))], fill=217)

    for a, b in STRAIGHT:
        d.line([to(a), to(b)], fill=217, width=w)
        arrow(b, b[0] - a[0], b[1] - a[1])
    a, k, b = CURVE
    pts = [tuple((1 - t) ** 2 * a[i] + 2 * (1 - t) * t * k[i] + t * t * b[i] for i in (0, 1)) for t in (n / 80 for n in range(81))]
    d.line([to(p) for p in pts], fill=217, width=w, joint="curve")
    arrow(b, b[0] - k[0], b[1] - k[1])
    small = layer.resize((im.width, 420), Image.LANCZOS)
    im.paste(Image.new("RGB", small.size, LINE), (0, 0), small)


def green_ring(im):
    """Alfred's own dashed ring, copied; where the line below it shows through a gap, background."""
    fx, fy = round(px(ALFRED[0], OX)), round(px(ALFRED[1], OY))
    ring = im.crop((fx - 27, fy - 27, fx + 27, fy + 27))
    ring.putdata([BG if b > g + 8 else (r, g, b) for r, g, b in ring.getdata()])
    return ring


def node(im, at, letter, name, hue, ring=None):
    """One graph avatar: working with `ring` (the dashed green one), idle without."""
    cx, cy = px(at[0], OX), px(at[1], OY)
    half = 60
    x0, y0 = round(cx) - half, round(cy) - half
    tile = im.crop((x0, y0, x0 + 2 * half, y0 + 2 * half)).resize((2 * half * SS,) * 2, Image.NEAREST)
    d = ImageDraw.Draw(tile)
    mx, my = (cx - x0) * SS, (cy - y0) * SS
    disc = lambda r, **k: d.ellipse((mx - r * Z * SS, my - r * Z * SS, mx + r * Z * SS, my + r * Z * SS), **k)
    disc(R + GAP, fill=BG)
    if not ring:
        disc(R + GAP, outline=mix(MUTED, BG, 0.4), width=round(2 * Z * SS))
    disc(R, fill=hsl(hue, 70, 88))
    f = font(600, 13)
    d.text((mx, my + f.getbbox("H", anchor="ls")[1] / -2), letter, font=f, fill=hsl(hue, 60, 26), anchor="ms")
    f = font(600 if ring else 400, 11)
    w = d.textlength(name, font=f)
    top = my + (R + 6) * Z * SS
    d.rectangle((mx - w / 2, top, mx + w / 2, top + 14 * Z * SS), fill=BG)
    d.text((mx, top + 11 * Z * SS), name, font=f, fill=INK if ring else MUTED, anchor="ms")
    im.paste(tile.resize((2 * half,) * 2, Image.LANCZOS), (x0, y0))
    if ring:
        r = 27
        mask = Image.new("L", (2 * r * SS,) * 2)
        m = ImageDraw.Draw(mask)
        for edge, fill in ((26.6, 255), (22, 0)):
            m.ellipse(((r - edge) * SS, (r - edge) * SS, (r + edge) * SS, (r + edge) * SS), fill=fill)
        im.paste(ring, (round(cx) - r, round(cy) - r), mask.resize((2 * r,) * 2, Image.LANCZOS))


def subscription(im, lang):
    """Alfred on dev's thread: the line, and Alfred's avatar in the row."""
    layer = Image.new("L", (im.width * SS, 300 * SS))
    d = ImageDraw.Draw(layer)
    at = lambda t: tuple(sum(w * p[i] for w, p in zip(((1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3), SUB)) for i in (0, 1))
    pts = [at(n / 4000) for n in range(4001)]
    run, dash = 0, []
    for p, q in zip(pts, pts[1:]):
        run += math.dist(p, q)
        if (run - PHASE[lang]) % 12 < 5:  # demo.css: stroke-dasharray 5 7
            dash.append((px(q[0], OX) * SS, px(q[1], OY) * SS))
        elif dash:
            d.line(dash, fill=255, width=round(1.5 * Z * SS))
            dash = []
    d.rectangle((round(px(CARD_X, OX)) * SS, 0, layer.width, layer.height), fill=0)  # under the card
    mask = layer.resize((im.width, 300), Image.LANCZOS)
    im.paste(Image.new("RGB", mask.size, GREEN), (0, 0), mask)

    def disc(radius):
        m = Image.new("L", (30 * SS,) * 2)
        ImageDraw.Draw(m).ellipse([(15.5 - radius) * SS] * 2 + [(15.5 + radius) * SS] * 2, fill=255)
        return m.resize((30, 30), Image.LANCZOS)

    x = AVATAR[lang]
    at = lambda cx, cy: (cx - 15, cy - 15, cx + 15, cy + 15)
    alfred, dev = im.crop(at(x, ROW_1)), im.crop(at(x, ROW_2))
    if lang == "en":  # the row's name gives up the avatar's width: "hidden o…" -> "hidden…"
        dots = im.crop((1161, ROW_2 - 10, 1178, ROW_2 + 12))
        im.paste(BG, (1148, ROW_2 - 10, 1178, ROW_2 + 12))
        im.paste(dots, (1148, ROW_2 - 10))
    for face, cx in ((alfred, x - 15), (dev, x)):  # 16 wide each, 4 of it overlapping, a ring of background
        im.paste(BG, at(cx, ROW_2), disc(11.25))
        im.paste(face, at(cx, ROW_2), disc(10))


if __name__ == "__main__":
    for lang in ("en", "zh-Hans"):
        im = Image.open(DATA / f"board.{lang}.png").convert("RGB")
        x1 = round(px(24 + 306, OX))
        top_old, top_new = round(px(OLD_REST, OY)), round(px(NEW_REST, OY))
        rest = im.crop((0, top_old - 2, x1, top_old + 125))
        im.paste(BG, (0, round(px(312, OY)), x1, 800))
        im.paste(rest, (0, top_new - 2))
        ring = green_ring(im)
        lines(im)
        node(im, DESIGNER, "D", "designer", 265, ring)
        node(im, RELEASE, "R", "release", 28)
        subscription(im, lang)
        im.save(DATA / f"board-links.{lang}.png", optimize=True)
