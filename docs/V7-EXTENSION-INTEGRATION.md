# V7 OBSIDIAN — Extension integration checkpoint

Owner reported completion of extension configuration on 14 December 2026. This is owner-reported, not a direct inspection of the live admin panel.

## Implemented in distribution
- FoF Best Answer: green solution label, preview card, jump control and responsive layout, based on upstream 2.x selectors. Native acceptance and permissions remain unchanged.
- FoF Polls: styled cards, selected options, native vote results, mobile layout and reduced-motion support. Native voting remains unchanged.
- Flarum Tags: native TagSelectionModal styling, searchable selection area, existing secondary tag suggestions based on exact normalized title phrases. No tag creation or automatic selection. Existing tag permissions and limits remain authoritative.
- Discussion composer: corrected native discussionTitle selector and advisory character counter using the owner's configured 15–120 range. Server validation remains authoritative.
- Previous V7 footer, profile, chat, MagicBB, mobile navigation and rank changes preserved.

## Owner configuration reported in chat
- Discussion Templates: configured; category-specific templates remain an optional follow-up.
- Title Length: min 15, max 120.
- First Post Approval: 1 post / 1 discussion.
- Username Blacklist: regular expressions configured.
- Pwned Passwords: login checking enabled recommended, automatic admin demotion disabled recommended.
- Best Answer and other extension settings: owner reports finished; installed versions and exact live state not independently verified.
- Domain, Google verification and indexing configuration deferred per owner.

## Verification at checkpoint
JavaScript syntax parse; balanced CSS braces; native selector presence; normalized Turkish phrase matching, non-substring matching, and title count boundary tests; existing asset pin and route-aware footer preserved. These are static and isolated function tests, not a live browser run.

## Final release gates
- Test actual native tag picker with category/subcategory limit and non-admin user; verify advice updates with title and never selects automatically.
- Test Best Answer in an enabled tag, including permissions and jump to answer; test actual poll voting and mobile display.
- Verify native submit and rich editor controls with all active extensions and phone keyboard.
- Test locked MagicBB content as guest, author and non-author; verify no leaked content in API, previews, SEO or sitemap; do not publish restricted-content SEO integration until checked.
- Test footer visibility, rank display, drawer, notifications, chat, profile, and mobile/desktop at 320/360/390/768/1280 px.
- Verify spam moderation, first post and account recovery with test accounts; do not test by risking the sole administrator account.
- SEO: domain and Search Console deferred by owner; do not claim verified indexing.
- Current installer remains pinned to earlier candidate; do not distribute interim deployment instructions. Final pin only after acceptance.

## Source references
- https://github.com/FriendsOfFlarum/best-answer/blob/2.x/resources/less/forum.less
- https://github.com/FriendsOfFlarum/polls/blob/2.x/resources/less/forum.less
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/extensions/tags/js/src/common/components/TagSelectionModal.tsx
