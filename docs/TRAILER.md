# Desktop trailer v2

Final: `marketing/HexEmpire-desktop-trailer-v2.mp4`, 1920×1080, 30 fps, 48.55 seconds, H.264/AAC stereo. English captions are supplied alongside it. The game itself is still published in portrait.

The new edit contains original landscape key art, real desktop practice gameplay, tile-placement/workshop demonstrations, a cosmetic gallery, daily quests, Cup medals and a browser-play end card. The local footage is staged for illustration, not footage of an actual public tournament. Voice is synthetic neural narration, not a human performer. No assets or audio were copied from the pacing reference, the official Clash Royale “The Champions Have Arrived!” trailer: https://www.youtube.com/watch?v=Dgh2y5C_Xf0.

## Required publication credit

“Heroic Age” Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
https://creativecommons.org/licenses/by/4.0/
Source: https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100848
Music was trimmed, mixed and ducked under narration. Include this attribution in the video/platform description.

Narration: Kokoro-82M (Apache 2.0), via kokoro-onnx (MIT), 65% af_heart / 35% af_bella, speed 0.97. Sources: https://huggingface.co/hexgrad/Kokoro-82M and https://github.com/thewh1teagle/kokoro-onnx. Model weights are not committed. Game asset credits remain in CREDITS.md. New hero illustration was generated for this project using the existing castle artwork as a style reference.

## Reproduce

The complete editorial inputs are in `marketing/trailer-source/`: WebM scenes, WAV narration, hero image, music, timing and capture offsets. Copy that folder's contents to `output/trailer-desktop/` before rendering. Do not put these inputs on the game's normal loading path.

Install numpy for Python and provide FFmpeg at the path configured near the top of `scripts/render-desktop-trailer.py` (or adjust it to a local FFmpeg installation). On Windows the title font is Georgia Bold. Run that script from repository root to regenerate the MP4 and SRT in output/.

To recapture: install Playwright Chromium, run `node scripts/record-desktop-trailer.cjs` and `node scripts/motion-desktop-trailer.cjs`. These use local guest fixtures with external requests blocked. To regenerate voice, install kokoro-onnx, onnxruntime and soundfile; place kokoro-v1.0.onnx and voices-v1.0.bin from the wrapper's official model-files-v1.1 release under tmp/trailer-model, then run scripts/voice-desktop-trailer.py. Existing voice WAVs are reused unless deliberately removed.

Rendering adds short gameplay titles, crossfades, quiet synthesized impacts, sidechain music ducking and normalized audio. The final frames and decoder/audio checks are recorded in docs/VERIFICATION.md. No live website deployment is needed to publish or use this video.
