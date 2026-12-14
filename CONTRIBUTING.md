# Working on HexEmpire

Read `docs/DEVELOPER-GUIDE.md`, `README.md`, and `LAUNCH.md` before changing the game. The guide distinguishes current code from historical release evidence and unfinished release gates.

- Root `index.html` plus `ui/` and `assets/` are the editable game source. Do not edit generated `web-site/dist/` or Android `www/` as the only copy of a fix.
- Preserve account UIDs, storage keys, cosmetic IDs and the `hexempire-game` Firebase project. Never run the one-time migration script as a normal release step.
- The published shell remains portrait. The new marketing trailer is desktop-only, 1920×1080; it does not change the game's orientation policy.
- Keep the medieval visual style and actual resource meaning. Test touch targets, text wrapping and image alignment at small widths after UI changes.
- Daily Cup rules live in `ui/weekly-cup.js` despite the historical filename. Run `node scripts/prepare-server.cjs` after shared Cup/economy changes.
- `ui/warmup.js` is written by `node scripts/make-warmup.cjs`; run it after changing the battle screens or their markup. Endless animations in a battle may only change `opacity` or `transform`, otherwise phones repaint the board on every frame.
- Run relevant tests and report actual results. Do not claim physical-device, live multiplayer or security certification from browser emulation.
- Never commit credentials, player exports, auth tokens, signing keys, node_modules, caches or model weights. Firebase browser configuration is intentionally public; database rules and server validation enforce access.
- Publishing code to GitHub does not mean deploy hosting/functions or change billing. Keep those actions distinct.
- Document changes in the relevant guide, especially persistence, rewards, deployment and known limitations.
