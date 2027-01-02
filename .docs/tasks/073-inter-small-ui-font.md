Status: done

## Parent

`.docs/tasks/072-small-ui-and-pack-preview-refresh.md`

## What to build

Introduce a repository-hosted Inter font asset from the official `rsms/inter` project and use it for common controls and compact metadata, including navigation, `explore`/`lists`, buttons, form controls and dense status/count labels. Keep Chill Pixels Maximal for longer interface copy and Minecraft AE for pack/List names and the homepage title.

## Acceptance criteria

- [x] Inter is served locally with its required license notice; pages do not fetch a runtime font from a third-party host.
- [x] Common controls and compact metadata use Inter while long-form interface text and Minecraft AE identity text keep their existing font assignments.
- [x] Tests verify font asset presence, token/face and representative selector assignments; no regressions in control sizing, lowercase copy or accessible focus styles.
- [x] Desktop and narrow browser review confirms labels remain legible and do not clip or overflow.

## Blocked by

None - can start immediately.
