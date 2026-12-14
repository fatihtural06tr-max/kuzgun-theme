# KUZGUN V7 OBSIDIAN — Final release acceptance
Status: DEVELOPMENT / RELEASE HOLD. 2026-12-14.
This is a release gate, not a claim that the checks below have been performed on the live forum.

## A. Verified development checkpoint
- RC9 development distribution and tests were checked in GitHub Actions run 49343019693, commit ec0c1678f5c4de8384ac6f3a8eb2496a0cf1be48.
- 46 static and isolated regressions, 114 Chromium fixture checks; all passed.
- Offline SHA-384 integrity candidate validated; 22 originals and 22 derived WebPs checked, all 22 derivatives decoded and non-empty in Chromium.
- Original animated GIFs are retained; reduced-motion sources and manual pause posters are static. Original artwork and production installer are not replaced.
- All prior RC3–RC8 acceptance requirements remain open until verified on a real instance.

## B. Owner and provider prerequisites (not completed)
1. Export or record current forum settings, three custom HTML/CSS fields, enabled extensions/versions, permissions, groups, tags, and backup/restore capability. No passwords, tokens, real message bodies or personal data in Git.
2. Use an isolated staging forum or provider-approved test procedure. Create synthetic guest/member/moderator/test-admin accounts. Never test by disabling the owner's only admin.
3. Check provider-supported Flarum core and dependency versions, security advisories, availability of patches, and compatibility of installed versions against upstream API assumptions. If a relevant vulnerable extension has no patch, disable it or seek provider action.
4. Prefer one authoritative rank automation engine. Confirm FoF Badges 2.x or other selected engine's metrics, privacy, scheduled recalculation, award revocation, and group behavior. The supplied JSON is a proposed configuration, not an import or migration. No automatic assignment of staff/unit/privileged groups.
5. Confirm permanent domain before final indexing strategy, canonical URLs, verification, and social previews. Do not rely on a temporary address as the permanent SEO target.

## C. Functional staging acceptance
| ID | Scenario | Pass requirement |
|---|---|---|
| F01 | Guest navigation | All authorized native pages work; no private/admin links or protected content. |
| F02 | Registration / login / logout | Native validation and 2FA work; no stale account UI after logout. |
| F03 | Password checking | Known-bad test password rejected per configured policy; recovery tested safely. |
| F04 | Home and category list | Banner/footer, recent activity and categories display; no duplicate cards. |
| F05 | Discussion creation | Native tags, min/max title, category template, editor and submit work. |
| F06 | Source and rich-text editors | Formatting preserves selection, supported native commands work, disabled fields unchanged. |
| F07 | Reply, like, best answer | Native permissions, notifications and saved state correct; no duplicate actions. |
| F08 | MagicBB | Authorized reply/like gating works; guests and other users never receive protected body through unintended channels. |
| F09 | Search and sort | Native search, relevant results, category filters, solved filter, quick sorting and back navigation retain expected context. |
| F10 | Tags/prefixes | Only actual permitted tags displayed; global shortcuts never claim category intersection. |
| F11 | Polls | Vote changes and results reflect backend; permission and mobile layout verified. |
| F12 | Profile and user card | Correct native names, ranks, groups, visible badges, hover/tap/escape, no stale popups. |
| F13 | Direct messages / Byobu | Each native route works; unauthorized synthetic accounts cannot access another conversation. |
| F14 | Chat | Native send/reply/edit/flag/slow-mode/attachments/translation and mobile keyboard behave as configured. |
| F15 | Notifications | Native mark-read, link and empty/loading/error states work. |
| F16 | Moderation | First post approval, flags and warnings visible only to authorized users; actions actually persist. |
| F17 | Badge rules | One synthetic account crosses a threshold; correct award, duplicate prevention, recalculation/revocation and privacy. |
| F18 | Rank rules | Seven member ranks map correctly; no role escalation, unit auto-assignment, or misleading XP. |
| F19 | Accessibility | Keyboard focus, 200% zoom, motion control and reduced-motion source selection on real browser. |
| F20 | Responsive layout | Real phone and desktop 320/390/768/1280+ widths, on-screen keyboard and orientation. |
| F21 | Network failures | CDN and API failure produce useful fallback; retry is not a flood. |
| F22 | Backup/rollback | Restore earlier custom fields and verify original forum behavior. |

## D. Server/privacy acceptance (provider or authorized staging operator)
- Use only synthetic data. Confirm access-control behavior across guest/member/staff roles for private discussions, restricted tags, pending posts, flags, logs, profile details, message recipients and moderation notes.
- For protected content, check authorized and unauthorized rendering, API response, global search, post excerpts, notification payload, preview/SEO metadata, sitemap and cache segregation. The absence of HTML in a theme is not server authorization.
- Review session cookie attributes, TLS, CSRF protection, upload validation/storage, rate limits, account recovery, backup integrity and current dependency audit with provider.
- Check that automatic award or membership counters cannot reveal private activity by inference; do not publish such awards where privacy is not verified.
- Review third-party extensions, especially overlapping rank, chat, message, theme and navigation engines; disable only with owner approval and backup.
- No claim of zero-day discovery or absence. Unknown vulnerabilities and hosting controls are outside this theme's test scope.

## E. Release procedure
1. Resolve all blocking issues and record evidence for the actual deployed extension versions.
2. Use one exact reviewed commit, generate offline release snippets using the existing SRI generator, independently check CDN bytes, CORS and SRI on staging, then test entire staged forum.
3. Obtain explicit final owner acceptance before replacing existing custom header/footer/CSS. No interim instructions.
4. Keep backup and immutable previous known-working revision. Roll back all three fields if core navigation, login, privacy or posting breaks.
5. Record deployed commit, date, verified test evidence and known limitations.

## Release decision
HOLD: live browser access, provider-managed server audit, exact extension inventory, actual badge and rank administration, CDN fetch and end-to-end acceptance remain unverified. The public forum could not be opened with the available external web tool. Domain/SEO remains owner-deferred.
