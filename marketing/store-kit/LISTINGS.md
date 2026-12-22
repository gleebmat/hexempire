# HexEmpire — store listings and submission kit

Prepared 13 December 2026, rewritten on 14 December 2026: online play comes first, the daily Royal Cup second, on every site. All versions share one pool of players: the website, itch.io, CrazyGames and Y8.

**Login per site:** website and itch.io use a guest account, email or Google; CrazyGames uses the CrazyGames account (game ID 227259); Y8 uses the Y8 account (app ID in `ui/online.js`). Guests play online at once everywhere.

**Opening of every description:**

> Play online against real rulers with one tap. No sign-up needed!
>
> Four rulers, one market. Rank the tiles you want, place a secret bid and outsmart the others: the highest bidder picks first and pays in full, the last takes what is left for free. Fit every tile into your kingdom, connect matching land and finish with the most crowns.
>
> ONLINE: quick matches against other players on any device, or a private table with a code for your friends. If a seat stays empty, a bot takes it, so you never wait long.
>
> ROYAL CUP: the daily tournament. Five matches, new opponents every time, medals and double gems. It starts at 20:00 Vienna time, shown in your local time.
>
> SOLO: 24 conquest battles across six lands, daily quests, a daily deal, treasure chests and 280 designs to collect.
>
> Your progress is saved.

**State, 14 December 2026:** website and itch.io are live with online play; CrazyGames build `cde6b7f9` was submitted for review (multiplayer, private lobbies and instant multiplayer ticked; tags 2D, Building, Brain, Management, Battle); Y8 build 003 (1.1.0) was submitted for review, login and an online match checked there.

**16 December 2026:** website and itch.io carry the update with the visit counter and the 15-second bot wait (CrazyGames and Y8 keep their submitted builds until their reviews end). itch.io lists server-based online for 1-4 players in 11 languages. The "Play online" covers (`scripts/build-online-covers.cjs`) are on itch.io, the website share picture and the Y8 game card. CrazyGames covers stay title-only, because its rules allow no other text. Y8 list thumbnails must show gameplay.

**21 December 2026:** CrazyGames turned the game down ("criteria not met": overall quality not yet at their level); a new submission needs clear improvements and is possible again from 10 January 2027 (holiday pause for developers without a launched game). Y8 asked for changes to the media only: screenshots must show the match itself, promos should look like the game card. Done: six match screenshots per slot, the "Play online" promos, sent back for review with build 003. itch.io page got a banner (`itch-banner-1280x170.jpg`) so itch's Follow/Collection buttons no longer cover the game on laptop screens.

Files in this folder:

| File | Use |
| --- | --- |
| `itch-cover-630x500.jpg` | itch.io cover image |
| `crazygames-cover-landscape-1920x1080.jpg` | CrazyGames cover 16:9 (also itch.io banner / YouTube thumbnail) |
| `crazygames-cover-portrait-800x1200.jpg` | CrazyGames cover 2:3 |
| `crazygames-cover-square-800x800.jpg` | CrazyGames cover 1:1 |
| `HexEmpire-preview-landscape-1920x1080.mp4` | CrazyGames preview video, 16:9, 19.5 s, silent, cover as first frame |
| `HexEmpire-preview-portrait-1080x1620.mp4` | CrazyGames preview video, 2:3, 19.5 s, silent, cover as first frame |
| `gameplay-loop-640.gif` | One full round as a moving picture, used in the itch.io gallery |
| `captioned/*.jpg` | Store screenshots with headlines, 1920×1080 and 1080×1920 |
| `wide-cover-1280x720.jpg`, `banner-1024x500.jpg` | YouTube thumbnail and Google Play banner |
| `screenshots/portrait-*.jpg` | 1080×1920 real gameplay captures (phone), refreshed with `node scripts/export-store-kit.cjs` |
| `screenshots/landscape-*.jpg` | 1920×1080 real gameplay captures (desktop) |

Recommended screenshot set, in this order: `captioned/landscape-` 9-online, 8-cup, 3-auction, 2-build and 4-conquest. Covers contain only the title, as CrazyGames requires. The trailer is `marketing/HexEmpire-trailer-1080p60.mp4`.

---

## itch.io

**Title:** HexEmpire

**Short description / tagline (max ~100 chars):**
Play online against real rulers: bid for land, build your kingdom and win the daily Royal Cup.

