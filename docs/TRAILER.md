# Trailer and store material

| File | Use |
| --- | --- |
| `marketing/HexEmpire-trailer-1080p60.mp4` | Trailer with sound: 45 s, 1920×1080, 60 fps |
| `marketing/store-kit/HexEmpire-preview-*.mp4` | Silent CrazyGames previews: 19.5 s, cover first, 16:9 and 2:3 |
| `marketing/store-kit/captioned/` | Seven store screenshots with headlines, 1920×1080 and 1080×1920 |
| `marketing/store-kit/y8/` | Pictures and uncut gameplay recordings at the exact sizes of Y8 |
| `marketing/brand/` | Logo, emblem, wordmark (transparent PNG), studio logo and app icons |

All pictures of play are the real game, filmed frame by frame with a practice profile. Nothing shown is a live public match. The earlier narrated film, `HexEmpire-desktop-trailer-v2.mp4`, shows the old interface and is kept only as an archive.

## Required credit

Put this in the description wherever the trailer is published (it also stands on the end card):

> “Heroic Age” Kevin MacLeod (incompetech.com)
> Licensed under Creative Commons: By Attribution 4.0
> https://creativecommons.org/licenses/by/4.0/

The music was trimmed and mixed. The sound effects are synthesised by `scripts/trailer-sound.py`.

## Build it again

Needs Playwright Chromium, FFmpeg on the path, and Python with numpy, scipy and Pillow. Convert `marketing/trailer-source/heroic-age.mp3` to `output/trailer/music.wav` first. Run from the repository root:

1. `node scripts/brand-masks.cjs`, `python scripts/build-brand.py`, `python scripts/build-covers.py` (logo and covers)
2. `node scripts/export-store-kit.cjs`, `node scripts/compose-store-shots.cjs` (screenshots)
3. `node scripts/trailer-capture.cjs`, then the same with `--portrait` (game footage in `output/trailer/`)
4. `node scripts/trailer-titles.cjs`, `python scripts/trailer-edit.py`, `python scripts/trailer-sound.py --film` (trailer)
5. `python scripts/cut-store-videos.py` (store previews)
6. `node scripts/export-store-kit.cjs --y8`, `python scripts/export-y8-media.py` (Y8 media)
