"""Package the web game only; does not access the Android checkout."""
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'output' / 'HexEmpire-web.zip'

def game_files():
    for name in ('index.html', 'account-deletion.html', 'privacy.html', '_headers', 'tile-gallery.html', 'CREDITS.md', 'ECONOMY.md',
                 'assets/concepts/PARTICLE-CARD-PROMPT.md', 'assets/concepts/KEY-ART.md',
                 'assets/concepts/BIOME-PROMPTS.md'):
        yield ROOT / name
    for name in ('ui', 'assets/audio', 'assets/biomes', 'assets/icons', 'assets/ui'):
        # The two PNGs were replaced by pixel-identical lossless WebP (1 Dec 2026) and are no longer referenced.
        yield from (p for p in sorted((ROOT / name).rglob('*')) if p.is_file() and p.name not in ('quest-map.png', 'painted-resources-v1.png'))

if __name__ == '__main__':
    files = list(game_files())
    OUTPUT.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(OUTPUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for file in files:
            archive.write(file, file.relative_to(ROOT).as_posix())
    with zipfile.ZipFile(OUTPUT) as archive:
        if archive.testzip():
            raise ValueError('Damaged web archive')
        for file in files:
            assert archive.read(file.relative_to(ROOT).as_posix()) == file.read_bytes()
    print(f'Web package verified: {len(files)} files, {OUTPUT.stat().st_size / 1024**2:.1f} MiB')
