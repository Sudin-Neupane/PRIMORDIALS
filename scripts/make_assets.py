#!/usr/bin/env python3
"""
CivicFlow — demo asset pipeline.
1) Stamps a legible "Demo asset" watermark on every AI-generated photo.
2) Creates clearly-labelled stylized placeholder art for the 6 images that
   hit the per-session generation cap (hospital-jhapa + 3 before/after pairs).
All output files live in civicflow/public/assets/img/.
"""
import os
from PIL import Image, ImageDraw, ImageFont

BASE = "/home/user/civicflow/public/assets/img"
os.makedirs(BASE, exist_ok=True)

# ── 1) watermark helper ────────────────────────────────────────────────────
def find_font(size):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def watermark(path):
    img = Image.open(path).convert("RGB")
    w, h = img.size
    font = find_font(max(22, int(h * 0.045)))
    draw = ImageDraw.Draw(img, "RGBA")
    text = "Demo asset"
    # corner ribbon style: dark translucent band + white text
    tw = draw.textlength(text, font=font) + 40
    th = int(h * 0.07)
    band = (20, 26, 34, 200)
    draw.rounded_rectangle([w - tw - 14, h - th - 12, w - 6, h - 6], radius=8, fill=band)
    draw.text((w - tw + 6, h - th + (th - font.size) / 2 - 4), text, fill=(255, 255, 255, 255), font=font)
    img.save(path, quality=90)

