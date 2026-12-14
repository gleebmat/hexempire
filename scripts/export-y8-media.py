"""Everything the Media tab of Y8 asks for, at its exact sizes. Writes marketing/store-kit/y8.

node scripts/export-store-kit.cjs --y8 && node scripts/trailer-capture.cjs play play43 && python scripts/build-covers.py && python scripts/export-y8-media.py
"""
import subprocess as sp
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; KIT = ROOT / 'marketing/store-kit'; OUT = KIT / 'y8'; OUT.mkdir(exist_ok=True)

def save(im, size, name): im.convert('RGB').resize(size, Image.LANCZOS).save(OUT / f'{name}.jpg', quality=92, subsampling=0)
for shot in sorted((ROOT / 'output/y8').glob('*.png')):
    kind = shot.stem.split('-')[0]; save(Image.open(shot), (1280, 720) if kind == 'wide' else (760, 570), shot.stem)
for i, name in enumerate(('1-hero', '2-build', '4-conquest'), 1):
    for kind in ('landscape', 'portrait'): (OUT / f'promo-{kind}-{i}.jpg').write_bytes((KIT / 'captioned' / f'{kind}-{name}.jpg').read_bytes())
# Uncut recordings: Y8 does not accept trailers or edited clips.
for scene, name in (('play', 'gameplay-1920x1080'), ('play43', 'gameplay-960x720')):
    sp.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '60', '-i', str(ROOT / 'output/trailer' / scene / '%04d.jpg'), '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '3000k', '-bufsize', '6M', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT / f'{name}.mp4')], check=True)
print('Y8 media ready')
