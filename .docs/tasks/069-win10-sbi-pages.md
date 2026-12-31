Status: done

## Parent

`.docs/tasks/065-win10-frontend-refresh.md`

## What to build

Bring SBI search and SBI history pages onto the Windows 10-like system: compact upload/toolbar area, presets and mode controls, progress/status rows, result cards and diagnostic tables, crops/debug disclosures, and history list using flat neutral surfaces, 1px quiet borders, square/2px controls, system UI type, and no decorative shadows or hover lifts. Preserve SBI algorithms, worker communication, image crops, thumbnails and behavior.

## Acceptance criteria

- [x] SBI search and history pages use the compact Win10 shell, flat panels, quiet separators and system UI typography while retaining pixel thumbnails and 26:7 result covers.
- [x] Upload, mode toggle, presets, progress, results, crops/debug sections and history interactions work with existing IDs, hooks, and SBI behavior unchanged.
- [x] Tables and dense diagnostics remain readable with contained horizontal scrolling where needed; no page-level overflow at desktop or narrow viewports.
- [x] Relevant tests pass, and browser review confirms no clipped controls, missing focus states, or leftover hard black borders/shadows.

## Blocked by

- `066-win10-shell-and-home.md`
