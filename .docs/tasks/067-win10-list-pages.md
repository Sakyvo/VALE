Status: done

## Parent

`.docs/tasks/065-win10-frontend-refresh.md`

## What to build

Bring Lists and List detail pages onto the Windows 10-like system: compact toolbars, flat list cards/rows, quiet separators, square/2px controls, system UI typography with Minecraft AE names, and no nested card boxes or hover lift. Preserve list browsing, list creation/editing, pack membership actions, links, and route behavior.

## Acceptance criteria

- [x] Lists index and List detail pages use the shared compact Win10 shell, toolbar controls, flat surfaces, and 1px quiet separators; no cards-inside-cards or decorative shadows/lifts remain.
- [x] List cards, list metadata, pack grids, and empty/loading states remain legible and stable at desktop and narrow viewports.
- [x] Existing IDs, JS hooks, list actions, links, and route behavior continue to work unchanged.
- [x] Relevant design/contract tests pass, and browser review shows no horizontal overflow, clipped text, or missing focus states.

## Blocked by

- `066-win10-shell-and-home.md`
