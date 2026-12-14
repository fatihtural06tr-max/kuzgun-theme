# KUZGUN V6 — Classic Forum RC1
Status: release candidate, not final.
Distribution commit: ee310fcdc1222ed783c1352e4ab3d12a4f58147f
## Done
- Existing V5.3 functionality consolidated into six JS and six CSS source modules.
- Compact navigation shell, account menu, notification state, search when supported, grouped footer.
- Link-first hit targets and scoped press feedback; no changes to permission enforcement.
- Editor palette uses BasicEditorDriver only in source mode. Rich mode commands feature-detected; documented TiptapMenu extension when present.
- Rank artwork from actual visible group and rank models; admin group ID 1 maps to Baş Yönetici; Kurucu only by explicit assignment.
- Asset ZIP validated locally: 22 names match manifest, archive CRC check passed. Original graphics not yet present in GitHub.
## Verified
- Combined JavaScript syntax parses successfully; CSS brace balance checked.
- Installer and distribution references pinned to a specific commit.
## Unverified / release blockers
- Browser interaction, mobile keyboard, authenticated menus and actual editor serialization not tested on live forum.
- Upload KUZGUN_ASSETS_22.zip to repository root; GitHub Actions imports it if Actions write permission is available. Verify assets/manifest.json status imported and all 22 paths. CDN cache may delay images.
- Verify actual group/rank names and assignments in admin; no server-side modifications performed.
- FreeFlarum extension constraints remain. No invented profile messages, push, bookmarks, private messaging, permissions, or full XenForo backend equivalence.
## Test gate
320/360/390/412/768/1366 px; guest and member; link-only category and topic navigation; activity tabs; native fallback menu; account and alerts; search; topic/reply/edit with Markdown and rich mode; actual posted formatting and round trip; avatar/rank layout; logout; notifications; reduced motion; no console errors.
## Rollback
Keep the three current custom field backups. Restore V5.3 pinned installer if anything breaks.

## Additional local checks
PASS: JavaScript compilation; CSS brace balance; simulated rank precedence and unit retention; simulated source editor underline selection replacement; simulated rich command capability filtering. These are isolated mocks, not real Flarum/browser tests. Archive 22/22 image signatures and sizes verified, all eight GIFs retain 16 frames.
