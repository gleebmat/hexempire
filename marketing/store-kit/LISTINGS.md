# HexEmpire — store listings and submission kit

Prepared 1 December 2026. Nothing here has been uploaded, submitted or published. Every step that sends the game to a portal is marked **YOU**.

Files in this folder:

| File | Use |
| --- | --- |
| `itch-cover-630x500.jpg` | itch.io cover image |
| `crazygames-cover-landscape-1920x1080.jpg` | CrazyGames cover 16:9 (also itch.io banner / YouTube thumbnail) |
| `crazygames-cover-portrait-800x1200.jpg` | CrazyGames cover 2:3 |
| `crazygames-cover-square-800x800.jpg` | CrazyGames cover 1:1 |
| `HexEmpire-preview-landscape-1920x1080.mp4` | CrazyGames preview video, 16:9, 17.9 s, silent, cover as first frame |
| `HexEmpire-preview-portrait-1080x1620.mp4` | CrazyGames preview video, 2:3, 16.4 s, silent, cover as first frame |
| `screenshots/portrait-*.jpg` | 1080×1920 real gameplay captures (phone) |
| `screenshots/landscape-*.jpg` | 1920×1080 real gameplay captures (desktop) |

Recommended screenshot set (5): `3-auction`, `4-results`, `5-placing`, `6-standings`, `7-quests` (portrait for itch.io; for CrazyGames use the landscape set with `2-menu` instead of `7-quests`). Covers contain only the title, as CrazyGames requires; the itch.io cover adds the tagline.

---

## itch.io

**Title:** HexEmpire

**Short description / tagline (max ~100 chars):**
Bid for tiles, build your kingdom and outscore three rivals in a nine-round medieval auction.

**Classification:** Games · **Kind:** HTML · **Release status:** In development (beta) · **Pricing:** No payments

**Embed:** Embed in page, 450 × 800 · Mobile friendly: ON (orientation: Portrait) · Fullscreen button: ON · Click to play: ON · Scrollbars: OFF

**Genre:** Strategy · **Tags (max 10):** board-game, auction, hex, medieval, kingdom-building, strategy, turn-based, singleplayer, multiplayer, tile-placement

**AI disclosure:** Yes — AI-generated graphics (key art, biome and treasury art, icons). Music and code: not AI-generated audio (Kevin MacLeod music, synthesised chimes).

**Inputs:** Mouse, Touchscreen, Keyboard · **Accessibility:** Interactive tutorial · **Languages:** English (plus 10 more; 19 Beta)

**Description:**

> **Bid. Build. Rule.**
>
> HexEmpire is a medieval kingdom-building auction for four rulers. Each of nine rounds brings four two-hex tiles to market. Rank the tiles you want, place a secret bid and watch the auction: the highest bidder chooses first and pays in full, the second pays half, the third a quarter — and the last player takes the leftover tile for free.
>
> Fit every tile into your 19-hex kingdom. Connected fields of wheat, forest, fish, iron and gold multiply their income, while workshops join every neighbouring group. Spend too much and you starve your treasury; bid too little and your rivals take the land you need.
>
> **Features**
> - Quick, readable matches of nine rounds against three bots with distinct strategies
> - A guided tutorial round that teaches bidding and building
> - Five daily quests drawn from fifty objectives, with crowns and Royal Gems as rewards
> - Daily gifts, a daily spin, treasure chests and keys
> - 280 terrain and kingdom designs across seven biomes and five rarities, plus collectable ruler portraits
> - Online play and the Daily Royal Cup with a free account (20:00 Vienna time, shown in your local time)
> - Plays in portrait on phones and in the browser on desktop
>
> **Controls:** tap or click. R rotates a tile, Enter advances the tutorial, Esc goes back, F toggles fullscreen.
>
> **Progress:** guest progress is saved in this browser. Create a free account to keep progress across devices and play online.
>
> HexEmpire is a beta. Feedback is very welcome in the comments or through *Rate the game* in the main menu.
>
> **Credits:** terrain and kingdom tiles by David Baumgart (dgbaumgart.com) · portraits by Craftpix · music “Lord of the Land” (CC BY 4.0) and “Celtic Impulse” (CC BY 3.0) by Kevin MacLeod, incompetech.com · interface frames adapted from “GUI elements” by yd (CC0). Remaining artwork was created for HexEmpire with image-generation tools.
>
> Privacy: https://hexempire-game.web.app/privacy.html

