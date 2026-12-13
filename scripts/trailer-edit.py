"""Edit the trailer: 60 fps, 1920x1080, every cut on the beat of the music.

python scripts/trailer-edit.py            all frames and the silent picture
python scripts/trailer-edit.py 12.5 13.1  only these moments, as output/trailer/check/*.jpg
"""
import json, math, subprocess as sp, sys
from functools import lru_cache
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance
ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT / 'output/trailer'
W, H, FPS = 1920, 1080, 60
START, END = 47.6, 92.7                       # part of "Heroic Age" that is used, in seconds
BAR = 240 / 130.05
def at(bar, beat=0): return .06 + (bar + beat / 4) * BAR - START   # trailer time of a beat of the music
HIT = dict(sale=at(26), rulers=at(27, 2), logo=at(29), auction=at(30), place=at(33), growth=at(36), lands=at(38), chest=at(41), designs=at(43), crown=at(45), device=at(47), end=at(48))
LENGTH = END - START

def ease(k): k = min(max(k, 0), 1); return k * k * (3 - 2 * k)
def out(k, p=3): k = min(max(k, 0), 1); return 1 - (1 - k) ** p
def back(k, s=1.6): k = min(max(k, 0), 1) - 1; return 1 + (s + 1) * k ** 3 + s * k * k
def mix(a, b, k): return a + (b - a) * k

@lru_cache(160)
def picture(name): return Image.open(SRC / name).convert('RGB')
@lru_cache(64)
def title(name): return Image.open(SRC / 'titles' / f'{name}.png').convert('RGBA')
@lru_cache(8)
def art(name):
    im = Image.open(ROOT / name); return im.convert('RGBA' if im.mode in 'RGBA' and 'logo' in name else 'RGB')
@lru_cache(8)
def hero():
    im = art('marketing/trailer-source/hero.png').resize((2880, 1621), Image.LANCZOS); return im.filter(ImageFilter.UnsharpMask(2.2, 70, 2))
