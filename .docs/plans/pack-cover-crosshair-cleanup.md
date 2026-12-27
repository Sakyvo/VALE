# Pack Cover：准星去黑底并上移 1 像素

Approved plan (archived via goal objective).

- **Renderer** (`scripts/thumbnail-preview-utils.js`): keep the crosshair cell source at
  `icons.png` 256-base `(0,0,16,16)`; move the destination up one HUD base pixel
  (`CROSSHAIR_Y = -1`, output 4 px) so it sits farther from the experience bar. Sampling
  shows crosshair ink starts at cell row 3..6, so clipping cell row 0 removes only empty
  or dark background.
- **Black backdrop removal**: several packs (e.g. `01`, `0zi_Private`, `1000`,
  `123_blue`, `128x_c0ntrast`, `Eum3Blue_Revamp_New_Crosshair`, `Zonix_Crosshair_164x`)
  fill the 16x16 crosshair cell with opaque black behind the white/coloured cross. When
  near-black opaque pixels (`max(r,g,b) <= 16`) cover at least half the cell, treat them
  as transparent; keep all other ink. Transparent-background cells are untouched; the
  vanilla fallback already has a transparent background.
- **Cache/rollout**: bump `VALE_COVER_VERSION` 3 -> 4, bump `asset-base.js?v=4` -> `?v=5`
  across `index.html`, `pack.html`, `admin/index.html`, `sbi/index.html`,
  `sbi/history/index.html`, `l/**`, regenerate `p/*` with `node scripts/build.js`.
  Rebuild all local masters with `fix-thumbnail-preview-alpha.js --covers-only`, rebuild
  and publish every public `cover-hud-v1.png` with `upload-assets-all.js --covers-only`,
  verify with `--verify-only`, then commit/push and verify the deployed site.
- **Tests** (`tests/pack-cover.test.js`): update crosshair fixture to a non-dark colour;
  update expected positions for the 1px up shift; add a black-background removal test
  (black cell becomes sky, white cross remains); keep transparent-background, HD twin and
  vanilla fallback coverage.
- **Documentation**: update `.docs/spec/pack-cover.md` Composition and Contracts with the
  new destination y and dark-backdrop stripping rule. No AGENTS.md/CONTEXT.md/ADR change.
