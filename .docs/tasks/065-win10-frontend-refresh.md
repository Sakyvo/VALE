Status: anchor

## Problem

VALE's pages still carry the earlier blue-gray, hard-black-border, pixel-UI-chrome visual language across a mix of layouts. Sakyvo asked for a full frontend pass following the `frontend-design` Windows 10-like direction, plus temporarily hiding the `inv.png` inventory preview card on pack detail pages.

## Decisions

- Adopt the Windows 10-like contract in `.docs/frontend/design-system.md`: light neutral surfaces, Segoe UI/system UI font, Windows blue `#0078d7` accent, square corners (controls at most 2px), quiet 1px borders, no card shadows or hover lifts, and a 40–44px light header.
- Keep the Minecraft pack identity: Minecraft AE pack/List names, colored §-code names, pixelated thumbnails, 26:7 HUD covers, and unchanged cover/preview image dimensions.
- Allow DOM/template restructuring across all pages so layouts become compact and content-first (for example replacing the homepage marketing hero with a compact search toolbar). Keep IDs, JS hooks, routes, data logic, lowercase English copy convention, and the framework-free static architecture.
- Temporarily hide the `inv.png` preview card on pack detail pages; keep its generator, local masters, R2 objects, and tests. `.docs/spec/pack-cover.md` records this contract.
- Rejected alternatives: keeping the blue-gray palette and MinecraftAE Soft UI font; CSS-only changes without template restructuring; keeping the 64px black header.

## Out of scope

- Dark mode, framework adoption, or new business features.
- Changes to pack data, upload/R2 logic, routes, identifiers, SBI matching behavior, or cover/preview image dimensions.
- Removing `inv.png` generation, masters, or published objects.

## Testing strategy

- Update `tests/design-contract.test.js` for the new token set, compact header, homepage structure, and hidden `inv.png` card; keep `tests/inventory-preview.test.js` and existing cover/rollout tests green.
- Verify each slice in a browser at desktop and narrow viewport for overflow, clipped controls, focus visibility, and preserved behavior.
- Final rollout checks site-wide cache busters, regenerated `p/*` routes, and representative page rendering after `node scripts/build.js`.