@lru_cache(4)
def scaled_logo(w): im = art('marketing/brand/logo-hexempire.png'); return im.resize((w, im.height * w // im.width), Image.LANCZOS)

def camera(im, cx, cy, zoom):
    """A window of the picture: centre (0..1) and zoom (1 = whole width)."""
    w = im.width / zoom; h = w * H / W
    if h > im.height: h = im.height; w = h * W / H
    x = min(max(cx * im.width - w / 2, 0), im.width - w); y = min(max(cy * im.height - h / 2, 0), im.height - h)
    return im.resize((W, H), Image.BICUBIC, box=(x, y, x + w, y + h))
def path(t, keys):
    """Smooth camera between (time, cx, cy, zoom) keys."""
    if t <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if t < b[0]: k = ease((t - a[0]) / (b[0] - a[0])); return tuple(mix(p, q, k) for p, q in zip(a[1:], b[1:]))
    return keys[-1][1:]
def film(scene, seconds):
    n = frames(scene); return picture(f'{scene}/{min(max(int(round(seconds * FPS)), 0), n - 1):04d}.jpg')
@lru_cache(32)
def frames(scene): return json.loads((SRC / scene / 'sounds.json').read_text())['frames']

def stamp(im, name, x, y, scale=1., alpha=1., angle=0):
    """Put a title with its centre at x, y."""
    if alpha <= .004: return
    t = title(name) if isinstance(name, str) else name
    if abs(scale - 1) > .002: t = t.resize((max(1, int(t.width * scale)), max(1, int(t.height * scale))), Image.BICUBIC)
    if angle: t = t.rotate(angle, Image.BICUBIC, expand=True)
    if alpha < .996: t = t.copy(); t.putalpha(t.getchannel('A').point(lambda v: int(v * alpha)))
    im.paste(t, (int(x - t.width / 2), int(y - t.height / 2)), t)
def dark(im, amount, colour=(8, 12, 14)): return Image.blend(im, Image.new('RGB', im.size, colour), amount) if amount > .003 else im

@lru_cache(2)
def shades():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r = np.hypot((xx / W - .5) * 1.1, yy / H - .5)
    vignette = 1 - .5 * np.clip((r - .42) / .36, 0, 1) ** 1.5
    right = np.clip((xx / W - .50) / .22, 0, 1) * .86; low = np.clip((yy / H - .80) / .16, 0, 1) * .8
    return vignette[..., None], right[..., None], low[..., None]
@lru_cache(2)
def embers():
    g = np.random.default_rng(5); return g.random((90, 6))
@lru_cache(12)
def spark(size):
    s = size * 6; yy, xx = np.mgrid[0:s, 0:s] - s / 2 + .5; d = np.hypot(xx, yy) / (s / 2); a = np.clip(1 - d, 0, 1) ** 2.6 * .9 + np.exp(-(d / .18) ** 2); return np.clip(a, 0, 1)[..., None] * np.array([255, 190, 92], np.float32)
def glow(a, x, y, size, power):
    s = spark(size); h, w = s.shape[:2]; x0, y0 = int(x - w / 2), int(y - h / 2); X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if X1 > X0 and Y1 > Y0: a[Y0:Y1, X0:X1] += s[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0] * power
def drift(a, t, power=1.):
    for x, y, s, v, p, q in embers():
        yy = (y - t * (.03 + v * .07)) % 1.1 - .05; xx = x + .016 * math.sin(t * (1 + p) + q * 6.3)
        glow(a, xx * W, yy * H, 2 + int(s * 4), power * (.35 + .65 * abs(math.sin(t * 2 * p + q * 9))) * .8)
def burst(a, t, cx, cy, count=110, reach=900, seed=1):
    if not 0 <= t < 1.5: return
    g = np.random.default_rng(seed); ang, v, s = g.random(count) * math.tau, .25 + g.random(count) * .75, g.integers(2, 6, count); k = out(t / 1.3, 3)
    for q, w, z in zip(ang, v, s): glow(a, cx + math.cos(q) * w * reach * k, cy + math.sin(q) * w * reach * .62 * k + 170 * t * t, int(z), max(0, 1 - t / 1.4))
def rays(a, t, cx, cy, power):
    if power <= .01: return
    yy, xx = np.mgrid[0:H:4, 0:W:4].astype(np.float32); ang = np.arctan2(yy - cy, xx - cx); d = np.hypot(xx - cx, yy - cy) / 1100
    v = (np.clip(np.sin(ang * 11 + t * .5), 0, 1) ** 2 * .6 + np.clip(np.sin(ang * 7 - t * .35), 0, 1) ** 3 * .6) * np.clip(1 - d, 0, 1) ** 1.3 * power
    v = np.asarray(Image.fromarray((v * 255).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), np.float32)[..., None] / 255
    a += v * np.array([255, 205, 120], np.float32) * .62

def headline(im, t, name, hold=.86):
    """The chapter title: slams in over the blurred scene, then gives way to the game."""
    if t > hold + .3: return im
    gone = ease((t - hold) / .28); base = im.resize((W // 8, H // 8), Image.BILINEAR).filter(ImageFilter.GaussianBlur(2.4)).resize((W, H), Image.BICUBIC)
    im = Image.blend(dark(ImageEnhance.Color(ImageEnhance.Brightness(base).enhance(1.25)).enhance(1.35), .30), im, gone) if gone < 1 else im
    scale = min(1, 1600 / (title(name).width - 120)) * (mix(1.55, 1, out(t / .16, 2)) + .03 * t) * (1 + .5 * gone); im = im.copy(); stamp(im, name, W / 2, H / 2 - 4, scale, min(1, t / .07) * (1 - gone)); return im

CELLS = [(x * 150 + (y % 2) * 75, y * 130) for y in range(-1, 10) for x in range(-1, 15)]
def hexwipe(old, new, k):
    """Hexagons open from the middle and show the next scene behind golden edges."""
    mask, rim = Image.new('L', (W // 2, H // 2), 0), Image.new('L', (W // 2, H // 2), 0); dm, dr = ImageDraw.Draw(mask), ImageDraw.Draw(rim)
    for x, y in CELLS:
        d = math.hypot(x - W / 2, y - H / 2) / 1100; q = min(max((k * 1.9 - d) / .72, 0), 1)
        if q <= 0: continue
        for draw, r, v in ((dr, 94 * back(q, .9) + 5, int(255 * (1 - max(0, q - .55) / .45))), (dm, 94 * back(q, .9), 255)):
            draw.polygon([((x + r * math.sin(i * math.pi / 3)) / 2, (y - r * math.cos(i * math.pi / 3)) / 2) for i in range(6)], fill=v)
    mask, rim = mask.resize((W, H), Image.BILINEAR), rim.resize((W, H), Image.BILINEAR)
    old = old.copy(); old.paste(Image.new('RGB', (W, H), (255, 214, 118)), (0, 0), rim); old.paste(new, (0, 0), mask); return old

# ---- the scenes; each gets its own time, starting at its cut ----
def intro(t):
    k = t / (HIT['logo'] - 0); im = camera(hero(), mix(.40, .66, ease(k)), mix(.60, .46, ease(k)), mix(1.50, 1.22, ease(k)))
    im = dark(im, mix(.62, .28, ease(t / 4)), (6, 10, 22))
    rt = t - HIT['rulers']
    if rt > 0: im = dark(im, .34 * ease(rt / .5))
    im = im.copy(); s = t - HIT['sale'] + .06; stamp(im, 'land', W / 2, H / 2, 1 + .035 * s, min(ease(s / .5), 1 - ease((t - HIT['rulers'] + .30) / .28)))
    for i in range(4):
        q = rt - i * BAR / 4
        if q > 0: stamp(im, f'ruler-{i + 1}', W / 2 + (i - 1.5) * 440, 420, .94 * mix(1.5, 1, out(q / .17, 2)) + .012 * rt, min(1, q / .06))
    q = rt - BAR
    if q > 0: stamp(im, 'rulers', W / 2, 850, 1 + .03 * q, ease(q / .18))
    return im, dict(embers=.8)
def logo(t):
    im = dark(camera(hero(), .66, .46, 1.22 + .05 * out(t / 2)), .36 - .1 * out(t)); mark = scaled_logo(1080); s = mix(1.9, 1, out(t / .17, 2.4)) + .022 * t
    im = im.copy(); stamp(im, mark, W / 2, H / 2, s, min(1, t / .06)); return im, dict(embers=1, rays=.8 * math.exp(-t * .5), under=True)
def auction(t):
    s = t - (at(32) - HIT['auction'] - 3.033)
    im = camera(film('auction', max(s, 0)), *path(s, [(.3, .31, .42, 1.42), (.9, .31, .42, 1.46), (1.35, .33, .74, 1.62), (2.6, .36, .76, 1.66), (2.98, .38, .72, 1.56), (3.3, .345, .55, 1.3), (6, .37, .53, 1.2)]))
    return headline(im, t, 'outbid'), {}
def place(t):
    s = t - (at(35) - HIT['place'] - 2.267)
    im = camera(film('place', min(max(s, 0), 3.28)), *path(s, [(.2, .42, .56, 1.2), (1.3, .41, .58, 1.24), (2.25, .41, .58, 1.25), (2.5, .41, .60, 1.33), (4.2, .40, .61, 1.4)]))
    return headline(im, t, 'build'), dict(burst=(s - 2.267, 500, 400), flash=.35 * math.exp(-(s - 2.267) * 8) if s >= 2.267 else 0)
def side(im): return Image.fromarray((np.asarray(im, np.float32) * (1 - shades()[1]) + np.array([9, 20, 16], np.float32) * shades()[1]).astype(np.uint8))
def growth(t):
    step = BAR / 4; n = min(int(t / step), 7); q = t - n * step; im = camera(picture(f'growth/round-{n + 2}.jpg'), .558, .608, 1.33 + .02 * t + .022 * math.exp(-q * 9)); im = side(im)
    for i, w in enumerate(('connect', 'multiply', 'prosper')):
        p = t - i * 2 * step
        if p > 0: stamp(im, w, 1450, 350 + i * 190, mix(1.5, 1, out(p / .15, 2)) + .01 * p, min(1, p / .06))
    return im, dict(flash=.16 * math.exp(-q * 12))
def lands(t):
    step = BAR / 2; n = min(int(t / step), 5); q = t - n * step; sgn = 1 if n % 2 == 0 else -1
    def land(i, q): return camera(picture(f'lands/land-{i + 1}.jpg'), .335 + (1 if i % 2 == 0 else -1) * .018 * (q / step - .5), .555, 1.5 + .05 * q / step)
    im = land(n, q)
    if n and q < .16: k = out(q / .16, 2); old = land(n - 1, q + step); base = Image.new('RGB', (W, H)); base.paste(old, (int(-sgn * W * k), 0)); base.paste(im, (int(sgn * W * (1 - k)), 0)); im = base
    a = np.asarray(im, np.float32) * (1 - shades()[2]); im = Image.fromarray(a.astype(np.uint8)); p = t - .05
    stamp(im, 'conquer', W / 2, 978, mix(1.4, 1, out(p / .18, 2)) + .004 * t, min(1, max(0, p / .08))); return im, {}
def chest(t):
    s = t - (at(42) - HIT['chest'] - 1.5); im = camera(film('chest', max(s, 0)), *path(s, [(0, .5, .52, 1.25), (.5, .5, .50, 1.3), (1.45, .5, .42, 1.62), (1.62, .5, .46, 1.42), (4, .5, .47, 1.5)]))
    return headline(im, t, 'treasure', .58), dict(burst=(s - 1.5, 960, 470), white=.75 * math.exp(-max(s - 1.5, 0) * 7) if s >= 1.5 else 0)
BIOMES = ['greenvale', 'frostmarch', 'emberwild', 'saffrondunes', 'jadehighlands', 'ambercoast', 'reedfen', 'mix']; LABEL = ['greenvale', 'frostmarch', 'emberwild', 'saffron', 'jade', 'amber', 'reedfen', 'your']
def designs(t):
    step = BAR / 4; n = min(int(t / step), 7); q = t - n * step; b = BIOMES[n]; im = side(camera(picture('growth/round-9.jpg' if b == 'mix' else f'designs/{b}.jpg'), .558, .608, 1.33 + .03 * t + .03 * math.exp(-q * 9)))
    k = mix(1.5, 1, out(t / .15, 2)); stamp(im, 'collect', 1450, 400, k, min(1, t / .06)); stamp(im, 'designs', 1450, 515, k, min(1, t / .06)); stamp(im, 'b-' + LABEL[n], 1450, 668, 1 + .12 * math.exp(-q * 10), 1)
    return im, dict(flash=.22 * math.exp(-q * 11))
def crown(t):
    s = t - .78; im = camera(film('victory', max(s, 0)), *path(s, [(0, .5, .44, 1.3), (1.0, .5, .44, 1.42), (3.2, .5, .46, 1.56)])); return headline(im, t, 'crown', .76), dict(burst=(s - .1, 960, 420))
def device(t):
    im = dark(camera(hero(), .7, .45, 1.2 + .03 * t).filter(ImageFilter.GaussianBlur(9)), .42).copy(); k = back((t + .2) / .34, 1.1); stamp(im, 'desk', mix(-700, 800, k), 445, .98); k = back((t + .08) / .34, 1.1); stamp(im, 'phone', mix(2500, 1500, k), 478, .98)
    q = t - .23; stamp(im, 'device', W / 2, 962, mix(1.4, 1, out(q / .15, 2)), min(1, max(0, q / .06))); return im, dict(embers=.5)
def end(t):
    im = dark(camera(hero(), .60, .46, 1.10 + .012 * t), .24).copy(); mark = scaled_logo(980); stamp(im, mark, W / 2, 440, mix(1.8, 1, out(t / .17, 2.4)) + .008 * t, min(1, t / .06))
    q = t - BAR / 4; stamp(im, 'free', W / 2, 922, mix(1.4, 1, out(q / .16, 2)), min(1, max(0, q / .07))); stamp(im, 'credit', W / 2, 1046, 1, .9 * ease((t - 1) / .5))
    return im, dict(embers=1, rays=.75 * math.exp(-t * .3), burst=(t, 960, 440), under=True)
ORDER = [('sale', intro, 0), ('logo', logo, HIT['logo']), ('auction', auction, HIT['auction']), ('place', place, HIT['place']), ('growth', growth, HIT['growth']), ('lands', lands, HIT['lands']), ('chest', chest, HIT['chest']), ('designs', designs, HIT['designs']), ('crown', crown, HIT['crown']), ('device', device, HIT['device']), ('end', end, HIT['end'])]
WIPES, WIPE = {'place', 'lands', 'designs', 'device'}, .36
PUNCH = {'logo': 1, 'auction': .55, 'growth': .45, 'chest': .4, 'crown': .5, 'end': 1}

def frame(n):
    t = n / FPS; i = max(j for j, s in enumerate(ORDER) if t >= s[2] - 1e-6); name, fn, start = ORDER[i]; q = t - start; im, fx = fn(q)
    if i + 1 < len(ORDER) and ORDER[i + 1][0] in WIPES and ORDER[i + 1][2] - t < WIPE / 2:
        nxt = ORDER[i + 1]; im = hexwipe(im, nxt[1](0)[0], .5 - (nxt[2] - t) / WIPE)
    elif name in WIPES and q < WIPE / 2: prev = ORDER[i - 1]; im = hexwipe(prev[1](start - prev[2] + q)[0], im, .5 + q / WIPE)
    p = PUNCH.get(name, 0); a = np.asarray(im, np.float32)
    if p and q < .5:
        e = math.exp(-q * 8) * p; dx, dy = int(16 * e * math.sin(q * 83)), int(13 * e * math.cos(q * 71))
        if dx or dy: a = np.roll(a, (dy, dx), (0, 1))
    a = a * shades()[0] if a.flags.writeable else np.array(a) * shades()[0]
    if fx.get('rays'):
        before = a.copy(); rays(a, t, W / 2, H * .44, fx['rays'])
        mark = scaled_logo(1080 if name == 'logo' else 980); m = np.zeros((H, W), np.float32); x, y = (W - mark.width) // 2, int((H / 2 if name == 'logo' else 440) - mark.height / 2)
        ya, yb = max(y, 0), min(y + mark.height, H); m[ya:yb, x:x + mark.width] = np.asarray(mark.getchannel('A'), np.float32)[ya - y:yb - y] / 255; a = a * (1 - m[..., None] * .82) + before * m[..., None] * .82
    if fx.get('embers'): drift(a, t, fx['embers'])
    if fx.get('burst'): burst(a, *fx['burst'])
    if name == 'logo': burst(a, q, 960, 540, 130, 1100, 3)
    w = max(fx.get('white', 0), p * .85 * math.exp(-q * 13) if p else 0, fx.get('flash', 0)); a += (np.array([255, 240, 205], np.float32) - a) * w
    a *= ease(t / .55) * (1 - ease((t - (LENGTH - .75)) / .7)); return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def save(n): frame(n).save(SRC / 'cut' / f'{n:05d}.jpg', quality=96, subsampling=0); return n
if __name__ == '__main__':
    if len(sys.argv) > 1:
        (SRC / 'check').mkdir(exist_ok=True)
        for v in map(float, sys.argv[1:]): frame(int(v * FPS)).save(SRC / 'check' / f'{v:06.2f}.jpg', quality=90)
        raise SystemExit
    (SRC / 'cut').mkdir(exist_ok=True); total = int(LENGTH * FPS)
    with Pool(10) as pool:
        for k, _ in enumerate(pool.imap_unordered(save, range(total), chunksize=12)):
            if k % 400 == 0: print(k, '/', total, flush=True)
    sp.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS), '-i', str(SRC / 'cut/%05d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', str(SRC / 'picture.mp4')], check=True); print('picture ready')
