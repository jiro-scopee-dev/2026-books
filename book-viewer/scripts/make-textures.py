#!/usr/bin/env python3
"""Generate page textures for the Merry Christmas Card book from Saki's photos.
Output: public/textures/*.jpg (1024x1368, separate asset files, no base64)."""
import glob, math, os, random, textwrap
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTOS = os.path.expanduser("~/workspace/digital-christmas-card/photos")
OUT = os.path.join(ROOT, "public", "textures")
os.makedirs(OUT, exist_ok=True)
W, H = 1024, 1368
random.seed(1225)

SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SANS_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SERIF_I = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
def font(p, s):
    try: return ImageFont.truetype(p, s)
    except Exception: return ImageFont.load_default()

photo_files = sorted(glob.glob(os.path.join(PHOTOS, "*.jpg")))
assert len(photo_files) == 48, len(photo_files)
def photo(n):  # 1-based
    return Image.open(photo_files[n - 1]).convert("RGB")

def bg(top=(74, 52, 44), mid=(150, 92, 74), bot=(96, 54, 52)):
    im = Image.new("RGB", (W, H))
    px = im.load()
    for y in range(H):
        t = y / H
        c = tuple(int((top[i] + (mid[i]-top[i]) * (t*2)) if t < .5 else (mid[i] + (bot[i]-mid[i]) * ((t-.5)*2))) for i in range(3))
        for x in range(0, W, 4):
            for dx in range(4): px[min(x+dx, W-1), y] = c
    d = ImageDraw.Draw(im, "RGBA")
    for _ in range(260):  # painted blotches
        x, y, r = random.uniform(0, W), random.uniform(0, H), random.uniform(30, 170)
        col = random.choice([(60,44,40),(170,105,80),(120,70,58),(80,74,52)])
        d.ellipse([x-r, y-r*.6, x+r, y+r*.6], fill=col + (26,))
    for _ in range(220):  # snow specks
        x, y = random.uniform(0, W), random.uniform(0, H)
        d.ellipse([x, y, x+3, y+3], fill=(255, 244, 230, 130))
    return im.filter(ImageFilter.GaussianBlur(1.2))

def watermark(im):
    d = ImageDraw.Draw(im, "RGBA")
    f = font(SERIF_I, 40)
    t = "A Jsign"
    tw = d.textlength(t, font=f)
    d.text((W - tw - 34, H - 66), t, font=f, fill=(255, 238, 220, 190))
    return im