**Classification:** Games · **Kind:** HTML · **Release status:** In development (beta) · **Pricing:** No payments

**Embed:** Embed in page, 1280 × 720 · Mobile friendly: ON (orientation: Any) · Fullscreen button: ON · Click to play: ON · Scrollbars: OFF

**Genre:** Strategy · **Tags (max 10):** board-game, auction, hex, medieval, kingdom-building, strategy, turn-based, singleplayer, multiplayer, tile-placement

**AI disclosure:** Yes — tick Graphics, Text & Dialog and Code. Not Sounds (Kevin MacLeod music, synthesised chimes).

**Inputs:** Mouse, Touchscreen, Keyboard · **Accessibility:** Interactive tutorial, reduced-motion support · **Languages:** English (plus 10 more; 19 Beta)

**Description:**

> **Bid. Build. Rule.**
>
> HexEmpire is a medieval kingdom-building auction for four rulers. Each round brings four two-hex tiles to market. Rank the tiles you want, place a secret bid and watch the auction: the highest bidder chooses first and pays in full, the second pays half, the third a quarter — and the last player takes the leftover tile for free.
>
> Fit every tile into your 19-hex kingdom. Connected fields of wheat, forest, fish, iron and gold multiply their income, while workshops join every neighbouring group. Spend too much and you starve your treasury; bid too little and your rivals take the land you need.
>
> **Features**
> - Online matches against real players with one tap, no sign-up, on phone and desktop
> - The Royal Cup: a tournament every evening, five matches, medals (20:00 Vienna time, shown in your local time)
> - Private tables with a code for your friends
> - Conquest: 24 short battles across six lands, each with its own twist and three stars to earn
> - A first battle that teaches you while you play — no reading required
> - Classic nine-round matches against three bots with three difficulty levels
> - A monthly Crown Road with 30 free rewards, a daily deal with the same tiles for everyone, and idle tribute
> - Five daily quests drawn from fifty objectives, with crowns and Royal Gems as rewards
> - Daily gifts, a daily spin, treasure chests and keys
> - 280 terrain and kingdom designs across seven biomes and five rarities, plus collectable ruler portraits
> - Plays on laptops, tablets and phones, in landscape or portrait
>
> **Controls:** tap or click. R rotates a tile, Esc goes back, F toggles fullscreen.
>
> **Progress:** guests play online at once. Press *Save progress* to turn the guest into a free account and continue on every device.
>
> HexEmpire is a beta. Feedback is very welcome in the comments or through *Rate the game* in the main menu.
>
> **Credits:** terrain and kingdom tiles by David Baumgart (dgbaumgart.com) · portraits by Craftpix · music “Lord of the Land” (CC BY 4.0) and “Celtic Impulse” (CC BY 3.0) by Kevin MacLeod, incompetech.com · interface frames adapted from “GUI elements” by yd (CC0). Remaining artwork was created for HexEmpire with image-generation tools.
>
> Privacy: https://hexempire-game.web.app/privacy.html

**Steps**
1. Sign in at https://itch.io and open the existing **HexEmpire** draft from the dashboard (a second project cannot use the same address).
2. Fill in the title, the project URL (`hexempire`), the classification, the kind, the release status, the pricing, the description, the genre, the tags and the AI disclosure from above. Upload the cover and the five recommended landscape screenshots. Paste the trailer link if you upload `HexEmpire-trailer-1080p60.mp4` to YouTube first (itch.io embeds YouTube/Vimeo only).
3. **YOU:** under *Uploads* choose `HexEmpire-itch.zip` and tick *This file will be played in the browser*.
4. Set the embed options above. Leave *Visibility* on **Draft** and press *Save*.
5. Open the draft page on your phone and desktop: tutorial, sound after the first tap, one full match, close and reopen (the guest save must still be there), email sign-in.
6. Google sign-in inside itch.io works because `html-classic.itch.zone` is listed under Firebase Console → Authentication → Settings → Authorized domains.
7. **YOU:** switch visibility to *Public* when you are satisfied.

---

## CrazyGames (Basic Launch)

> **New submission from 10 January 2027:** use the texts, files and steps in [CRAZYGAMES-SUBMISSION.md](CRAZYGAMES-SUBMISSION.md). The section below is the first submission.

