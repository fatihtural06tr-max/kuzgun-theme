# V7 OBSIDIAN RC9 — Consolidated development checkpoint
2026-12-14. Development only, no production deployment.

## Implemented
- 22 optimized static WebP derivatives (470,700 bytes versus 18,737,022 source bytes). Actual image bytes committed at d827fd1b59e6a508db714a530bb9ce02d5370eff. All original assets retained. Original animated GIFs still used for ordinary motion-enabled view; static posters are chosen for prefers-reduced-motion or manual pause. This is not a measured live page-load speed increase. Lossy downsampling was intentional for small presentation sizes; visually review on staging.
- Immutable asset URLs, intrinsic size hints, lazy rank image loading, safe original fallback, no runtime manifest request. Offline release generator switches its two approved logos to optimized immutable candidate paths. Existing production installer remains unchanged.
- Motion pause control on the banner and shell menu; pause decorative CSS motion when document hidden, limit category decoration to two cycles and disable two mobile decoration animations. Motion preference is session-page-local, not persisted. Hidden GIF elements are not guaranteed to stop decoding in every browser.
- Narrow DOM observer scopes to relevant composer, tag modal, category and banner updates while tracking route changes. No benchmark claims.
- Automatic rank text whitelist aligns with the seven approved member rank names; arbitrary automatic rank labels cannot impersonate staff or unit ranks. Group/rank CSS accent values limited to hex colors. Sharing custom action is hidden for known nonpublic, pending or hidden content, rechecked at click time. Native authorized permalinks remain.
- Reviewed existing CSS for exact duplicate top-level rules and simple duplicate leaf declarations: no safe exact matches found under the conservative comparison. No speculative mass deletion of layered cascade rules.
- Proposed seven membership rank tiers and 26 award rules (18 metric-based, 8 manual), all group assignment IDs null. Actual administration and privacy checks remain mandatory. FoF Badges 2.x source attaches a group on award; revocation does not itself detach the group in the reviewed BadgeAwarder. Do not grant privileges through these rules.

## Test evidence
GitHub Actions run 49343019693, commit ec0c1678f5c4de8384ac6f3a8eb2496a0cf1be48:
- 46 static / isolated checks + 114 Chromium fixture checks = 160 successful checks.
- 22 original file signature checks, optimized asset Git blob hashes and sizes, 500 KB static inventory budget, and all 22 WebP images decoded with nonempty alpha and expected dimensions.
- Motion/manual poster/fallback checks at 320, 390, 768, 1280 px. SRI candidate validated offline.
- Earlier asset build failed because ImageMagick was unavailable; replaced with offline Chromium canvas derivation. Earlier policy test failed because manual rules lacked explicit logic field; corrected. Earlier sequential image decoding timed out under virtual time; fixture now preloads images and checks actual decoded pixels on load. The final referenced run passed.
- Asset generation workflow remains read-only. Normal runs no longer emit redundant image bytes.

## Limits
Actual hosted PHP, database, permission, badge/rank setup, live rich-editor and chat compatibility, CDN delivery, page-load performance and full end-to-end security remain unverified. No assertion of unknown-vulnerability absence. Public forum inaccessible via available web tool. No deployment. See [final acceptance gates](V7-FINAL-ACCEPTANCE.md).

## Sources
- https://github.com/FriendsOfFlarum/badges/blob/2.x/src/BadgeAwarder.php
- https://github.com/FriendsOfFlarum/badges/blob/2.x/src/Trigger/TriggerEvaluator.php
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion
- https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/motion
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49341515309
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49343019693
