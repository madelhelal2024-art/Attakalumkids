"""Helpers to lift moving parts out of the approved slide art.
Each part becomes a transparent WebP sprite; the hole it leaves in the
slide is filled (inpainted) so the part can move without a double image."""
import numpy as np, cv2, json, os
from PIL import Image

SRC = os.path.join(os.path.dirname(__file__), '..', 'web-presentation', 'slides')
OUT = os.path.join(os.path.dirname(__file__), '..', 'web-presentation', 'scenes')

def load(n):
    return np.array(Image.open(os.path.join(SRC, f'{n:03}.webp')).convert('RGB'))

def hsv(rgb):
    return cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(int)  # H 0-179

def is_sky(rgb):
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    blue = (b > r + 18) & (b > g - 5) & (b > 140)
    cloud = (r > 205) & (g > 210) & (b > 215) & ((np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)) < 45)
    return blue | cloud

def clean(mask, open_=1, close=2, keep_largest=0):
    m = mask.astype(np.uint8)
    if open_:
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2 * open_ + 1,) * 2, np.uint8))
    if close:
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((2 * close + 1,) * 2, np.uint8))
    if keep_largest:
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
        if n > 1:
            order = np.argsort(-st[1:, cv2.CC_STAT_AREA])[:keep_largest] + 1
            m = np.isin(lab, order).astype(np.uint8)
    # fill holes
    inv = (1 - m).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(inv, 4)
    h, w = m.shape
    for i in range(1, n):
        x, y, ww, hh, a = st[i]
        if x > 0 and y > 0 and x + ww < w and y + hh < h and a < 0.02 * h * w:
            m[lab == i] = 1
    return m.astype(bool)

class Scene:
    def __init__(self, n):
        self.n = n
        self.rgb = load(n)
        self.hole = np.zeros(self.rgb.shape[:2], np.uint8)
        self.parts = {}

    def part(self, name, box, mask, feather=1.2, lift=True, grow=3):
        x0, y0, x1, y1 = box
        crop = self.rgb[y0:y1, x0:x1]
        m = mask.astype(np.float32)
        if feather:
            m = cv2.GaussianBlur(m, (0, 0), feather)
            m = np.clip(m * 1.25, 0, 1)
        a = (m * 255).astype(np.uint8)
        rgba = np.dstack([crop, a])
        fn = f's{self.n:03}-{name}.webp'
        Image.fromarray(rgba, 'RGBA').save(os.path.join(OUT, fn), 'WEBP', quality=88, method=6)
        if lift:
            hm = cv2.dilate(mask.astype(np.uint8), np.ones((2 * grow + 1,) * 2, np.uint8))
            self.hole[y0:y1, x0:x1] |= hm
        self.parts[name] = {'src': 'scenes/' + fn, 'box': [x0, y0, x1 - x0, y1 - y0]}
        return rgba

    def save_base(self, radius=6):
        if not self.hole.any():
            return None
        bgr = cv2.cvtColor(self.rgb, cv2.COLOR_RGB2BGR)
        out = cv2.inpaint(bgr, self.hole * 255, radius, cv2.INPAINT_TELEA)
        out = cv2.cvtColor(out, cv2.COLOR_BGR2RGB)
        fn = f's{self.n:03}-base.webp'
        Image.fromarray(out).save(os.path.join(OUT, fn), 'WEBP', quality=86, method=6)
        return 'scenes/' + fn

def preview(rgba, path, bg=(255, 0, 255)):
    im = Image.fromarray(rgba, 'RGBA')
    b = Image.new('RGBA', im.size, bg + (255,))
    b.alpha_composite(im)
    b.convert('RGB').save(path)

def grabcut(rgb, box, pad=12, iters=6, probable_bg=None, sure_fg=None):
    """Cut the object inside box (x0,y0,x1,y1). Returns bool mask of box size."""
    H, W = rgb.shape[:2]
    x0, y0, x1, y1 = box
    X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)
    win = np.ascontiguousarray(cv2.cvtColor(rgb[Y0:Y1, X0:X1], cv2.COLOR_RGB2BGR))
    mask = np.zeros(win.shape[:2], np.uint8)
    mask[:] = cv2.GC_BGD
    mask[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = cv2.GC_PR_FGD
    if probable_bg is not None:
        pb = np.zeros(win.shape[:2], bool)
        pb[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = probable_bg
        mask[pb] = cv2.GC_PR_BGD
    if sure_fg is not None:
        sf = np.zeros(win.shape[:2], bool)
        sf[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = sure_fg
        mask[sf] = cv2.GC_FGD
    bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    cv2.grabCut(win, mask, None, bg, fg, iters, cv2.GC_INIT_WITH_MASK)
    m = (mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)
    return m[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]

def not_color(rgb, color, thr=28):
    d = np.sqrt(((rgb.astype(int) - np.array(color)) ** 2).sum(-1))
    return d > thr

def ellipse_core(h, w, fx=0.35, fy=0.35, cx=0.5, cy=0.5):
    m = np.zeros((h, w), np.uint8)
    cv2.ellipse(m, (int(w * cx), int(h * cy)), (max(1, int(w * fx)), max(1, int(h * fy))), 0, 0, 360, 1, -1)
    return m.astype(bool)
