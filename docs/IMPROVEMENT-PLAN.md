# HexEmpire improvement plan (December 2026)

CrazyGames turned the game down on 21 December 2026 with one sentence: the overall quality does not yet meet the expectations of the platform. They gave no detailed notes. A new submission is possible from 10 January 2027, and only with clear improvements. Their own help pages say what they look for: players in the game within seconds, a clear goal, controls that feel good, and players playing within the first minute. In their soft launch, strong games keep players for 10 minutes or more.

This plan is based on playing the game as a brand-new player (21 December 2026), not on notes from CrazyGames.

## What a new player sees today

1. The title screen offers "Play online" as the big main button.
2. "Play online" leads straight into a 9-round match against people or bots. Nothing explains the auction, the four priority rows, the percentages, the bid slider, or how crowns are earned. The step-by-step hints exist, but only in the first Conquest battle.
3. Even in that first battle, the first screen shows about 20 numbers at once: tile values, 100/50/25/0 %, 0/40, 180 ×3, 0/600, 3/4 and the star chips. The "Round 1 / 3" banner covers the percentage column while the first hint asks for a decision.
4. The goal ("most crowns after the last round wins, matching land next to each other multiplies") is never said in one plain sentence before the first decision.
5. An online match lasts about 9 × (30 + 7 + 30 + 9) seconds, roughly 11 minutes when every turn runs to its time limit.

## Plan, in order of impact

### 1. The first match is always a guided one (biggest change)

- On a player's first press of "Play online" (or anything else), start the short guided 3-round match with the existing hints, while the game looks for rivals in the background. Call it a warm-up, not a tutorial: "Warm-up while we find rivals".
- After the warm-up, go straight on into the online queue. Players who know the game can press "Skip".
- Done when: a new player reaches their first placed tile in under 60 seconds without reading anything long.

### 2. One plain goal sentence before the first decision

- A single line over the board at the start of the first match: "Build the richest kingdom: matching land side by side multiplies your crowns."
- Show the "×3" effect once with a short animation when the first matching tile is placed.

### 3. A calmer first screen

- In the first match, hide what is not needed yet (the star and goal chips, the workshop label) and explain the 100/50/25/0 % column in one hint the first time it matters.
- Show the round banner before the priority list appears, not on top of it.
- Suggest a bid in the first match (the slider starts at 0 today), so the first auction teaches something.

### 4. Faster online matches

- Shorter turns online (for example 20 s for bids and placing instead of 30 s).
- Check that the match always moves on as soon as every player has acted, and that bots never make people wait.
- Goal: an online match of about 5-6 minutes, so the first win comes quickly.

### 5. More feel ("juice")

- A clear sound and small burst when crowns are earned, coins flying to the winner of the auction, and the board shaking lightly on a big combo.
- A short end-of-match moment: the winner's portrait, crowns counting up, "Play again" as the big button.

### 6. Measure it

- Add two more anonymous daily counts next to the existing ones: "first match started" and "first match finished". This shows whether changes 1 to 4 keep more new players.

## Order of work

1. Guided first match plus the goal sentence (1 and 2).
2. Calmer first screen (3).
3. Faster online matches (4).
4. Feel (5) and the two new counts (6).
5. Test on phone and laptop sizes, publish on the website and itch.io, watch the counts for a week, then submit to CrazyGames as a new submission from 10 January 2027.

## Status (21 December 2026)

All six steps are built (ui/first-match.js, ui/match-feel.js, ui/visit-stats.js) and live on the website and itch.io. The suggested first bid was left out: the warm-up hint already asks for a bid and now explains the percentage column. `node scripts/visit-stats.cjs` shows the new first-match counts.
