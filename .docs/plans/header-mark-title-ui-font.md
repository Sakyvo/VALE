# Update Header Mark, Homepage Title Font, and UI Font

## Summary

Replace the top-left `VALE` text wordmark with the favicon blue flower mark, set the centered homepage `VALE` title to the existing MinecraftAE-Bold webfont (`Minecraft AE`), and replace the `MinecraftAE Soft` UI font used by tabs and subpages with a repository-hosted subset of `ChillPixels-Maximal.otf`.

## Decisions

- Header mark: use `favicon.png` as a square, small header image logo with accessible `alt="VALE"` on every page shell, replacing the text `VALE` in the top-left.
- Homepage title: `.site-title` uses `var(--font-mc)` (`Minecraft AE`, already subset from `MinecraftAE-Bold.ttf`) instead of the UI font.
- UI font: generate a repo-hosted WOFF2 subset from `K:\PvP\ChillPixels\ChillPixels-Maximal.otf` covering Basic Latin, Latin-1 and UI punctuation/arrows; rename the CSS font family to `Chill Pixels Maximal`, point `--font-ui` and the maintenance fallback to it, and retire the `MinecraftAE Soft` webfont reference.
- Keep the restored blue theme, square corners, hidden `inv.png` card, cover placement, mirror URL, and card hover behavior unchanged.

## Documentation intent

- Owning root: `K:\Projects\website\VALE`.
- Update `.docs/frontend/design-system.md`, `.docs/frontend/component-guidelines.md`, and `.docs/frontend/index.md` to record the new UI font family and header mark.
- Archive this plan under `.docs/plans/`; no AGENTS.md or CONTEXT.md change is required.

## Verification

- Update design-contract tests for the image header mark, `.site-title` Minecraft AE font, ChillPixels UI font, and absence of old soft-font references.
- Verify fonts and page rendering in headless browser at desktop and narrow widths; run targeted tests and `npm test`.
- Bump shared CSS/JS cache versions site-wide, regenerate `p/*`, push, and verify live assets/pages.
