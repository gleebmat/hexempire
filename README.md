# HexEmpire

A kingdom-building auction game for browsers (desktop, tablet and phone), with an Android test build.

Play: https://hexempire-game.web.app

- [Developer guide and architecture](docs/DEVELOPER-GUIDE.md)
- [Trailer, store material and credits](docs/TRAILER.md)
- [Publication verification](docs/VERIFICATION.md)
- [Current release and verification](LAUNCH.md)
- [Publishing instructions and release gates](PUBLISHING.md)
- [Economy and reward tables](ECONOMY.md)
- [Music and artwork credits](CREDITS.md)
- [Tournament service](server/README.md)

## Play

Nine rounds deal four two-hex tiles. Rank your choices and place a secret bid. Auction position determines the price paid: full bid, half, quarter, or free. Connect matching resources to grow their income. Workshops count as members of every resource group reaching them; workshops alone produce nothing. Every full deck contains six workshop halves, with at most two in a round.

**Conquest** is the campaign: 24 short battles (three to nine rounds) across six lands. Each battle changes the rules — resource prices, starting coins, income, blocked ground or land that is already settled — and has three stars: win, reach the Crown target, and complete its special goal. Stars pay Gems once; the fourth battle of a land also pays a chest and its key. A new visitor's first click starts battle 1, which teaches the game while it is played.

Choose one optional quest per match. Five of fifty objectives rotate daily; a chosen objective can be replayed during that day. Rewards settle at the end of the match. Daily gifts, wheels and deals have separate saved claim receipts. The particle wheel has one empty sector; owned cosmetic duplicates return half the particle entry cost.

Every finished match advances the monthly **Crown Road** (30 tiers, ending in a legendary keep design). The first victory each day doubles its Gems. **Royal Tribute** collects Gems while you are away (up to eight hours, faster in higher arenas), and the **Merchant's Caravan** offers three discounted designs a day. See ECONOMY.md.

The Daily Royal Cup starts at 20:00 Vienna time, with registration from 19:45–20:10. Five matches reshuffle the entrants; Master bots fill spare seats. Total crowns determine standings. The interface displays the schedule in each player's local time.

Escape goes back or opens the match exit menu. Enter advances tutorial messages. R rotates a tile. F toggles fullscreen. Sound controls music and effects together. The website fills the window in any orientation. The Android activity is portrait and supports system Back.

## Development and publishing

Source `index.html` is the game. `portrait.html` is the publishing shell. Run `python scripts/prepare-web-release.py` to write the shell as `web-site/dist/index.html` and the game as `web-site/dist/game.html`, and to create the three web/portal ZIPs. Do not use the older packaging helper alone for a release. `docs/TRAILER.md` lists the scripts that make the logo, screenshots and trailer.

Run `npm test` for game/regression checks, which include the website shell test against the prepared distribution. Browser tests use Playwright. The game source can also be served directly for development.

The Android project on `main` in https://github.com/gleebmat/hexdominio uses Capacitor 8, package ID `com.hexdomino.game`, and the same web assets. Its workflow creates a debug test APK and unsigned release bundle. Google Play needs separate release signing and device/closed testing. Android currently supports email and guest login; the website also supports Google.

Frontend updates preserve database records and stable item/account IDs. Guest saves are origin-specific. Never rerun account migration as part of ordinary deployment. Thirty languages are selectable; nineteen remain Beta with some English fallbacks.

This is a beta. Automated layout and game tests are not physical-device certification or anti-cheat validation. Trusted score/reward validation and a real multiplayer Cup rehearsal remain required before valuable prizes or paid currency.
