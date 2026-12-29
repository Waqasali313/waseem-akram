# Admin Panel & LMS Architecture

Reference specification combining the control center pattern from [waqasali2121.github.io/landingpage/admin](https://waqasali2121.github.io/landingpage/admin) with a full CV Material Uploader and Learning Management System (LMS).

## 1. Route Map

| Route | Purpose |
| --- | --- |
| `/` | Main CV portfolio landing page (10 sections) with live attachment pills and `Courses Taught` links into the LMS. |
| `/projects` | Dedicated searchable & tag-filterable showcase of all projects and attached materials. |
| `/courses` | Public LMS catalog showing published courses, search/tag/semester filters, material counts, and quick links. |
| `/courses/[slug]` | Course detail page: description, syllabus download, module/week accordion, material cards with inline PDF/video preview modal, download links, and visitor-local progress tracker checkboxes (`completedMaterialIds` in `localStorage`). |
| `/admin/login` | Glassmorphic login screen with ambient orbs matching the landing page aesthetic. |
| `/admin` | Control Center (`max-w-7xl`, sticky header with `Courses LMS`, `Projects Page`, `View Live Site`, `Logout`, plus `lg:col-span-3` sidebar and `lg:col-span-9` content panel). |

## 2. Admin Sidebar Tabs

1. **Dashboard Overview (`overview`)**
   - Welcome banner + KPI cards: Research Projects, Publications, Experience Entries, LMS Courses, Uploaded Materials, and active CV status/timestamp.
   - Quick-action buttons: "Upload New CV PDF", "Add Course Material", "Export Backup".
2. **Profile, Portrait & CV Upload (`profile`)**
   - Portrait upload (PNG/JPG/WebP with preview + initials fallback).
   - **CV PDF Upload / Replace** dropzone: validates PDF/DOCX, displays current filename/size/date, preview & download button, immediately updates Navbar & Hero `Download CV` links across the site.
   - Editable fields: Full Name, Title, Hero Badge, Hero Headline, Subtitle, Email, Phone, Location, LinkedIn, ORCID, GitHub, Scholar, Bio, Vision, Stats, Highlights.
3. **LMS Courses & Materials (`lms`)**
   - Create / edit / delete / publish / unpublish courses (`code`, `title`, `slug`, `semester`, `level`, `description`, `tags`, `icon`, optional syllabus PDF).
   - Inside each selected course: create / rename / reorder / delete **Modules / Weeks**.
   - **Material Uploader** per module:
     - Supports drag-and-drop file upload (PDF, PPTX, DOCX, ZIP, CSV, IPYNB, PNG/JPG, MP4/WebM) **or** external URL / YouTube/Vimeo/Google Drive embed link.
     - Fields: Title, Description, Category (`slides`, `notes`, `lab`, `assignment`, `syllabus`, `dataset`, `video`, `code`, `link`), Published toggle.
     - Inline Edit, Preview, Download, Move-to-Module, and Delete controls.
4. **Research Projects (`projects`)**
   - Full CRUD matching reference (`title`, `icon`, `tags`, `description`, `features`, `badge`, `large` Bento span toggle, `repo`/`demo`/`paper` links).
   - **Attach Material to Project**: upload posters, PDFs, demos, datasets, or links directly to that project card on `/` and `/projects`.
5. **Publications (`publications`)**
   - Full CRUD (`title`, `authors`, `year`, `publisher`, `venue`, `link`, `doi`).
   - **Attach Material to Publication**: upload preprint/PDF, presentation slides, BibTeX, or code archive shown directly on the publication row.
6. **Experience & Education (`experience`)**
   - Full CRUD for both **Professional Experience** and **Academic Journey** (note: original reference only exposed Experience editing in `/admin`; include Education CRUD too).
   - **Attach Material to Entry**: upload degrees, transcripts, experience letters, or course evaluations.
7. **Skills & Awards (`skills`)**
   - Manage the 4 skill groups, `Courses Taught` list (with one-click "Create LMS Course" action), and **Awards & Honours** CRUD with certificate file attachments.
8. **Theme & Colors (`theme`)**
   - Live card grid of all 10 `THEME_PALETTES` with primary/secondary/container swatch dots and instant preview across the entire site.
9. **Backup & Security (`settings`)**
   - Change admin password (local mode) or show signed-in admin account & sign-out (Supabase mode).
   - **Export JSON Backup** (all CV + LMS metadata).
   - **Import JSON Backup** (note: original reference exposed `importData` in context without a button; wire an actual file picker button!).
   - **Export Static Publish Bundle** (optional helper in local mode: prints/downloads updated `data/seed.json` + lists files to copy into `public/materials/` so GitHub Pages visitors see updates).
   - **Reset to Defaults** with confirmation dialog.

## 3. Storage & Authentication Modes

### Mode A: Static / GitHub Pages (Zero-Backend Default)

Use when deploying strictly to GitHub Pages (`output: "export"`):

- Store structured metadata (`PortfolioState`) in `localStorage` under a namespaced key (e.g., `<slug>_portfolio_lms_v1`).
- Store uploaded binary files (CV PDF, course PDFs, slides, certificates) in **IndexedDB** (`<slug>_materials_db`, object store `files`) instead of `localStorage` base64 strings, because `localStorage` hits a ~5 MB quota almost immediately with PDFs/slides.
- Create object URLs dynamically via `URL.createObjectURL(blob)` (and revoke on unmount) for preview/download, while supporting pre-seeded static URLs under `public/cv.pdf` and `public/materials/...` for all visitors.
- **Important UX & Honesty Notice**: Display a compact banner in `/admin` explaining: *"Local Browser Mode: uploads are stored in this browser's IndexedDB. Use Export JSON / Static Publish to share updates with all visitors on GitHub Pages."*
- **Security Note**: Never ship a real production site claiming security from a client-side `localStorage` password check. If using Mode A, label `/admin/login` clearly as a *Local Preview Lock* (reading the initial demo passcode from env or letting the user set one locally) — avoid hardcoding secret credentials in docs or claiming it protects sensitive files.

### Mode B: Full-Stack Persistent LMS (Supabase — Recommended for Real Students & Multi-Device Admin)

Use when the user asks for real live uploads visible to all visitors/students immediately:

- **Auth**: Supabase Auth (email/password or magic link) restricted to an admin allowlist or `role = 'admin'` profile flag. Protect `/admin` routes with session checks and enforce Postgres **Row Level Security (RLS)**.
- **Database Tables**: `site_settings` (singleton JSONB or columns for `personalInfo` + `currentTheme`), `research_projects`, `education`, `experience`, `publications`, `skill_groups`, `awards`, `lms_courses`, `course_modules`, `materials` (polymorphic `owner_type` + `owner_id` linking to `'cv' | 'project' | 'publication' | 'education' | 'experience' | 'award' | 'module' | 'course_syllabus'`).
- **RLS Policies**:
  - Public `SELECT` on published courses, published materials, and portfolio sections.
  - Admin-only `INSERT` / `UPDATE` / `DELETE` across all tables and storage buckets.
- **Storage Buckets**:
  - `cv-files` (public read, admin write)
  - `course-materials` (public read for published courses, admin write)
  - `cv-attachments` (public read, admin write)
  - `avatars` (public read, admin write)
- **Upload Validation**: Enforce extension/MIME allowlist and max file size (e.g., 25 MB default, customizable) on both client and Supabase Storage bucket config. Sanitize uploaded filenames before constructing object keys.

## 4. Material Preview & Download UX

- **PDF**: Inline modal using `<iframe>` or `<object type="application/pdf">` with a direct `Open in new tab` and `Download` button.
- **YouTube / Vimeo URL**: Convert watch/share URLs to safe embed URLs (`youtube-nocookie.com/embed/...`, `player.vimeo.com/video/...`).
- **Images**: Lightbox preview modal.
- **Other files (PPTX, DOCX, ZIP, CSV, IPYNB)**: Clear file-type icon, file size label, and direct download button.
- **Toast Feedback**: Fixed top-right notification toast (`check_circle` / `error`) matching the reference control center, auto-dismissing after 3 seconds.
