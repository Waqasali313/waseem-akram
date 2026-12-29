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
  /** Public URL (e.g. /cv.pdf) or IndexedDB key ("idb:<id>") */
  url: string;
  externalUrl?: string;
  uploadedAt: string;
  published: boolean;
}

export interface CvFileMeta {
  fileName: string;
  mimeType: string;
  fileSize: number;
  url: string;
  updatedAt: string;
}

export interface PersonalInfo {
  name: string;
  shortName: string;
  initials: string;
  title: string;
  department: string;
  institution: string;
  heroBadge: string;
  heroHeadlinePrefix: string;
  heroHighlight: string;
  heroHeadlineSuffix: string;
  subtitle: string;
  email: string;
  secondaryEmail?: string;
  phone: string;
  location: string;
  address: string;
  linkedin?: string;
  orcid?: string;
  github?: string;
  scholar?: string;
  bio: string;
  vision: string;
  profileImage?: string;
  cvFile: CvFileMeta;
  stats: Array<{
    value: string;
    label: string;
    color: "primary" | "secondary" | "tertiary";
  }>;
  highlights: Array<{
    title: string;
    description: string;
  }>;
}

export interface ResearchProject {
  id: string;
  title: string;
  icon: string;
  description: string;
  tags: string[];
  features?: string[];
  badge?: string;
  large?: boolean;
  color: "primary" | "secondary";
  links?: {
    repo?: string;
    demo?: string;
    paper?: string;
  };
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
  researchAreas?: string[];
  attachments: AttachedMaterial[];
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  department?: string;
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
  type: "journal" | "chapter";
  status?: string;
  impactFactor?: string;
  issn?: string;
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
  category: "editorial" | "service" | "training" | "award";
  issuer?: string;
  date?: string;
  attachments: AttachedMaterial[];
}

export interface CourseModule {
  id: string;
  weekLabel: string;
  title: string;
  summary?: string;
  order: number;
  materials: AttachedMaterial[];
}

export interface LmsCourse {
  id: string;
  slug: string;
  code: string;
  title: string;
  semester?: string;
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

export interface ThemePalette {
  name: string;
  primary: string;
  secondary: string;
  container: string;
}
