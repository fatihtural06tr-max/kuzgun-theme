# V7 OBSIDIAN RC5 — Profile and badges
Development checkpoint, 2026-12-14. No deployment.

## Implemented
- Correct Flarum 2 profile root styling: UserCard itself carries Hero UserHero classes, as verified from upstream UserPage.tsx. Responsive avatar/content grid and native control positioning.
- Profile-only insignia showcase with original assets, highest real assigned membership and management rank, and assigned organizational units.
- Seven-stage membership hierarchy indicator reflects the highest recognized current rank only. It is not XP, automatic promotion, or authorization.
- Native FoF Badges 2.x summary uses badgeCount only when canViewUserBadges is true, showBadgesOnUserCard is not false, the count is valid, and the native user.badges route is available. No extra badge API request, fake badge, or permission override.
- Native badge collection, cards, details and keyboard-visible controls styled using upstream FoF Badges selectors.
- Member card tap interception excludes post body and best-answer previews, verifies same-origin profile links, cancels pending lookups on repeat taps, escape, resize and orientation changes. Validate joined date before formatting.

## Verification
GitHub Actions run 49310878797 (8debb8d5b7029c6881aabf8a087e375f25a49e10): 21 static/isolated checks, 44 Chromium fixture checks, offline SRI verification and 22 asset file signature checks passed.
The prior run failed on the test stub's handling of Mithril attributes-only nodes. The stub was corrected; rank assertions remained in place. The profile fixture uses native Flarum class structure and synthetic badge data; it is not a running Flarum installation.

## Limitations and release gates
FoF Badges 2.x integration is conditional; exact installed badge extension and version remain unverified. No changes to server group permissions, earned awards, promotion rules, or existing installer. Actual user profile, badge visibility and member-card behavior still require authenticated staging/live acceptance. Security and server-side release gates from RC3 and RC4 remain active.

## Upstream references
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/framework/core/js/src/forum/components/UserPage.tsx
- https://github.com/FriendsOfFlarum/badges/blob/2.x/js/src/forum/addBadgesToUserCard.tsx
- https://github.com/FriendsOfFlarum/badges/blob/2.x/js/src/forum/addBadgesTab.tsx
- https://github.com/FriendsOfFlarum/badges/blob/2.x/less/forum.less
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49310878797
