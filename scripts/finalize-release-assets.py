"""Extract verified build files and generate captions from the rendered narration."""
from pathlib import Path
import hashlib, json, wave, zipfile

root = Path(__file__).resolve().parents[1]
out = root / 'output'
archive = out / 'HexEmpire-Android-build.zip'
metadata = json.loads((out / 'android-build.json').read_text()) if (out / 'android-build.json').exists() else None
expected = metadata['digest'].removeprefix('sha256:') if metadata else '649edb5e2531c809f3b363d193a7f941421b0697138e2af91ea9a893fbb61e9c'
assert hashlib.sha256(archive.read_bytes()).hexdigest() == expected
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for source, target in [('apk/debug/app-debug.apk', 'HexEmpire-portrait-test.apk'),
                           ('bundle/release/app-release.aab', 'HexEmpire-unsigned.aab')]:
        (out / target).write_bytes(z.read(source))

def stamp(seconds):
    ms = round(seconds * 1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'

scenes = json.loads((out / 'trailer/timeline.json').read_text(encoding='utf-8'))
offset, captions = 0, []
for i, scene in enumerate(scenes):
    with wave.open(str(out / f'trailer/voice-{i}.wav')) as w:
        duration = w.getnframes() / w.getframerate()
    # Caption timing follows the same durations/voice offset as render-trailer.py.
    parts = [s.strip() + '.' for s in scene['voice'].split('.') if s.strip()]
    total = sum(len(s) for s in parts)
    cursor = offset + .2
    for sentence in parts:
        end = cursor + duration * len(sentence) / total
        captions.append(f'{len(captions)+1}\n{stamp(cursor)} --> {stamp(end)}\n{sentence}\n')
        cursor = end
    offset += max(scene['seconds'], duration + .6)
(out / 'HexEmpire-trailer-en.srt').write_text('\n'.join(captions), encoding='utf-8')
(out / 'TRAILER-CREDITS.txt').write_text('''HexEmpire gameplay trailer — November 2026

Gameplay: actual HexEmpire local demonstration footage. Cup footage shows the
interface, not a recorded tournament against real people.
Voice: synthetic narration using Windows Microsoft David Desktop.
Editing: gameplay capture, title framing, scene fades, narration and music mix.
Captions: HexEmpire-trailer-en.srt (sentence timings approximated within each voice clip).

Include this music credit with every public upload:
“Celtic Impulse” — Kevin MacLeod (incompetech.com)
Licensed under Creative Commons Attribution 3.0
https://creativecommons.org/licenses/by/3.0/
Source: https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100297
The recording was trimmed and mixed underneath narration for this trailer.

Game artwork/music credits: CREDITS.md in the game distribution.
Portrait: 720 × 1280. Landscape: 1920 × 1080, preserving portrait gameplay.
Both files are H.264 video with AAC audio. Narration can be replaced by a human
voiceover later; the original scenes and project scripts are retained.
''', encoding='utf-8')
print('Android archive verified; test APK, unsigned bundle, captions and credits prepared.')
