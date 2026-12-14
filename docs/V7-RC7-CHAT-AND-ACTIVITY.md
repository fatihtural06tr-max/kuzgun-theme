# V7 OBSIDIAN RC7 — Chat, messages and activity state
Development checkpoint, 2026-12-14. No production deployment.

## Changes
- Activity cache and in-flight request maps are reset when the theme observes an account identity change. A generation check prevents old successful or failed requests from writing to the new theme cache or deleting a new in-flight entry. Current actor changes reload the mounted activity widget.
- Concurrent same-key requests remain deduplicated. Refresh and retry state are clearer; show last successful refresh time. Activity controls use button pressed states and a status region, rather than incomplete ARIA tab semantics.
- Native Flarum Messages dialog list links, unread states, dialog header, actions and message stream styled against actual upstream class names.
- Ramon Chat composer, message content, reply preview, upload filename, reactions and keyboard focus styled against upstream components. Preserve disabled sending, native events, recipient and channel permissions. No custom sending, read receipts or authorization.
- Long code blocks remain horizontally scrollable. Message layout checked at four screen widths.

## Verification
GitHub Actions run 49338348418 at 626402c740970ee1ac80aeb42d5956ae5c4cfcf8: 30 static and isolated checks, 68 Chromium fixture checks, offline SRI validation and 22 asset inventory/signature checks passed. Earlier superseded runs were cancelled by workflow concurrency. The asynchronous regression tests exercise actual activity cache functions with synthetic deferred requests; Chromium uses synthetic layout fixtures.

## Limits
The theme cache guard does not prevent Flarum's own Store from ingesting a response; server authorization, session isolation, actual private-message privacy, and installed extension versions must be verified on staging. No full live Flarum browser test or penetration test occurred. No real messages or credentials used. No measurable network speed improvement asserted. Existing installer remains unchanged.

## Sources
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/extensions/messages/less/forum.less
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/extensions/messages/js/src/forum/components/DialogSection.tsx
- https://github.com/ram0ng1/chat/blob/main/js/src/forum/components/ChatComposer.tsx
- https://github.com/ram0ng1/chat/blob/main/js/src/forum/components/ChatMessage.tsx
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49338348418
