# HexEmpire on CrazyGames: new submission (from 10 January 2027)

The first submission was turned down on 21 December 2026: "The overall quality of the game does not yet meet the expectations of our platform." CrazyGames accepts a new submission after clear improvements and says that small tweaks will most likely get the same answer. Rules checked on 21 December 2026 at docs.crazygames.com.

## Files

| File | Use |
| --- | --- |
| `HexEmpire-crazygames-basic.zip` | the game (16 MB; `index.html` in the root) |
| `crazygames-cover-landscape-1920x1080.jpg` | cover 16:9 |
| `crazygames-cover-portrait-800x1200.jpg` | cover 2:3 |
| `crazygames-cover-square-800x800.jpg` | cover 1:1 |
| `HexEmpire-preview-landscape-1920x1080.mp4` | preview video 16:9, 19.5 s, silent |
| `HexEmpire-preview-portrait-1080x1620.mp4` | preview video 2:3, 19.5 s, silent |

CrazyGames does not ask for screenshots.

## Form

**Name:** HexEmpire

**Category:** Strategy · **Tags:** 2D, Building, Brain, Management, Battle

**Devices:** desktop and mobile, landscape and portrait

**Multiplayer:** yes, online · private lobbies: yes · instant multiplayer: yes · players per match: 1 to 4 (bots take empty seats) · no chat

**Short description**

Bid for land against real rulers, build your kingdom and win the crown.

**Description**

> Four rulers, one market. Bid for land, build your kingdom and finish with the most crowns!
>
> Every round, four pieces of land are for sale. Put your favourite on top and place a secret bid. The highest bidder chooses first and pays in full, the second pays half, the third a quarter, and the last ruler takes what is left for free. Bold bid or clever bargain?
>
> Then place your land. Matching land side by side multiplies your crowns: three woods in a row are worth far more than three woods apart.
>
> New here? Your first match is a short guided warm-up. After that, one click finds you a table with up to four players, or you can invite your friends to a private one.
>
> - Quick online matches
> - The Royal Cup, a daily tournament at 20:00 CET
> - 24 conquest battles across six lands, each with its own twist
> - Daily quests, treasure chests and 280 designs for your kingdom
>
> Your progress is saved with your CrazyGames account.

**Controls**

- Click or tap: choose land, set your bid, place your land
- R: rotate

## Message to the reviewers

> Thank you for the feedback on our first submission. We played the game again as a new player and changed what got in the way:
>
> - Quick start: the first click on "Play online" opens a short guided match instead of a full match without help. It can be skipped at any time.
> - Clear goal: the goal is stated in one sentence before the first decision, and one hint at a time explains the auction.
> - Calmer screen: the first round shows only what is needed for the first decision.
> - Readable at 800x450: numbers on the land are now at least 11 px in your smallest frame; before, some were only 5 to 9 px.
> - Faster matches: online turns take 20 instead of 30 seconds, and empty seats are filled after 15 seconds.
> - More feedback: crowns fly up when you earn them, and big combos get their own sound and a light shake.
> - Your frame: Escape and fullscreen are left to CrazyGames.

## Steps

1. Look at `node scripts/visit-stats.cjs 30`: how many new players finished their first match? If most stop early, improve that before submitting. With only a handful of visitors the numbers say little; in that case watch two or three friends play their first match instead.
2. Rebuild with `python scripts/prepare-web-release.py`, so the newest version goes in.
3. **You:** sign in at developer.crazygames.com and start a new submission. Read the agreement yourself; the first submission used the non-exclusive option.
4. Fill in the form with the texts above, and add the covers and videos. **You:** drop the zip into the upload box.
5. **Important:** note the new game number in the portal. The login server only accepts game 227259, so change `CRAZY_GAME` in `server/functions/portal-login.cjs` to the new number and deploy that function. Without this, CrazyGames players cannot sign in.
6. Test in the CrazyGames preview: warm-up, skip, an online match, signing in, progress after a reload, a phone.
7. **You:** press *Submit for review*.

## Open risk: the name

CrazyGames says a name should not be easily confused with other games, and it already hosts the well-known "Hex Empire" from 2009. The owner decided on 13 December 2026 to keep HexEmpire. If a reviewer objects, the backup name is "HexEmpire: Crown Auction". Its three covers are ready in the `subtitle` folder. The preview videos open with the normal cover, so they would need a new cut with `scripts/cut-store-videos.py`.
