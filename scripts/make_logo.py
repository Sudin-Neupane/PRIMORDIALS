#!/usr/bin/env python3
"""CivicFlow — logo variant pipeline.
Input : uploads/logo.png (white-bg full lockup: mark + wordmark + tagline + strapline)
Output: public/assets/brand/
  logo-mark.png      mark only (transparent)            → favicon / app icon
  logo-nav.png       mark + wordmark (transparent)      → header / footer / gov header
  logo-full.png      full lockup (transparent)          → hero / About / docs
  favicon-32.png     mark, 32px                         → browser tab icon
  favicon-192.png    mark, 192px                        → PWA / touch
  apple-touch-icon.png mark, 180px
Removes white background via border flood-fill (keeps internal whites).
"""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC = '/home/user/uploads/logo.png'
OUT = '/home/user/civicflow/public/assets/brand'
import os
os.makedirs(OUT, exist_ok=True)

img = Image.open(SRC).convert('RGBA')
arr = np.array(img)
h, w = arr.shape[:2]
rgb = arr[..., :3].astype(int)
alpha = arr[..., 3].copy()

# near-white mask (background candidates)
near_white = (np.abs(rgb - 255).sum(axis=2) <= 30).astype(np.int32)
# flood-fill: components of near_white touching the border are background
lab, n = ndimage.label(near_white)
border_labels = set(lab[0, :]) | set(lab[-1, :]) | set(lab[:, 0]) | set(lab[:, -1])
border_labels.discard(0)
bg = np.isin(lab, list(border_labels))
alpha[bg] = 0
arr[..., 3] = alpha
base = Image.fromarray(arr, 'RGBA')

def trim(img, pad=2):
    a = np.array(img)[..., 3]
    ys, xs = np.where(a > 0)
    return img.crop((max(0, xs.min()-pad), max(0, ys.min()-pad), min(img.width, xs.max()+1+pad), min(img.height, ys.max()+1+pad)))

def save(img, name, scale=1.0):
    if scale != 1.0:
        img = img.resize((round(img.width*scale), round(img.height*scale)), Image.LANCZOS)
    img.save(os.path.join(OUT, name))
    print(f"  {name}  {img.width}x{img.height}")

# ── mark only (known bbox from analysis) ──
mark = trim(base.crop((100, 55, 390, 395)), pad=3)
save(mark, 'logo-mark.png')

# ── wordmark region (letters only, no tagline/strapline) ──
wm = trim(base.crop((425, 140, 1135, 278)), pad=2)

# ── nav lockup = mark + wordmark, vertically centered, small gap ──
GAP = 40
H = max(mark.height, wm.height)
nav = Image.new('RGBA', (mark.width + GAP + wm.width, H), (0, 0, 0, 0))
nav.paste(mark, (0, (H - mark.height)//2), mark)
nav.paste(wm, (mark.width + GAP, (H - wm.height)//2), wm)
nav = trim(nav, pad=2)
# 2x nav height (~64px tall) for retina; CSS displays at ~32px
scale = 64 / nav.height
save(nav, 'logo-nav.png', scale=scale)

# ── full lockup ──
full = trim(base.crop((55, 50, 1190, 430)), pad=3)
save(full, 'logo-full.png')

# ── favicon / app icons (mark only) ──
def fit(img, size):
    c = img.copy()
    c.thumbnail((size, size), Image.LANCZOS)
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    canvas.paste(c, ((size - c.width)//2, (size - c.height)//2), c)
    return canvas
save(fit(mark, 32), 'favicon-32.png')
save(fit(mark, 192), 'favicon-192.png')
save(fit(mark, 180), 'apple-touch-icon.png')

print("done ->", OUT)
