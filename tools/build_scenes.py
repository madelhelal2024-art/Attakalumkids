"""Builds the moving layers for the animated scenes.
Run: python3 -I tools/build_scenes.py  (needs numpy, pillow, opencv-python-headless)
Output: web-presentation/scenes/*.webp and scenes/parts.json"""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from scenelib import *

PREV = os.environ.get('SCENE_PREVIEW')  # folder for debug previews
allparts = {}

def done(s, lifted=True):
    base = s.save_base() if lifted else None
    allparts[str(s.n)] = {'base': base, 'parts': s.parts}

def pv(s, name, rgba):
    if PREV: preview(rgba, os.path.join(PREV, f's{s.n}-{name}.png'))

def cut(s, name, box, mask=None, lift=True, keep=1, **kw):
    x0, y0, x1, y1 = box
    if mask is None:
        mask = grabcut(s.rgb, box, **kw)
    mask = clean(mask, 1, 2, keep_largest=keep)
    r = s.part(name, box, mask, lift=lift)
    pv(s, name, r)
    return mask

# ---------- slide 1: cover on the beach ----------
s = Scene(1)
x0, y0, x1, y1 = 222, 372, 392, 668
c = s.rgb[y0:y1, x0:x1]
h = hsv(c)
water = (h[..., 0] > 80) & (h[..., 0] < 105) & (h[..., 1] > 50)
cut(s, 'parrot', (x0, y0, x1, y1), lift=False, probable_bg=water | is_sky(c), sure_fg=ellipse_core(y1 - y0, x1 - x0, .18, .2, .5, .45))
done(s, lifted=False)

# ---------- slide 7: the four worlds ----------
s = Scene(7)
cream = s.rgb[30, 60].tolist()
for i, box in enumerate([(798, 212, 1031, 478), (556, 318, 802, 595), (314, 246, 560, 512), (56, 310, 310, 586)], 1):
    x0, y0, x1, y1 = box
    m = not_color(s.rgb[y0:y1, x0:x1], cream, 22)
    cut(s, f'world{i}', box, mask=m, keep=3)
done(s)

# ---------- slide 8: letters island ----------
s = Scene(8)
x0, y0, x1, y1 = 95, 95, 420, 272
m = ~is_sky(s.rgb[y0:y1, x0:x1])
m[160:, 100:] = False   # keep the boy's hair out
cut(s, 'palm', (x0, y0, x1, y1), mask=m)
cut(s, 'boat', (572, 462, 640, 556))
cut(s, 'jeem', (100, 590, 225, 740), lift=False)
cut(s, 'baa', (300, 690, 455, 815), lift=False)
cut(s, 'alif', (580, 570, 675, 740), lift=False)
cut(s, 'star', (498, 732, 602, 828), lift=False)
done(s)

# ---------- slide 10: the farm ----------
s = Scene(10)
cut(s, 'bluebird', (478, 250, 614, 352))
cut(s, 'yellowbird', (614, 234, 710, 330))
cut(s, 'hoopoe', (468, 18, 622, 228), lift=False)
cut(s, 'bull', (560, 355, 748, 560), lift=False)
cut(s, 'redbird', (704, 522, 824, 622), lift=False)
x0, y0, x1, y1 = 0, 125, 280, 440
c = s.rgb[y0:y1, x0:x1].astype(int)
barn = (c[..., 0] > 150) & (c[..., 1] < 95) & (c[..., 2] < 95)
greenish = (c[..., 1] > c[..., 0] + 10)
sign = np.zeros(barn.shape, bool); sign[:88, 105:] = True
cut(s, 'monkey', (x0, y0, x1, y1), lift=False, probable_bg=is_sky(s.rgb[y0:y1, x0:x1]) | barn | greenish | sign,
    sure_fg=ellipse_core(y1 - y0, x1 - x0, .12, .12, .6, .52))
# windmill: the painted sails are removed here and redrawn as a turning vector layer
hub = (800, 396)
yy, xx = np.mgrid[0:900, 0:1600]
rgbi = s.rgb.astype(int)
disk = (xx - hub[0]) ** 2 + (yy - hub[1]) ** 2 < 82 ** 2
warm = (rgbi[..., 0] > rgbi[..., 2] + 14) & (rgbi[..., 0] > 150)
tower = (yy > hub[1] + 14) & (np.abs(xx - hub[0]) < 30 + (yy - hub[1]) * 0.12)
cap = ((xx - hub[0]) / 27.0) ** 2 + ((yy - hub[1] + 3) / 18.0) ** 2 < 1
hole = (disk & warm & ~tower & ~cap).astype(np.uint8)
hole = cv2.dilate(hole, np.ones((7, 7), np.uint8))
hole[~disk] = 0
s.hole |= hole
s.parts['mill'] = {'hub': list(hub), 'r': 72}
done(s)

