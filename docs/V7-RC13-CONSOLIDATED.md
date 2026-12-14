# V7 OBSIDIAN RC13 — Consolidated resilience, mobile and release checkpoint

Development only, 2026-12-15. Release hold. Existing production installer, approved artwork and progression configuration are unchanged.

## Member card
- Actor-scoped theme lookup bookkeeping and generation checks. Clear card references on close, cancel obsolete pending UI on route, scroll, focus, resize and orientation changes. Bound concurrent theme lookup keys to six per observed actor, expire cache timestamps after five minutes and retain at most 128 entries.
- Ignore keyboard-generated clicks and already-handled events; preserve native profile navigation when the custom card cannot resolve a requested profile. Native hover interception is installed only after the required custom setup.
- Use visual viewport offsets and dimensions to position the card; prefer above anchor if appropriate, constrain height and width, allow vertical scrolling.
- This is theme-owned state only. Flarum's Store and already-started requests remain managed by Flarum. No claim of measured memory reduction, session isolation at server, or request cancellation.

## Mobile, forms and accessibility
- Search trigger exposes expanded state, Escape/close restores focus, route changes clear panel state.
- Keyboard overlay detection considers focused editable element and viewport scale. Observe relevant composer/modal/drawer changes rather than every child mutation. Include orientation and focus events.
- Mobile search constrained by available viewport; scrollable content and 16px input typography.
- Title guidance preserves existing aria-describedby tokens and remains advisory. Tag suggestions use native secondary-tag and canAddToDiscussion fields. No tag creation or submission changes.

## Native save integration
- Preserve native save arguments, this context, exactly one original call and original return value/promise.
- Optional post-save refresh is scoped to the observed signed-in actor and runs only after successful native save. Resolve discussion from actual saved model; errors cannot turn the original successful save into a failed promise.
- Existing server feature flags, visible-discussion checks and 12-post batch limit remain. Not a protected-content access test.

## Offline release verification
- Generate exact three candidate fields, SHA-256 inventory, four source asset SHA-384 digests and explicit deployment hold/rollback requirements.
- Independent read-only verifier checks expected file inventory, no symlinks, field hashes, exact commit, source digests and native SRI references.
- CI modifies a synthetic candidate field, verifies rejection, restores bytes and re-verifies. This detects unexpected modification relative to manifest; not a cryptographic signature or an independent trust root.
- No existing production backup was captured, no deployment, no live CDN/CORS verification. Restore all three previous owner-verified custom fields together if staged acceptance fails.

## Verification
GitHub Actions run 49413857185, code revision cae9f1b1edf1dfc118f4c9cdae711e5f9de7ffb2:
- 74 static/isolated checks, 122 Chromium fixture checks, total 196.
- 22 originals signature/inventory checks and 22 optimized WebP decoding checks (the latter included in browser count).
- Offline SRI verification and manifest verification/tamper rejection passed.
- Initial save fixture read the cross-realm promise callback too early; wait for event-loop completion. Initial member-card geometry fixture used nominal iframe width and animated state; correct to actual client width and settled geometry. Final CI passed.
- Visual viewport tests use synthetic dimensions, not a real phone keyboard; native save tests use controlled promises, not real API writes.
- Remaining live blockers and RC10 privacy metadata limitation persist. See V7-FINAL-ACCEPTANCE.md.

## Evidence
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49413857185
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/framework/core/js/src/forum/components/CommentPost.js
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/extensions/tags/js/src/common/models/Tag.ts
