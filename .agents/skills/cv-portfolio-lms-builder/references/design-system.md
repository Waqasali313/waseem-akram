# Design System & Visual Tokens

Extracted from [waqasali2121.github.io/landingpage](https://waqasali2121.github.io/landingpage).

## 1. Typography & Icons

Load via `next/font/google`:

- **Display (`--font-display`)**: `Outfit` (weights 400–700) — brand wordmark, section headings, card titles, stat numbers.
- **Body (`--font-body`)**: `Inter` (weights 400–700) — paragraphs, UI controls, labels, forms.
- **Urdu / RTL (`--font-nastaleeq`, optional)**: `Noto Nastaliq Urdu` (weights 400–700) — applied with `rtl:font-nastaleeq` and larger line-height (`rtl:leading-loose`).
- **Icons**: Google Material Symbols Outlined stylesheet in `<head>`:
  ```html
  <link
    href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
    rel="stylesheet"
  />
  ```

## 2. Surface & Semantic Color Tokens (`globals.css`)

Light mode defaults on `:root`, dark mode overrides on `.dark`:

```css
:root {
  --color-surface: #f8f9fc;
  --color-surface-dim: #f0f1f4;
  --color-surface-bright: #ffffff;
  --color-surface-lowest: #ffffff;
  --color-surface-low: #f4f5f8;
  --color-surface-container: #eef0f4;
  --color-surface-high: #e8eaee;
  --color-surface-highest: #e2e4e8;
  --color-on-surface: #101418;
  --color-on-surface-variant: #3a4049;
  --color-primary: #005ac2;
  --color-on-primary: #ffffff;
  --color-primary-container: #d8e2ff;
  --color-primary-glow: #005ac233;
  --color-secondary: #006879;
  --color-on-secondary: #ffffff;
  --color-secondary-container: #a4edff;
  --color-tertiary: #4a5165;
  --color-outline: #5c606a;
  --color-outline-variant: #b0b4bf;
  --color-background: #ffffff;
  --color-on-background: #101418;
  --color-error: #ba1a1a;
}

.dark {
  --color-surface: #101415;
  --color-surface-dim: #101415;
  --color-surface-bright: #363a3b;
  --color-surface-lowest: #0b0f10;
  --color-surface-low: #191c1e;
  --color-surface-container: #1d2022;
  --color-surface-high: #272a2c;
  --color-surface-highest: #323537;
  --color-on-surface: #e0e3e5;
  --color-on-surface-variant: #c2c6d6;
  --color-primary: #adc6ff;
  --color-on-primary: #002e6a;
  --color-primary-container: #4d8eff;
  --color-primary-glow: #adc6ff33;
  --color-secondary: #4cd7f6;
  --color-on-secondary: #003640;
  --color-secondary-container: #03b5d3;
  --color-tertiary: #bec6e0;
  --color-outline: #8c909f;
  --color-outline-variant: #424754;
  --color-background: #101415;
  --color-on-background: #e0e3e5;
  --color-error: #ffb4ab;
}
```

Add an inline theme-hydration script in `<head>` (with `suppressHydrationWarning` on `<html>`) reading `localStorage.getItem('theme') || 'system'` to avoid dark/light flash.

## 3. Ten Switchable Accent Palettes (`THEME_PALETTES`)

Switching a palette sets `--color-primary`, `--color-secondary`, `--color-primary-container`, and `--color-primary-glow` (`${primary}33`) on `document.documentElement.style`:

| Key | Name | Primary | Secondary | Container |
| --- | --- | --- | --- | --- |
| `cyberpunk` | Cyberpunk Neon (default) | `#adc6ff` | `#4cd7f6` | `#4d8eff` |
| `emerald` | Emerald Tech | `#34d399` | `#2dd4bf` | `#059669` |
| `indigo` | Royal Indigo | `#a78bfa` | `#f472b6` | `#8b5cf6` |
| `amber` | Sunset Amber | `#fbbf24` | `#fb923c` | `#f59e0b` |
| `slate` | Corporate Slate | `#38bdf8` | `#818cf8` | `#0ea5e9` |
| `crimson` | Crimson Eclipse | `#fb7185` | `#f43f5e` | `#e11d48` |
| `violet` | Neon Violet | `#c084fc` | `#e879f9` | `#a855f7` |
| `cyan` | Quantum Cyan | `#22d3ee` | `#38bdf8` | `#0891b2` |
| `teal` | Ocean Teal | `#2dd4bf` | `#34d399` | `#0d9488` |
| `rose` | Rose Gold | `#fda4af` | `#fbcfe8` | `#f43f5e` |

## 4. Signature Utility Classes

```css
.glass-card {
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  background: #1d202299;
  border: 1px solid #ffffff14;
  transition: background 0.3s, border-color 0.3s;
}

html.light .glass-card {
  background: #ffffffd9;
  border: 1px solid #0000001a;
  box-shadow: 0 4px 6px -1px #0000000d, 0 2px 4px -1px #00000008;
}

.text-glow {
  text-shadow: 0 0 40px #adc6ff4d, 0 0 80px #adc6ff1a;
}

html.light .text-glow {
  text-shadow: none;
}

.timeline-track {
  border-inline-start: 2px dashed var(--color-surface-highest);
  transition: border-color 0.3s;
}
```

Use logical properties (`border-inline-start`, `border-s-4`, `ps-12`, `me-1`) so timelines and publication accents flip properly in RTL mode.

## 5. Landing Page Layout & Section Cadence

Max container width: `max-w-[1280px] mx-auto px-5 md:px-16`. Vertical section rhythm: `py-20`, alternating backgrounds (`transparent`, `bg-surface-lowest`, `bg-surface-low/30`, `bg-surface-low`).

1. **Navbar** — Fixed top, transitions from transparent to blurred surface on scroll. Left: Display wordmark. Center: `Home`, `Research`, `Projects`, `Experience`, `Publications`, `Skills`, `Courses` (LMS link), `Contact`. Right: optional `اردو`/`EN` button, Light/Dark/System theme dropdown (`light_mode` / `dark_mode` / `desktop_windows` with active checkmark), pill `Download CV` button, mobile menu trigger. Keep `/admin` unlinked from the public header unless the user asks for an admin shortcut.
   - *Mobile (`< md`)*: Show brand wordmark, language toggle, theme toggle, and hamburger drawer button.
2. **Hero (`#home`)** — Full viewport height centered layout, 60px subtle CSS grid (`opacity-[0.04]`), two blurred pulsing radial orbs (`primary/8`, `secondary/8`), faint decorative Material watermark icon bottom-right (`lg:block opacity-10`), role pill badge, `text-[32px] md:text-[56px]` headline with `.text-glow` accent phrase, subtitle paragraph, primary + outline CTAs (`Explore Research` + `View Courses` / `Let's Connect`), bottom stat row separated by `border-t border-outline-variant/30` (3 KPI highlights).
3. **About (`#about`)** — `bg-surface-lowest`, `md:grid-cols-12` (5 cols portrait with glowing backdrop + square `rounded-xl` border, 7 cols heading + bio + vision + 2 mini `.glass-card` pillars).
4. **Research Interests / Focus Areas (`#research`)** — Centered heading with `w-20 h-1 bg-primary` underline, 3-column Bento grid where 1 flagship item spans `md:col-span-2` with side icon visual panel (`memory` / domain icon).
5. **Projects & Research Showcase (`#projects`)** — `bg-surface-low/30`, search input + horizontal tag filter pills (`All` + unique tags), responsive `1/2/3`-col `.glass-card` grid, link button to `/projects` for full view, attachment badges when materials are uploaded.
6. **Academic Journey & Professional Experience (`#experience`)** — `bg-surface-low`, 2-column grid of vertical `.timeline-track` lists with numbered circular badges (`01`, `02`, ...) colored `border-primary` (Education) and `border-secondary` (Experience), grade/thesis callout boxes, and certificate/transcript attachment links.
7. **Selected Publications (`#publications`)** — Stacked `.glass-card` rows with `border-s-4 border-s-primary`, venue/year label, bold title, italic authors, venue text, external link button (`View Publication`), and optional PDF/Slides attachment pills.
8. **Technical Expertise, Courses Taught & Awards (`#skills`)** — `bg-surface-lowest`, 4-col skill tag clouds with icons, `Courses Taught` `.glass-card` (each pill links to `/courses/[slug]` when an LMS course exists), and 2-col `Awards & Honours` `.glass-card` grid with `military_tech` icon badges.
9. **Contact (`#contact`)** — 2-col grid: left info cards (Email, Phone, Location with circular icon badges), right `.glass-card` form (Name, Email, Subject, Message, Submit with sending/success/error state). Wire to Web3Forms via env key (`NEXT_PUBLIC_WEB3FORMS_KEY`) or configurable API/mailto fallback.
10. **Footer** — `bg-surface-lowest border-t border-outline-variant/30`, brand/copyright left, social links (`LinkedIn`, `ORCID`, `GitHub`, `Email`) with animated underline hover + scroll-to-top circular button right.

## 6. Motion & Micro-Interactions

- Use `framer-motion` for entrance transitions (`initial={{ opacity: 0, y: 24–40 }}`, `whileInView={{ opacity: 1, y: 0 }}`, `viewport={{ once: true, amount: "some" }}`).
- Ambient hero background orbs use slow CSS `animate-pulse` with staggered delay.
- Cards lift or shift border color subtly (`hover:border-primary/50`, `group-hover:scale-110` on icons).
- Add `@keyframes fadeInUp` and `@keyframes pulse-ring` for subtle status indicators.
