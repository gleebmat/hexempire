# HexEmpire developer guide

Updated 1 December 2026. Start here before changing the project.

## Product and priorities

HexEmpire is a medieval, four-player tile-auction and kingdom-building browser game, with bot practice and Firebase multiplayer. The owner is Gleb; support and feedback go to glebsmailbox@gmail.com. Website: https://hexempire-game.web.app. Existing private repository: https://github.com/gleebmat/hexdominio. The old repository/package names are compatibility identifiers, not the player-facing brand.

The latest completed work is the logo, the store material and a new trailer made from real gameplay; see `docs/TRAILER.md`.

## Source map

| Location | Responsibility |
| --- | --- |
| `index.html` | Base game, rendering, auction, placement/scoring, bots, account and network integration |
| `ui/polish.*`, `medieval.*`, `court.*`, `table.css`, `audit-polish.css` | Layered visual and interaction improvements; load order matters |
| `ui/biomes.js`, `terrain.js`, `skin-layouts.js`, `portraits.js` | Cosmetic catalogs and texture/portrait presentation |
| `ui/commissions.js`, `quest-cards.css`, `quest-translations.js` | Quest pool, progress presentation and cards |
| `ui/fortune-rules.js`, `treasury.js`, `particles.js`, `events.js` | Economy, receipts, chests/keys, particles, daily rewards/deals |
| `ui/weekly-cup.js`, `cup-online.js` | Daily Cup rules, registration, tables and client coordination |
| `ui/royal-road.js`, `live.css` | Crown Road season track, Royal Tribute, first-victory display, Cup herald styling, celebration effects |
| `ui/ceremony.js`, `ceremony.css` | Chest-opening ceremony (charge, burst, prize cards, Open another), reward count-ups, Crown Road claim seal. Keeps the `.opening`, `.unsealed` and `.opened-prizes` hooks the tests use |
| `server/functions/daily-cup.cjs`, `index.cjs` | Server settlement and callable services |
| `ui/guide.js`, `languages.js`, `extra-languages.js`, `deutsch.js` | Tutorial and localization |
| `ui/web-release.*`, `web-ads.js`, `portal-config.js` | Web account/publishing/portal behavior and disabled ad hooks |
| `ui/online.js` | One-tap online play: hidden guest account (Firebase Anonymous sign-in), turning the guest into a lasting account with the same player ID, sign-in with the CrazyGames or Y8 account, and the online-first title and menu |
| `ui/portal-store.js` | CrazyGames package only: keeps the saves in their Data module. `prepare-web-release.py` points `localStorage` to it and holds the game scripts back until the progress is loaded |
| `portrait.html`, `ui/portrait-release.*` | Published full-window shell (the game adapts to desktop, portrait and landscape) and compact phone menus |
| `scripts/prepare-web-release.py`, `firebase.web.json` | Website/portal packaging and Hosting deployment config |
| `tests/` | Node rule checks and Playwright behavior/layout regressions |

The source is still a large inline game with extensions loaded afterwards. Check wrappers and event handlers in later modules before changing an earlier function. Avoid a broad framework rewrite during bug fixing.

## Rules to preserve

Nine rounds, four two-hex tiles per round. Each player ranks tiles and submits a secret bid. Auction position pays full, half, quarter or zero bid, with existing rounding rules. Matching connected resources earn income; workshops participate in every resource group reaching them and earn nothing alone. Exactly six workshop halves per full deck, at most two per round. The kingdom board has 19 cells.

Five of fifty quests rotate each day. Players may choose one optional quest per match and replay it during the same daily period. Quest rewards are end-of-match Gems and crowns, not auction coins. Daily gifts, spins, purchases and chest openings use persisted claim/operation receipts. The particle wheel has one empty sector; owned cosmetic duplicates refund half the entry cost. See `ECONOMY.md` and the executable rules for current amounts; do not infer them from old chat requests.

Seven biomes, eight resource/kingdom types and five rarities provide 280 terrain/kingdom designs. Rarities: usual, unusual, rare, epic, legendary. Resource codes: p plain field, s workshop, f forest, g wheat, w fish, m iron, d gold; castle is the cosmetic kingdom type.

## Accounts, storage and safety

