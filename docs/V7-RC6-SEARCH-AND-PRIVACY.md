# V7 OBSIDIAN RC6 — Search, discussion sorting, message routes and privacy
Development checkpoint, 2026-12-14. No deployment.

## Changes
- Native sorting shortcuts on index/tag pages: latest, newest, top, oldest and relevance when available in the native sort map. Existing dropdown, Q&A filters and permissions are preserved; calls the native GlobalSearchState.changeSort method.
- Shell search receives the actual app.search.state, rather than an incomplete component initialization. Mobile search uses native forced route refresh and restores the current query when reopened.
- Registered message destinations for signed-in members: native Messages and FoF Byobu (byobuPrivate). Both links remain accessible separately if both extensions are installed. These links do not grant messaging or discussion access.
- Public activity widget excludes hidden and explicitly private discussions. With Byobu registered, require a known false isPrivateDiscussion status; recheck at rendering as well as caching. This is an additional display guard, not server access control; native API permissions are still authoritative. Missing privacy attributes may conservatively suppress public activity rows.
- Responsive sorting controls and native message-list/search presentation. No artificial unread counts, modified recipient permissions or message transmission.

## Verification
GitHub Actions run 49332957899 at 1ee14742f6e4ed4d1e3ab640e6d381586fde8781 completed successfully: 25 static/isolated regression checks; 52 Chromium fixture checks at 320, 390, 768 and 1280 px; offline SRI validation; 22 asset signature/inventory checks. Earlier runs superseded by subsequent commits were cancelled by CI concurrency. Browser fixtures are synthetic; they do not boot an actual Flarum server.

## Remaining gates
Confirm installed Messages/Byobu versions, native search and filter behavior, mobile keyboards and actual private discussion visibility using owner-authorized synthetic accounts on staging. Do not infer server authorization or API confidentiality from the widget guard. If legitimate public rows disappear, inspect upstream serialized privacy attributes before changing the guard. No new thread-prefix server feature or automatic promotion was implemented here. Existing installer remains unchanged; all RC3–RC5 release gates remain.

## References
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/framework/core/js/src/forum/states/GlobalSearchState.ts
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/extensions/messages/js/src/forum/extend.ts
- https://github.com/FriendsOfFlarum/byobu/blob/2.x/js/src/forum/extend.ts
- https://docs.xenforo.com/manual/forums/threads/thread-prefixes
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49332957899
