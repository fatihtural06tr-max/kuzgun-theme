# V7 OBSIDIAN RC2 development — defect audit
Date: 2026-12-14. Development branch only; existing installer remains unchanged.

## Repaired in this checkpoint
- Legacy global CSS hid desktop author details and last-post columns even though desktop JS generated them. Restrict hiding to mobile, restore author panel and style its stats.
- Native discussion anchor was partially disabled by pointer-events; restore default hit area.
- Native discussion tag labels were removed when breadcrumbs existed. Preserve all tags; choose a real parent or child category for breadcrumbs rather than a secondary topic tag.
- Normalize numeric/string reserved group IDs and Turkish characters, spaces, hyphens and recognized staff rank aliases. Only use real assigned groups/ranks for graphics.
- Member preview: deduplicate user lookups, cancel stale responses with a token and route check, refresh successful records with a TTL, retain a same-origin native profile link fallback for failed explicit taps, and constrain the popup to the visual viewport. No permission changes.
- Bottom navigation: choose one active tab with explicit precedence and avoid false message-route prefix matches.
- Home compose hook: support lazy-loaded CategoriesPage registry path.
- Topic tag suggestions: require real secondary tag models; exclude child categories and selected tags.
- Batch MagicBB post refresh after successful native interactions, without client-side unlock or synthetic reactions.
- Improve account and notification panel styling using real Flarum HeaderListItem selectors, maintain native actions and permissions.

## Verification
20 static / isolated function checks passed before the final same-origin profile fallback refinement; JavaScript syntax checked again after that refinement. Includes category selection, Turkish normalization, single active route, missing group data, CSS structure, unchanged asset revision, native tags and links, and guard presence. These are not live end-to-end tests. Public forum could not be accessed with the web tool. Login/admin browser access not available. No assertion that all bugs are eliminated.

## Next acceptance work
Run real mobile/desktop regression of account, notification actions, topic creation, tags, chat, native editor, profile card and permissions. Verify actual rank aliases and extension versions from admin. MagicBB locked content leakage tests must precede SEO publication. Domain and Google verification deferred by owner. Existing RC installation and main branch untouched; do not share intermediate installation snippets.