**Game name:** HexEmpire

> Important: CrazyGames already hosts a different, well-known 2009 game called **Hex Empire**. Their [gameplay requirements](https://docs.crazygames.com/requirements/gameplay/) ask for an original game name, so the name may be questioned. The owner decided on 13 December 2026 to keep **HexEmpire**. If a reviewer asks for a change, offer a subtitle such as “HexEmpire: Crown Auction”.

**Category:** Strategy (secondary: Board / Puzzle) · **Tags:** auction, hex, medieval, kingdom, board game, strategy, tile placement, multiplayer

**Orientation / devices:** Desktop and mobile; **landscape and portrait** are both supported. The package fills every CrazyGames frame size from 800×450 to 1920×1080.

**Short description:**
Play online against real rulers: bid for land, build your kingdom and win the daily Royal Cup.

**Description:**

> Play online against real rulers! One tap finds you a table with up to four players, or invite your friends to a private one. Your progress is saved with your CrazyGames account.
>
> Every evening at 20:00 CET the Royal Cup begins: five matches, new opponents each time, double gems and medals for the best rulers.
>
> HexEmpire is a medieval auction and kingdom-building game. Each round, four two-hex tiles come to market. Rank the tiles you want and place a secret bid: the highest bidder chooses first and pays the full bid, the second pays half, the third a quarter, and the last player takes the remaining tile for free. Fit every tile into your kingdom and connect matching wheat, forest, fish, iron and gold fields to grow their income. Workshops join every group they touch. Balance your coins against the land you need and finish with the most crowns.
>
> Conquer 24 short battles across six lands. Every battle has its own twist — rich harvests, blocked ground, empty purses — and three stars to earn. Your first battle teaches you as you play. Then climb the arenas, finish daily quests, open treasure chests and collect hundreds of terrain designs and ruler portraits.

**Controls:**
- Click or tap to rank tiles, set your bid and place tiles
- R: rotate tile · Esc: back / match menu

**Steps**
1. Register at https://developer.crazygames.com and complete the profile and payout details they ask for.
2. *Submit a game* → HTML5. Enter the name, the descriptions, the category, the tags and the controls above.
3. Upload the three covers and both preview videos from this folder.
4. **YOU:** upload `HexEmpire-crazygames-basic.zip` (the root contains `index.html`).
5. Use their *Preview* to check desktop and a phone: loading, the first battle (one click from the title), the campaign map, the mute button, the guest save after a reload. The only login is the CrazyGames account; there is no fullscreen button, there are no app-store links and offers only the 11 complete languages.
6. Choose the **non-exclusive** option and read the agreement before accepting.
7. **YOU:** press *Submit for review*. Their QA answers with a round of feedback.

---

## Y8

**Where:** https://developer.y8.com (an account is needed; create a studio first; logo: `marketing/brand/studio-logo-1000.png`). **Package:** `HexEmpire-y8.zip` · **Media:** the `y8` folder · **Scaling:** adapts to any size · **Controls:** mouse and touch

**Title:** HexEmpire · **Category:** Strategy · **Tags:** strategy, board, medieval, hex, turn based, multiplayer, online

**Description:** the CrazyGames description above. **Instructions:** Click or tap to rank the four tiles, set your bid and place the tile you win next to your kingdom. Matching land that touches multiplies. R rotates a tile.

Mention in the submission notes: the daily wheel and chests use only free in-game items; nothing can be bought with or exchanged for real money.

---

## Later portals (not ready yet)

- **GamePix:** reported to require a description written without AI. If you want to submit there, write that text yourself.
- **Newgrounds:** its wiki limits generated art in the Art Portal; check the current game rules before uploading, because HexEmpire uses generated artwork.

- **Poki:** curated and usually exclusive on the web; expects an initial download under 8 MB and approval for third-party services (Firebase, Google Fonts). Revisit only if you would accept exclusivity.
- **GameDistribution:** requires their ad SDK (pre-roll and rewarded ads). Revisit when you decide to monetise with ads.
- **CrazyGames Full Launch:** after Basic Launch results. Already integrated: SDK v3, gameplayStart/Stop, happytime, locale, one click to gameplay, ad adapter (switched off). Cloud saves use their Data module. Still needed: switch `ads:true` in `scripts/prepare-web-release.py`.