Website supports guest, email/password and Google login/linking. Android has email/guest; native Google integration remains unfinished. Browser guest saves are origin-specific. Signed-in profiles use Firebase. Keep localStorage keys (including hx/hxg), profile schema, cosmetic IDs and account UIDs stable.

Realtime Database includes private user profiles under users, public profile displays/standings, rooms and historical-named weeklyCups for daily events. `ui/cup-online.js` and server modules are the reference for exact paths. Partial rules files must be merged with existing rules; never deploy one as a complete replacement. Never export player data into GitHub.

`scripts/migrate-hexempire.cjs` is historical one-time migration tooling. It is not part of building, testing or updating. Database changes need a separately reviewed migration and backup plan.

## Daily Royal Cup

Current code: daily 20:00 Europe/Vienna, registration 19:45–20:10, daylight-saving aware, displayed in the player's time zone. Five matches reshuffle entrants; Master bots fill missing seats. Sum of crowns determines standings, with ties and medal/reward receipts handled in the rules. Human scorecards use majority confirmation, with a two-minute fallback to a majority of the rulers who stayed when others leave (see `server/README.md`); this is not trusted move replay or protection from collusion. Matches have a 16-minute deadline. A registered player in a menu is taken to the Cup when it starts; elsewhere a herald banner calls them to their seat.

`portalLogin` (`server/functions/portal-login.cjs`) changes a CrazyGames or Y8 sign-in proof into a HexEmpire account (`cg-…` or `y8-…`) and moves the progress of a guest into it when that account is new. It checks that the proof belongs to this game: CrazyGames game ID and Y8 app ID are constants there; the Y8 app ID is also in `ui/online.js`. The function's service account needs the role *Service Account Token Creator* on itself. `tests/online.cjs` covers the whole path.

`settleDailyRoyalCup` checks every five minutes during hours 19–23 Vienna time, minimum zero instances and maximum one. `royalFestival` is the retained callable, maximum two instances. The legacy weekly `settleRoyalCup` export remains for compatibility; do not deploy it casually. `LAUNCH.md` records successful deployment on 24 November; this guide is not a new live-console verification.

Blaze was enabled by the owner after the earlier free-beta decision. Budget alerts are not hard spending caps. Do not promise zero cost. See `server/README.md` and `LAUNCH.md` for deployment and remaining security gates.

## Develop, test, package

Use Node 22+, Python 3 and Playwright Chromium. From repository root:

```sh
npm ci
npx playwright install chromium
python -m http.server 8080
# In another terminal:
npm test
python scripts/prepare-web-release.py
node scripts/prepare-server.cjs
```

Open `/index.html` for the editable wide-capable source. Published output uses `web-site/dist/index.html` (portrait shell) and `game.html` (game). Test both. Generated web archives go into ignored output/. Test reports/screenshots also go there. Many test suites run complete matches and can take several minutes.

The GitHub repository also preserves Capacitor configuration, `www/`, and its Android workflow. Android builds consume www, so synchronize only from a freshly prepared web build when deliberately releasing Android. Package ID remains com.hexdomino.game. Signing keys must stay outside the repository. No Android changes were needed for the desktop trailer.

## Deployment checklist

1. Read `LAUNCH.md`, `PUBLISHING.md`, `ECONOMY.md`, `CREDITS.md` and `server/README.md` for detailed responsibilities.
2. Verify branch, diff and tests before editing; publication branch contains the source tree as well as existing Android files.
3. Use `python scripts/prepare-web-release.py` for web packaging. Do not substitute the older package helper alone: it omits the portrait shell layout.
4. Hosting deployment is separate from Git publication. Ordinary frontend deploys must not rewrite player data.
5. Shared rule updates require preparing server copies, tests and an explicit targeted function deployment.
6. Rehearse all five Cup matches with real people and disconnects before a broad launch; complete trusted scoring/reward validation before valuable prizes or paid currency.
7. Test actual phones, OAuth and portal-hosted iframes. Thirty languages are selectable, but nineteen remain Beta with English fallbacks. Do not advertise complete translations.
8. Native Google login, release signing, Play testing, portal acceptance/identity integration, enabled ads and full anti-cheat validation remain open. No store acceptance or publication is implied by a GitHub push.

See `docs/TRAILER.md` for the new desktop trailer, provenance and reproduction steps. `docs/VERIFICATION.md` records the checks performed for this release.
