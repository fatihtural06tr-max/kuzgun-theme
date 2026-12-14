# V7 OBSIDIAN RC3 — Security and quality review
Review date: 2026-12-14. Development branch only. No production deployment.

## Security scope
The repository contains a client-side Flarum theme, assets and workflows; it does not contain the installed PHP application, composer.lock, database, session settings, web server configuration or actual production permissions. This review cannot certify the hosted server, extensions or absence of unknown vulnerabilities. No active attacks or live account tests were performed.

## Applied controls
- Same-origin HTTPS/HTTP validation of custom internal navigation and shared post links. Reject unsafe schemes, control characters, credentials and cross-origin destinations.
- Generic theme error logging: no raw response objects. No added analytics, session recording, browser token storage or automatic sharing.
- Administrative and unit graphics depend on assigned groups; automatic level ranks can only select member graphics. Visual graphics do not grant access.
- Server capability check again when invoking hidden-content editor tools. Never unlock content through the theme. Hidden-content features are engagement controls, not a place for confidential material.
- Asset references pinned to immutable commits. Image referrer policy tightened in the development theme. Offline candidate generator calculates SHA-384 integrity values from exact Git bytes and adds anonymous CORS and no-referrer attributes; deployment and CDN verification remain separate.
- Asset importer restricted to main, strict 22-path allowlist, regular-file and destination checks, no encrypted archive entries; all entries validated before asset writes.
- Read-only CI for the development branch, pinned checkout action, no repository write or deployment permission.
- Technical post readability, mobile target sizes, keyboard focus and reduced-motion support. Native editor, post actions, accepted-answer and polling authorization retained.

## Evidence and limits
The first GitHub Actions run (49227885157) passed 17 static and isolated checks and inventory checks for 22 approved graphics. Code patterns are heuristics, not full static analysis. Asset signatures are not full file decoding or metadata inspection. No live browser results, dependency inventory, historical secret scan, actual CDN comparison or authenticated API access tests are claimed.

## Release gate: hosting and extensions
- Confirm patched versions of Mentions and Realtime (if enabled) with the provider and official security notices. If affected and a patch is unavailable, disable the relevant extension until patched. Realtime updates require provider-managed service restart.
- Remove unused and unmaintained extensions after assessing dependencies. Review AI-ported or dev-main packages especially carefully. Obtain a current complete extension/version inventory and provider dependency audit.
- Verify two-factor auth and account recovery on a separate test administrator; reserve audit log and IP-address viewing to explicitly authorized staff. Never expose moderation notes or administrative information on public profiles.
- Check least-privilege permissions for guest, ordinary user, moderator and administrator. Test both categories and individual records on the owner's staging forum using non-sensitive synthetic fixtures.
- Verify restricted content is absent from unauthorized HTML, API responses, notifications, search, snippets, link previews, SEO metadata, sitemap and caching. If not verified, keep publication of restricted or sensitive content disabled; no CSS-only confidentiality.
- Provider must verify server authorization, CSRF, rate limiting, session cookies, TLS, security headers, backup/restore, file storage, patched dependencies and logs. Avoid global CSP changes without testing Flarum and extension compatibility.
- Verify exact CDN bytes and CORS/SRI behavior before adopting generated installer. Do not publish real secrets in theme source or commit history. If an actual credential is found, revoke/rotate and coordinate secure cleanup; masking the UI is not enough.

## Design research
Use compact hierarchy and legible category rows from XenForo UI.X Classic Dark and XenFocus Uniform Dark; preserve the KUZGUN palette and original graphics. Use the native FoF accepted-answer state for solved markers, native tags for filtering, and explicit trusted groups for progression. Do not copy commercial themes or pretend third-party features are implemented.

## References
- https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
- https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity
- https://docs.github.com/en/actions/reference/security/secure-use
- https://www.w3.org/TR/WCAG22/
- https://discuss.flarum.org/d/40288-flarummentions-203-and-187-security-release
- https://discuss.flarum.org/d/40559-flarumrealtime-203-and-210-beta21-security-release
- https://docs.freeflarum.com/en/faq/
- https://docs.flarum.org/extensions/audit/
- https://docs.xenforo.com/manual/forums/questions
- https://docs.xenforo.com/manual/forums/thread-prefixes
- https://www.discourse.org/plugins/solved
- https://blog.discourse.org/2018/06/understanding-discourse-trust-levels/
- https://xenfocus.com/styles/uniform_dark/
- https://www.themehouse.com/xenforo/2/themes/uix-classic-dark

## Release status
Development distribution is dist/theme-v6.js and dist/theme-v6.css in v7-obsidian. Older src/ and dist/ variants are archival references and must not be treated as current release inputs. Keep the existing production installer unchanged until the owner accepts a live regression test and the security gates above are satisfied. Domain and Search Console are deferred.
