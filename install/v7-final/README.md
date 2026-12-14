# KUZGUN V7 OBSIDIAN — 7.0.0 frozen distribution

**Code development closed; production deployment not yet accepted.** Date: 2026-12-15.

The three files in this folder are exactly the fields exported by the successful final quality job, source revision `e84578071ccfc25618e45f6a6976a38ecb37338d`. They use immutable CDN references and SHA-384 SRI for CSS/JS. The archived candidate manifest retains its development_hold designation: this accurately records the unverified live deployment and must not be overridden by editing the manifest.

- [Verified final CI run](https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49416008707)
- 81 static and isolated checks + 122 Chromium fixture checks = 203 passed.
- Reachable history scan: 187 text blobs, 0 known credential format matches; 39 binary and 6 oversized blobs skipped.
- 22 original image signatures, 22 optimized image decodes (included in browser checks), offline SRI, independent field integrity, coordinated manifest/field tamper rejection passed.
- No production changes, no provider-side penetration test, no real-session access tests, no live CDN byte/CORS verification.
- Seven approved rank thresholds and 26 badge rules unchanged; server configuration not applied.

## Installation fields (owner/provider-approved staging only until acceptance)
| FreeFlarum Appearance field | File |
|---|---|
| Custom Header | [custom-header.html](custom-header.html) |
| Custom Footer | [custom-footer.html](custom-footer.html) |
| Custom CSS | [custom-css.txt](custom-css.txt) |

Before applying, privately preserve the current values of all three fields and confirm restore ability. Check installed extension versions, CDN availability and actual permissions in a provider-approved staging environment. Do not add these snippets to the previous ones; replace the three fields together. Roll back all three previous values together if login, navigation, posting or privacy fails. Do not publish private backups, tokens or credentials to GitHub.

[Acceptance checklist](../../docs/V7-FINAL-ACCEPTANCE.md) — not marked passed. This folder is the final code package, not a claim of live production readiness. No further incremental RC feature development is planned; fix only reproduced acceptance blockers.
