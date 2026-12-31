Status: done

## Parent

`.docs/tasks/065-win10-frontend-refresh.md`

## What to build

Complete the batch rollout and acceptance for the Windows 10-like frontend refresh: bump every changed shared CSS/JS cache-buster reference site-wide, regenerate `p/*` routes with the authoritative build command, update contract tests, and verify representative pages across the whole site on desktop and narrow viewports. Confirm the `inv.png` detail card stays hidden, pack identity assets and cover/preview dimensions are unchanged, and no old design-system leftovers remain.

## Acceptance criteria

- [x] `style.css?v=` and changed shared JS cache busters are bumped consistently across all HTML shells, Lists pages and generated `p/*` routes; `node scripts/build.js` runs successfully and generated diffs are checked.
- [x] Design contract tests reflect the Windows 10-like tokens/shell/detail contract (including hidden `inv.png`); targeted tests and full `npm test` show no new failures.
- [x] Browser review covers homepage, Lists, List detail, pack detail, SBI, SBI history, admin and 404 at desktop and narrow widths: no horizontal overflow, no clipped controls, visible focus, and no old 64px black header, hard black borders, 6px controls, offset shadows, hover lifts, or MinecraftAE Soft interface font.
- [x] Pack covers remain 26:7, texture/armor previews keep dimensions, `inv.png` view is hidden on pack detail, and inventory-preview/cover generator tests still pass.
- [x] Batch task statuses and documentation are consistent with the implemented contract; if deployed, live pages reference the new cache versions.

## Blocked by

- `067-win10-list-pages.md`
- `068-win10-pack-detail.md`
- `069-win10-sbi-pages.md`
- `070-win10-admin-and-feedback.md`
