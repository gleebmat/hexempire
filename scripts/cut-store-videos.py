"""Cut the store preview videos from the footage of `node scripts/export-store-kit.cjs video` (needs ffmpeg on PATH)."""
import json, subprocess as sp
from pathlib import Path
root = Path(__file__).resolve().parents[1]
raw, kit = root / 'output/store-video', root / 'marketing/store-kit'
marks = json.loads((raw / 'marks.json').read_text())

def seconds(file):
    return float(sp.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(file)]))

for kind, (w, h), cover, name in (
    ('landscape', (1920, 1080), 'crazygames-cover-landscape-1920x1080.jpg', 'HexEmpire-preview-landscape-1920x1080'),
    ('portrait', (1080, 1620), 'crazygames-cover-portrait-800x1200.jpg', 'HexEmpire-preview-portrait-1080x1620')):
    source = raw / f'{kind}.webm'
    # The recording starts before the first mark, so align both ends.
    shift = seconds(source) - marks[kind][-1]['to'] - .05
    inputs = ['-loop', '1', '-t', '1.2', '-i', str(kit / cover)]
    filters = [f'[0:v]scale={w}:{h},setsar=1,fps=30,format=yuv420p[v0]']
    for i, mark in enumerate(marks[kind], 1):
        start = mark['from'] + shift + (.5 if mark['id'] == 'map' else .15)
        inputs += ['-ss', f'{start:.2f}', '-t', f"{mark['to'] + shift - start:.2f}", '-i', str(source)]
        filters.append(f'[{i}:v]scale={w}:{h}:flags=lanczos,setsar=1,fps=30,format=yuv420p[v{i}]')
    count = len(marks[kind]) + 1
    filters.append(''.join(f'[v{i}]' for i in range(count)) + f'concat=n={count}:v=1:a=0[out]')
    full = kit / f'{name}.mp4'
    encode = ['-an', '-c:v', 'libx264', '-preset', 'slow', '-movflags', '+faststart']
    sp.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(filters), '-map', '[out]', *encode, '-crf', '20', str(full)], check=True)
    sp.run(['ffmpeg', '-y', '-v', 'error', '-i', str(full), *encode, '-crf', '26', str(kit / 'upload-size' / f'{name}-small.mp4')], check=True)
    print(kind, round(seconds(full), 1), 'seconds')
