# Data Schema & CV Mapping

Use these TypeScript interfaces in `lib/types.ts` so the landing page, `/projects`, `/courses` (LMS), and `/admin` share one strict contract.

## 1. Core Portfolio + Attachment Types

```ts
export type MaterialCategory =
  | "slides"
  | "notes"
  | "lab"
  | "assignment"
  | "syllabus"
  | "dataset"
  | "video"
  | "paper"
  | "certificate"
  | "code"
  | "link"
  | "other";

export interface AttachedMaterial {
  id: string;
  title: string;
  description?: string;
  category: MaterialCategory;
  /** File MIME type (e.g. application/pdf) or "external/link" / "video/embed" */
  mimeType: string;
  fileName?: string;
  fileSize?: number;
  /** Public URL (Supabase/public/) or IndexedDB key ("idb:<id>") in local mode */
  url: string;
  /** Optional external link (YouTube, GitHub, Drive, DOI) */
  externalUrl?: string;
  uploadedAt: string; // ISO date
  published: boolean;
}

export interface PersonalInfo {
  name: string;
  title: string;
  heroBadge: string;
  heroHeadline: string;
  heroHighlight: string;
  subtitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  orcid?: string;
  github?: string;
  scholar?: string;
  bio: string;
  vision: string;
  profileImage?: string;
  /** Uploaded CV PDF reference (public path, Supabase URL, or idb:<id>) */
  cvFile?: {
    fileName: string;
    mimeType: string;
    fileSize: number;
    url: string;
    updatedAt: string;
  };
  stats: Array<{ value: string; label: string; color: "primary" | "secondary" | "tertiary" }>;
  highlights: Array<{ title: string; description: string }>;
}

export interface ResearchProject {
  id: string;
  title: string;
  icon: string; // Material Symbols name
  description: string;
  tags: string[];
  features?: string[];
  badge?: string;
  large?: boolean;
  color: "primary" | "secondary";
  links?: { repo?: string; demo?: string; paper?: string };
  attachments: AttachedMaterial[];
}

export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  grade?: string;
  details?: string;
  attachments: AttachedMaterial[];
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  description: string;
  attachments: AttachedMaterial[];
}

export interface PublicationEntry {
  id: string;
  authors: string;
  year: string;
  title: string;
  venue: string;
  publisher: string;
  link?: string;
  doi?: string;
  attachments: AttachedMaterial[];
}

export interface SkillGroup {
  id: string;
  title: string;
  icon: string;
  items: string[];
}

export interface AwardEntry {
  id: string;
  title: string;
  issuer?: string;
  date?: string;
  attachments: AttachedMaterial[];
}
```

## 2. LMS Types

```ts
export interface CourseModule {
  id: string;
  weekLabel: string; // e.g., "Week 1", "Module 01"
  title: string;
  summary?: string;
  order: number;
  materials: AttachedMaterial[];
}

export interface LmsCourse {
  id: string;
  slug: string;
  code: string; // e.g., "CS-301"
  title: string;
  semester?: string; // e.g., "Spring 2026"
  level?: "Undergraduate" | "Graduate" | "Bootcamp" | "Workshop" | "Professional";
  description: string;
  syllabusSummary?: string;
  instructor: string;
  icon: string;
  tags: string[];
  published: boolean;
  syllabusFile?: AttachedMaterial;
  modules: CourseModule[];
  updatedAt: string;
}

export interface PortfolioState {
  personalInfo: PersonalInfo;
  researchInterests: ResearchProject[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  publications: PublicationEntry[];
  skillGroups: SkillGroup[];
  coursesTaught: string[];
  awards: AwardEntry[];
  courses: LmsCourse[];
  currentTheme: string;
  updatedAt: string;
}
```

## 3. CV Extraction Rules

When reading an uploaded CV (PDF, DOCX, image, or text):

1. **Preserve exact wording** for official degree names, thesis titles, publication titles, author lists, years, venues, GPAs, employers, and certifications.
2. **Generate clean slugs** for every `coursesTaught` item and create a matching `LmsCourse` stub (`published: true`, starter `Module 01: Course Overview & Syllabus` ready for uploads in `/admin`).
3. **Select Material Symbols icons** that match each domain (examples: `security`, `neurology`, `hub`, `visibility`, `devices_other`, `network_check`, `code`, `database`, `cloud`, `biotech`, `analytics`, `school`, `architecture`, `bolt`).
4. **Never fabricate missing links or stats** — derive hero stats strictly from the CV (e.g., highest degree, exact publication count, years of experience, number of projects/courses taught). Leave blank optional fields (`orcid`, `scholar`, `demo`) omitted rather than invented.
5. **Respect privacy** — do not commit passwords, private keys, or unnecessary personal ID numbers extracted from a CV (ask before publishing home street addresses or CNIC/SSN-style identifiers; show city/country only unless asked otherwise).
6. **Optional bilingual support** — if the user requests EN/UR (or another second language), place translated UI labels and content in `lib/i18n.ts` rather than scattering inline ternaries. Keep emails, phone numbers, URLs, course codes, and technical acronyms `dir="ltr"`.
