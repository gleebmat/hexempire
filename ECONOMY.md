# Treasury balance — November 2026

All prices use earned Royal Gems. Owned items and saved balances are preserved.

| Rarity | Chest | Key | Gems in chest | Particle chance | Particles on success | Direct cosmetic |
|---|---:|---:|---:|---:|---:|---:|
| Usual | 85 | 45 | 30–55 | 65% | 3–5 | 990 |
| Unusual | 160 | 80 | 60–95 | 80% | 5–8 | 1,760 |
| Rare | 300 | 140 | 110–170 | 90% | 8–12 | 3,080 |
| Epic | 540 | 240 | 200–300 | 100% | 13–18 | 5,280 |
| Legendary | 950 | 400 | 380–580 | 100% | 24–32 | 8,800 |

Every chest awards gems; particles are an additional roll. Opening consumes one matching chest and key. Odds appear in the supply shop and chest preview. The same rules apply to purchased and earned chests. Repeat delivery of the same opening cannot award twice.

The particle wheel costs 10 particles. Its daily pool has eight equal sectors: five cosmetic designs, one key, one chest, and one empty sector. Each sector has a 12.5% chance; a duplicate cosmetic returns five particles. Direct purchases guarantee the specific design. Starter designs remain free. Daily merchant discounts still apply to the new prices.

Buying both a chest and its key costs approximately 310–342 gems per spin on average after the chest's gem return. A new collection receives a cosmetic every 1.6 spins on average, before duplicate refunds; individual results vary. Direct usual cosmetics cost 990 gems. No chest guarantees a profitable gem-resale cycle. Higher chest rarities increase reliability and quantity, rather than creating a dramatically cheaper source of spins.

Completed matches retain the 60% chance of 3–6 particles, independent key/chest drops, and placement/difficulty rewards. Base gem rewards by placing are 220 / 180 / 150 / 120. The score bonus is 12% of crowns, capped at 300, multiplied by 1 / .85 / .7 / .6 by placement. From 23 November, the combined Gem reward is multiplied by 0.85 and scaled by opponent difficulty (amateur .25, medium .5, master 1; mixed opponents averaged). Thus ordinary match gems cap at 442 / 370 / 306 / 255 before difficulty, quests and random loot. Renown rewards are unchanged. Arena thresholds are now 0 / 750 / 2,400 / 5,400 / 10,500 / 18,000; earned tiers remain unlocked. Royal Cup doubles match gems.

Validation: 20,000 simulated openings per rarity check observed probabilities and yields; purchase/open tests verify consumption, persistence and replay safety. This is an initial balance model, not a claim of balance proven by live retention or spending data.

## Retention systems — December 2026

All three are applied by `Fortune.apply` in `ui/fortune-rules.js` and covered by `tests/progression.cjs`. They use the same client-trusted profile model as the rest of the beta economy.

**First victory of the day.** The first 1st-place finish of each UTC day doubles that match's Gems (at least +50) and adds 40 Glory. Practice replays of the Daily Deal do not qualify.

**Win streak.** Consecutive 1st-place finishes build a streak (any other placement resets it). From the second win in a row each victory adds 10 Glory per extra win, capped at +30 from the fourth win on. The result screen shows the streak.

**Crown Road (monthly season track).** Every finished match earns Glory: `25 + [45, 30, 20, 12] by placement + 20 if a quest was completed`, doubled for Royal Cup matches, plus the first-victory 40. Each 80 Glory unlocks one of 30 tiers; the track resets on the first day of each UTC month. Rewards:

| Tiers | Reward |
|---|---|
| 5, 10, 15, 20, 25 | Chest + key pair: usual, unusual, rare, epic, legendary |
| Other multiples of 3 | 8 particles |
| All other tiers 1–29 | 30 + 5 × tier Gems (1,680 Gems in total) |
| 30 | The season's legendary keep design (rotates monthly); 2,000 Gems if already owned |

A full track takes about 2,400 Glory, roughly 35–45 matches in a month.

**Royal Tribute (idle income).** The kingdom collects `6 + 4 × arena tier` Gems per hour (6–26), stored for at most 8 hours (48–208 Gems). The clock starts on the first visit to the main menu. Players who collect twice a day earn roughly one match's worth of Gems.

**Merchant's Caravan.** The daily merchant now offers three designs: the original pick (20–45% off), a usual-to-rare ware of another resource (15–30% off) and an epic or legendary "Treasure of the day" (30% off). Stock changes at 00:00 UTC.
