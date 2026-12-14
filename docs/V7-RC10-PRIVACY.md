# V7 OBSIDIAN RC10 — restricted category privacy and progression lock

Development only, 2026-12-14. No deployment.

- Public activity widget and custom sharing action require explicit visible, unrestricted tag data and safe parent category data when Tags is present. Hidden, private and pending checks remain. Activity requests include tags and tags.parent only when the Tags route is registered.
- Important upstream limitation: Flarum 2 TagResource exposes isRestricted only to administrators. Therefore non-admin users may see an empty custom activity panel or no custom share action until an authoritative public-category mechanism is available. This is deliberate fail-closed behavior, not proof of server confidentiality. Native authorized discussion lists and permalinks remain unchanged.
- Native A–Z and Z–A sorting choices are added only if the native sort map supports them.
- Owner-approved promotion thresholds are locked by a regression test: posts 0/50/250/600/1250/2500/5000; received likes 0/10/50/120/250/500/1000; durations and best-answer counts unchanged. No server automation applied.
- Existing installer and originals remain unchanged.
- Earlier RC10 CI failed because the isolated helper extraction expected its previous function signature. Updated extraction to match the expanded helper. See current workflow run for actual results; no live acceptance or penetration test claimed.

## References
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/extensions/tags/src/Api/Resource/TagResource.php
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/extensions/tags/src/Api/DiscussionResourceFields.php
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/framework/core/js/src/forum/states/DiscussionListState.ts
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49351799115
