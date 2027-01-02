Status: anchor

## Problem

VALE visitors report that small interface labels such as `explore` and `lists` look blurry, those two tabs are vertically misaligned, the top-left flower mark does not fill its square header area, and the pack-detail preview section lacks the black frame used by neighboring sections. This batch improves these four visible issues while preserving the current blue theme and pack identity.

## Decisions

- Use Inter for common controls and compact metadata only; retain Chill Pixels Maximal for longer interface copy and Minecraft AE for pack/List names and the homepage title.
- Vendor a local Inter font asset from the official `rsms/inter` project; do not depend on a runtime external font service.
- Vertically center `explore`/`lists` labels using the existing CSS control pattern.
- Show the existing square favicon image at its natural aspect ratio, fully fitted into the 40px square header mark.
- Wrap the preview heading, HUD cover and preview cards together in one 2px black frame with 16px inner spacing; preserve child preview-card borders, aspect ratios and ordering.
- Keep the blue palette, routes, data, existing IDs/JS hooks, HUD cover and temporarily hidden inventory card unchanged.

## Out of scope

- Replacing Chill Pixels Maximal for long interface copy, pack/List names or the homepage title.
- Changing the favicon artwork, header dimensions, HUD composition, preview contents, pack data, routes or business logic.
- Adding runtime third-party font requests or a new UI dependency.

## Testing strategy

- Contract-test the dedicated Inter token/face and its use on common controls and compact metadata, with the existing display/body and pack-name font assignments retained.
- Contract-test the square logo image fit and centered tab control, and the preview-section frame while retaining cover/card order and geometry.
- Run focused design-contract and relevant preview tests, then `npm test`; distinguish pre-existing ingestion baseline failures from regressions.
- Review homepage, Lists and pack detail at desktop and narrow widths for text clarity, vertical alignment, logo fit, the outer preview frame, overflow and clipped controls.
- Bump shared style cache versions, regenerate `p/*`, and verify live site assets after deployment.
