Status: done

## Parent

`.docs/tasks/065-win10-frontend-refresh.md`

## What to build

Finish the Windows 10-like pass on admin, 404, modals and toast feedback. Admin controls/forms/lists, list dialogs, add-to-list dialogs, confirmation modals, maintenance fallback and toasts use the shared flat light surfaces, 1px quiet borders, square/2px controls, restrained overlay depth only where needed, and visible focus states. Preserve admin/list/auth/toast behavior and existing hooks.

## Acceptance criteria

- [x] Admin page and 404 page use the compact Win10 shell, light neutral surfaces, quiet separators, compact forms/buttons, and system UI typography.
- [x] Modals and toasts across pages share the Win10 control language: flat surfaces, square corners, 1px borders, restrained depth only for overlays, no hard offset shadows or decorative lifts.
- [x] Admin login/actions, list dialogs, add-to-list flow, toast status/error behavior, and auth hooks remain functionally unchanged.
- [x] Tests pass and browser review at desktop/narrow viewports shows no clipping, overflow, ambiguous focus, or old hard-border/shadow styling.

## Blocked by

- `067-win10-list-pages.md`
- `068-win10-pack-detail.md`
- `069-win10-sbi-pages.md`