**Steps**
1. Sign in at https://itch.io → *Upload new project* (https://itch.io/game/new).
2. Fill in the title, the project URL (`hexempire`), the classification, the kind, the release status, the pricing, the description, the genre, the tags and the AI disclosure from above. Upload the cover and the five portrait screenshots. Paste the trailer link if you upload `HexEmpire-desktop-trailer-v2.mp4` to YouTube first (itch.io embeds YouTube/Vimeo only).
3. **YOU:** under *Uploads* choose `HexEmpire-itch.zip` and tick *This file will be played in the browser*.
4. Set the embed options above. Leave *Visibility* on **Draft** and press *Save*.
5. Open the draft page on your phone and desktop: tutorial, sound after the first tap, one full match, close and reopen (the guest save must still be there), email sign-in.
6. Google sign-in inside itch.io needs `html-classic.itch.zone` added under Firebase Console → Authentication → Settings → Authorized domains. Until then, tell players to use email or the main website for Google.
7. **YOU:** switch visibility to *Public* when you are satisfied.

---

## CrazyGames (Basic Launch)

**Game name:** HexEmpire

**Category:** Strategy (secondary: Board / Puzzle) · **Tags:** auction, hex, medieval, kingdom, board game, strategy, tile placement, singleplayer

**Orientation / devices:** Desktop and mobile; mobile orientation **portrait**. The CrazyGames package is responsive and also fills 16:9 frames.

**Short description:**
Bid for hex tiles, build a 19-hex kingdom and outscore three rivals in a nine-round medieval auction.

**Description:**

> HexEmpire is a medieval auction and kingdom-building game. In each of nine rounds, four two-hex tiles come to market. Rank the tiles you want and place a secret bid: the highest bidder chooses first and pays the full bid, the second pays half, the third a quarter, and the last player takes the remaining tile for free. Fit every tile into your kingdom and connect matching wheat, forest, fish, iron and gold fields to grow their income. Workshops join every group they touch. Balance your coins against the land you need and finish with the most crowns.
>
> Play a guided tutorial, then challenge three bots with different strategies. Complete daily quests, open treasure chests and collect hundreds of terrain designs and ruler portraits.

**Controls:**
- Click or tap to rank tiles, set your bid and place tiles
- R: rotate tile · Enter: next tutorial message · Esc: back / match menu

**Steps**
1. Register at https://developer.crazygames.com and complete the profile and payout details they ask for.
2. *Submit a game* → HTML5. Enter the name, the descriptions, the category, the tags and the controls above.
3. Upload the three covers and both preview videos from this folder.
4. **YOU:** upload `HexEmpire-crazygames-basic.zip` (the root contains `index.html`).
5. Use their *Preview* to check desktop and a phone: loading, the tutorial, one full match, the mute button, the guest save after a reload. The package has no external login, no fullscreen button, no app-store links and offers only the 11 complete languages.
6. Choose the **non-exclusive** option and read the agreement before accepting.
7. **YOU:** press *Submit for review*. Their QA answers with a round of feedback.

---

## Later portals (not ready yet)

- **Poki:** curated and usually exclusive on the web; expects an initial download under 8 MB and approval for third-party services (Firebase, Google Fonts). Revisit only if you would accept exclusivity.
- **GameDistribution:** requires their ad SDK (pre-roll and rewarded ads). Revisit when you decide to monetise with ads.
- **CrazyGames Full Launch:** after Basic Launch results — integrate their SDK (gameplayStart/Stop, locale, account bridge), land new players in gameplay within one click and enable approved ads.
