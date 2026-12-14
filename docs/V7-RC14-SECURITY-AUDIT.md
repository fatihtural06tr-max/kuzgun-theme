# V7 OBSIDIAN RC14 — Defensive security review and release gate
Date: 2026-12-15. DEVELOPMENT HOLD. No production changes.

## Findings and remediation
- Validate profile lookup path segments before encoding; reject ambiguous separators, dot segments, control characters, malformed Unicode and oversized input. Validate decimal IDs before user lookup and post refresh. Preserve safe native fallback.
- Visibility evaluation fails closed on exceptions, unknown hidden/private flags, unavailable restricted-tag metadata and existing approval/Byobu conditions.
- Custom share action rechecks visibility and the original session/user identity at click time; share generic title only and strip query/fragment from native same-origin URL. Invalid native permalink omitted. This is a display safeguard, not API authorization.
- Independently reconstruct expected installation fields from exact selected Git commit. Reject unexpected markup even if candidate manifest hash is recomputed. Trust the independently selected reviewed revision and verifier; this is not a cryptographic signature.
- Full reachable HEAD history format scan in read-only CI: no secret values printed. Narrow known credential patterns, bounded text scope. Does not inspect unreachable commits, external services, binary/large data or arbitrary sensitive values.

## Verified evidence
GitHub Actions run 49414936455 at 6eb73ea4152d03a745bebf812e00980ef7bd5514 succeeded:
- 81 static/isolated checks (including a deterministic 512 malformed-profile-input corpus) and 122 Chromium fixture checks = 203.
- 184 reachable text blobs scanned; 39 binary and 6 oversized blobs skipped; zero known credential format matches.
- 22 original graphics signature checks; 22 optimized WebPs decoded within browser checks.
- Offline SRI and exact candidate field verification passed. Both a modified field and coordinated field/manifest change rejected.
- Synthetic tests only. No production traffic, real credentials, actual unauthorized access or full live penetration test.

## Provider verification before deployment
- Obtain actual Flarum core and all installed extension/package versions from owner/provider, not inferred from theme.
- Flarum advisory GHSA-55f2-h36g-96c3 (2026-08-13) affects older 1.x and 2.0 beta builds; fixed from 2.0.0-rc.1 in 2.x. Reported 2.0.2 would be outside that affected range, but deployment version unverified.
- FoF Upload upstream release notes include an October 2026 SVG sanitizer dependency update; confirm actual extension and enshrined/svg-sanitize versions if installed. Disable risky upload formats if provider cannot verify remediation.
- Provider-authorized staging only: guest/member/staff synthetic accounts; test private discussions, restricted categories, approval, notifications, MagicBB protected content, search, caches, upload, session, CSRF and recovery. Verify server enforcement, not UI disappearance.
- Confirm production backup and restore capability, check CDN content/CORS/SRI, review actual browser integration and all acceptance scenarios. No passwords, tokens, real user data or production backups in Git.
- Preserve approved rank thresholds, badge policy, original artwork, installer pins. No final release until documented live acceptance.

## Sources
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49414936455
- https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html
- https://github.com/flarum/framework/security/advisories/GHSA-55f2-h36g-96c3
- https://github.com/FriendsOfFlarum/upload/releases
