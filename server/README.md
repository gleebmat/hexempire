# Royal festival service

The game already knows the callable name `royalFestival` and the project's US-central Functions address. Local matches, treasure, deals, gifts and the wheel work without this service. Signed-in shared daily standings, public collections and the Royal Cup use it.

## Activate on the game's Firebase project

Use the Google account with deployment access to **hexdomino-6eea1**. The project needs Cloud Functions and Cloud Scheduler available on its billing plan. From this `server` folder, with Node 22, npm and the Firebase CLI installed, run:

```sh
firebase login
npm --prefix functions install
firebase deploy --only functions:hexdomino-festival --project hexdomino-6eea1
```

The deploy publishes an authenticated callable and a Saturday settlement job. The default database is the game's existing Europe-west1 Realtime Database. Set `FESTIVAL_DATABASE_URL` in the Functions environment when using another database.

Merge the supplied **festival.rules.json** and **standings.rules.json** entries into your existing Realtime Database rules. Preserve the existing account writes, names, matchmaking and room rules. Remove any root-wide read/write grant and any broad read on the users collection. Firebase grants inherited from a parent take precedence over restrictive child rules. Only the account owner should read their private profile. Room messages, public standings and the server-filtered showcase are the public game surfaces. The Admin SDK reads historical standings and returns only the ruler's display fields. Do not upload either partial rules file as the complete production ruleset.

## Tournament operation

Registration runs from 10:00 to 10:10 UTC each Saturday. Players get five 18-minute heats. The final heat closes at 11:40 UTC with one minute for result receipts. The scheduled settlement runs every five minutes during the event and its cleanup period. Later entrants can view standings. A single entrant receives no contest. Groups of two or three play a smaller human table when the field does not divide into fours. The pairing draw prefers opponents a ruler has met fewer times. Select Take your seat to check in for the next table. When all assigned rulers check in, the room opens. After 90 seconds a table may open with at least two checked-in rulers. Missing rulers earn no points for that heat.

Each player submits the same ordered final scorecard. A strict majority of assigned seats must agree before a table counts. An absent ruler earns no table points. A table that cannot reach agreement or loses its host before finishing earns no official result. A repeated receipt cannot issue another prize. First place at a table earns 10 tournament points, last place earns 1, and intermediate places are scaled to the table size. Equal scores share a placing. The standings break ties on games completed and then total crowns. Exact ties share the rank and award.

Confirmed competitors receive a second match-Gem payment and a matched key and chest. Tournament prizes scale from three places at 20 entrants to ten at 100. A finishing prize includes a dated, permanent insignia. Private balances, keys and unopened chests never enter a public showcase.

The multiplayer engine runs on the host. Majority confirmation handles conflicting single-client reports. It does not independently replay every move or establish resistance to collusion. The Daily Deal board uses the first score saved to each signed-in game profile. Neither uses real-money stakes.
