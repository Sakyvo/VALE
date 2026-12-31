# Restore Old Blue Theme with Requested Layout and Detail Fixes

## Summary

Restore the pre-Windows-10 blue frontend visual system (blue-gray surfaces, 64px black header, hard black borders, MinecraftAE Soft UI font, hard shadows, full-width desktop catalog) while keeping all requested corrections: square corners everywhere, centered homepage search, pack-card hover lift, detail cover moved below `preview` above the two square preview cards, visible primary download button text on hover, and `ghproxy.io` mirror URLs.

## Decisions

- Use the pre-Win10 blue stylesheet as the visual base, with `--radius-action: 0px` and every element square (including the SBI indicator).
- Keep the hidden `inv.png` detail card, removed GUI preview, and existing card/preview dimensions.
- Restore the centered homepage/list search hero markup and full-width explore grid with 24px desktop gutters.
- Move `.pack-detail-cover` from `.pack-cards` into `.preview-section` immediately after `<h2>preview</h2>` and before `.preview-grid`.
- Prevent global anchor hover styling from overriding primary button text; primary buttons keep white text on hover/active.
- Replace `ghfast.top` with `ghproxy.io` in the index generator, backfill default archive base, generated pack JSON, and storage contract.

## Documentation intent

- Owning root: `K:\Projects\website\VALE`.
- Update `.docs/frontend/design-system.md`, `.docs/frontend/component-guidelines.md`, and `.docs/frontend/index.md` to record the restored blue theme and square-corner rule.
- Update `.docs/spec/pack-cover.md` for the new detail cover placement.
- Update `.docs/PACK_STORAGE.md` for the `ghproxy.io` mirror URL.
- Archive this plan under `.docs/plans/`; no AGENTS.md or CONTEXT.md change is required.

## Verification

- Update design-contract and toast tests for the restored blue theme, square corners, centered search/full-width desktop grid, hover lift, detail cover order, primary hover text, and mirror host.
- Run `node --check` on changed scripts, targeted tests, and `npm test`.
- Regenerate `data/packs/*.json` with `node scripts/generate-index.js`, bump shared CSS/JS cache versions site-wide, regenerate `p/*` with `node scripts/build.js`, and verify the live site.
