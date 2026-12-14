# Publish HexEmpire

Updated 13 December 2026. Recommended order: **own-site beta → itch.io → CrazyGames review → Google Play testing**. Keep one community and one daily play window. More stores can help discovery, but none guarantees players or revenue.

## Prepared files

| File in output/ | Purpose |
| --- | --- |
| HexEmpire-web.zip | Full browser game |
| HexEmpire-itch.zip | itch.io HTML upload |
| HexEmpire-crazygames-basic.zip | Single-player version for Basic Launch: progress saved through the CrazyGames Data module, no outside accounts, no ads |
| HexEmpire-y8.zip | Single-player version for Y8: no outside accounts, links or ads; clock and sound rest while the player is away |
| HexEmpire-portrait-test.apk | Installable Android test build, debug signed |
| HexEmpire-unsigned.aab | Android bundle awaiting release signing |
| marketing/HexEmpire-trailer-1080p60.mp4 | Trailer with sound: 45 seconds, 1080p, 60 fps |
| store-art/HexEmpire-icon-512.png | 512 × 512 Android store icon |
| store-art/HexEmpire-feature-1024x500.png | 1024 × 500 store feature graphic |

## 1. Own website

Use https://hexempire-game.web.app as the canonical address. A purchased domain is optional. Firebase runs while your computer is off.

Invite a small first group to finish the tutorial and one match, then rehearse the Cup. It starts at 20:00 Vienna time daily; registration is 19:45–20:10. The game shows local time. Collect feedback in-game or at glebsmailbox@gmail.com. Bring everyone to the same play window instead of separating platform queues.

No advertising is enabled on the own-site beta. Firebase is on Blaze and both Cup functions are deployed (13 December 2026). Set a budget alert; alerts do not stop spending. Portals can host game assets but do not eliminate Firebase traffic for online play.

Before broad promotion, test a real Android phone, returning signed-in progress, a five-match Cup with disconnects, and support/deletion requests. Confirm commercial rights for supplied art and complete any required operator information on the privacy page.

## 2. itch.io

1. Open https://itch.io/game/new. Create **HexEmpire**, select **HTML Game**, and choose free browser play.
2. Upload `HexEmpire-itch.zip` and mark it playable in the browser. Its `index.html` is already at the ZIP root; do not nest it inside another folder.
3. Use a **1280 × 720** embed, mobile friendly, with the fullscreen button on. The game adapts to every size and orientation.
4. Keep the page draft while testing the actual hosted iframe: touch, audio, fullscreen, returning guest saves and email login. Google popups may require the actual iframe hostname in Firebase's authorized domains. Test before advertising that login; the official website is the fallback.
5. Add screenshots, trailer, gameplay description, credits, support link and the platform's generated-art disclosure. Enable comments/devlogs, then publish after testing.

