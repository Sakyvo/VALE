# VALE Design System (Blue Theme Contract)

> Single source of truth for VALE's frontend visual system. Restores the blue-gray theme
> on square corners, with the requested layout and detail-page corrections.

## Identity (must survive the refactor)

- Minecraft AE Bold pixel font (from `MinecraftAE-Bold.ttf`) for the homepage `VALE` title,
  pack/List names, and List names (8px grid; sizes stay multiples of 8).
- The 64px header uses the favicon blue flower mark (`favicon.png`) as its top-left logo
  instead of the text wordmark.
- Colored §-code pack names with 1px right black text-shadow.
- Pixelated texture thumbnails, 26:7 HUD cover ratio, and existing preview image dimensions.
- Blue-gray page base (`#d4e0ec`) with deeper blue-gray cards (`#dde7f1` / `#b9cadd`).
- Black 64px header and hard black borders (1.5px cards, 2px controls).
- Square corners everywhere: `--radius-action: 0px`; no rounded controls, cards, badges,
  modals, toasts, or status indicators.

## Tokens (in `:root` in `assets/css/style.css`)

| Token | Value | Notes |
|---|---|---|
| `--bg` | `#d4e0ec` | Page base |
| `--bg-alt` | `#c5d4e4` | Recessed/alternate surface |
| `--bg-header` | `#1a1a1a` | 64px black header |
| `--text` | `#1a1a1a` | Primary text |
| `--text-secondary` | `#666` | Secondary copy |
| `--text-muted` | `#999` | Muted metadata |
| `--border` / `--border-dark` | `#1a1a1a` / `#000` | Hard border and hover border |
| `--accent` | `#00bcd4` | Cyan interaction accent |
| `--danger` | `#c00` | Error/destructive state |
| `--surface` | `#dde7f1` | Card cover / raised surfaces |
| `--surface-deep` | `#b9cadd` | Name rows / recessed strips |
| `--radius-action` | `0px` | Square controls and containers |
| `--shadow-rest` | `2px 2px 0 rgba(0, 0, 0, .15)` | Hard rest shadow |
| `--shadow-lift` | `4px 4px 0 rgba(0, 0, 0, .18)` | Hover lift shadow |
| `--t-fast` / `--t-base` | `100ms` / `180ms` | ease-out transitions |
| `--font-ui` | `'Chill Pixels Maximal', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans SC', sans-serif` | Longer interface copy and subpages |
| `--font-ui-compact` | `'Inter', var(--font-ui)` | Navigation, buttons, forms and compact metadata |
| `--font-mc` | `'Minecraft AE', var(--font-ui)` | Pack and List names |
| Spacing scale | 8 / 12 / 16 / 24 / 32 / 48 | No ad-hoc values in new/refactored rules |

Global focus style: `outline: 2px solid var(--accent); outline-offset: 2px` on all
interactive elements.

## Layout and interaction

- Homepage and List pages use the centered `.hero` search layout (`#search-input` /
  `#list-search` centered, max-width 500px) and a full-width `.explore-section` with 24px
  desktop gutters and a three-column pack grid on desktop.
- Pack cards sit on blue-gray surfaces with a 1.5px hard border and hard rest shadow;
  hovering lifts them by 2px with the hard lift shadow.
- Primary download buttons keep white text on dark hover/active backgrounds; linked
  buttons do not inherit anchor hover coloring.
- Pack detail moves `.pack-detail-cover` into `.preview-section`, below the `preview`
  heading and above the two square preview cards. The complete section is framed by a 2px
  black border with 16px padding; the `inv.png` preview card stays hidden.
- Dialogs and feedback: native `alert()` calls use the minimal site toast (bottom-right,
  hard border, hard shadow, auto-dismiss); confirmations stay in-site modals. Errors state
  what happened and what to do next.
- The repository-hosted Inter font (`assets/fonts/inter-ui.woff2`, from official
  `rsms/inter` v4.1 under OFL 1.1) is used only for common controls and compact metadata;
  the license is kept in `assets/fonts/Inter-OFL.txt`.
- The repository-hosted webfonts are `Chill Pixels Maximal`
  (`assets/fonts/chillpixels-maximal.woff2`, subset of
  `K:\PvP\ChillPixels\ChillPixels-Maximal.otf`) and `Minecraft AE`
  (`assets/fonts/minecraft-ae.woff2`, subset of `MinecraftAE-Bold.ttf`).
  `scripts/subset-font.py` regenerates both; the old `MinecraftAE Soft` webfont is retired.

## Signature element

The rejected inventory-slot inset bevel stays retired. The site's signature remains the
pixel-font colored pack names and blue-gray HUD-style surfaces.

## Frontend text and density

- Visible English interface copy is lowercase. Compact controls and metadata use Inter;
  longer UI copy uses Chill Pixels Maximal, and the homepage `VALE` title and pack/List names
  use Minecraft AE Bold.
- Keep body text at or above 14px. Compact text hierarchy, spacing, and buttons without
  changing cover or preview image dimensions.

## Explicitly out of scope

- **Dark mode: never planned.** Do not scaffold for it.
- No framework adoption; the native template/class model stays (see component-guidelines).
- Rounded corners of any kind; every element stays square.
- Changing pack data, routes, identifiers, or cover/preview image dimensions.

## Cache and delivery rule

Every batch that changes shared CSS or JS bumps the cache-busting `?v=` parameters
site-wide, regenerates `p/*` with `node scripts/build.js`, and is checked with desktop and
narrow-viewport browser review before landing.
