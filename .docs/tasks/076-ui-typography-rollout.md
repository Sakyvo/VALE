Status: in_progress

## Parent

`.docs/tasks/072-small-ui-and-pack-preview-refresh.md`

## What to build

Complete the shared rollout of the Inter small-UI font, square header mark, centered tabs and pack-preview outer frame: synchronize contract documentation and tests, bump CSS references, regenerate pack routes, and verify representative live pages.

## Acceptance criteria

- [x] `.docs/frontend/design-system.md` states the Inter small-control/metadata scope, full-fit favicon mark, and preview outer-frame contract; `.docs/frontend/component-guidelines.md` and `.docs/frontend/index.md` point to the same authority.
- [x] Tests cover each accepted behavior; targeted tests pass and full `npm test` has no new failures beyond recorded unrelated baseline failures.
- [x] Every HTML shell and List route uses the bumped `style.css?v=` value, and `node scripts/build.js` regenerates `p/*` without unrelated generated-data churn.
- [ ] Desktop and narrow browser review covers homepage, Lists, and pack detail; live Pages references the new style asset after deployment.

## Blocked by

- `073-inter-small-ui-font.md`
- `074-header-mark-and-tabs.md`
- `075-pack-preview-outer-frame.md`
