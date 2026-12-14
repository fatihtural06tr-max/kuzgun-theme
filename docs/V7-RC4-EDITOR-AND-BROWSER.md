# V7 OBSIDIAN RC4 — editor and browser regression checkpoint

Date: 2026-12-14. Development branch only. Production installer remains unchanged.

## Confirmed source-level defects and changes

- Flarum 2 BasicEditorDriver exposes its native textarea through el and does not implement getValue(). RC3's gated-content wrapper required getValue() and therefore returned without inserting markup when the native driver was used. RC4 uses the native textarea's current value, native selection API, and one insertBetween operation for the formatting and gated-content tools.
- Preserve the selected string and restore its range; clamp invalid finite indices. Never edit a disabled, read-only or detached textarea. Only the supported BasicEditorDriver is used by these integrations. Rich editor commands remain capability-dependent.
- Flarum TextEditor builds the driver after the initial redraw. Request one follow-up redraw per mounted editor after onbuild so the additional toolbar can become visible.
- Reordered toolbar sizing now accounts for both desktop and phone layouts and the editor's box sizing; avoid repeated inline writes when a CSS max-height limits the measured box.
- Only use an open, non-minimized discussion composer for title suggestions.

## Reproducible checks

GitHub Actions run 49308896857, commit 8f2c2d8514f74478c80929f22f4fc9d50fba37b6:
- 17 static and isolated security/regression checks passed.
- 24 real Chromium checks passed against synthetic local fixtures: selected text wrapping, collapsed insertion, UTF-16 selection including emoji, disabled/read-only/detached controls, code overflow and scroll, toolbar position and tag input bounds at 320, 390, 768 and 1280 px.
- Offline SRI candidate verified; 22 graphics present with expected signatures.
- Browser fixture extracts the actual wrapSource helper and loads the distribution CSS. The adapter mimics the native driver API; it does not load a running Flarum instance, its PHP backend, real rich-text extension or production data.

Run local checks with node tests/v7-security.mjs and node tests/v7-browser.mjs (CHROME_BIN selects the local Chromium/Chrome executable). Read-only CI uses the runner's browser without additional npm dependencies or forum access.

## Remaining release gates

Actual Flarum native editor initialization, BBCode server formatter, MagicBB permissions and hidden-content leakage, rich editor compatibility, real mobile keyboards, notifications, chat, profile and full extension interactions still require live/staging tests with synthetic accounts and data. Do not assume the fixture establishes server security. No deployment, credentials, or production data used.

## References

- https://api.flarum.org/js/2.x/classes/flarum.common_utils_basiceditordriver.basiceditordriver
- https://api.flarum.org/js/2.x/classes/flarum.common_components_texteditor.texteditor
- https://github.com/flarum/framework/blob/b26f810976e1e53000d5648e0ee44f32e7be4b02/framework/core/js/src/common/utils/BasicEditorDriver.ts
- https://developer.chrome.com/docs/automation-and-testing/headless-cli
- https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49308896857
