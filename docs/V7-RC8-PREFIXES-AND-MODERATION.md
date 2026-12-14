# V7 OBSIDIAN RC8 — Topic type shortcuts and moderation
Development checkpoint, 2026-12-14. No production deployment.

## Changes
- Global topic-type shortcut panel uses existing, explicitly public, non-primary tags with recognized names (Rehber, Soru-Cevap, Çözüldü, Kaynak Önerisi, Laboratuvar, CTF). No tag creation, mutation, or invented server-side prefix system. Unknown visibility is excluded.
- Links use registered native tag routes. Panel is suppressed during active search/filter conditions and on unrelated category routes, avoiding an implicit category intersection or loss of search criteria.
- Moderation queue shortcuts are conditional on a signed-in user, canViewFlags === true and the registered flags route. Native flag actions, counts, permissions and approval semantics are unchanged. On small screens the shortcut remains in the shell navigation menu.
- Flag list, flagged-post actions, awaiting-approval indicators and keyboard focus styled using upstream Flarum selectors.
- Activity widget excludes explicitly pending or unknown approval status when the isApproved model method is present. Existing hidden/private guards retained. This is defense in depth, not API authorization.

## Verification
GitHub Actions run 49339295267 at a44510180f188f70796927b538f8216ba97154d0 passed: 35 static and isolated tests, 76 Chromium fixture checks at 320/390/768/1280 px, offline SRI check, 22 asset inventory/signature checks. Superseded CI runs may be cancelled by concurrency. Tests exercise helper decisions and synthetic layout, not a running Flarum server.

## Remaining gates
Verify actual tag names, serialized visibility attributes, current route state, extension version and staff/guest access on staging. If tags are absent, the panel stays absent. Pending content can be conservatively excluded when approval attributes are missing. No live moderation, permissions, production deployment or account changes performed. No automatic promotion or badge-award rules introduced. RC3–RC7 security and acceptance gates remain.

## References
- https://docs.xenforo.com/manual/forums/thread-prefixes
- https://docs.flarum.org/extensions/tags/
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/extensions/flags/js/src/forum/addFlagsDropdown.js
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/extensions/approval/js/src/forum/index.js
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49339295267
