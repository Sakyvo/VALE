# Pack Detail Frontend and Preview Improvements

Approved plan (archived via goal objective).

- **Cover preview**: on pack detail pages, display the published HUD cover
  (`valeCoverUrl(pack.cover)` -> `cover-hud-v1.png`) immediately below `.sub-card`, at the
  same intrinsic ratio as the homepage preview. Keep `.texture-grid` and the armor viewer.
- **Armor viewer**: pitch the Minecraft model upward so the helmet top texture is visible
  in the default resting view.
- **Inventory preview (`inv.png`)**: restore the `inv.png` preview card in the detail
  preview grid (remove only the blank GUI preview card). Fix the generator crop so the
  right border line is preserved when the 176x166 inventory region is resampled into the
  512x512 card, and render the `Crafting` label with the repository-hosted Minecraft AE
  Bold subset (`assets/fonts/minecraft-ae.woff2`) instead of the pack's `ascii.png`
  bitmap glyphs.
- **Rollout**: regenerate every local `thumbnails/<pack>/inv.png`, add a batch publisher
  for `inv.png` on the asset remote, bump `pack-detail.js`/`armor-viewer.js` cache keys
  and regenerate `p/*` with `node scripts/build.js`. Keep the existing lowercase UI copy
  and CMS-free static architecture.
- **Tests**: update the design contract for the restored inventory card and add focused
  coverage for the right-border-preserving inventory preview renderer.
- **Documentation**: update `.docs/spec/pack-cover.md` Contracts with the restored
  `inv.png` card and its rendering rules. No AGENTS.md/CONTEXT.md/ADR change.
