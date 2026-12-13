"""Silent store previews (16:9 and 2:3, under 20 seconds, cover first, no captions).

node scripts/trailer-capture.cjs && node scripts/trailer-capture.cjs --portrait && python scripts/cut-store-videos.py
"""
import math, subprocess as sp
from functools import lru_cache
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; SRC, KIT = ROOT / 'output/trailer', ROOT / 'marketing/store-kit'; FPS = 30
BIOMES = ['greenvale', 'frostmarch', 'emberwild', 'saffrondunes', 'jadehighlands', 'ambercoast', 'reedfen']
# scene, length, first second of the footage, camera (centre x, centre y, zoom) from -> to on the wide picture
CUT = [('cover', .9), ('auction', 4.4, .45, (.40, .5, 1.12), (.42, .52, 1.2)), ('place', 2.9, .55, (.43, .55, 1.16), (.41, .58, 1.3)), ('growth', 2.4, 0, (.46, .6, 1.3), (.46, .6, 1.38)), ('lands', 2.7, 0, (.5, .5, 1), (.48, .5, 1.08)),
       ('chest', 2.3, 1.0, (.5, .5, 1.3), (.5, .47, 1.5)), ('designs', 1.75, 0, (.46, .6, 1.3), (.46, .6, 1.38)), ('victory', 2.2, 0, (.5, .5, 1.05), (.5, .48, 1.25))]

@lru_cache(80)
def picture(path): return Image.open(path).convert('RGB')
def source(scene, t, start, tall):
    d = SRC / (('tall-' if tall else '') + scene)
    if scene == 'growth': return d / f'round-{min(int(t / .3), 7) + 2}.jpg'
    if scene == 'designs': return d / f'{BIOMES[min(int(t / .25), 6)]}.jpg'
    if scene == 'lands': return d / f'land-{min(int(t / .45), 5) + 1}.jpg'
    return d / f'{int((start + t) * 60):04d}.jpg'
for tall, size, cover, name in ((False, (1920, 1080), 'crazygames-cover-landscape-1920x1080', 'HexEmpire-preview-landscape-1920x1080'), (True, (1080, 1620), 'crazygames-cover-portrait-800x1200', 'HexEmpire-preview-portrait-1080x1620')):
    out = KIT / f'{name}.mp4'; total = 0
    ff = sp.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % size, '-r', str(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '3700k', '-bufsize', '7M', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out)], stdin=sp.PIPE)
    for scene, length, *rest in CUT:
        for i in range(round(length * FPS)):
            t = i / FPS; k = t / length; k = k * k * (3 - 2 * k)
            if scene == 'cover': im = picture(KIT / f'{cover}.jpg').resize(size, Image.LANCZOS)
            else:
                start, a, b = rest; im = picture(source(scene, t, start, tall)); cx, cy, zoom = [p + (q - p) * k for p, q in zip(a, b)]
                beat = {'growth': .3, 'designs': .25, 'lands': .45}.get(scene)
                if tall: cx, cy, zoom = .5, .5 if scene not in ('lands',) else .3, 1 + .05 * k
                zoom += .03 * math.exp(-(t % beat) * 14) if beat else .05 * math.exp(-t * 12)
                w, h = im.width / zoom, im.height / zoom; x = min(max(cx * im.width - w / 2, 0), im.width - w); y = min(max(cy * im.height - h / 2, 0), im.height - h); im = im.resize(size, Image.BICUBIC, box=(x, y, x + w, y + h))
            ff.stdin.write(im.tobytes()); total += 1
    ff.stdin.close(); ff.wait(); print(name, round(total / FPS, 2), 'seconds', out.stat().st_size // 1024, 'KB')
