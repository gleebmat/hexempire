# Hexdomino

Open **index.html** beside the **ui** and **assets** folders. Guests can play complete matches against three bots offline. Accounts, shared lobbies and matchmaking use the configured Firebase project. The first guest or account visit offers a playable tutorial. Settings lets a player replay it or select one of eleven interface languages, including German.

## At the table

Each match deals four dominoes for each of nine rounds. Arrange your priorities from top to bottom and set a secret bid. Higher bids choose first, with lower kingdom scores winning bid ties. A first choice costs the full bid, second costs half, third costs a quarter and fourth is free. Fractional coin payments round up. After the auction, tap a glowing space to preview, rotate, and confirm. A second tap on the selected space also confirms.

Each connected group of size N earns N × N × its resource value. A workshop counts as an ordinary member of each resource group that reaches it, including through other workshops. Wood–workshop–wood earns 180 gold. A wheat group reaching that same workshop earns its own wheat income. A chain of workshops alone earns zero. Exactly six workshop halves are included in the 36-domino deck in every full match. Every player can draw them. The included Greenvale workshop is its starting appearance.

Quest matches offer one personal commission per player. Five of the 50 commissions are available from midnight to midnight UTC. All 50 appear over ten days. A match keeps the five it started with. Progress settles at round end. A completed commission adds its displayed Crowns to the final kingdom score and pays its Royal Gems when the match finishes. The bidding purse remains available for auctions. It can be chosen and rewarded again in the next match that day.

Every completed regular match pays Royal Gems and positive Renown at every placing. In bot-only matches the three opponents' difficulty rates determine the average reward rate. Training rounds award no currency or Renown. The six arenas unlock by cumulative Renown at 0, 100, 300, 650, 1,200 and 2,000. Tap the profile or Renown bar to browse the arena paintings from left to right.

## Collections and controls

The seven biomes are Greenvale, Reedfen, Frostmarch, Amber Coast, Emberwild, Saffron Dunes and Jade Highlands. Each has eight subjects in five rarities for 280 biome designs. The shop seal identifies the terrain, workshop or kingdom. The details show the biome. Use the [standalone gallery](tile-gallery.html) to compare the skins with the starting art.

Escape goes back one level and opens the exit menu during a match. Enter continues a guide message. R rotates and F toggles fullscreen. Mobile browsers support portrait and landscape. The Android application uses landscape and the system Back button. The medieval interface is used on desktop and mobile. The Sound control mutes music and effects together. Music and artwork credits are included in [CREDITS.md](CREDITS.md).

## Online and Android

Clients at one table must use this rules version. Private lobbies fill empty places with medium bots if the host starts with two or three occupied seats. The Hall displays your local match history for guests. Its online ranking orders real multiplayer records by wins, then best score. Historical rulers are included by the festival service. Players can inspect public insignia and equipped designs in the Hall. Only the owner sees their Gem and key balances.

## Treasury and festivals

Chest particle drops, direct cosmetic prices and match Gem rewards follow the shared [economy table](ECONOMY.md). Chest previews and the supply shop display particle ranges and odds. Epic and legendary chests guarantee particles. Ten particles buy one spin on the daily rotating cosmetic wheel; two of its eight equal sectors are empty. Duplicates return five particles. Both wheels use a stationary illuminated rim.

The menu wallet opens the inventory. Each chest needs one key of the same rarity. Chests contain 30–55, 60–95, 110–170, 200–300 or 380–580 Royal Gems. Key and chest drops are rolled independently at match end. Chest previews show contents and resale prices before an action. Each UTC day offers a free eight-sector spin, a consecutive-login gift, a discounted cosmetic and one of 30 seeded Daily Deal scenarios. Seven consecutive gifts complete a book. A missed day starts a new book. Each scenario shares its deck, opponents, initial bidding purse and resource objective. The first completed run counts for the day, with practice replays afterward.

Royal Cup registration runs on Saturdays from 09:45 through 10:10 UTC. The game shows these times in the player's time zone. Five matches follow, with a fresh draw before each one and Master bots filling vacant seats. The sum of each ruler's crowns determines their place. Matching medals appear on player profiles. Confirmed games pay double match Gems and a key and chest. [Tournament operation and access rules](server/README.md)

The Android repository uses Capacitor and the existing application ID **com.hexdomino.game**. Open the **Build Android APK** workflow on GitHub and download the **hexdomino-apk** artifact. Unzip it and install the debug APK on Android. Different debug signing certificates require uninstalling the earlier debug app, which removes local guest progress. Signed-in progress is stored in Firebase. Keep your own production signing key for a store release.

## Checks

Run `npm install`, `npx playwright install chromium`, and `npm test` in the development project. The browser tests cover full matches, purchase persistence, quest replays, wildcard scoring, phone layouts, the tutorial, keyboard navigation, languages and simulated host/client messages.
