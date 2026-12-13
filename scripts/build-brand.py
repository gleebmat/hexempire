"""HexEmpire logo: lights the flat shapes from brand-masks.cjs as gold, steel and enamel.

node scripts/brand-masks.cjs && python scripts/build-brand.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = Path(__file__).resolve().parents[1]
RAW, OUT = ROOT / 'output/brand', ROOT / 'marketing/brand'
OUT.mkdir(parents=True, exist_ok=True)
K = 1.2  # mask pixels per drawing unit (deviceScaleFactor in brand-masks.cjs)
rng = np.random.default_rng(7)

def mask(name):
    return np.asarray(Image.open(RAW / f'm-{name}.png').convert('L'), np.float32) / 255

def ramp(x, stops):
    xs = [s[0] for s in stops]
    return np.stack([np.interp(x, xs, [s[1][c] for s in stops]) for c in range(3)], -1).astype(np.float32)

GOLD = [(0, (38, 14, 4)), (.18, (96, 44, 10)), (.36, (172, 98, 24)), (.52, (226, 160, 52)), (.68, (252, 208, 104)), (.84, (255, 238, 172)), (1, (255, 253, 236))]
STEEL = [(0, (18, 24, 34)), (.25, (62, 76, 94)), (.5, (132, 150, 168)), (.72, (198, 212, 222)), (.9, (240, 247, 250)), (1, (255, 255, 255))]
ENAMEL = [(0, (34, 4, 10)), (.35, (94, 12, 22)), (.6, (150, 26, 34)), (.85, (196, 52, 48)), (1, (255, 170, 140))]
RUBY = [(0, (60, 0, 12)), (.4, (170, 10, 34)), (.7, (236, 48, 66)), (.9, (255, 150, 150)), (1, (255, 245, 240))]
SAPPHIRE = [(0, (4, 18, 66)), (.4, (20, 70, 170)), (.7, (64, 140, 236)), (.9, (170, 216, 255)), (1, (250, 253, 255))]

def lit(m, bevel, stops, flat=.62, sky=.16, strength=1., chisel=False, smooth=2.2, grain=.012):
    """RGBA of a shape with bevelled edges under a warm key light from the upper left."""
    ys, xs = np.where(m > .02)
    if not len(ys): return np.zeros((*m.shape, 4), np.float32)
    pad = 12; y0, y1, x0, x1 = max(ys.min() - pad, 0), ys.max() + pad, max(xs.min() - pad, 0), xs.max() + pad
    part = m[y0:y1, x0:x1]
    d = nd.distance_transform_edt(part > .5)
    b = bevel * K
    h = np.minimum(d, b) if not chisel else np.where(d < b, d, b + (d - b) * .42)
    h = nd.gaussian_filter(h, smooth * K)
    gy, gx = np.gradient(h); nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz
    light = np.array([-.46, -.72, .52]); light /= np.linalg.norm(light)
    diffuse = nx * light[0] + ny * light[1] + nz * light[2]
    base = light[2]
    v = np.linspace(0, 1, part.shape[0])[:, None]
    tone = flat + (diffuse - base) * strength + sky * (.5 - v)
    # A soft reflected band makes the metal read as polished.
    tone += .10 * np.exp(-((v - .46) / .05) ** 2) * (nz > .93)
    tone -= .13 * np.exp(-((v - .56) / .08) ** 2) * (nz > .93)
    half = light + [0, 0, 1]; half = half / np.linalg.norm(half)
    tone += .5 * np.clip(nx * half[0] + ny * half[1] + nz * half[2], 0, 1) ** 60 * (nz < .985)
    noise = nd.gaussian_filter(rng.standard_normal(part.shape), (1.2, 5)); tone += grain * noise / noise.std()
    out = np.zeros((*m.shape, 4), np.float32)
    out[y0:y1, x0:x1, :3] = ramp(np.clip(tone, 0, 1), stops); out[y0:y1, x0:x1, 3] = part
    return out

def solid(m, colour, alpha=1.):
    out = np.zeros((*m.shape, 4), np.float32); out[..., :3] = colour; out[..., 3] = m * alpha; return out

def box(m, pad=0):
    ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
    return slice(max(ys[0] - pad, 0), ys[-1] + 1 + pad), slice(max(xs[0] - pad, 0), xs[-1] + 1 + pad)

def over(base, top):
    if not (top[..., 3] > .002).any(): return base
    r = box(top[..., 3] > .002); t, u = top[r], base[r]
    a, b = t[..., 3:], u[..., 3:]; o = a + b * (1 - a)
    base[r] = np.concatenate([(t[..., :3] * a + u[..., :3] * b * (1 - a)) / np.maximum(o, 1e-5), o], -1)
    return base

def grow(m, r):
    out = np.zeros_like(m); b = box(m > .5, int(r * K) + 3); d = nd.distance_transform_edt(m[b] < .5)
    out[b] = np.clip(r * K + .5 - d, 0, 1); return out

def shift(m, dy, dx=0):
    out = np.zeros_like(m); dy, dx = int(round(dy * K)), int(round(dx * K))
    out[max(dy, 0):, max(dx, 0):] = m[:m.shape[0] - max(dy, 0), :m.shape[1] - max(dx, 0)]; return out

def blur(m, r):
    out = np.zeros_like(m); b = box(m > .002, int(r * K * 3.2)); out[b] = nd.gaussian_filter(m[b], r * K, truncate=3); return out

def extrude(m, depth):
    """Sides of a thick letter, darker towards the bottom."""
    n = int(depth * K); r = box(m > .02, n + 2); part = m[r]; alpha = part.copy(); far = np.zeros_like(part)
    for step in range(1, n + 1):
        s = np.zeros_like(part); s[step:] = part[:-step]; new = s > alpha; far[new] = step / n; alpha = np.maximum(alpha, s)
    far = nd.gaussian_filter(far, .8)[..., None]; out = np.zeros((*m.shape, 4), np.float32)
    out[r] = np.concatenate([np.array((158, 88, 26)) * (1 - far) + np.array((50, 18, 8)) * far, alpha[..., None]], -1)
    return out

def letters(canvas, name, bevel, depth=26, rim=17, backing=0):
    m = mask(name); body = np.maximum(m, shift(m, depth)); body = np.maximum(body, shift(m, depth / 2))
    if backing:
        # One solid dark plaque behind the word: nothing shows through between the letters.
        wide = grow(body, rim + backing); plaque = 1 - grow(1 - wide, backing); canvas = over(canvas, solid(blur(shift(plaque, 16), 16), (6, 3, 2), .75))
        canvas = over(canvas, solid(plaque, (46, 10, 12))); canvas = over(canvas, solid(plaque * blur(1 - plaque, 12), (14, 3, 4), .9))
    canvas = over(canvas, solid(blur(shift(grow(body, rim), 16), 16), (6, 3, 2), .75))
    canvas = over(canvas, solid(grow(body, rim), (30, 9, 6)))
    canvas = over(canvas, solid(grow(body, rim - 11) * (grow(body, rim - 15) < .5), (120, 62, 22), .55))
    canvas = over(canvas, extrude(m, depth))
    return over(canvas, lit(m, bevel, GOLD, flat=.66, sky=.34, strength=.95, chisel=True, smooth=1.5))

def behind(canvas, parts, rim=12):
    """Dark keyline and shadow that keep the pieces apart on any background."""
    m = np.maximum.reduce([p for p in parts])
    canvas = over(canvas, solid(blur(shift(grow(m, rim), 14), 14), (6, 3, 2), .6))
    return over(canvas, solid(grow(m, rim), (28, 10, 8)))

def swords(canvas, whole=True):
    blade, hilt = mask('blade'), mask('hilt')
    if not whole: blade[int((880 + 120) * K):] = 0; hilt[:] = 0
    canvas = behind(canvas, [blade, hilt])
    canvas = over(canvas, lit(blade, 60, STEEL, flat=.60, sky=.2, strength=1.15, chisel=True, smooth=1.1, grain=.006))
    canvas = over(canvas, solid(mask('fuller') * (blade > .5), (44, 58, 78), .5))
    return over(canvas, lit(hilt, 22, GOLD, flat=.56, chisel=True)) if whole else canvas

def shield(canvas, relief):
    plate, enamel = mask('plate'), mask('enamel')
    canvas = behind(canvas, [plate], 14)
    rim = plate * (1 - enamel)
    canvas = over(canvas, lit(rim, 34, GOLD, flat=.60, sky=.26, strength=.9, chisel=True, smooth=2))
    h, w = enamel.shape; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cy, cx = (880 + 120) * K, 1300 * K; r = np.hypot((xx - cx) / (560 * K), (yy - cy + 150 * K) / (640 * K))
    tone = .74 - .5 * r
    # Fine hexagon engraving over the enamel.
    s = 46 * K; q = xx / (s * np.sqrt(3)); row = yy / (s * 1.5); qa = np.abs((q + .5 * (np.floor(row) % 2)) % 1 - .5) * 2; rb = row % 1
    edge = np.minimum(np.abs(rb - (1 - qa) / 3), 1 - qa + (rb < .34) * 9); tone = tone - .05 * np.exp(-(edge / .035) ** 2)
    canvas = over(canvas, np.dstack([ramp(np.clip(tone, 0, 1), ENAMEL), enamel]))
    inner = enamel * blur(1 - enamel, 20); canvas = over(canvas, solid(np.clip(inner * 1.7, 0, 1), (20, 2, 6), .85))
    canvas = over(canvas, lit(mask('inlay'), 5, GOLD, flat=.58, smooth=.8))
    if relief:
        castle = mask('castle') * (1 - mask('castlecut'))
        canvas = over(canvas, solid(blur(shift(grow(castle, 5), 14), 9) * enamel, (14, 0, 4), .8))
        canvas = over(canvas, solid(grow(castle, 8), (44, 10, 8)))
        canvas = over(canvas, solid(mask('door'), (26, 8, 8))); canvas = over(canvas, solid(mask('gate') * mask('door'), (150, 92, 34)))
        canvas = over(canvas, lit(castle, 13, GOLD, flat=.70, sky=.42, strength=.95, smooth=1.5))
        inside = 1 - grow(1 - castle, 9); lines = mask('masonry') * inside
        canvas = over(canvas, solid(shift(lines, 3) * inside, (255, 236, 170), .5)); canvas = over(canvas, solid(lines, (120, 62, 14), .6))
    return canvas

def crown(canvas):
    body, band, gems = mask('crown'), mask('band'), mask('gems')
    canvas = behind(canvas, [body, band], 13)
    canvas = over(canvas, lit(body, 30, GOLD, flat=.66, sky=.3, chisel=True, smooth=2))
    canvas = over(canvas, solid(blur(grow(band, 4), 5) * np.maximum(body, band), (70, 28, 6), .7))
    canvas = over(canvas, lit(band, 13, GOLD, flat=.72, sky=.1, smooth=1.5))
    canvas = over(canvas, solid(grow(gems, 6), (62, 24, 6)))
    label, n = nd.label(gems > .5); order = sorted(range(1, n + 1), key=lambda i: nd.center_of_mass(label == i)[1])
    for i, part in enumerate(order):
        m = gems * nd.binary_dilation(label == part, iterations=3); canvas = over(canvas, lit(m, 12, SAPPHIRE if i % 2 else RUBY, flat=.5, sky=.5, smooth=1.2, grain=0))
    return canvas

def save(canvas, name, width, margin=26, square=False):
    ys, xs = np.where(canvas[..., 3] > .012); pad = int(margin * K)
    y0, y1, x0, x1 = max(ys.min() - pad, 0), min(ys.max() + pad, canvas.shape[0]), max(xs.min() - pad, 0), min(xs.max() + pad, canvas.shape[1])
    im = Image.fromarray(np.dstack([np.clip(canvas[..., :3], 0, 255), canvas[..., 3] * 255]).round().astype(np.uint8), 'RGBA').crop((x0, y0, x1, y1))
    if square:
        side = max(im.size); big = Image.new('RGBA', (side, side)); big.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2)); im = big
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS); im.save(OUT / name, optimize=True); print(name, im.size)

def blank(): return np.zeros((*mask('hex').shape, 4), np.float32)

if __name__ == '__main__':
    logo = crown(shield(swords(blank(), False), False)); logo = letters(letters(logo, 'hex', 30), 'empire', 32, backing=80); save(logo, 'logo-hexempire.png', 2000)
    save(crown(shield(swords(blank()), True)), 'emblem-hexempire.png', 1400)
    save(letters(blank(), 'line', 24, 20, 14), 'wordmark-hexempire.png', 2000)