# ── 2) stylized placeholder art (honest, labelled, watermarked) ────────────
def sky_gradient(draw, w, h, top, bottom):
    for y in range(h):
        t = y / h
        draw.line([(0, y), (w, y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))

def hills(draw, w, h, color, y0, amp):
    for x in range(0, w, 6):
        yy = y0 - abs(((x * 7) % w) - w / 2) / (w / 2) * amp
        draw.line([(x, yy), (x, h)], fill=color)

def placeholder(name, title, subtitle, palette, tag="Demo asset"):
    w, h = 1280, 800
    img = Image.new("RGB", (w, h))
    draw = ImageDraw.Draw(img, "RGBA")
    sky_gradient(draw, w, h, palette["sky_top"], palette["sky_bottom"])
    # mountains
    draw.polygon([(0, h * 0.72), (w * 0.28, h * 0.42), (w * 0.52, h * 0.72)], fill=palette["m1"])
    draw.polygon([(w * 0.35, h * 0.72), (w * 0.62, h * 0.5), (w * 0.85, h * 0.72)], fill=palette["m2"])
    # ground
    draw.rectangle([0, h * 0.72, w, h], fill=palette["ground"])
    # road
    road_y = h * 0.78
    draw.rectangle([0, road_y, w, road_y + h * 0.05], fill=palette["road"])
    draw.rectangle([w * 0.1, road_y - h * 0.02, w * 0.9, road_y + h * 0.07], outline=palette["road_line"], width=6)
    # debris / details per scene
    for d in palette.get("dots", []):
        x, y, r, c = d
        draw.ellipse([x - r, y - r, x + r, y + r], fill=c)
    # sun
    if palette.get("sun"):
        draw.ellipse([w * 0.78, h * 0.08, w * 0.88, h * 0.18], fill=palette["sun"])
    # label chip
    chip_w, chip_h = 300, 64
    draw.rounded_rectangle([w / 2 - chip_w / 2, 40, w / 2 + chip_w / 2, 40 + chip_h], radius=14, fill=(255, 255, 255, 235))
    font_t = find_font(30)
    draw.text((w / 2 - draw.textlength(title, font=font_t) / 2, 50), title, fill=(40, 40, 40), font=font_t)
    # subtitle
    font_s = find_font(20)
    draw.text((w / 2 - draw.textlength(subtitle, font=font_s) / 2, 110), subtitle, fill=(90, 90, 90), font=font_s)
    img.save(os.path.join(BASE, name), quality=90)
    watermark(os.path.join(BASE, name))
    print("placeholder:", name)

def photo(name):
    p = os.path.join(BASE, name)
    if os.path.exists(p):
        watermark(p)
        print("watermarked:", name)

# ── AI photos to watermark ─────────────────────────────────────────────────
for f in ["report-pothole.jpg", "report-streetlight.jpg", "report-waterleak.jpg",
          "report-drain.jpg", "report-landfill.jpg", "report-healthpost.jpg",
          "report-school.jpg", "report-highway-flood.jpg",
          "hospital-kathmandu.jpg", "hospital-pokhara.jpg"]:
    photo(f)

# ── placeholders ───────────────────────────────────────────────────────────
placeholder("hospital-jhapa.jpg", "Jhapa Regional Hospital", "Demo placeholder — replace with AI photo next turn",
            {"sky_top": (150, 200, 235), "sky_bottom": (230, 242, 250), "m1": (120, 160, 110), "m2": (100, 140, 95),
             "ground": (170, 200, 150), "road": (90, 90, 90), "road_line": (240, 240, 240), "sun": (250, 230, 140),
             "dots": [(120, 620, 40, (220, 230, 220)), (300, 640, 28, (240, 245, 240)), (1000, 640, 46, (210, 225, 210))]})

placeholder("impact-dumre-before.jpg", "Before — landslide-prone road", "Dumre–Beshisahar · demo placeholder",
            {"sky_top": (120, 130, 140), "sky_bottom": (200, 195, 185), "m1": (95, 80, 65), "m2": (110, 90, 70),
             "ground": (150, 130, 100), "road": (120, 110, 95), "road_line": (220, 210, 190),
             "dots": [(250, 560, 34, (140, 120, 90)), (430, 600, 22, (130, 110, 85)), (900, 580, 40, (145, 125, 95))]})

placeholder("impact-dumre-after.jpg", "After — retaining works built", "Dumre–Beshisahar · demo placeholder",
            {"sky_top": (120, 175, 225), "sky_bottom": (235, 245, 240), "m1": (70, 130, 90), "m2": (90, 150, 105),
             "ground": (165, 195, 150), "road": (70, 75, 80), "road_line": (250, 250, 250), "sun": (255, 240, 170),
             "dots": [(250, 545, 26, (130, 160, 130)), (700, 585, 30, (120, 155, 125))]})

placeholder("impact-rasuwa-before.jpg", "Before — irrigation channel damaged", "Uttargaya, Rasuwa · demo placeholder",
            {"sky_top": (135, 150, 165), "sky_bottom": (205, 210, 205), "m1": (90, 105, 95), "m2": (105, 120, 100),
             "ground": (150, 165, 130), "road": (110, 120, 105), "road_line": (190, 200, 185),
             "dots": [(280, 600, 30, (120, 130, 110)), (760, 590, 24, (115, 125, 105))]})

placeholder("impact-rasuwa-after.jpg", "After — water restored to farmland", "Uttargaya, Rasuwa · demo placeholder",
            {"sky_top": (110, 180, 230), "sky_bottom": (240, 248, 235), "m1": (60, 135, 90), "m2": (85, 150, 100),
             "ground": (170, 205, 155), "road": (65, 80, 75), "road_line": (250, 250, 250), "sun": (255, 242, 175),
             "dots": [(500, 610, 34, (120, 170, 210))]})

placeholder("impact-kaligandaki-before.jpg", "Before — landslide blocks corridor", "Kaligandaki Corridor, Baglung · demo placeholder",
            {"sky_top": (110, 115, 125), "sky_bottom": (185, 180, 170), "m1": (85, 70, 60), "m2": (100, 82, 68),
             "ground": (140, 120, 95), "road": (110, 100, 88), "road_line": (215, 205, 190),
             "dots": [(300, 520, 44, (130, 105, 80)), (500, 560, 30, (125, 100, 78)), (820, 530, 36, (135, 110, 85))]})

placeholder("impact-kaligandaki-after.jpg", "After — route reopened in ~8h", "Kaligandaki Corridor, Baglung · demo placeholder",
            {"sky_top": (115, 175, 220), "sky_bottom": (235, 243, 235), "m1": (75, 130, 92), "m2": (92, 148, 104),
             "ground": (168, 195, 152), "road": (68, 74, 78), "road_line": (250, 250, 250), "sun": (255, 240, 170),
             "dots": [(650, 595, 24, (130, 160, 130))]})

print("\nAll demo assets ready in", BASE)
