Status: done

## Parent

`.docs/tasks/072-small-ui-and-pack-preview-refresh.md`

## What to build

Make the favicon flower fill the existing square header logo area without cropping or enlarging beyond that area, and center the `explore`/`lists` labels vertically inside their controls. Preserve header size, navigation behavior, routes and the rest of the current theme.

## Acceptance criteria

- [x] The favicon is rendered at the full square logo dimensions and its full artwork fits without transform-based crop.
- [x] `explore`/`lists` labels are vertically and horizontally centered on desktop and mobile while keeping existing control/tap sizing.
- [x] Contract tests cover logo fit and tab alignment across static shells and the generated List template.
- [x] Browser review confirms the mark fills the 40px square area and the tab labels sit centered with no clipping.

## Blocked by

None - can start immediately.
