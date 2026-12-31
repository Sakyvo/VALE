Status: done

## Parent

`.docs/tasks/065-win10-frontend-refresh.md`

## What to build

Restyle the pack detail page in the Windows 10-like system while preserving its HUD cover, texture grid, armor viewer and preview dimensions. Temporarily hide the `inv.png` inventory preview card from the visible layout: remove the card from the detail markup/request path, keep the generator, local masters, R2 objects and inventory-preview tests intact, and remove the empty GUI preview card.

## Acceptance criteria

- [x] Pack detail pages use the compact Win10 layout/control language: light surfaces, 1px quiet borders, system UI typography with Minecraft AE pack title, flat buttons, and no hover lifts/shadows.
- [x] `.pack-detail-cover` remains immediately below `.sub-card` at the 26:7 intrinsic ratio; texture grid and armor viewer keep their existing square dimensions and behavior.
- [x] The `inv.png` preview card is absent from detail markup and no `inv.png` asset request is made by the detail page; generator scripts, local/R2 assets, and inventory-preview tests stay intact.
- [x] Design contract tests assert the hidden `inv.png` card and removed GUI preview; desktop and narrow browser review shows no leftover blank grid cell, clipping, or overflow.
- [x] Existing admin actions, download links, and detail route behavior remain unchanged.

## Blocked by

- `066-win10-shell-and-home.md`
