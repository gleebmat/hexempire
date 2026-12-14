# HexEmpire release status — 13 December 2026

Primary website: https://hexempire-game.web.app

This is a web beta for desktop, tablet and phone, with an Android testing build. It has not been submitted to Google Play. See [PUBLISHING.md](PUBLISHING.md) for submission steps.

## Presentation and economy

- Full-window layout in every orientation on the web; portrait activity on Android.
- Conquest campaign (24 battles, 72 stars) with a coached first battle: one click from the title to playing.
- Initial art is served as separate WebP files and music at 96 kbit/s: the portal package is about 19 MB instead of 33 MB.
- Clearer typography, larger controls, redesigned Cup introduction, daily invitation showing local time, inventory-to-shop shortcut.
- Arena thresholds: 0 / 750 / 2,400 / 5,400 / 10,500 / 18,000 Renown. Previously earned arenas remain unlocked.
- Regular match Gem rewards reduced by 15%; biome design prices increased by 10%. Chest/key costs, particle odds and quest rewards unchanged. See [ECONOMY.md](ECONOMY.md).
- Signed-in Settings links to a public account-deletion request page. Support handles requests manually, not automatically.

## Daily Cup and hosting

Starts at **20:00 Europe/Vienna**, adapting to summer time. Registration is **19:45–20:10**. Players see their local time. This is an initial evening schedule, not a measured audience peak.

Five matches reshuffle entrants; Master bots fill empty seats. Total crowns determine standings. Settlement receipts prevent duplicate payouts. The deployed `settleDailyRoyalCup` checks every five minutes from 19:00 through 23:55 Vienna time. Both services scale to zero, with maximum instances of one for settlement and two for `royalFestival`. The scheduler was verified enabled with a successful attempt on 23 November at 22:55 UTC. Both functions were updated successfully on 24 November.

Firebase operates without the developer's PC. The project is on the Blaze plan and both Cup functions were deployed on 13 December 2026. Cup entry, tables and scores go directly through the Realtime Database; `royalFestival` serves the Hall, the showcase and the daily leaderboard. Since 13 December 2026 browsers may reach it (`invoker:'public'`); without a sign-in it still answers 401. The Firebase tool sets that access only when it creates a function: if the 403 ever returns after a deploy, delete and deploy `royalFestival` again (it holds no data). Free quotas and trial credits do not create a hard spending cap; budget alerts are notifications. Instance limits and caching reduce usage but cannot guarantee a zero bill under arbitrary traffic.

**Competitive limitation:** score submission and some economic operations still depend on client-controlled data. Retry safety does not prevent collusion or modified clients. Trusted move, score and reward validation is required before valuable prizes or paid currency. A five-match rehearsal with real people and disconnects is still needed.

## Accounts and verification

Google and email/password remain on the website. Existing users can link Google from their account. UIDs, item IDs, storage keys and Firebase project are unchanged. Frontend updates do not rewrite player records; never rerun the migration script as an update step.

Guest progress belongs to its browser and origin; it does not automatically move between website, itch.io and Android. Signed-in progress uses Firebase. Android currently supports email and guest access; native Google sign-in still needs integration.

Thirty languages are selectable; nineteen are Beta with some English fallbacks. Do not advertise thirty complete translations.

Tests cover full matches, workshop limits/scoring, quest progress, daily resets, claims/purchases, reward replays, accounts, network messages, five Cup draws, DST and 1–100 entrants. The layout audit checks 41 screens at fifteen window sizes (615 combinations), including the CrazyGames frame sizes, for overflow, overlapping text, clipped rows, cut-off rival panels and hidden buttons. Additional checks cover the campaign, touch controls, translated layouts, the website shell, daily invitation and shop shortcut. The Android workflow passed; the downloaded archive matches GitHub's SHA-256 digest.

These checks do not replace physical-phone tests, real OAuth consent, hosted portal previews or a live multiplayer rehearsal.

## Updates

1. Run relevant tests, then `python scripts/prepare-web-release.py`.
2. Deploy with `firebase deploy --config firebase.web.json --project hexempire-game --only hosting`.
3. Verify the root page and `game.html` frame, returning saves and a full match. Keep a previous archive for rollback.
4. For shared economy/Cup changes, run `node scripts/prepare-server.cjs`, test, then deploy the two named functions using `server/firebase.json`. Do not deploy the retired weekly function.

Android source is on `main` in the existing repository. Keep package ID `com.hexdomino.game`. Release signing is separate; a debug APK or unsigned AAB is not a production submission.
