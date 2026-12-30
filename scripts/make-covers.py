#!/usr/bin/env python3
"""Proper minimal covers for Saki's 2026 compilation books.
Style (Saki): small title lang sa taas, DATE ang main/big, NO picture,
A Jsign small. Christmas book untouched (his own cover).
Output: public/books/<id>/cover.jpg + back.jpg (1200x1800), copied to
book-viewer/public/books/<id>/ so the viewer cover matches the shelf.
"""
import os, shutil
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.path.join(os.path.dirname(__file__), "..")
PUB = os.path.join(ROOT, "public", "books")
VIEWER = os.path.join(ROOT, "book-viewer", "public", "books")
W, H = 1200, 1800
CREAM = (243, 238, 228)
INK = (43, 38, 32)
MUTED = (122, 112, 98)

SERIF = "/usr/share/fonts/truetype/noto/NotoSerifDisplay-SemiBold.ttf"
SERIF_MED = "/usr/share/fonts/truetype/noto/NotoSerifDisplay-Medium.ttf"
SANS = "/usr/share/fonts/truetype/noto/NotoSans-Medium.ttf"
SANS_R = "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"

# id, small title, big date line, date subline, hero page, hero half (top/bottom), accent
BOOKS = [
    ("dagat-na-una", "DAGAT NA UNA", "5", "JULY · 2026", "mid", "top", (20, 88, 107)),
    ("spiderman", "SPIDERMAN", "2", "AUGUST · 2026", "page_001.jpg", "bottom", (160, 40, 50)),
    ("oct-17", "OCT 17", "17", "OCTOBER · 2026", "mid", "top", (150, 100, 50)),
    ("dagat-oct-25", "DAGAT", "25", "OCTOBER · 2026", "page_001.jpg", "top", (27, 106, 122)),
    ("nov-13-2026", "NOV 13", "13", "NOVEMBER · 2026", "mid", "top", (120, 90, 60)),
    ("nov-28-eco-park", "ECO PARK", "28", "NOVEMBER · 2026", "mid", "top", (50, 110, 70)),
    ("nov-29-lighting-sa-plaza", "LIGHTING SA PLAZA", "29", "NOVEMBER · 2026", "mid", "top", (180, 140, 60)),
    ("dec-4-2026-dagat", "DAGAT", "4", "DECEMBER · 2026", "mid", "top", (15, 76, 92)),
    ("dec-7-luelco", "LUELCO", "7", "DECEMBER · 2026", "page_001.jpg", "bottom", (90, 70, 120)),
    ("dec-19-baguio", "BAGUIO", "19", "DECEMBER · 2026", "mid", "top", (46, 90, 70)),
    ("dec-20-iphone-shots", "IPHONE SHOTS", "20", "DECEMBER · 2026", "mid", "top", (60, 60, 70)),
]


def font(path, size):
    return ImageFont.truetype(path, size)


def tracked(draw, text, cx, y, fnt, fill, tracking=0):
    widths = [draw.textlength(c, font=fnt) for c in text]
    total = sum(widths) + tracking * (len(text) - 1)
    x = cx - total / 2
    for c, w in zip(text, widths):
        draw.text((x, y), c, font=fnt, fill=fill)
        x += w + tracking
    return total


def hero_crop(book_id, page, half):
    d = os.path.join(PUB, book_id)
    if page == "mid":
        pages = sorted(f for f in os.listdir(d) if f.startswith("page_"))
        page = pages[len(pages) // 2]
    im = Image.open(os.path.join(d, page)).convert("RGB")
    # photo bbox = non-cream pixels in the chosen half
    small = im.resize((300, 450))
    px = small.load()
    ys = range(0, 225) if half == "top" else range(225, 450)
    pts = [(x, y) for y in ys for x in range(300)
           if sum(abs(px[x, y][i] - CREAM[i]) for i in range(3)) > 60]
    if not pts:
        return im.crop((150, 150, 1050, 800))
    x0 = min(p[0] for p in pts) * 4; x1 = max(p[0] for p in pts) * 4
    y0 = min(p[1] for p in pts) * 4; y1 = max(p[1] for p in pts) * 4
    pad = 6
    return im.crop((max(0, x0 - pad), max(0, y0 - pad),
                    min(im.width, x1 + pad), min(im.height, y1 + pad)))


def make_cover(book):
    bid, title, big, sub, page, half, accent = book
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    # thin frame
    d.rectangle([44, 44, W - 45, H - 45], outline=(196, 186, 166), width=3)
    # small title top
    tracked(d, title, W / 2, 108, font(SANS, 44), INK, tracking=14)
    d.line([(W / 2 - 60, 196), (W / 2 + 60, 196)], fill=accent, width=5)
    # NO picture (Saki): minimal cream, BIG date centered
    size = 620 if len(big) <= 2 else 460
    f = font(SERIF, size)
    tw = d.textlength(big, font=f)
    y = (H - size) // 2 - 90
    d.text(((W - tw) / 2, y), big, font=f, fill=INK)
    tracked(d, sub, W / 2, y + size + 60, font(SANS, 52), accent, tracking=18)
    d.line([(W / 2 - 60, y + size + 190), (W / 2 + 60, y + size + 190)], fill=accent, width=5)
    # A Jsign small bottom
    tracked(d, "A JSIGN", W / 2, H - 128, font(SANS_R, 34), MUTED, tracking=10)
    return img


def make_back(book):
    bid, title, big, sub, page, half, accent = book
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    d.rectangle([44, 44, W - 45, H - 45], outline=(196, 186, 166), width=3)
    tracked(d, title, W / 2, 700, font(SANS, 44), INK, tracking=14)
    d.line([(W / 2 - 60, 788), (W / 2 + 60, 788)], fill=accent, width=5)
    f = font(SERIF_MED, 190)
    tw = d.textlength(big, font=f)
    d.text(((W - tw) / 2, 830), big, font=f, fill=INK)
    tracked(d, sub, W / 2, 1060, font(SANS, 40), accent, tracking=14)
    tracked(d, "A JSIGN", W / 2, H - 128, font(SANS_R, 34), MUTED, tracking=10)
    return img


for book in BOOKS:
    bid = book[0]
    for name, img in (("cover.jpg", make_cover(book)), ("back.jpg", make_back(book))):
        img.save(os.path.join(PUB, bid, name), quality=90)
        os.makedirs(os.path.join(VIEWER, bid), exist_ok=True)
        shutil.copy(os.path.join(PUB, bid, name), os.path.join(VIEWER, bid, name))
    print(bid, "cover+back ok")
