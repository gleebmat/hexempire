"""Store covers, icons and the studio logo from the key art and the HexEmpire logo. Covers carry the title only."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
ROOT = Path(__file__).resolve().parents[1]
BRAND, KIT = ROOT / 'marketing/brand', ROOT / 'marketing/store-kit'
HERO = Image.open(ROOT / 'marketing/trailer-source/hero.png').convert('RGB')
LOGO, EMBLEM = (Image.open(BRAND / f'{n}-hexempire.png') for n in ('logo', 'emblem'))

def cover(size, centre, zoom, logo, dark):
    """centre: point of the key art in the middle of the frame (0..1); logo: (x, y, width) as parts of the frame; dark: (x, y, radius, strength)."""
    w, h = size; W, H = w * 2, h * 2
    scale = max(W / HERO.width, H / HERO.height) * zoom; cw, ch = W / scale, H / scale
    x = min(max(centre[0] * HERO.width - cw / 2, 0), HERO.width - cw); y = min(max(centre[1] * HERO.height - ch / 2, 0), HERO.height - ch)
    im = HERO.resize((W, H), Image.LANCZOS, box=(x, y, x + cw, y + ch))
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.12)).enhance(1.05)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r = np.hypot((xx / W - dark[0]) * (W / min(W, H)), (yy / H - dark[1]) * (H / min(W, H))) / dark[2]
    shade = 1 - dark[3] * np.exp(-r ** 2 * 1.3); edge = np.hypot(xx / W - .5, yy / H - .5); shade *= 1 - .42 * np.clip((edge - .42) / .34, 0, 1)
    a = np.asarray(im, np.float32) * shade[..., None]; a[..., 2] += (1 - shade) * 10
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA')
    if logo is None: return im.convert('RGB').resize(size, Image.LANCZOS)
    lw = int(logo[2] * W); mark = LOGO.resize((lw, LOGO.height * lw // LOGO.width), Image.LANCZOS)
    at = (int(logo[0] * W - lw / 2), int(logo[1] * H - mark.height / 2))
    glow = Image.new('RGBA', im.size); glow.paste((255, 196, 96, 255), at, mark.getchannel('A')); glow = glow.filter(ImageFilter.GaussianBlur(W * .022)); glow.putalpha(glow.getchannel('A').point(lambda v: int(v * .55)))
    im.alpha_composite(glow); im.alpha_composite(mark, at)
    return im.convert('RGB').resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 45, 2))

def icon(size, pad=.04, rounded=False):
    """The emblem on deep green: studio logo, app icon, favicon."""
    s = 1024; yy, xx = np.mgrid[0:s, 0:s].astype(np.float32); r = np.hypot(xx / s - .5, yy / s - .44) / .72
    t = np.clip(1 - r, 0, 1)[..., None]; a = np.array((12, 26, 24)) * (1 - t) + np.array((58, 112, 92)) * t
    ang = np.arctan2(yy / s - .44, xx / s - .5); a *= (1 + .07 * np.cos(ang * 16) * np.clip(r * 1.4, 0, 1))[..., None]
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA'); w = int(s * (1 - 2 * pad)); e = EMBLEM.resize((w, EMBLEM.height * w // EMBLEM.width), Image.LANCZOS)
    im.alpha_composite(e, ((s - w) // 2, (s - e.height) // 2 + 4))
    return im.convert('RGB').resize((size, size), Image.LANCZOS)

if __name__ == '__main__':
    (KIT / 'y8').mkdir(exist_ok=True)
    for name, args in {
        'crazygames-cover-landscape-1920x1080': ((1920, 1080), (.5, .5), 1, (.335, .49, .53), (.33, .5, .62, .5)),
        'crazygames-cover-portrait-800x1200': ((800, 1200), (.80, .5), 1, (.5, .70, .94), (.5, .72, .62, .52)),
        'crazygames-cover-square-800x800': ((800, 800), (.80, .42), 1.06, (.5, .64, .84), (.5, .66, .6, .5)),
        'itch-cover-630x500': ((630, 500), (.74, .46), 1.02, (.5, .58, .78), (.5, .6, .62, .5)),
        'y8/card-760x570': ((760, 570), (.74, .46), 1, (.5, .58, .76), (.5, .6, .62, .5)),
        'wide-cover-1280x720': ((1280, 720), (.5, .5), 1, (.335, .49, .53), (.33, .5, .62, .5)),
        'banner-1024x500': ((1024, 500), (.5, .42), 1, (.34, .5, .46), (.34, .5, .7, .5)),
    }.items():
        cover(*args).save(KIT / f'{name}.jpg', quality=93, subsampling=0)
    icon(1000).save(BRAND / 'studio-logo-1000.png'); icon(512, .03).save(BRAND / 'icon-512.png'); icon(192, .01).save(BRAND / 'icon-192.png')
    print('covers ready')
