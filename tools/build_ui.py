"""Cuts icons, pictures and book covers used by the rebuilt HTML slides.
Run: python3 -I tools/build_ui.py   Output: web-presentation/scenes/ui-*.webp"""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from scenelib import *

def icon(n, name, box, thr=24, keep=3, bgpt=None):
    rgb = load(n); x0, y0, x1, y1 = box
    c = rgb[y0:y1, x0:x1]
    bg = (c[2, 2] if bgpt is None else rgb[bgpt[1], bgpt[0]]).tolist()
    m = clean(not_color(c, bg, thr), 1, 1, keep_largest=keep)
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.0)
    Image.fromarray(np.dstack([c, (np.clip(a * 1.3, 0, 1) * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(OUT, f'ui-{name}.webp'), 'WEBP', quality=90, method=6)

def crop(n, name, box, q=88):
    x0, y0, x1, y1 = box
    Image.fromarray(load(n)[y0:y1, x0:x1]).save(os.path.join(OUT, f'ui-{name}.webp'), 'WEBP', quality=q, method=6)

for name, box in {'lessons': (1262, 162, 1400, 298), 'unitreview': (898, 160, 1036, 300), 'review': (532, 160, 680, 300), 'songs': (172, 162, 316, 300)}.items():
    icon(2, name, box)
for name, box in {'story': (1228, 152, 1432, 306), 'dialogue': (898, 162, 1036, 298), 'search': (528, 152, 682, 306), 'game': (168, 162, 316, 300)}.items():
    icon(62, name, box)
icon(4, 'booksplant', (92, 22, 204, 144))
icon(5, 'books', (66, 16, 244, 160))
for name, box in {'step1': (1300, 350, 1530, 595), 'step2': (990, 350, 1234, 595), 'step3': (690, 380, 922, 626), 'step4': (414, 376, 590, 546), 'step5': (104, 390, 280, 566)}.items():
    icon(6, name, box, thr=14, keep=2 if name == 'step3' else 4)
for name, box in {'b-story': (1322, 712, 1424, 794), 'b-activity': (1010, 714, 1104, 804), 'b-search': (690, 714, 790, 798), 'b-reviews': (330, 714, 464, 804)}.items():
    icon(6, name, box, thr=20, keep=4)
crop(27, 'video', (50, 221, 618, 541))
crop(27, 'coloring', (702, 200, 975, 587))
crop(27, 'reader', (1120, 210, 1450, 563))
crop(29, 'qr', (1274, 432, 1506, 664), q=95)
# book pages used as examples in the teacher experience
for n, name in ((19, 'story'), (20, 'song'), (21, 'game'), (24, 'dialogue'), (25, 'search')):
    crop(n, 'pg-' + name, (56, 31, 648, 868))
crop(22, 'pg-review', (22, 68, 1082, 810))
crop(16, 'pg-jeem', (30, 112, 1082, 772))
icon(17, 'bell', (924, 542, 1049, 674), thr=20, keep=2)
crop(3, 'kids3', (900, 0, 1600, 900))
crop(29, 'art29', (0, 0, 872, 900))
crop(8, 'art8', (0, 0, 740, 900))
crop(10, 'art10', (0, 0, 760, 900))
crop(12, 'art12', (0, 0, 740, 900))
crop(14, 'art14', (0, 0, 700, 900))
crop(17, 'pg-wb', (72, 30, 664, 866))
crop(18, 'pg-unitrev', (56, 31, 648, 868))
crop(26, 'pg-unitrev1', (56, 31, 648, 868))
crop(23, 'pg-anthem', (20, 68, 1082, 810))
crop(1, 'art1', (0, 0, 560, 900))
for name, box in {'w-camel': (1320, 520, 1460, 690), 'w-carrot': (1110, 520, 1270, 690), 'w-shovel': (710, 520, 860, 690)}.items():
    icon(17, name, box)
# book covers, upscaled for large display
from PIL import ImageFilter
for i in range(1, 5):
    im = Image.open(os.path.join(OUT, f's063-books{i}.webp'))
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=90, threshold=2))
    im.save(os.path.join(OUT, f'ui-cover{i}.webp'), 'WEBP', quality=90, method=6)
print('ok')