# ---------- slide 12: planet of long vowels ----------
s = Scene(12)
cut(s, 'astronauts', (120, 180, 630, 660))
x0, y0, x1, y1 = 596, 96, 730, 196
m = not_color(s.rgb[y0:y1, x0:x1], s.rgb[20, 1000].tolist(), 24)
cut(s, 'saturn', (x0, y0, x1, y1), mask=m)
done(s)

# ---------- slide 14: reading treasure, under the sea ----------
s = Scene(14)
cut(s, 'divers', (30, 135, 676, 585), keep=2)
cut(s, 'chest', (345, 605, 596, 760), lift=False)
done(s)

# ---------- slide 20: the farm song page, animals ----------
s = Scene(20)
for name, box in {'camel': (110, 378, 270, 515), 'goat': (125, 490, 183, 562), 'duck': (165, 525, 215, 595),
                  'sheep': (150, 558, 262, 668), 'ladybug': (145, 632, 222, 708), 'rabbit': (518, 578, 596, 722),
                  'cow': (511, 403, 608, 526), 'bull': (476, 350, 549, 422), 'cat': (403, 386, 458, 430),
                  'parrot': (225, 58, 302, 142)}.items():
    x0, y0, x1, y1 = box
    cut(s, name, box, lift=False, pad=16, sure_fg=ellipse_core(y1 - y0, x1 - x0, .16, .16))
done(s, lifted=False)

# ---------- slide 63: the eight books ----------
s = Scene(63)
for i, box in enumerate([(1196, 220, 1580, 556), (806, 220, 1190, 556), (416, 220, 800, 556), (26, 220, 410, 556)], 1):
    cut(s, f'books{i}', box, keep=2, pad=10)
done(s)

# ---------- slide 29: closing ----------
s = Scene(29)
x0, y0, x1, y1 = 248, 318, 472, 706
cut(s, 'parrot', (x0, y0, x1, y1), lift=False, sure_fg=ellipse_core(y1 - y0, x1 - x0, .16, .18, .5, .45))
done(s, lifted=False)

# ---------- masks for weather, water and stars (alpha only) ----------
def alpha_part(n, name, box, m, feather=2.0):
    sc = allparts.setdefault(str(n), {'base': None, 'parts': {}})
    x0, y0, x1, y1 = box
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), feather) if feather else m.astype(np.float32)
    rgb = load(n)[y0:y1, x0:x1]
    fn = f's{n:03}-{name}.webp'
    Image.fromarray(np.dstack([rgb, (a * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(OUT, fn), 'WEBP', quality=84, method=6)
    sc['parts'][name] = {'src': 'scenes/' + fn, 'box': [x0, y0, x1 - x0, y1 - y0]}

def water(rgb):
    h = hsv(rgb)
    return (h[..., 0] > 82) & (h[..., 0] < 104) & (h[..., 1] > 60) & (h[..., 2] > 110)

r1 = load(1)
alpha_part(1, 'sky', (0, 0, 620, 330), clean(is_sky(r1[0:330, 0:620]), 1, 1))
alpha_part(1, 'water', (0, 385, 615, 548), clean(water(r1[385:548, 0:615]), 1, 1), 1.2)
r8 = load(8)
m = is_sky(r8[0:330, 0:760]); m[95:272, 95:420] |= True
alpha_part(8, 'sky', (0, 0, 760, 330), clean(m, 1, 1))
alpha_part(8, 'water', (488, 452, 745, 594), clean(water(r8[452:594, 488:745]), 1, 1), 1.2)
r10 = load(10)
alpha_part(10, 'sky', (330, 0, 760, 380), clean(is_sky(r10[0:380, 330:760]), 1, 1))
r14 = load(14).astype(int)
c = r14[0:900, 0:790]
blue = (c[..., 2] > c[..., 0] + 30)

# logo for the opening screen
s = Scene(1)
x0, y0, x1, y1 = 955, 38, 1405, 278
m = not_color(s.rgb[y0:y1, x0:x1], s.rgb[20, 1500].tolist(), 30)
s.part('logo', (x0, y0, x1, y1), clean(m, 1, 2, keep_largest=3), lift=False)
allparts['1']['parts']['logo'] = s.parts['logo']

json.dump(allparts, open(os.path.join(OUT, 'parts.json'), 'w'), indent=1)
print('ok', sum(len(v['parts']) for v in allparts.values()), 'parts')
