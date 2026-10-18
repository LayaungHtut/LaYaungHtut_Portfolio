# Brand Identity System Integration

This document records the integration of the **LYH** personal identity system into the La Yaung Htut portfolio codebase.

---

## 1. Identity Assets Integrated

The following official brand assets from `d:/logo/` were integrated into `d:/LaYaungHtut_Portfolio/`:

| Source Asset                             | Target Destination                                    | Usage & Role                                                                        |
| :--------------------------------------- | :---------------------------------------------------- | :---------------------------------------------------------------------------------- |
| `d:/logo/assets/lyh_symbol_reversed.svg` | `/static/lyh_symbol_reversed.svg`                     | High-contrast white vector mark for public dark surfaces (Navbar, Footer).          |
| `d:/logo/assets/lyh_symbol_primary.svg`  | `/static/lyh_symbol_primary.svg`                      | Slate `#0F172A` vector mark for light surfaces (Admin CMS Sidebar).                 |
| `d:/logo/assets/lyh_symbol_primary.svg`  | `/static/favicon.svg` & `/src/lib/assets/favicon.svg` | Modern SVG favicon matching primary vector identity.                                |
| `d:/logo/png/lyh_symbol_light_32.png`    | `/static/favicon-32x32.png`                           | Raster PNG fallback favicon for older browsers and tab bars.                        |
| `d:/logo/png/lyh_github_avatar_400.png`  | `/static/apple-touch-icon.png`                        | Apple Touch icon and home-screen shortcut mark.                                     |
| `d:/logo/png/lyh_github_avatar_400.png`  | `/static/lyh_github_avatar_400.png`                   | High-resolution square profile asset.                                               |
| `d:/logo/png/lyh_symbol_dark_1024.png`   | `/static/lyh_symbol_dark_1024.png`                    | High-resolution master raster mark for Open Graph and Twitter Card social previews. |

---

## 2. Integration Points & UI Hierarchy

### A. Navigation Bar (`src/lib/components/Nav.svelte`)

- **Structure:** `[LYH SYMBOL] La Yaung Htut` unified lockup linking directly to `/`.
- **Dimensions:**
  - Mobile (< 640px): `h-7 w-7` (28px height, 28px width).
  - Desktop (>= 640px): `h-8 w-8` (32px height, 32px width).
- **Asset Used:** `/lyh_symbol_reversed.svg` (solid white vector fill on `bg-ink/80` dark glass header).
- **Accessibility:** The link has `aria-label="La Yaung Htut — Home"`. The symbol `<img>` has `alt=""` and `aria-hidden="true"` to prevent redundant screen reader announcements while preserving semantic document outline.
- **Responsive Clearance:** Tested down to 320px viewport width (iPhone SE). The lockup leaves over 100px clearance before the mobile hamburger button, preventing text wrapping or horizontal overflow.

### B. Hero Section (`src/routes/(public)/+page.svelte`)

- **Design Assessment:** The hero section already features a prominent mono eyebrow tag (`hero.eyebrow`), a bold 4xl-6xl headline, description copy, two CTA buttons, and an interactive WebGL/2D canvas (`<DigitalUniverse />`), all sitting immediately below the sticky header.
- **Architectural Decision:** In strict adherence to Brand QA Guidelines ("If the hero is already visually strong, SKIP the additional hero logo. Do not force it"), an additional hero mark was intentionally omitted. This preserves visual hierarchy and prevents identity repetition in the primary above-the-fold viewport.

### C. Footer (`src/lib/components/Footer.svelte`)

- **Structure:** A restrained vertical hallmark above the name and tagline in the identity block:
  ```html
  [LYH SYMBOL (24px, 80% opacity)] La Yaung Htut Building digital things that matter.
  ```
- **Asset Used:** `/lyh_symbol_reversed.svg` linking to `/` with `aria-label="La Yaung Htut — Home"`.
- **Styling:** `h-6 w-6 opacity-80 text-paper`, providing subtle authority without competing with the navigation or social links.

### D. Admin CMS Sidebar (`src/lib/components/admin/AdminSidebar.svelte`)

- **Structure:** `[LYH SYMBOL] Portfolio CMS` at the top of the admin sidebar.
- **Asset Used:** `/lyh_symbol_primary.svg` (`fill="#0F172A"`).
- **Dimensions:** `h-5 w-5` (20px) on light `bg-surface` (`#ffffff`) background.

---

## 3. Favicon & Metadata Configuration

### Favicon Architecture (`src/app.html`)

The application defines a modern, multi-tier favicon system:

1. `type="image/svg+xml" href="/favicon.svg"`: Vector icon matching primary vector identity.
2. `sizes="32x32" type="image/png" href="/favicon-32x32.png"`: Raster fallback for legacy browsers.
3. `sizes="180x180" href="/apple-touch-icon.png"`: High-DPI iOS/iPadOS touch bookmark icon.

### Open Graph & Social Cards

- In `src/routes/(public)/+layout.svelte`: `<meta property="og:site_name" content="La Yaung Htut" />`.
- In `src/routes/(public)/+page.svelte`: Added `og:image` and `twitter:image` pointing to `/lyh_symbol_dark_1024.png` with `twitter:card="summary_large_image"`.
- Individual case study pages (`/work/[slug]`) continue to override `og:image` when project screenshots are uploaded.

---

## 4. Theme & Dark Mode Adherence

- **Public Surfaces (Dark Theme):**
  - Background: `var(--color-ink)` (`#0a0a0c`).
  - Text: `var(--color-paper)` (`#f7f6f2`).
  - Mark: Official reversed vector mark (`lyh_symbol_reversed.svg`).
  - Strict compliance: No CSS filter hacks (`invert()`), true vector geometry is rendered directly.
- **Admin Surfaces (Light Theme):**
  - Background: `var(--color-surface)` (`#ffffff`) / `var(--color-surface-dim)` (`#f4f4f6`).
  - Text: `text-gray-900`.
  - Mark: Official primary vector mark (`lyh_symbol_primary.svg`).

---

## 5. Performance & Quality Benchmarks

- **Zero Added JavaScript:** No external image manipulation libraries or runtime vector parsers.
- **Payload:** SVGs are under 300 bytes each, loaded asynchronously via static HTTP cache.
- **Cumulative Layout Shift (CLS):** Explicit `width` and `height` dimensions prevent layout recalculations.
- **Type Safety & Build:** Fully verified with `svelte-check`, `eslint`, `prettier`, and `vite build`.
