# Publication verification — 1 December 2026

## Game checks

The complete `npm test` command passed all 23 suites against the current root source. Coverage includes a full click-driven nine-round match, 24 seeded simulations, quest selection/progress and 50 objectives, workshop scoring and deck limits, economy bounds, purchases and receipts, daily reset logic, two-browser lobby flow, mocked service settlement, daily Cup DST and five draws for 1–100 entrants, account linking, malformed reward rejection, mobile touch tutorial, translated layouts, portrait invitation and native account UI.

These are local automated tests. Network fixtures and service simulations do not prove live production availability, independent score validation or resistance to cheating. Physical Android devices, real OAuth and a live five-match multiplayer rehearsal remain unverified in this task.

The web, itch.io and CrazyGames Basic ZIPs were regenerated and passed their archive integrity checks. The packaged portrait shell also passed desktop, mobile, rotation and nested-menu tests. Packaging now creates its output directory on a fresh checkout. No Hosting, Functions, database or billing change was made during this publication task.

## Trailer checks

The complete 48.55-second export decodes successfully: H.264, 1920×1080, 30 fps, square pixels, AAC 48 kHz stereo. Sampled frames across all eight scenes were visually inspected for composition and readable titles; footage fills the landscape frame. The audio peak scan measured -3.8 dBFS with no clipping. FFmpeg black-frame detection reported no black intervals at the configured 0.15-second threshold. Speech timing fits within each scene. Subjective voice/music balance still benefits from the owner's listening review.

## Repository checks

The publication preserves existing Git history and Android wrapper files. Root game sources, shared/server rules, assets, tests, scripts, documentation, trailer and editorial inputs are included. Dependencies, caches, downloaded voice model weights, player data, signing keys and credential files are excluded. The scan found Firebase browser configuration in index.html, which is intentionally public, and no private key/token patterns in the source files inspected.

Live deployment facts in LAUNCH.md are historical records from November 24, not a fresh cloud audit. External publishing requirements in PUBLISHING.md should be reconfirmed at submission time.

## Polish pass — 1 December 2026 (second check)

Headless Playwright play-through of the packaged builds (served over HTTP, not file://): full nine-round matches completed on a 390×844 touch phone, a 1920×1080 desktop and a phone with every Google/Firebase/CDN request blocked (portal sandbox case). No page errors. Changes:

- **Match header overlap fixed.** At portrait frame widths of roughly 601–675 px — exactly the ~608 px frame a 1080p monitor gives the portrait shell — the phase icons covered the round label and the timer. The two-row phone header now applies up to 760 px (`ui/rulers.css`). New regression `tests/header-layout.cjs` (11 viewports) fails on the old CSS and passes now.
- **CrazyGames package.** `index.html` is now the responsive game, so CrazyGames' 16:9 iframes (800×450, 1080×607) are filled instead of showing a ~250 px portrait column with a broken tutorial card. Fullscreen buttons and the F shortcut are hidden in the portal build.
- **Lighter first load.** `quest-map` and `painted-resources-v1` are served as pixel-identical lossless WebP (verified byte-for-byte RGBA equality); about 1.5 MB less before the menu. Original PNGs stay in the repository for reference.
- **Exit button** shows only inside the Android app; in a browser it only led to "you can close this tab".
- `tests/quest-cards.cjs` now waits for the card entrance animation before measuring heights (the failure was a timing race in the test, not unequal cards).

Results: `npm test` suites pass, plus `layout-audit`. `festival.cjs` failed intermittently (two of five runs) on the simultaneous two-tab guest gift claim; a focused 40-trial reproduction did not reproduce a double claim, so the cause is not yet confirmed. Initial download to the main menu is about 10 MB (CrazyGames limits: 50 MB, 20 MB for the mobile homepage).

## Publishing preparation — 1 December 2026 (third pass)

- CrazyGames build lists only the 11 complete languages; a stored Beta language falls back to English. The website keeps all 30.
- Credits now name **David Baumgart** with a link to dgbaumgart.com, as his sample-set terms require (Settings and Credits screen, CREDITS.md).
- `privacy.html` names the operator (Gleb Matyushev, Klagenfurt am Wörthersee, Austria), legal bases, the services that receive request data (Firebase, Google Fonts, script CDNs, hosting portals), user rights and the Austrian Data Protection Authority. It takes effect on the website only after the next Hosting deploy.
- `tests/festival.cjs` now serves the game over HTTP. Under file:// a reloaded headless tab could receive separate localStorage (the two tabs held different guest keys), which produced false "double gift claim" failures. Over HTTP, three of three focused runs and six of six full runs show exactly one successful claim; no game change was needed.
- itch.io embedding was simulated with a cross-origin iframe using itch.io's sandbox attributes at 450×800: tutorial skip, full match and guest save after reload all worked, with no console errors.
- Store kit in `marketing/store-kit/`: covers, two silent preview videos (cover as first frame), 16 real gameplay screenshots and `LISTINGS.md` with all texts and steps.
- Full `npm test`: all 24 suites passed.
