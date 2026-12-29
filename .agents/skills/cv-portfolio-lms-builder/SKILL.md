---
name: cv-portfolio-lms-builder
description: >-
  Builds a modern academic/professional portfolio landing page (matching the design
  system, bilingual LTR/RTL toggle, theme palettes, and Framer Motion aesthetics of
  https://waqasali2121.github.io/landingpage) paired with an integrated LMS (Course &
  Learning Materials portal) and an Admin Control Center (/admin) capable of uploading
  a CV PDF, attaching materials to CV items, and managing course materials. Use this
  skill whenever the user uploads a CV/resume (PDF, DOCX, image, or text) and asks to
  create a portfolio landing page, personal website, academic website, LMS, or admin
  panel for managing CV data and course materials.
---

# CV Portfolio + LMS + Admin Builder

Follow this workflow whenever the user uploads a CV and asks for a portfolio landing page with an LMS and an Admin panel modeled on [waqasali2121.github.io/landingpage](https://waqasali2121.github.io/landingpage) and `/admin`.

## Required References

Read these reference files as you execute each phase:

1. [Design System & Visual Tokens](./references/design-system.md) — Exact light/dark CSS variables, 10 dynamic `THEME_PALETTES`, Google Fonts (`Outfit`, `Inter`, `Noto Nastaliq Urdu`), `.glass-card`, `.text-glow`, `.timeline-track`, Framer Motion patterns, and RTL support.
2. [Data Schema & CV Mapping](./references/data-schema-and-cv-mapping.md) — TypeScript types for CV profile, research/projects, education, experience, publications, skills, courses, LMS modules/materials, and CV entry attachments, plus how to extract every field from an uploaded CV without inventing facts.
3. [Admin Panel & LMS Architecture](./references/admin-lms-architecture.md) — Routes (`/`, `/projects`, `/courses`, `/courses/[slug]`, `/admin`, `/admin/login`), Admin sidebar tabs, CV PDF & material uploaders, storage backends (Static Export with `IndexedDB`/`localStorage` + JSON export vs. Supabase Auth + Postgres + Storage), and security rules.

## End-to-End Build Workflow

### Step 1: Parse the Uploaded CV

Extract every verifiable detail from the user's CV into the schema in [data-schema-and-cv-mapping.md](./references/data-schema-and-cv-mapping.md):

- **Personal info**: full name, professional title, hero headline & subtitle, email, phone, location, LinkedIn, ORCID, GitHub, Google Scholar, bio, vision statement.
- **Core focus / Research interests** (3–6 items): mark the strongest focus area as `large: true` for the Bento grid's `md:col-span-2` featured card. Assign Material Symbols icon names.
- **Projects** (tag them for `#projects` search/filter pills; reuse or extend focus areas).
- **Education** (reverse chronological): degree, institution, location, period, CGPA/grade, thesis/highlights.
- **Experience** (reverse chronological): role, company/institution, period, description, location.
- **Publications** (if academic; otherwise rename section to **Certifications & Case Studies** or hide when empty): authors, year, title, venue, publisher badge, external link.
- **Skills**: group into 4 balanced categories (e.g., domain-specific pillars inferred from the CV) plus **Courses Taught** (which automatically seed the LMS course catalog).
- **Awards & Honours**: scholarships, certifications, memberships, distinctions.
- **Assets**: copy the uploaded CV file to `public/cv.pdf` (and link the Navbar "Download CV" button to it) and any provided portrait to `public/profile.png` (or provide a clean initials fallback badge until uploaded via `/admin`).

Never invent fake degrees, metrics, papers, or contact details. Ask briefly only if critical info is missing (e.g., deployment mode, bilingual EN/UR toggle preference, or target email/Web3Forms key).

### Step 2: Confirm Deployment & Storage Mode (Brief Check)

Choose the right backend based on the user's request (default to **Static + Local Demo** if they say GitHub Pages or give no backend preference, and **Supabase Full-Stack** if they ask for real multi-user student LMS access or persistent remote uploads):

- **Static / GitHub Pages Mode**: Next.js `output: "export"`, `images: { unoptimized: true }`, optional `basePath` (for repo subpaths), `localStorage` for structured state + `IndexedDB` for large uploaded files (CV PDF, slides, notes, certificates), plus **Export JSON + Upload Manifest** so the admin can commit updates for all visitors. Clearly label in `/admin` that local browser uploads persist per-browser until exported/redeployed.
- **Full-Stack Persistent Mode (Recommended for Real LMS)**: Next.js App Router + Supabase Postgres, Supabase Storage buckets (`cv-files`, `course-materials`, `cv-attachments`, `avatars`), and Supabase Auth for `/admin` protection with RLS policies (public read on published records, authenticated admin write). Never rely on a hardcoded client-side password for production security.

### Step 3: Scaffold the Project

Use Next.js (App Router, TypeScript), Tailwind CSS v4, `framer-motion`, and Google Fonts (`Outfit`, `Inter`, and optionally `Noto_Nastaliq_Urdu` if bilingual EN/UR RTL toggle is requested). Load Material Symbols Outlined in `<head>`.

Implement in this order:

1. **Global Theme & Styling** (`app/globals.css`, `app/layout.tsx`) — Exact CSS tokens, zero-flash theme initialization script (`light` / `dark` / `system`), `AdminProvider` (renamed cleanly as `PortfolioProvider` or kept as `AdminProvider`), `LanguageProvider` (EN/UR RTL toggle if enabled), and `ThemeToggle`.
2. **Typed Data Layer** (`data/seed.ts`, `lib/types.ts`, `lib/storage.ts`) — Pre-populated with the extracted CV data plus starter LMS course shells derived from every entry in `coursesTaught`.
3. **Landing Page (`/`)** — All 10 sections in order (Navbar, Hero, About, Research/Focus Bento Grid, Searchable Projects, Dual Timeline Experience & Education, Publications, Skills + Courses Taught + Awards, Contact, Footer). Each card in `Courses Taught` links to `/courses/<slug>` when LMS courses are active. Publications/Projects/Education/Awards display subtle download/preview pills for any materials attached via `/admin`.
4. **Dedicated Projects Route (`/projects`)** — Full searchable, tag-filterable showcase with back-to-home header, theme toggle, language toggle, and Admin link.
5. **Public LMS Routes (`/courses` and `/courses/[slug]`)** — Course catalog with search/semester/tag filters, course syllabus overview, module/week accordion, material cards (PDF slides, lecture notes, lab manual, assignment, dataset, video embed, external link), inline PDF/video preview modal, download button, and student completion checkboxes saved locally per visitor.
6. **Admin Login (`/admin/login`) & Control Center (`/admin`)** — Glassmorphic login card + sticky header + 3/9 sidebar layout with tabs:
   - Dashboard Overview (metrics: projects, publications, experience, courses, uploaded materials, CV status)
   - Profile, Portrait & **CV PDF Upload**
   - Research Projects (CRUD + attach PDF/poster/code/demo materials)
   - Publications (CRUD + attach paper PDF/slides/BibTeX)
   - Experience & Education (CRUD + attach certificates/transcripts/letters)
   - Skills & Awards (CRUD + attach badge/certificate files)
   - **LMS Courses & Materials** (Create/edit courses, modules/weeks, drag-and-drop upload for slides/PDFs/labs/assignments/videos/external links, publish/unpublish toggle, reorder)
   - Theme & Colors (all 10 live `THEME_PALETTES`)
   - Backup & Security (Export JSON, Import JSON, Reset to Defaults, Change Password / Auth Status)

### Step 4: Polish & Accessibility Checks

- Ensure dark/light contrast works across all 10 `THEME_PALETTES` and `.glass-card` backgrounds.
- Ensure `dir="rtl"` mirrors timelines, borders (`border-s-4`), spacing (`ps-12`, `me-1`), and switches typography to Nastaliq Urdu cleanly when Urdu is enabled (keep emails, phone numbers, URLs, and code tokens `dir="ltr"`).
- Wrap scroll-reveal animations with `viewport={{ once: true, amount: "some" }}` so tall sections never remain invisible on mobile viewports.
- Confirm file upload validation (file type allowlist, clear size limit messaging, safe filename sanitization).

### Step 5: Verify Build & Live Flows

Run these verification checks before finishing:

1. `npx tsc --noEmit` — zero TypeScript errors.
2. `npm run build` — production build (and static export if configured) succeeds with zero warnings/errors on routes `/`, `/projects`, `/courses`, `/courses/[slug]`, `/admin`, `/admin/login`.
3. Visual & interactive check in a browser (desktop + mobile viewport):
   - Landing page renders in dark and light modes, theme palette switching updates `--color-primary`/`--color-secondary` immediately.
   - Search & tag filtering work on `#projects` and `/projects`.
   - Uploading a test CV PDF or material in `/admin` immediately updates the live Download CV link, CV entry attachment badge, and `/courses/[slug]` material list (and persists across page reload).
   - Export/Import JSON round-trips all portfolio + LMS records cleanly.
   - If bilingual mode is enabled, toggling `اردو` / `EN` switches `dir="rtl"` / `dir="ltr"` without overlapping nav items or broken alignment.