def polaroid(base, img, cx, cy, w, angle, label):
    h = int(w * 1.18)
    card = Image.new("RGBA", (w + 28, h + 28), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    d.rounded_rectangle([4, 4, w + 24, h + 24], 10, fill=(250, 247, 240, 255))
    ph = img.copy(); ph.thumbnail((w, w))
    # center-crop square
    s = min(ph.size); ph = ph.crop(((ph.width-s)//2, (ph.height-s)//2, (ph.width+s)//2, (ph.height+s)//2)).resize((w, w))
    card.paste(ph, (14, 14))
    f = font(SERIF_I, max(24, w // 11))
    tw = d.textlength(label, font=f)
    d.text(((w + 28 - tw) / 2, 14 + w + 8), label, font=f, fill=(70, 48, 40, 255))
    card = card.rotate(angle, expand=True, resample=Image.BICUBIC)
    shadow = Image.new("RGBA", card.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([8, 10, card.width-8, card.height-6], 12, fill=(30, 16, 14, 110))
    shadow = shadow.filter(ImageFilter.GaussianBlur(8))
    base.alpha_composite(shadow, (int(cx - card.width/2), int(cy - card.height/2 + 8)))
    base.alpha_composite(card, (int(cx - card.width/2), int(cy - card.height/2)))

def note(base, text, cx, cy, w, angle=0, size=34):
    f = font(SERIF_I, size)
    lines = []
    for part in text.split("\n"):
        lines += textwrap.wrap(part, width=max(10, int(w / (size * .52)))) or [""]
    h = int(len(lines) * size * 1.32 + 44)
    card = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    d.rounded_rectangle([2, 2, w-2, h-2], 6, fill=(203, 170, 128, 255), outline=(150, 118, 82, 255), width=2)
    d.ellipse([14, 12, 26, 24], fill=(90, 60, 44, 255))
    y = 24
    for ln in lines:
        tw = d.textlength(ln, font=f)
        d.text(((w - tw) / 2, y), ln, font=f, fill=(66, 44, 34, 255))
        y += size * 1.32
    card = card.rotate(angle, expand=True, resample=Image.BICUBIC)
    base.alpha_composite(card, (int(cx - card.width/2), int(cy - card.height/2)))
    return h

def title(base, text, y, size=64, fill=(255, 240, 224)):
    d = ImageDraw.Draw(base)
    f = font(SERIF_I, size); tw = d.textlength(text, font=f)
    d.text(((W - tw) / 2, y), text, font=f, fill=fill)

def save(im, name):
    watermark(im.convert("RGBA"))
    im.convert("RGB").save(os.path.join(OUT, name + ".jpg"), quality=87)
    print(name)

# ---------- COVER ----------
im = bg((52, 56, 44), (154, 96, 76), (104, 52, 58)).convert("RGBA")
d = ImageDraw.Draw(im, "RGBA")
# pine top-left + baubles
for i in range(46):
    x, y = random.uniform(-40, 430), random.uniform(-30, 210)
    d.line([x, y, x + random.uniform(50, 150), y + random.uniform(24, 80)], fill=(34, 74, 46, 255), width=7)
for (x, y, r, c) in [(150,330,44,(196,52,66)),(250,290,40,(222,184,96)),(350,350,42,(222,184,96)),(300,450,44,(196,52,66)),(440,270,42,(196,52,66))]:
    d.line([x, 90, x, y-r], fill=(240,220,190,200), width=3)
    d.ellipse([x-r, y-r, x+r, y+r], fill=c+(255,), outline=(120,70,40,255), width=3)
    d.ellipse([x-r*.45, y-r*.55, x-r*.1, y-r*.2], fill=(255,255,255,150))
# snowman left
d.ellipse([18, 560, 238, 780], fill=(248,244,236,255))
d.ellipse([48, 452, 218, 622], fill=(252,248,240,255))
d.rectangle([58, 356, 208, 470], fill=(156,44,52,255)); d.rectangle([30, 452, 236, 482], fill=(140,38,46,255))
d.rectangle([58, 424, 208, 452], fill=(222,184,96,255))
d.ellipse([96, 516, 112, 532], fill=(40,30,30,255)); d.ellipse([158, 516, 174, 532], fill=(40,30,30,255))
d.polygon([(132,540),(188,552),(132,562)], fill=(232,122,44,255))
d.arc([96, 536, 176, 596], 15, 165, fill=(90,58,44,255), width=5)
d.rectangle([52, 606, 222, 656], fill=(96,116,72,255)); d.rectangle([168, 650, 226, 780], fill=(96,116,72,255))
# sleigh + reindeer silhouettes
def deer(cx, cy, s=1.0):
    d.ellipse([cx-52*s, cy-20*s, cx+52*s, cy+22*s], fill=(22,18,20,255))
    d.line([cx+38*s, cy-12*s, cx+74*s, cy-58*s], fill=(22,18,20,255), width=int(15*s))
    d.ellipse([cx+58*s, cy-78*s, cx+104*s, cy-46*s], fill=(22,18,20,255))
    for a in (-0.7, -0.25, 0.25):
        d.line([cx+74*s, cy-72*s, cx+(74+44*math.sin(a+1))*s, cy-(72+52*math.cos(a))*s], fill=(22,18,20,255), width=int(6*s))
    for (lx, ly) in [(-38,44),(-16,50),(30,46),(48,34)]:
        d.line([cx+lx*s, cy+16*s, cx+(lx-14)*s, cy+(16+ly)*s], fill=(22,18,20,255), width=int(10*s))
for i, (x, y) in enumerate([(520,640),(650,600),(770,552),(880,500)]):
    deer(x, y, .92)
    d.line([x-60, y+8, 430, 712], fill=(22,18,20,220), width=3)
d.polygon([(330,730),(470,730),(440,776),(356,776)], fill=(22,18,20,255))
d.arc([330,724,486,806], 0, 180, fill=(22,18,20,255), width=8)
d.ellipse([392,646,452,724], fill=(22,18,20,255)); d.ellipse([404,612,446,656], fill=(22,18,20,255))
f = font(SERIF_I, 62); d.text((560, 716), "HI BABI!!", font=f, fill=(44,28,26,255))
# garland band + bells
for x in range(-20, W+20, 26):
    y = 852 + int(16*math.sin(x/130))
    d.ellipse([x, y-34, x+64, y+38], fill=(36,86,50,255))
    if x % 104 == 0: d.text((x+16, y-16), "*", font=font(SANS, 40), fill=(244,196,84,255))
for bx in (486, 560):
    d.polygon([(bx,884),(bx+72,884),(bx+88,968),(bx-16,968)], fill=(232,190,92,255), outline=(160,116,40,255))
    d.ellipse([bx+22, 952, bx+50, 980], fill=(140,96,36,255))
d.polygon([(522,884),(558,846),(594,884),(558,906)], fill=(186,44,58,255))
# MERRY CHRISTMAS
for i, (word, y, size) in enumerate([("MERRY", 1004, 196), ("CHRISTMAS", 1186, 168)]):
    f = font(SANS, size)
    while d.textlength(word, font=f) > W-56 and size > 60:
        size -= 6; f = font(SANS, size)
    tw = d.textlength(word, font=f)
    d.text(((W-tw)/2+5, y+6), word, font=f, fill=(96,26,52,255))
    d.text(((W-tw)/2, y), word, font=f, fill=(238,84,150,255))
# santa hat on M + holly
d.polygon([(96,1030),(196,958),(214,1052)], fill=(206,48,60,255))
d.ellipse([76,1018,226,1066], fill=(252,248,244,255)); d.ellipse([66,1060,128,1122], fill=(252,248,244,255))
for (x,y) in [(902,1030),(950,1072),(906,1112)]:
    d.ellipse([x-40,y-20,x+40,y+20], fill=(42,104,58,255))
for (x,y) in [(922,1064),(950,1092),(916,1104),(944,1044)]:
    d.ellipse([x-15,y-15,x+15,y+15], fill=(216,84,104,255))
save(im, "cover")

# ---------- INSIDE LEFT ----------
im = bg().convert("RGBA"); title(im, "merry christmas", 44, 58)
polaroid(im, photo(6), 258, 330, 330, -5, "Wander.")
polaroid(im, photo(3), 742, 330, 330, 4, "Open Sky")
note(im, "You made ordinary days feel unreplaceable", 512, 650, 760, -1, 40)
polaroid(im, photo(19), 258, 940, 320, 3, "Us.")
polaroid(im, photo(20), 742, 940, 320, -4, "Bloom.")
note(im, "I become gentler because you loved me", 512, 1216, 720, 1, 38)
save(im, "inside-left")
# second left face (Spidey/Mirror + timeline) is gallery-adjacent sheet below

# ---------- TREE ----------
im = bg().convert("RGBA"); title(im, "merry christmas", 40, 60)
d = ImageDraw.Draw(im, "RGBA")
cx, top = 512, 210
tiers = [(150,120),(230,130),(315,140),(400,150),(480,160)]
y = top + 90
for ti, (half, th) in enumerate(tiers):
    folds = 14 + ti * 3
    for i in range(folds):
        x0 = cx - half + (2*half) * i / folds; x1 = cx - half + (2*half) * (i+1) / folds
        shade = (26,74,44) if i % 2 == 0 else (74,138,88)
        d.polygon([(cx, y), (x0, y+th), (x1, y+th)], fill=shade+(255,), outline=(18,48,30,255))
    y += th - 18
d.rectangle([cx-26, y+6, cx+26, y+86], fill=(96,62,40,255))
# gold star
pts = []
for i in range(10):
    r = 74 if i % 2 == 0 else 32; a = -math.pi/2 + i*math.pi/5
    pts.append((cx + r*math.cos(a), top + r*math.sin(a)))
d.polygon(pts, fill=(240,196,84,255), outline=(170,122,40,255))
for _ in range(36):
    x = random.uniform(cx-420, cx+420); yy = random.uniform(top+120, y)
    if abs(x-cx) < (yy-top)*.62:
        d.ellipse([x-9, yy-9, x+9, yy+9], fill=random.choice([(216,84,104,255),(240,196,84,255),(250,240,220,255)]))
polaroid(im, photo(24), 232, 1150, 300, -4, "Dusk.")
polaroid(im, photo(15), 792, 1150, 300, 4, "Together.")
note(im, "You feel like home", 512, 1158, 360, -1, 36)
save(im, "tree")

# ---------- INSIDE RIGHT ----------
im = bg().convert("RGBA"); title(im, "memories together", 44, 56)
polaroid(im, photo(45), 258, 330, 330, 4, "Session.")
polaroid(im, photo(43), 742, 330, 330, -4, "Steps.")
note(im, "Every hard year ends softly with you", 512, 648, 740, 1, 40)
polaroid(im, photo(25), 258, 936, 320, -3, "Pastel.")
polaroid(im, photo(29), 742, 936, 320, 4, "Close.")
note(im, "Thank you for never letting me hide ♡", 512, 1214, 760, -1, 38)
save(im, "inside-right")

# ---------- EXTRA CARD FACE: Spidey/Mirror/Morning/Baguio + notes ----------
im = bg().convert("RGBA"); title(im, "ILY -> SM", 44, 62)
polaroid(im, photo(11), 258, 336, 330, -4, "Spidey.")
polaroid(im, photo(8), 742, 336, 330, 4, "Mirror")
note(im, "I'd choose you in every timeline ♡", 512, 652, 760, -1, 40)
polaroid(im, photo(38), 258, 942, 320, 3, "Morning.")
polaroid(im, photo(40), 742, 942, 320, -3, "Baguio.")
note(im, "Please let me keep growing old with you.", 512, 1220, 800, 1, 38)
save(im, "inside-extra")

# ---------- GALLERY: all 48, 4 per face, 12 faces ----------
for g in range(12):
    im = bg().convert("RGBA")
    title(im, "memories together", 36, 52)
    for j in range(4):
        n = g*4 + j + 1
        cx = 262 if j % 2 == 0 else 762
        cy = 392 if j < 2 else 962
        polaroid(im, photo(n), cx, cy, 392, [-3,2,3,-2][j], f"{n} of 48")
    save(im, f"gallery-{g+1:02d}")

# ---------- ENVELOPE / BACK ----------
im = bg().convert("RGBA"); d = ImageDraw.Draw(im, "RGBA")
for i in range(40):
    x, y = random.uniform(560, 1060), random.uniform(-30, 190)
    d.line([x, y, x-90, y+70], fill=(34,74,46,255), width=7)
# envelope
d.rounded_rectangle([92, 300, 932, 760], 14, fill=(203,170,128,255), outline=(120,88,58,255), width=5)
d.polygon([(92,300),(932,300),(512,600)], fill=(190,154,112,255), outline=(120,88,58,255))
d.text((478, 430), "♡", font=font(SANS, 72), fill=(120,70,60,255))
d.text((150, 668), "memories", font=font(SERIF_I, 46), fill=(90,62,44,255))
d.text((640, 668), "together ♡♡", font=font(SERIF_I, 46), fill=(90,62,44,255))
d.text((120, 1080), "Open me", font=font(SERIF_I, 62), fill=(52,34,30,255))
d.line([300, 1060, 430, 820], fill=(52,34,30,255), width=7)
d.polygon([(430,800),(402,862),(462,848)], fill=(52,34,30,255))
d.line([330, 1120, 560, 1060], fill=(52,34,30,255), width=7)
d.polygon([(580,1056),(516,1032),(532,1096)], fill=(52,34,30,255))
# pocket with mini polaroids
polaroid(im, photo(40), 742, 952, 230, -7, "Baguio.")
polaroid(im, photo(15), 856, 940, 230, 6, "Together.")
d.rounded_rectangle([612, 1000, 952, 1290], 12, fill=(196,160,118,255), outline=(120,88,58,255), width=5)
d.rectangle([742, 1108, 822, 1172], outline=(90,62,44,255), width=6)
save(im, "envelope")

im = bg((58,48,52),(128,76,72),(84,46,54)).convert("RGBA")
title(im, "Merry Christmas", 470, 92)
title(im, "HI BABI!!", 590, 72)
note(im, "Please let me keep growing old with you.", 512, 820, 760, -1, 40)
save(im, "back")

# roughness texture (base book cover material) — plain mid-grey, separate file
Image.new("RGB", (512, 512), (170, 170, 170)).save(os.path.join(OUT, "book-cover-roughness.jpg"), quality=90)
print("done", len(os.listdir(OUT)))