Signed-in players share Firebase; guest saves remain specific to each website/browser. Uploading updates to the same page preserves the save path if IDs and storage keys remain stable. [Official HTML upload instructions](https://itch.io/docs/creators/html5)

## 3. CrazyGames

1. Register at https://developer.crazygames.com.
2. Submit `HexEmpire-crazygames-basic.zip` for **Basic Launch**. Since 1 December its `index.html` is the responsive game itself, not the portrait shell: CrazyGames embeds 16:9 iframes (800×450 and larger), where the shell left a ~250 px column. The package also hides the in-game fullscreen buttons and the F shortcut, because CrazyGames provides fullscreen and prohibits custom buttons. Describe it as the single-player version (Conquest, quests, practice), support both orientations, and supply the artwork from `marketing/store-kit`.
3. Test their preview on desktop and phone. Measure actual initial loading there; ZIP size is not the same as first-play download. Verify pause/mute and guest progress. Their portal takes loose files, not a ZIP: unpack it and choose *Select folder*. Keep the preview tab open until the QA page has loaded, because it hands over the results.
4. Choose a **non-exclusive** arrangement. The published terms allow one; read the actual agreement and decline any separate exclusivity deal that conflicts with this distribution plan.
5. For the full online version, integrate CrazyGames identity with a verified backend bridge. Standalone Google/email login must not appear there. Enable only approved SDK ads after acceptance and test successful, skipped and unavailable ads before granting rewards.

Basic Launch disables advertising, so this package will not immediately produce ad income. It does not include the full online Cup. Acceptance and Full Launch integration remain outstanding; no submission or agreement was made for you. [Technical requirements](https://docs.crazygames.com/requirements/technical/), [accounts](https://docs.crazygames.com/requirements/account-integration/), [ads](https://docs.crazygames.com/requirements/ads/), [terms](https://files.crazygames.com/documents/developer_terms_20250818.pdf)

## 4. Y8

Create the game at https://developer.y8.com, upload `HexEmpire-y8.zip` under *Builds* and the files of `marketing/store-kit/y8` under *Media*. Y8 refuses trailers and edited clips, so `gameplay-*.mp4` is one uncut recording. Its [game requirements](https://docs.y8.com/studio/game-requirements/) forbid outside logins and links and ask for an accurate AI declaration. Optional later: their SDK for cloud saves and ads.

## 5. Google Play

Web and Android distribution can coexist. Google Play requires a signed Android release, not the HTML ZIP.

1. Create/verify your developer account at https://play.google.com/console. Registration currently costs **US$25 once**; supply the identity/contact information required for your account type. [Registration requirements](https://support.google.com/googleplay/android-developer/answer/6112435)
2. Install `HexEmpire-portrait-test.apk` on your phone. Test tutorial, login keyboard, background/resume, mute, shop/equipped skins, full matches and reconnection. This is debug signed. An older debug build signed differently may need uninstalling first; that removes local guest saves, so preserve signed-in progress first.
3. Create the free game **HexEmpire**, retaining package ID `com.hexdomino.game`. The build uses Capacitor 8 and targets API 36. Check current target/API and device requirements during submission.
4. Configure your upload key and Play App Signing, then build a signed release AAB. `HexEmpire-unsigned.aab` is **not upload-ready**. Keep keys/passwords outside the repository and never send them in chat.
5. Use the supplied icon and feature graphic from `output/store-art/`; capture real phone screenshots and add your store description. Complete content rating, target audience, app access, ads and Data safety truthfully. No ads are enabled in this build. Guest practice is available; provide a review account for online features if requested.
6. Use https://hexempire-game.web.app/privacy.html after completing operator disclosures, and https://hexempire-game.web.app/account-deletion.html for deletion requests. Signed-in Settings links there. Requests are manual: verify ownership and actually remove the requested account/data. [Deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111)
7. Begin internal testing, then the required closed test. New personal accounts normally need **12 opted-in testers continuously for at least 14 days** before applying for production access. Gather real feedback; elapsed time alone is not approval. [Testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465)
8. Resolve the pre-launch report and apply for production review. Native Google login remains unimplemented; Android currently offers email and guest access.

Builds: https://github.com/gleebmat/hexempire/actions, branch `main`. The workflow produces a test APK and unsigned bundle. No Play listing has been submitted.

## Release limits and monetization

The tests cover storage, rules, duplicate payouts and simulated connection failures. They do not prove a modified client is honest. Trusted score validation and valuable economic changes must move to server logic before paid currency or valuable competitive prizes.

Nineteen of the thirty selectable languages still have English fallbacks. Keep asset licences and music credits. Portal ads require approved SDK/consent integration; Android advertising would be separate work. Avoid paid acquisition until first-match completion and repeat visits demonstrate interest.

## Trailer and community

The trailer shows the real game, filmed with a practice profile, not a live public tournament. Use it on YouTube and store pages and put the music credit from docs/TRAILER.md in the description. The portrait preview in marketing/store-kit suits short-video posts.

Start with the website and itch.io, seek CrazyGames discovery if accepted, and add Play after signing/testing. Decline incompatible exclusivity offers. Publish concise patch notes and invite everyone to the same Cup time. Extra platforms help after onboarding works; they do not replace an active first group of players.
