Status: done

## Parent

`.docs/tasks/072-small-ui-and-pack-preview-refresh.md`

## What to build

Give the pack-detail preview section one shared black frame around its heading, HUD cover and preview cards. Keep the cover first below the heading, preserve its 26:7 intrinsic ratio, retain the existing square preview-card borders and geometry, and keep the inventory preview hidden.

## Acceptance criteria

- [x] One 2px black outer border and 16px inner spacing surround the preview heading, HUD cover and preview grid.
- [x] Cover ordering and intrinsic 26:7 ratio, preview-card square aspect ratios and existing grid behavior remain unchanged.
- [x] The `inv.png` card stays hidden; existing preview render and layout hooks remain intact.
- [x] Contract tests and browser review cover desktop/narrow widths with no overflow, clipping or lost inner-card borders.

## Blocked by

None - can start immediately.
