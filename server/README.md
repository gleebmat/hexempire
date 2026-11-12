# Royal festival service

The game already knows the callable name `royalFestival` and the project's US-central Functions address. Local matches, treasure, deals, gifts and the wheel work without this service. The current Royal Cup and public profiles use Realtime Database directly. The callable still serves the optional daily leaderboard and clients from earlier releases.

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

The current game reads weeklyCups and the public display fields listed in weekly-cup.rules.json. Merge those entries into the existing database rules. Registration opens Saturday at 09:45 UTC and closes at 10:10 UTC. The game displays both times in the device's time zone.

Each of the five matches draws new four-seat tables. Master bots occupy unfilled seats. The next draw opens as soon as every table returns a confirmed scorecard. A 90-second check-in and a 25-minute match deadline let the event continue after a no-show or abandoned game. A strict majority of the seated humans must agree on the scorecard. A player alone with three bots confirms their own score. Only human crowns enter the standings. Equal crown totals share the same place.

Confirmed games receive an additional match payment. At 20 entrants the top three qualify for medals. At 100 the top ten qualify. Players receive their dated medals and prizes when their profile syncs with the finished event. The first ten places have distinct medal art. Additional qualifying places use the laurel shield with the exact rank displayed. Account transactions prevent duplicate payouts.

The multiplayer engine runs on the host. Majority confirmation handles conflicting single-client reports. It does not independently replay every move or establish resistance to collusion. The Daily Deal board uses the first score saved to each signed-in game profile. Neither uses real-money stakes.
