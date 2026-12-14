# Current daily Cup status

Current code: daily 20:00 Europe/Vienna, registration 19:45–20:10. Both functions were last deployed on 13 December 2026; this document is not a new live-console verification. See ../docs/DEVELOPER-GUIDE.md. Prepare shared rules before targeted deployment.

# Royal festival service

The game already knows the callable name `royalFestival` and the project's US-central Functions address. Local matches, treasure, deals, gifts and the wheel work without this service. The current Royal Cup and public profiles use Realtime Database directly. The callable still serves the optional daily leaderboard and clients from earlier releases.

## Activate on the game's Firebase project

Use the Google account with deployment access to **hexempire-game**. The project needs Cloud Functions and Cloud Scheduler available on its billing plan. From this `server` folder, with Node 22, npm and the Firebase CLI installed, run:

```sh
firebase login
node ../scripts/prepare-server.cjs
npm --prefix functions install
firebase deploy --only functions:hexdomino-festival:settleDailyRoyalCup,functions:hexdomino-festival:royalFestival,functions:hexdomino-festival:portalLogin --project hexempire-game
```

The targeted deploy publishes the daily settlement job and authenticated callable. Do not deploy the retained legacy weekly job. The default database is `hexempire-game-default-rtdb` in Europe-west1. Set `FESTIVAL_DATABASE_URL` in the Functions environment when using another database.

Merge the supplied **festival.rules.json** and **standings.rules.json** entries into your existing Realtime Database rules. Preserve the existing account writes, names, matchmaking and room rules. Remove any root-wide read/write grant and any broad read on the users collection. Firebase grants inherited from a parent take precedence over restrictive child rules. Only the account owner should read their private profile. Room messages, public standings and the server-filtered showcase are the public game surfaces. The Admin SDK reads historical standings and returns only the ruler's display fields. Do not upload either partial rules file as the complete production ruleset.

## Tournament operation

The current game reads weeklyCups and the public display fields listed in weekly-cup.rules.json. Merge those entries into the existing database rules. Registration opens daily at 19:45 Europe/Vienna and closes at 20:10, around the 20:00 event. Daylight saving is handled automatically. The game displays both times in the device's time zone.

Each of the five matches draws new four-seat tables. Master bots occupy unfilled seats. The next draw opens as soon as every table returns a confirmed scorecard. A 90-second check-in and a 16-minute match deadline let the event continue after a no-show or abandoned game. From match 2, only rulers who checked in for an earlier match are drawn. The first ruler to open a table hosts it; after 45 seconds the host may start with Master bots in empty seats. A strict majority of the seated humans must agree on the scorecard. If rulers leave mid-match, the scorecard marks them -1; two minutes after the first vote, a majority of the rulers who stayed may confirm it, unless a ruler the card calls absent has voted. A player alone with three bots confirms their own score. Only human crowns enter the standings. Equal crown totals share the same place.

Confirmed games receive an additional match payment. At 20 entrants the top three qualify for medals. At 100 the top ten qualify. Players receive their dated medals and prizes when their profile syncs with the finished event. The first ten places have distinct medal art. Additional qualifying places use the laurel shield with the exact rank displayed. Account transactions prevent duplicate payouts.

The multiplayer engine runs on the host. Majority confirmation handles conflicting single-client reports. It does not independently replay every move or establish resistance to collusion. The Daily Deal board uses the first score saved to each signed-in game profile. Neither uses real-money stakes.

The earlier free-beta decision was superseded when the owner enabled Blaze. The last deployment was on 13 December 2026. Hosting, account storage and deployed scheduled functions run without the developer PC. Budget alerts do not cap charges. A real five-match rehearsal with disconnects and trusted score/reward validation remain release gates.
