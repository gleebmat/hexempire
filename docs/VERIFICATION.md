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
