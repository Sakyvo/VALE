Status: done

## Parent

`.docs/tasks/065-win10-frontend-refresh.md`

## What to build

Establish the Windows 10-like design foundation and deliver it on the homepage shell. Replace the shared CSS tokens and base control language, switch interface typography to Segoe UI/system fonts while preserving Minecraft AE pack/List names, replace the 64px black header with a compact 40–44px light title bar across page shells, and rebuild the homepage as a compact search toolbar above the content grid instead of a large marketing hero. Keep pack card covers (26:7), pixel icons, colored pixel pack names, search behavior, and new-tab pack links working.

## Acceptance criteria

- [x] Shared `:root` tokens and base styles match `.docs/frontend/design-system.md`: light neutral surfaces, `#0078d7` accent, 1px quiet borders, square/2px controls, no offset card shadows or hover lifts, system UI font, visible two-tone focus outline.
- [x] All page shells use the compact light header with black `VALE` wordmark, 1px bottom divider, accessible icon buttons, and preserved navigation links.
- [x] Homepage uses a compact search toolbar at the top of the catalog and renders flat Windows 10-like pack cards with unchanged 26:7 covers, pack icons, colored Minecraft AE names, and correct submit/reset search behavior.
- [x] Existing IDs, JS hooks, routes, and data behavior remain intact; untouched pages remain functional while using the new foundation.
- [x] Design contract tests cover the new tokens/header/homepage contract, and desktop plus narrow-viewport browser review shows no overflow or clipped controls.

## Blocked by

None - can start immediately
