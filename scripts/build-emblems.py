"""Build menu emblems and the blocked-ground hex from the game's own painted pieces, and tidy cut-out art.

python scripts/build-emblems.py
"""
import math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageEnhance
ROOT = Path(__file__).resolve().parents[1]
UI, CORE, TREASURY = ROOT / 'assets/ui', ROOT / 'assets/ui/core', ROOT / 'assets/ui/treasury'

def core(prefix, size):
    return Image.open(next(CORE.glob(prefix + '-*.webp'))).convert('RGBA').resize((size, size), Image.LANCZOS)

def hexagon(cx, cy, r):
    return [(cx + r * math.sin(math.radians(60 * i)), cy - r * math.cos(math.radians(60 * i))) for i in range(6)]

def shade(image, offset, blur, alpha):
    """The image with a soft shadow under it."""
    shadow = Image.new('RGBA', image.size, (16, 12, 6, 0))
    shadow.putalpha(image.getchannel('A').filter(ImageFilter.GaussianBlur(blur)).point(lambda a: int(a * alpha)))
    out = Image.new('RGBA', image.size)
    out.alpha_composite(shadow, (0, offset))
    out.alpha_composite(image)
    return out

def realm():
    """Conquest: a small kingdom of connected lands around its castle."""
    r, side = 190, 1160
    board = Image.new('RGBA', (side, side))
    step, cx, cy = r * math.sqrt(3), side / 2, side / 2 + 40
    ring = [('f', step / 2, -1.5 * r), ('g', step, 0), ('w', step / 2, 1.5 * r), ('p', -step / 2, 1.5 * r), ('m', -step, 0), ('d', -step / 2, -1.5 * r)]
    for name, dx, dy in ring + [('q', 0, 0)]:
        tile = Image.new('RGBA', board.size)
        tile.paste(core(name, 2 * r), (int(cx + dx - r), int(cy + dy - r)))
        mask = Image.new('L', board.size)
        ImageDraw.Draw(mask).polygon(hexagon(cx + dx, cy + dy, r - 3), fill=255)
        tile.putalpha(ImageChops.multiply(tile.getchannel('A'), mask))
        # The same dark rim the tiles have on the board, with light from above.
        edge = ImageDraw.Draw(tile)
        points = hexagon(cx + dx, cy + dy, r - 7)
        edge.line(points + points[:2], fill=(30, 26, 18, 255), width=11, joint='curve')
        edge.line([points[5], points[0], points[1]], fill=(222, 190, 120, 150), width=4, joint='curve')
        board.alpha_composite(tile)
    castle = Image.open(next(CORE.glob('castle-*.webp'))).convert('RGBA')
    castle = castle.crop(castle.getbbox())
    width = int(2.02 * r)
    castle = castle.resize((width, castle.height * width // castle.width), Image.LANCZOS)
    board.alpha_composite(castle, (int(cx - width / 2), int(cy + r * .98 - castle.height)))
    board = shade(board, 16, 14, .75)
    board = board.crop(board.getbbox())
    board.thumbnail((420, 420), Image.LANCZOS)
    board.save(UI / 'conquest-realm.webp', quality=88, method=6)

def crag():
    """Blocked ground: snow-capped peaks painted with the game's own rock textures on ash."""
    size = 512
    ground = ImageEnhance.Brightness(core('ash-plain', size).convert('RGB')).enhance(.5).convert('RGBA')
    rock = core('snowy-ridges', size).convert('RGB')
    dark = core('deep-iron-seams', size).convert('RGB')
    rng = random.Random(11)

    def ridge(a, b, rough):
        points = [a, b]
        for depth in range(5):
            nxt = [points[0]]
            for p, q in zip(points, points[1:]):
                nxt += [((p[0] + q[0]) / 2 + rng.uniform(-rough, rough) * .5, (p[1] + q[1]) / 2 + rng.uniform(-rough, rough)), q]
            points, rough = nxt, rough * .55
        return points

    out = ground
    for peak, left, right, base, snow in (((176, 186), (74, 362), (282, 374), 378, .34), ((308, 104), (178, 392), (434, 384), 396, .40)):
        outline = ridge(left, peak, 15) + ridge(peak, right, 15) + [(right[0] - 40, base + 8), ((left[0] + right[0]) / 2, base + 16), (left[0] + 40, base + 8)]
        mask = Image.new('L', (size, size)); ImageDraw.Draw(mask).polygon(outline, fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(.8))
        body = ImageEnhance.Color(ImageEnhance.Brightness(dark).enhance(1.25)).enhance(.55).convert('RGBA')
        # Snow lies on top and follows the ridge down.
        cap = Image.new('L', (size, size)); height = base - peak[1]; line = peak[1] + height * snow
        zig = [(left[0], peak[1] - 40), (right[0], peak[1] - 40)]
        teeth = [(x, line + (26 if i % 2 else -22) + rng.uniform(-9, 9)) for i, x in enumerate(range(right[0], left[0], -17))]
        ImageDraw.Draw(cap).polygon(zig + teeth, fill=255)
        body.paste(ImageEnhance.Brightness(rock).enhance(1.12), mask=cap.filter(ImageFilter.GaussianBlur(1.6)))
        # Light from the left, shade on the right slope.
        shadow = Image.new('L', (size, size))
        ImageDraw.Draw(shadow).polygon([peak] + ridge(peak, (peak[0] + 18, base + 20), 20) + [(right[0] + 10, base + 20), right], fill=130)
        body = Image.composite(ImageEnhance.Brightness(body.convert('RGB')).enhance(.5).convert('RGBA'), body, shadow.filter(ImageFilter.GaussianBlur(5)))
        rim = ImageChops.subtract(mask.filter(ImageFilter.MaxFilter(7)), mask)
        under = Image.new('L', (size, size)); ImageDraw.Draw(under).ellipse((left[0] - 10, base - 26, right[0] + 34, base + 44), fill=150)
        out.paste((14, 15, 13, 255), mask=under.filter(ImageFilter.GaussianBlur(12)))
        out.paste((24, 25, 22, 255), mask=rim)
        out.paste(body, mask=mask)
    # Cut to the hex itself, so the picture can sit on the board without a mask.
    mask = Image.new('L', (size, size)); ImageDraw.Draw(mask).polygon(hexagon(size / 2, size / 2, size / 2), fill=255)
    out = out.convert('RGB').convert('RGBA'); out.putalpha(mask)
    out.resize((256, 256), Image.LANCZOS).save(UI / 'crag.webp', quality=88, method=6)

def wheel():
    """Daily spin: the prize wheel of the spin page, small and shaded."""
    s, c = 1200, 600
    im = Image.new('RGBA', (s, s)); d = ImageDraw.Draw(im)
    def disc(r, fill): d.ellipse((c - r, c - r, c + r, c + r), fill=fill)
    disc(560, (74, 42, 18, 255)); disc(546, (214, 160, 78, 255)); disc(520, (245, 209, 134, 255)); disc(500, (158, 104, 44, 255)); disc(474, (64, 38, 20, 255))
    for i in range(8):
        d.pieslice((c - 462, c - 462, c + 462, c + 462), i * 45 - 112.5, i * 45 - 67.5, fill=(150, 47, 39, 255) if i % 2 else (38, 96, 74, 255))
    for i in range(8):
        a = math.radians(i * 45 + 22.5); d.line((c, c, c + 462 * math.cos(a), c + 462 * math.sin(a)), fill=(231, 190, 110, 255), width=13)
    for i in range(16):
        a = math.radians(i * 22.5); x, y = c + 510 * math.cos(a), c + 510 * math.sin(a); d.ellipse((x - 15, y - 15, x + 15, y + 15), fill=(255, 244, 203, 255))
    disc(150, (84, 50, 22, 255)); disc(138, (236, 192, 108, 255)); disc(116, (150, 96, 42, 255))
    light = Image.new('L', (s, s)); ImageDraw.Draw(light).ellipse((90, 20, 900, 760), fill=95)
    glow = Image.new('RGBA', (s, s), (255, 246, 214, 0)); glow.putalpha(ImageChops.multiply(light.filter(ImageFilter.GaussianBlur(150)), im.getchannel('A')))
    im.alpha_composite(glow)
    gloom = Image.new('L', (s, s)); ImageDraw.Draw(gloom).ellipse((380, 520, 1280, 1330), fill=150)
    dusk = Image.new('RGBA', (s, s), (22, 10, 4, 0)); dusk.putalpha(ImageChops.multiply(gloom.filter(ImageFilter.GaussianBlur(130)), im.getchannel('A')))
    im.alpha_composite(dusk)
    crown = tidy(Image.open(UI / 'hall-crown.webp').convert('RGBA')); crown.thumbnail((196, 196), Image.LANCZOS)
    im.alpha_composite(crown, (c - crown.width // 2, c - crown.height // 2 - 6))
    d.polygon([(c - 64, 4), (c + 64, 4), (c, 142)], fill=(84, 46, 18, 255)); d.polygon([(c - 48, 12), (c + 48, 12), (c, 118)], fill=(255, 222, 138, 255))
    im.resize((240, 240), Image.LANCZOS).save(TREASURY / 'wheel.webp', quality=90, method=6)

def tidy(image):
    """Drop leftovers of neighbouring sprites: keep only the tallest and widest solid band."""
    for axis in (0, 1):
        alpha = image.getchannel('A'); w, h = alpha.size; px = alpha.load()
        solid = [any(px[x, y] > 10 for x in range(w)) for y in range(h)] if axis == 0 else [any(px[x, y] > 10 for y in range(h)) for x in range(w)]
        bands, start = [], None
        for i, on in enumerate(solid + [False]):
            if on and start is None: start = i
            if not on and start is not None: bands.append((start, i)); start = None
        a, b = max(bands, key=lambda band: band[1] - band[0])
        box = (0, a, w, b) if axis == 0 else (a, 0, b, h)
        clean = Image.new('RGBA', image.size); clean.paste(image.crop(box), box[:2]); image = clean
    return image

def tidy_files():
    files = [*TREASURY.glob('badge-*.webp'), *TREASURY.glob('chest-*.webp'), *TREASURY.glob('open-*.webp'), *TREASURY.glob('medal-*.webp'), *TREASURY.glob('key-*.webp'),
             UI / 'hall-crown.webp', *(ROOT / 'assets/icons/table').glob('*.webp')]
    for file in files:
        before = Image.open(file).convert('RGBA'); after = tidy(before)
        big = file.name.startswith('key-') and max(after.size) > 320
        if big: after.thumbnail((320, 320), Image.LANCZOS)
        if big or ImageChops.difference(before.getchannel('A'), after.getchannel('A')).getextrema()[1] > 10:
            after.save(file, quality=90, method=6); print('tidied', file.name)

realm(); crag(); tidy_files(); wheel()
