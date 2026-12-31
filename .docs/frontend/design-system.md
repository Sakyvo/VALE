# VALE Design System (Windows 10-like Contract)

> Single source of truth for VALE's frontend visual system. Revised in the Win10-like
> grill session; this supersedes the earlier blue-gray, hard-black-border direction.

## Identity (must survive the refactor)

- Minecraft AE pixel font for pack/List names (8px grid; sizes stay multiples of 8).
- Colored §-code pack names with 1px right black text-shadow.
- Pixelated texture thumbnails, 26:7 HUD cover ratio, and existing preview image dimensions.
- The `VALE` wordmark stays the only brand label, rendered in the compact light header.

## Windows 10-like direction

- Light-only neutral surfaces: `#f3f3f3` app base, white surfaces, subtle gray hover and
  selected tints, and a restrained Windows blue accent (`#0078d7`). Saturated colors stay
  reserved for explicit actions and semantic state.
- System UI typography: `'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto,
  'Noto Sans SC', sans-serif`. Body text stays at or above 14px; hierarchy comes from size
  and spacing with restrained medium/semibold headings. Minecraft AE remains for pack and
  List names only.
- Square by default: cards, panels, header, thumbnails and rows have 0 radius; controls use
  at most 2px (`--radius-action: 2px`). Decorative rounding beyond 4px is out of bounds.
- Quiet idle surfaces: use alignment, whitespace and surface contrast first; borders and
  separators stay 1px and neutral at rest. Do not put cards inside cards or wrap every
  section in a bordered box. Avoid idle outlines; reveal a restrained outline/background on
  hover where it clarifies the target.
- Remove decorative elevation: no offset or hard shadows on cards and no hover
  translate/lift/scale. Overlays may use at most one restrained shadow for necessary depth.
- Compact light header: 40–44px tall, light surface, 1px bottom divider, black `VALE`
  wordmark, right-aligned icon buttons. The old 64px black header is retired.
- Compact controls: 40px touch targets, compact padding, clear hover/active/disabled and
  focus states. Motion is functional only, 100–150ms with named properties; respect
  `prefers-reduced-motion`.

## Tokens (in `:root` in `assets/css/style.css`)

| Token | Value | Notes |
|---|---|---|
| `--bg` | `#f3f3f3` | Page base |
| `--bg-alt` / `--surface-alt` | `#f7f7f7` | Alternate rows and recessed areas |
| `--bg-header` | `#ffffff` | Compact light title bar |
| `--surface` | `#ffffff` | Flat panels and cards |
| `--surface-hover` | `#e9e9e9` | Hover and selected tint |
| `--surface-deep` | `#ededed` | Quiet row/name strip when a tint is needed |
| `--border` | `#c8c8c8` | Quiet 1px idle border/separator |
| `--border-strong` | `#7a7a7a` | Hover/active outline |
| `--text` | `#1a1a1a` | Primary text |
| `--text-secondary` | `#5c5c5c` | Secondary copy |
| `--text-muted` | `#767676` | Muted metadata, still legible on light surfaces |
| `--accent` | `#0078d7` | Windows blue interaction accent |
| `--accent-hover` | `#106ebe` | Accent hover |
| `--danger` | `#c42b1c` | Error/destructive state |
| `--radius-action` | `2px` | Controls only; everything else square |
| `--shadow-overlay` | `0 2px 8px rgba(0,0,0,.16)` | Optional, overlays only |
| `--t-fast` / `--t-base` | `100ms` / `150ms` | ease-out; name properties in transitions |
| `--font-ui` | `'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Noto Sans SC', sans-serif` | Interface copy |
| `--font-mc` | `'Minecraft AE', var(--font-ui)` | Pack and List names |
| Spacing scale | 4 / 8 / 12 / 16 / 24 / 32 | No ad-hoc values in new/refactored rules |

Global focus style: `outline: 2px solid var(--accent); outline-offset: 2px` on all
interactive elements.

## Layout and components

- The primary task and catalog stay prominent. Replace the oversized marketing hero with a
  compact search toolbar at the top of useful content.
- Shared controls use the standard Windows 10 control language: flat white/light surface,
  1px quiet border, square/2px corners, accent primary button, restrained hover tint, and
  no decorative gradient or glow.
- Cards and lists group by alignment and whitespace. Pack cards keep the 26:7 HUD cover,
  pixelated pack icon, colored Minecraft AE pack name, and stable dimensions; hover changes
  tint or outline without moving the card.
- Dialogs and feedback: native `alert()` calls use the minimal site toast (bottom-right,
  flat surface, 1px border, optional restrained overlay shadow, auto-dismiss); confirmations
  stay in-site modals. Errors state what happened and what to do next.

## Signature element

The rejected inventory-slot inset bevel stays retired. Do not reintroduce slot bevels or
other skeuomorphic inventory styling. The site signature remains the pixel-font colored
pack names; search boxes and all other controls use the standard Win10 control language.

## Frontend text and density

- Visible English interface copy is lowercase and uses the system UI font; `VALE` and pack
  names are exceptions. Pack names keep the Minecraft AE font.
- Keep body text at or above 14px. Compact text hierarchy, spacing, and buttons without
  changing cover or preview image dimensions.

## Explicitly out of scope

- **Dark mode: never planned.** Do not scaffold for it; the redesign is light-only.
- No framework adoption; the native template/class model stays (see component-guidelines).
- Decorative rounded corners beyond 4px, gradients, glow, or skeuomorphic inventory chrome.
- Changing pack data, routes, identifiers, or cover/preview image dimensions.

## Cache and delivery rule

Every batch that changes shared CSS or JS bumps the cache-busting `?v=` parameters
site-wide, regenerates `p/*` with `node scripts/build.js`, and is checked with desktop and
narrow-viewport browser review before landing.
