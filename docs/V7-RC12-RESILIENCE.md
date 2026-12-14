# V7 OBSIDIAN RC12 — startup follow-up and network resilience

Development checkpoint. No production deployment.

## Changes
- RC11 completed its full CI run 49411746430 successfully.
- RC12 isolates errors inside theme-specific extend callbacks using the existing sanitized warning helper. Native method return values remain under Flarum's extend implementation. Native override behavior is unchanged.
- Activity widget suppresses new requests while navigator.onLine is false, clears its own cached row IDs on an error, and retries the mounted tab when the browser emits online after a recorded offline state. Its listener is removed on component disposal.
- Failed activity requests have a per-tab 5-second cooldown, or 30 seconds for HTTP 429. Synchronous exceptions are converted to the same rejected-promise path. Existing account-generation and in-flight deduplication checks remain. This is not a server-side rate limiter or a guarantee against all requests.
- Require core rendering dependencies before enabling the activity component.

## Tests and limits
Seven new isolated regression checks exercise offline suppression, reconnection, synchronous failure, rate-limit cooldown, authorization failure, recovery and callback/listener safeguards. See run 49412532383 for status. Chromium fixtures do not simulate real hosting outages or boot a full Flarum instance. No live penetration test, production deployment or server permission change. The approved progression configuration and prior installer pins remain unchanged. The RC10 category metadata limitation remains.

## Evidence
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49411746430
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49412532383
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/framework/core/js/src/common/Store.ts
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/framework/core/js/src/common/Component.ts
