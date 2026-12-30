"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/components/Providers";
import { THEME_PALETTES } from "@/lib/themes";
import {
  formatBytes,
  uploadFile,
  validateUploadFile,
} from "@/lib/storage";
import { AttachmentManager } from "@/components/admin/AttachmentManager";
import { useResolvedFileUrl } from "@/components/MaterialBadge";
import { withBasePath } from "@/lib/paths";
import {
  AttachedMaterial,
  AwardEntry,
  CourseModule,
  EducationEntry,
  ExperienceEntry,
  LmsCourse,
  PublicationEntry,
  ResearchProject,
} from "@/lib/types";

type TabId =
  | "overview"
  | "profile"
  | "lms"
  | "projects"
  | "publications"
  | "experience"
  | "skills"
  | "theme"
  | "settings";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminPage() {
  const {
    state,
    loading,
    authMode,
    isAuthenticated,
    adminEmail,
    syncStatus,
    syncError,
    hasCloudRecord,
    logout,
    changePassword,
    syncStateToCloud,
    updatePersonalInfo,
    setTheme,
    addProject,
    updateProject,
    deleteProject,
    addPublication,
    updatePublication,
    deletePublication,
    addExperience,
    updateExperience,
    deleteExperience,
    addEducation,
    updateEducation,
    deleteEducation,
    addAward,
    updateAward,
    deleteAward,
    addCourse,
    updateCourse,
    deleteCourse,
    exportData,
    importData,
    resetToDefaults,
  } = useAdmin();

  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [toast, setToast] = useState("");
  const importRef = useRef<HTMLInputElement>(null);

  const cvPreviewUrl = useResolvedFileUrl(state.personalInfo.cvFile?.url || "/cv.pdf");

  // Password state
  const [passForm, setPassForm] = useState({ newPass: "", confirm: "" });
  const [passErr, setPassErr] = useState("");

  // New project form
  const [newProj, setNewProj] = useState({
    title: "",
    icon: "science",
    tags: "",
    description: "",
    badge: "",
    large: false,
  });

  // New publication form
  const [newPub, setNewPub] = useState({
    type: "journal" as "journal" | "chapter",
    title: "",
    authors: "",
    year: "2026",
    publisher: "",
    venue: "",
    link: "",
    impactFactor: "",
    status: "",
  });

  // New experience form
  const [newExp, setNewExp] = useState({
    role: "",
    company: "",
    department: "",
    period: "",
    location: "",
    description: "",
  });

  // New education form
  const [newEdu, setNewEdu] = useState({
    degree: "",
    institution: "",
    location: "",
    period: "",
    grade: "",
    details: "",
  });

  // New award/service/training form
  const [newAward, setNewAward] = useState({
    title: "",
    category: "training" as AwardEntry["category"],
    issuer: "",
    date: "",
  });

  // LMS course management
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    state.courses[0]?.id || ""
  );
  const [newCourse, setNewCourse] = useState({
    code: "",
    title: "",
    semester: "Spring 2027",
    level: "Undergraduate" as NonNullable<LmsCourse["level"]>,
    description: "",
    tags: "",
    icon: "menu_book",
  });
  const [newModule, setNewModule] = useState({
    weekLabel: "",
    title: "",
    summary: "",
  });

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/admin/login");
    }
  }, [loading, isAuthenticated, router]);

  useEffect(() => {
    if (!selectedCourseId && state.courses[0]) {
      setSelectedCourseId(state.courses[0].id);
    }
  }, [state.courses, selectedCourseId]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const totalMaterials = useMemo(() => {
    const lmsMats = state.courses.reduce(
      (sum, c) =>
        sum +
        (c.syllabusFile ? 1 : 0) +
        c.modules.reduce((ms, m) => ms + m.materials.length, 0),
      0
    );
    const cvMats =
      state.researchInterests.reduce((s, p) => s + p.attachments.length, 0) +
      state.publications.reduce((s, p) => s + p.attachments.length, 0) +
      state.experience.reduce((s, e) => s + e.attachments.length, 0) +
      state.education.reduce((s, e) => s + e.attachments.length, 0) +
      state.awards.reduce((s, a) => s + a.attachments.length, 0);
    return lmsMats + cvMats;
  }, [state]);

  const selectedCourse = state.courses.find((c) => c.id === selectedCourseId);

  if (loading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-primary">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined animate-spin text-3xl">
            progress_activity
          </span>
          <span>Loading Admin Panel...</span>
        </div>
      </div>
    );
  }

  const handleCvUpload = async (file: File) => {
    const err = validateUploadFile(file);
    if (err) {
      notify(err);
      return;
    }
    try {
      const ref = await uploadFile(file, "cv");
      updatePersonalInfo({
        cvFile: {
          fileName: file.name,
          mimeType: file.type || "application/pdf",
          fileSize: file.size,
          url: ref,
          updatedAt: new Date().toISOString(),
        },
      });
      notify(`CV updated to "${file.name}"!`);
    } catch (uploadErr) {
      notify(
        uploadErr instanceof Error ? uploadErr.message : "Failed to upload CV."
      );
    }
  };

  const handlePortraitUpload = async (file: File) => {
    const err = validateUploadFile(file);
    if (err) {
      notify(err);
      return;
    }
    try {
      const ref = await uploadFile(file, "portraits");
      updatePersonalInfo({ profileImage: ref });
      notify("Profile portrait updated!");
    } catch (uploadErr) {
      notify(
        uploadErr instanceof Error
          ? uploadErr.message
          : "Failed to upload portrait."
      );
    }
  };

  const handleSyllabusUpload = async (course: LmsCourse, file: File) => {
    const err = validateUploadFile(file);
    if (err) {
      notify(err);
      return;
    }
    try {
      const ref = await uploadFile(file, "syllabus");
      const mat: AttachedMaterial = {
        id: `syl-${Date.now()}`,
        title: `${course.code} Syllabus`,
        category: "syllabus",
        mimeType: file.type || "application/pdf",
        fileName: file.name,
        fileSize: file.size,
        url: ref,
        uploadedAt: new Date().toISOString(),
        published: true,
      };
      updateCourse(course.id, {
        ...course,
        syllabusFile: mat,
        updatedAt: new Date().toISOString(),
      });
      notify(`Syllabus uploaded for ${course.code}!`);
    } catch (uploadErr) {
      notify(
        uploadErr instanceof Error
          ? uploadErr.message
          : "Failed to upload syllabus."
      );
    }
  };

  const navTabs: Array<{ id: TabId; label: string; icon: string }> = [
    { id: "overview", label: "Dashboard Overview", icon: "dashboard" },
    { id: "profile", label: "Profile, Photo & CV PDF", icon: "person" },
    { id: "lms", label: "LMS Courses & Materials", icon: "school" },
    { id: "projects", label: "Research Projects", icon: "folder" },
    { id: "publications", label: "Publications & Chapters", icon: "menu_book" },
    { id: "experience", label: "Experience & Education", icon: "work" },
    { id: "skills", label: "Editorial, Service & Training", icon: "military_tech" },
    { id: "theme", label: "Theme & Colors", icon: "palette" },
    { id: "settings", label: "Backup & Security", icon: "settings" },
  ];

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      {toast && (
        <div className="fixed bottom-5 end-5 z-50 bg-primary text-on-primary px-5 py-3 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2 max-w-sm">
          <span className="material-symbols-outlined text-lg">check_circle</span>
          <span>{toast}</span>
        </div>
      )}

      <header className="border-b border-outline-variant/30 bg-surface-low/85 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-5 md:px-6 h-16 flex justify-between items-center gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-primary text-2xl">
              admin_panel_settings
            </span>
            <span className="font-[var(--font-display)] font-bold text-base md:text-lg truncate">
              Portfolio &amp; LMS Control Center
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/courses"
              target="_blank"
              className="hidden sm:flex px-3.5 py-2 bg-secondary/15 hover:bg-secondary/25 text-secondary rounded-lg text-xs font-bold items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">school</span>
              Courses LMS
            </Link>
            <Link
              href="/projects"
              target="_blank"
              className="hidden md:flex px-3.5 py-2 bg-surface-highest hover:bg-surface-container rounded-lg text-xs font-bold text-on-surface items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">folder</span>
              Projects
            </Link>
            <Link
              href="/"
              target="_blank"
              className="px-3.5 py-2 bg-surface-highest hover:bg-surface-container rounded-lg text-xs font-bold text-on-surface flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">visibility</span>
              Live Site
            </Link>
            <button
              onClick={async () => {
                await logout();
                router.push("/admin/login");
              }}
              className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-bold flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 md:px-6 py-8 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3 space-y-1.5">
          {navTabs.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-start ${
                tab === item.id
                  ? "bg-primary text-on-primary shadow-lg font-bold"
                  : "text-on-surface-variant hover:bg-surface-highest hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-xl">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </aside>

        <main className="lg:col-span-9 space-y-6">
          {/* Storage / Sync Status Notice */}
          {authMode === "supabase" ? (
            <div
              className={`px-4 py-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-3 ${
                syncStatus === "error"
                  ? "bg-red-500/10 border-red-500/30 text-red-300"
                  : "bg-primary/10 border-primary/25 text-on-surface-variant"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`material-symbols-outlined text-lg shrink-0 ${
                    syncStatus === "error" ? "text-red-400" : "text-primary"
                  }`}
                >
                  {syncStatus === "saving"
                    ? "cloud_upload"
                    : syncStatus === "error"
                    ? "cloud_off"
                    : "cloud_done"}
                </span>
                <span>
                  <strong
                    className={
                      syncStatus === "error" ? "text-red-400" : "text-primary"
                    }
                  >
                    Supabase Cloud Sync Active:
                  </strong>{" "}
                  {syncStatus === "saving" && "Saving changes to Supabase..."}
                  {syncStatus === "saved" &&
                    "All edits and uploaded files are live for all visitors."}
                  {syncStatus === "error" &&
                    (syncError || "Failed to sync changes to Supabase.")}
                  {syncStatus === "idle" &&
                    (hasCloudRecord
                      ? `Connected as ${adminEmail || "admin"}. Edits save live to Supabase.`
                      : `Connected as ${adminEmail || "admin"}. Showing initial CV seed — edits or Publish will create the cloud record.`)}
                </span>
              </div>
              <button
                onClick={async () => {
                  const res = await syncStateToCloud();
                  notify(
                    res.ok
                      ? "Synced current data to Supabase!"
                      : res.error || "Sync failed."
                  );
                }}
                disabled={syncStatus === "saving"}
                className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-bold text-[11px] hover:bg-primary-container disabled:opacity-60 shrink-0"
              >
                {syncStatus === "error"
                  ? "Retry Sync"
                  : hasCloudRecord
                  ? "Sync Now"
                  : "Publish to Cloud"}
              </button>
            </div>
          ) : (
            <div className="px-4 py-3 rounded-xl bg-secondary/10 border border-secondary/25 text-xs text-on-surface-variant flex items-start gap-2.5">
              <span className="material-symbols-outlined text-secondary text-lg shrink-0">
                info
              </span>
              <span>
                <strong className="text-secondary">Static Local Browser Mode:</strong>{" "}
                Structured edits save to <code className="text-on-surface">localStorage</code>{" "}
                and uploaded PDFs/slides/materials save to{" "}
                <code className="text-on-surface">IndexedDB</code> inside this browser. Use{" "}
                <strong>Export JSON</strong> in Backup &amp; Security to back up changes or
                connect Supabase for multi-user live student access.
              </span>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="glass-card p-6 rounded-2xl border border-outline-variant/30">
                <h1 className="text-xl md:text-2xl font-bold font-[var(--font-display)] mb-2">
                  Welcome back, {state.personalInfo.shortName}!
                </h1>
                <p className="text-on-surface-variant text-sm mb-5">
                  Upload your latest CV PDF, attach supporting papers/certificates directly
                  to CV entries, and manage course modules and materials in the LMS.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setTab("profile")}
                    className="px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">upload_file</span>
                    Upload New CV PDF
                  </button>
                  <button
                    onClick={() => setTab("lms")}
                    className="px-4 py-2 bg-secondary text-on-secondary rounded-lg text-xs font-bold flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">school</span>
                    Manage LMS Materials
                  </button>
                  <button
                    onClick={exportData}
                    className="px-4 py-2 bg-surface-highest border border-outline-variant/30 rounded-lg text-xs font-bold flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">download</span>
                    Export JSON Backup
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  {
                    label: "Research Projects",
                    value: state.researchInterests.length,
                    color: "text-primary",
                  },
                  {
                    label: "Publications & Chapters",
                    value: state.publications.length,
                    color: "text-secondary",
                  },
                  {
                    label: "Experience Roles",
                    value: state.experience.length,
                    color: "text-tertiary",
                  },
                  {
                    label: "Education Entries",
                    value: state.education.length,
                    color: "text-primary",
                  },
                  {
                    label: "LMS Courses",
                    value: state.courses.length,
                    color: "text-secondary",
                  },
                  {
                    label: "Uploaded Materials",
                    value: totalMaterials,
                    color: "text-primary",
                  },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="glass-card p-5 rounded-2xl border border-outline-variant/30"
                  >
                    <div className={`text-3xl font-bold ${k.color} mb-1`}>
                      {k.value}
                    </div>
                    <div className="text-xs text-on-surface-variant font-medium">
                      {k.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. PROFILE, PORTRAIT & CV PDF */}
          {tab === "profile" && (
            <div className="glass-card p-6 md:p-8 rounded-2xl border border-outline-variant/30 space-y-6">
              <h2 className="text-xl font-bold font-[var(--font-display)]">
                Profile Information, Portrait &amp; CV PDF
              </h2>

              {/* CV Upload */}
              <div className="p-5 rounded-xl bg-primary/5 border border-primary/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-primary text-3xl">
                    picture_as_pdf
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-on-surface">
                      Active CV PDF
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-0.5 break-all">
                      {state.personalInfo.cvFile.fileName}
                      {state.personalInfo.cvFile.fileSize
                        ? ` · ${formatBytes(state.personalInfo.cvFile.fileSize)}`
                        : " · Seeded from /public/cv.pdf"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <a
                    href={cvPreviewUrl || withBasePath("/cv.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-surface-highest rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-sm">
                      open_in_new
                    </span>
                    Preview CV
                  </a>
                  <label className="px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-primary-container">
                    <span className="material-symbols-outlined text-sm">
                      upload_file
                    </span>
                    Replace CV PDF
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleCvUpload(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Portrait Upload */}
              <div className="flex flex-col sm:flex-row items-center gap-6 p-5 bg-surface-highest/30 rounded-xl border border-outline-variant/20">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-surface-highest border-2 border-primary flex items-center justify-center shrink-0">
                  {state.personalInfo.profileImage ? (
                    <img
                      src={state.personalInfo.profileImage}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-primary">
                      {state.personalInfo.initials}
                    </span>
                  )}
                </div>
                <div className="space-y-2 flex-1 text-center sm:text-start">
                  <h3 className="font-bold text-sm">Profile Portrait</h3>
                  <p className="text-xs text-on-surface-variant">
                    Upload a PNG/JPG/WebP photo. It updates the About section instantly.
                  </p>
                  <label className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold cursor-pointer hover:bg-primary-container">
                    <span className="material-symbols-outlined text-sm">upload</span>
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handlePortraitUpload(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: "name", label: "Full Name" },
                  { key: "shortName", label: "Navbar Display Name" },
                  { key: "title", label: "Professional Title", span: true },
                  { key: "heroBadge", label: "Hero Pill Badge", span: true },
                  { key: "subtitle", label: "Hero Subtitle", span: true },
                  { key: "email", label: "Primary Email" },
                  { key: "secondaryEmail", label: "Secondary Email" },
                  { key: "phone", label: "Phone / WhatsApp" },
                  { key: "location", label: "City / Region" },
                  { key: "linkedin", label: "LinkedIn URL" },
                  { key: "orcid", label: "ORCID URL" },
                  { key: "scholar", label: "Google Scholar URL" },
                  { key: "github", label: "GitHub URL" },
                ].map((f) => (
                  <div key={f.key} className={f.span ? "md:col-span-2" : ""}>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                      {f.label}
                    </label>
                    <input
                      type="text"
                      value={(state.personalInfo as Record<string, any>)[f.key] || ""}
                      onChange={(e) =>
                        updatePersonalInfo({ [f.key]: e.target.value })
                      }
                      className="w-full px-4 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm text-on-surface"
                    />
                  </div>
                ))}
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Office Address
                  </label>
                  <textarea
                    rows={2}
                    value={state.personalInfo.address}
                    onChange={(e) => updatePersonalInfo({ address: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm text-on-surface"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Biography
                  </label>
                  <textarea
                    rows={4}
                    value={state.personalInfo.bio}
                    onChange={(e) => updatePersonalInfo({ bio: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm text-on-surface"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Vision Statement
                  </label>
                  <textarea
                    rows={3}
                    value={state.personalInfo.vision}
                    onChange={(e) => updatePersonalInfo({ vision: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm text-on-surface"
                  />
                </div>
              </div>
              <button
                onClick={() => notify("Profile changes saved!")}
                className="px-6 py-3 bg-primary text-on-primary rounded-lg text-xs font-bold hover:bg-primary-container"
              >
                Save Profile Changes
              </button>
            </div>
          )}

          {/* 3. LMS COURSES & MATERIALS */}
          {tab === "lms" && (
            <div className="space-y-6">
              <div className="glass-card p-6 rounded-2xl border border-outline-variant/30 space-y-4">
                <h2 className="text-xl font-bold font-[var(--font-display)]">
                  Create New LMS Course
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Course Code (e.g. MET-305)"
                    value={newCourse.code}
                    onChange={(e) =>
                      setNewCourse({ ...newCourse, code: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Course Title"
                    value={newCourse.title}
                    onChange={(e) =>
                      setNewCourse({ ...newCourse, title: e.target.value })
                    }
                    className="md:col-span-2 px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Semester (e.g. Fall 2026)"
                    value={newCourse.semester}
                    onChange={(e) =>
                      setNewCourse({ ...newCourse, semester: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <select
                    value={newCourse.level}
                    onChange={(e) =>
                      setNewCourse({
                        ...newCourse,
                        level: e.target.value as NonNullable<LmsCourse["level"]>,
                      })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  >
                    {["Undergraduate", "Graduate", "Bootcamp", "Workshop", "Professional"].map(
                      (lvl) => (
                        <option key={lvl} value={lvl} className="bg-surface-container">
                          {lvl}
                        </option>
                      )
                    )}
                  </select>
                  <input
                    type="text"
                    placeholder="Tags (comma-separated)"
                    value={newCourse.tags}
                    onChange={(e) =>
                      setNewCourse({ ...newCourse, tags: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Short course description"
                    value={newCourse.description}
                    onChange={(e) =>
                      setNewCourse({ ...newCourse, description: e.target.value })
                    }
                    className="md:col-span-3 px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!newCourse.title.trim()) return notify("Course title is required.");
                    const id = `crs-${Date.now()}`;
                    const created: LmsCourse = {
                      id,
                      slug: `${slugify(newCourse.title)}-${Date.now().toString().slice(-4)}`,
                      code: newCourse.code.trim() || "COURSE",
                      title: newCourse.title.trim(),
                      semester: newCourse.semester.trim(),
                      level: newCourse.level,
                      description: newCourse.description.trim(),
                      instructor: state.personalInfo.shortName,
                      icon: newCourse.icon || "menu_book",
                      tags: newCourse.tags
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                      published: true,
                      modules: [
                        {
                          id: `mod-${Date.now()}`,
                          weekLabel: "Module 01",
                          title: "Course Overview & Syllabus",
                          order: 1,
                          materials: [],
                        },
                      ],
                      updatedAt: new Date().toISOString(),
                    };
                    addCourse(created);
                    setSelectedCourseId(id);
                    setNewCourse({
                      code: "",
                      title: "",
                      semester: "Spring 2027",
                      level: "Undergraduate",
                      description: "",
                      tags: "",
                      icon: "menu_book",
                    });
                    notify("LMS Course created!");
                  }}
                  className="px-5 py-2.5 bg-primary text-on-primary rounded-lg text-xs font-bold"
                >
                  Create Course
                </button>
              </div>

              <div className="glass-card p-6 rounded-2xl border border-outline-variant/30 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-lg font-bold font-[var(--font-display)]">
                    Manage Course Modules &amp; Upload Materials
                  </h2>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="px-3.5 py-2 bg-surface-highest border border-outline-variant/30 rounded-lg text-xs font-semibold max-w-xs"
                  >
                    {state.courses.map((c) => (
                      <option key={c.id} value={c.id} className="bg-surface-container">
                        {c.code} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedCourse && (
                  <div className="space-y-5">
                    <div className="p-4 rounded-xl bg-surface-highest/30 border border-outline-variant/25 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-sm text-on-surface">
                          {selectedCourse.code} — {selectedCourse.title}
                        </p>
                        <p className="text-xs text-outline">
                          Syllabus: {selectedCourse.syllabusFile?.fileName || "Not uploaded yet"}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="px-3 py-1.5 bg-primary/15 text-primary border border-primary/30 rounded-lg text-xs font-bold cursor-pointer">
                          Upload Syllabus PDF
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) void handleSyllabusUpload(selectedCourse, f);
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <button
                          onClick={() =>
                            updateCourse(selectedCourse.id, {
                              ...selectedCourse,
                              published: !selectedCourse.published,
                            })
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                            selectedCourse.published
                              ? "bg-secondary/15 text-secondary"
                              : "bg-surface-highest text-outline"
                          }`}
                        >
                          {selectedCourse.published ? "Published" : "Draft"}
                        </button>
                        <Link
                          href={`/courses/detail?slug=${encodeURIComponent(
                            selectedCourse.slug
                          )}`}
                          target="_blank"
                          className="px-3 py-1.5 bg-surface-highest rounded-lg text-xs font-bold"
                        >
                          Open Course
                        </Link>
                        <button
                          onClick={() => {
                            if (confirm(`Delete course "${selectedCourse.title}"?`)) {
                              deleteCourse(selectedCourse.id);
                              setSelectedCourseId("");
                              notify("Course deleted.");
                            }
                          }}
                          className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-xs font-bold"
                        >
                          Delete Course
                        </button>
                      </div>
                    </div>

                    {/* Add Module */}
                    <div className="p-4 rounded-xl bg-surface-lowest/50 border border-outline-variant/25 space-y-3">
                      <h3 className="text-xs font-bold text-primary">
                        Add Module / Week
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Label (e.g. Week 02)"
                          value={newModule.weekLabel}
                          onChange={(e) =>
                            setNewModule({ ...newModule, weekLabel: e.target.value })
                          }
                          className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Module Title"
                          value={newModule.title}
                          onChange={(e) =>
                            setNewModule({ ...newModule, title: e.target.value })
                          }
                          className="sm:col-span-2 px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Optional summary"
                          value={newModule.summary}
                          onChange={(e) =>
                            setNewModule({ ...newModule, summary: e.target.value })
                          }
                          className="sm:col-span-2 px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-xs"
                        />
                        <button
                          onClick={() => {
                            if (!newModule.title.trim())
                              return notify("Module title is required.");
                            const mod: CourseModule = {
                              id: `mod-${Date.now()}`,
                              weekLabel:
                                newModule.weekLabel.trim() ||
                                `Module ${String(
                                  selectedCourse.modules.length + 1
                                ).padStart(2, "0")}`,
                              title: newModule.title.trim(),
                              summary: newModule.summary.trim() || undefined,
                              order: selectedCourse.modules.length + 1,
                              materials: [],
                            };
                            updateCourse(selectedCourse.id, {
                              ...selectedCourse,
                              modules: [...selectedCourse.modules, mod],
                            });
                            setNewModule({ weekLabel: "", title: "", summary: "" });
                            notify("Module added!");
                          }}
                          className="px-4 py-2 bg-secondary text-on-secondary rounded-lg text-xs font-bold"
                        >
                          Add Module
                        </button>
                      </div>
                    </div>

                    {/* Modules + Material Uploader */}
                    {selectedCourse.modules.map((mod) => (
                      <div
                        key={mod.id}
                        className="p-4 rounded-xl bg-surface-highest/30 border border-outline-variant/25 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-bold text-secondary uppercase">
                              {mod.weekLabel}
                            </span>
                            <h4 className="font-bold text-sm">{mod.title}</h4>
                          </div>
                          <button
                            onClick={() => {
                              updateCourse(selectedCourse.id, {
                                ...selectedCourse,
                                modules: selectedCourse.modules.filter(
                                  (m) => m.id !== mod.id
                                ),
                              });
                              notify("Module removed.");
                            }}
                            className="px-2.5 py-1 bg-red-500/10 text-red-400 rounded text-[11px] font-bold"
                          >
                            Remove Module
                          </button>
                        </div>
                        <AttachmentManager
                          label="Module Learning Materials"
                          materials={mod.materials}
                          defaultCategory="slides"
                          onNotify={notify}
                          onChange={(nextMats) =>
                            updateCourse(selectedCourse.id, {
                              ...selectedCourse,
                              modules: selectedCourse.modules.map((m) =>
                                m.id === mod.id ? { ...m, materials: nextMats } : m
                              ),
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. RESEARCH PROJECTS */}
          {tab === "projects" && (
            <div className="glass-card p-6 md:p-8 rounded-2xl border border-outline-variant/30 space-y-6">
              <h2 className="text-xl font-bold font-[var(--font-display)]">
                Research Projects &amp; Attached Materials
              </h2>

              <div className="p-5 bg-surface-highest/30 rounded-xl border border-outline-variant/20 space-y-3">
                <h3 className="font-bold text-sm text-primary">
                  Add New Research Project
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Title"
                    value={newProj.title}
                    onChange={(e) =>
                      setNewProj({ ...newProj, title: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Material Icon (e.g. sensors, bolt, layers)"
                    value={newProj.icon}
                    onChange={(e) =>
                      setNewProj({ ...newProj, icon: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Tags (comma-separated)"
                    value={newProj.tags}
                    onChange={(e) =>
                      setNewProj({ ...newProj, tags: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Optional badge (e.g. Active Research)"
                    value={newProj.badge}
                    onChange={(e) =>
                      setNewProj({ ...newProj, badge: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Description"
                    value={newProj.description}
                    onChange={(e) =>
                      setNewProj({ ...newProj, description: e.target.value })
                    }
                    className="md:col-span-2 px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!newProj.title.trim()) return notify("Title is required.");
                    const p: ResearchProject = {
                      id: `res-${Date.now()}`,
                      title: newProj.title.trim(),
                      icon: newProj.icon.trim() || "science",
                      description: newProj.description.trim(),
                      tags: newProj.tags
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                      badge: newProj.badge.trim() || undefined,
                      color: "secondary",
                      large: newProj.large,
                      attachments: [],
                    };
                    addProject(p);
                    setNewProj({
                      title: "",
                      icon: "science",
                      tags: "",
                      description: "",
                      badge: "",
                      large: false,
                    });
                    notify("Research project added!");
                  }}
                  className="px-5 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold"
                >
                  Add Project
                </button>
              </div>

              <div className="space-y-4">
                {state.researchInterests.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-4 bg-surface-highest/35 border border-outline-variant/25 rounded-xl space-y-3"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="material-symbols-outlined text-primary">
                          {proj.icon}
                        </span>
                        <div>
                          <h4 className="font-bold text-sm">{proj.title}</h4>
                          <p className="text-xs text-on-surface-variant">
                            {proj.description}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          deleteProject(proj.id);
                          notify("Project deleted.");
                        }}
                        className="px-3 py-1 bg-red-500/10 text-red-400 rounded-lg text-xs font-bold shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                    <AttachmentManager
                      label="Attach PDFs / Posters / Datasets"
                      materials={proj.attachments}
                      defaultCategory="paper"
                      onNotify={notify}
                      onChange={(attachments) =>
                        updateProject(proj.id, { ...proj, attachments })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. PUBLICATIONS & CHAPTERS */}
          {tab === "publications" && (
            <div className="glass-card p-6 md:p-8 rounded-2xl border border-outline-variant/30 space-y-6">
              <h2 className="text-xl font-bold font-[var(--font-display)]">
                Publications &amp; Book Chapters
              </h2>

              <div className="p-5 bg-surface-highest/30 rounded-xl border border-outline-variant/20 space-y-3">
                <h3 className="font-bold text-sm text-primary">
                  Add Publication / Chapter
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <select
                    value={newPub.type}
                    onChange={(e) =>
                      setNewPub({
                        ...newPub,
                        type: e.target.value as "journal" | "chapter",
                      })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  >
                    <option value="journal" className="bg-surface-container">
                      Journal Article
                    </option>
                    <option value="chapter" className="bg-surface-container">
                      Book / Chapter
                    </option>
                  </select>
                  <input
                    type="text"
                    placeholder="Year"
                    value={newPub.year}
                    onChange={(e) => setNewPub({ ...newPub, year: e.target.value })}
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Title"
                    value={newPub.title}
                    onChange={(e) => setNewPub({ ...newPub, title: e.target.value })}
                    className="md:col-span-2 px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Authors"
                    value={newPub.authors}
                    onChange={(e) =>
                      setNewPub({ ...newPub, authors: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Short Badge / Publisher"
                    value={newPub.publisher}
                    onChange={(e) =>
                      setNewPub({ ...newPub, publisher: e.target.value })
                    }
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Journal / Book Venue"
                    value={newPub.venue}
                    onChange={(e) => setNewPub({ ...newPub, venue: e.target.value })}
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="DOI / URL"
                    value={newPub.link}
                    onChange={(e) => setNewPub({ ...newPub, link: e.target.value })}
                    className="px-3.5 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!newPub.title.trim()) return notify("Title is required.");
                    const item: PublicationEntry = {
                      id: `pub-${Date.now()}`,
                      ...newPub,
                      publisher: newPub.publisher.trim() || newPub.year,
                      attachments: [],
                    };
                    addPublication(item);
                    setNewPub({
                      type: "journal",
                      title: "",
                      authors: "",
                      year: "2026",
                      publisher: "",
                      venue: "",
                      link: "",
                      impactFactor: "",
                      status: "",
                    });
                    notify("Publication added!");
                  }}
                  className="px-5 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold"
                >
                  Add Publication
                </button>
              </div>

              <div className="space-y-4">
                {state.publications.map((pub) => (
                  <div
                    key={pub.id}
                    className="p-4 bg-surface-highest/35 border border-outline-variant/25 rounded-xl space-y-3"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold text-secondary">
                          {pub.type.toUpperCase()} · {pub.publisher}
                        </span>
                        <h4 className="font-bold text-sm mt-0.5">{pub.title}</h4>
                        <p className="text-xs text-outline">{pub.authors}</p>
                      </div>
                      <button
                        onClick={() => {
                          deletePublication(pub.id);
                          notify("Publication deleted.");
                        }}
                        className="px-3 py-1 bg-red-500/10 text-red-400 rounded-lg text-xs font-bold shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                    <AttachmentManager
                      label="Attach Paper PDF / Slides / BibTeX"
                      materials={pub.attachments}
                      defaultCategory="paper"
                      onNotify={notify}
                      onChange={(attachments) =>
                        updatePublication(pub.id, { ...pub, attachments })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. EXPERIENCE & EDUCATION */}
          {tab === "experience" && (
            <div className="space-y-6">
              <div className="glass-card p-6 rounded-2xl border border-outline-variant/30 space-y-5">
                <h2 className="text-xl font-bold font-[var(--font-display)]">
                  Professional Experience
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-surface-highest/30 rounded-xl">
                  <input
                    type="text"
                    placeholder="Role"
                    value={newExp.role}
                    onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                    className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Institution / Company"
                    value={newExp.company}
                    onChange={(e) =>
                      setNewExp({ ...newExp, company: e.target.value })
                    }
                    className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Department"
                    value={newExp.department}
                    onChange={(e) =>
                      setNewExp({ ...newExp, department: e.target.value })
                    }
                    className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Period (e.g. 2026 – Present)"
                    value={newExp.period}
                    onChange={(e) =>
                      setNewExp({ ...newExp, period: e.target.value })
                    }
                    className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Description"
                    value={newExp.description}
                    onChange={(e) =>
                      setNewExp({ ...newExp, description: e.target.value })
                    }
                    className="md:col-span-2 px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <button
                    onClick={() => {
                      if (!newExp.role.trim()) return notify("Role is required.");
                      const exp: ExperienceEntry = {
                        id: `exp-${Date.now()}`,
                        ...newExp,
                        attachments: [],
                      };
                      addExperience(exp);
                      setNewExp({
                        role: "",
                        company: "",
                        department: "",
                        period: "",
                        location: "",
                        description: "",
                      });
                      notify("Experience added!");
                    }}
                    className="md:col-span-2 sm:w-fit px-5 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold"
                  >
                    Add Experience
                  </button>
                </div>

                {state.experience.map((exp) => (
                  <div
                    key={exp.id}
                    className="p-4 bg-surface-highest/35 border border-outline-variant/25 rounded-xl space-y-3"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-secondary">
                          {exp.period}
                        </span>
                        <h4 className="font-bold text-sm">
                          {exp.role} — {exp.company}
                        </h4>
                        <p className="text-xs text-outline">{exp.description}</p>
                      </div>
                      <button
                        onClick={() => {
                          deleteExperience(exp.id);
                          notify("Experience deleted.");
                        }}
                        className="px-3 py-1 bg-red-500/10 text-red-400 rounded-lg text-xs font-bold shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                    <AttachmentManager
                      label="Attach Experience Letters / Docs"
                      materials={exp.attachments}
                      defaultCategory="certificate"
                      onNotify={notify}
                      onChange={(attachments) =>
                        updateExperience(exp.id, { ...exp, attachments })
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="glass-card p-6 rounded-2xl border border-outline-variant/30 space-y-5">
                <h2 className="text-xl font-bold font-[var(--font-display)]">
                  Academic Journey (Education)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-surface-highest/30 rounded-xl">
                  <input
                    type="text"
                    placeholder="Degree"
                    value={newEdu.degree}
                    onChange={(e) =>
                      setNewEdu({ ...newEdu, degree: e.target.value })
                    }
                    className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Institution"
                    value={newEdu.institution}
                    onChange={(e) =>
                      setNewEdu({ ...newEdu, institution: e.target.value })
                    }
                    className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={newEdu.location}
                    onChange={(e) =>
                      setNewEdu({ ...newEdu, location: e.target.value })
                    }
                    className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    placeholder="GPA / Grade"
                    value={newEdu.grade}
                    onChange={(e) =>
                      setNewEdu({ ...newEdu, grade: e.target.value })
                    }
                    className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Thesis / Project Title"
                    value={newEdu.details}
                    onChange={(e) =>
                      setNewEdu({ ...newEdu, details: e.target.value })
                    }
                    className="md:col-span-2 px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <button
                    onClick={() => {
                      if (!newEdu.degree.trim()) return notify("Degree is required.");
                      const edu: EducationEntry = {
                        id: `edu-${Date.now()}`,
                        ...newEdu,
                        period: newEdu.period || "Degree",
                        attachments: [],
                      };
                      addEducation(edu);
                      setNewEdu({
                        degree: "",
                        institution: "",
                        location: "",
                        period: "",
                        grade: "",
                        details: "",
                      });
                      notify("Education entry added!");
                    }}
                    className="md:col-span-2 sm:w-fit px-5 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold"
                  >
                    Add Education
                  </button>
                </div>

                {state.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="p-4 bg-surface-highest/35 border border-outline-variant/25 rounded-xl space-y-3"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <h4 className="font-bold text-sm">
                          {edu.degree} — {edu.institution}
                        </h4>
                        <p className="text-xs text-outline">
                          {edu.grade} · {edu.details}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          deleteEducation(edu.id);
                          notify("Education entry deleted.");
                        }}
                        className="px-3 py-1 bg-red-500/10 text-red-400 rounded-lg text-xs font-bold shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                    <AttachmentManager
                      label="Attach Degree / Transcript / Thesis PDF"
                      materials={edu.attachments}
                      defaultCategory="certificate"
                      onNotify={notify}
                      onChange={(attachments) =>
                        updateEducation(edu.id, { ...edu, attachments })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. EDITORIAL, SERVICE & TRAINING */}
          {tab === "skills" && (
            <div className="glass-card p-6 md:p-8 rounded-2xl border border-outline-variant/30 space-y-6">
              <h2 className="text-xl font-bold font-[var(--font-display)]">
                Editorial, Service &amp; Training Records
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-surface-highest/30 rounded-xl">
                <input
                  type="text"
                  placeholder="Title"
                  value={newAward.title}
                  onChange={(e) =>
                    setNewAward({ ...newAward, title: e.target.value })
                  }
                  className="md:col-span-2 px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                />
                <select
                  value={newAward.category}
                  onChange={(e) =>
                    setNewAward({
                      ...newAward,
                      category: e.target.value as AwardEntry["category"],
                    })
                  }
                  className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                >
                  <option value="editorial" className="bg-surface-container">
                    Editorial / Peer Review
                  </option>
                  <option value="service" className="bg-surface-container">
                    Academic Service
                  </option>
                  <option value="training" className="bg-surface-container">
                    Professional Training
                  </option>
                  <option value="award" className="bg-surface-container">
                    Award / Honour
                  </option>
                </select>
                <input
                  type="text"
                  placeholder="Issuer / Date (optional)"
                  value={newAward.issuer}
                  onChange={(e) =>
                    setNewAward({ ...newAward, issuer: e.target.value })
                  }
                  className="px-3 py-2 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                />
                <button
                  onClick={() => {
                    if (!newAward.title.trim()) return notify("Title is required.");
                    addAward({
                      id: `aw-${Date.now()}`,
                      ...newAward,
                      attachments: [],
                    });
                    setNewAward({
                      title: "",
                      category: "training",
                      issuer: "",
                      date: "",
                    });
                    notify("Entry added!");
                  }}
                  className="md:col-span-2 sm:w-fit px-5 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold"
                >
                  Add Entry
                </button>
              </div>

              <div className="space-y-4">
                {state.awards.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-surface-highest/35 border border-outline-variant/25 rounded-xl space-y-3"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-secondary uppercase">
                          {item.category}
                        </span>
                        <h4 className="font-bold text-sm">{item.title}</h4>
                        {(item.issuer || item.date) && (
                          <p className="text-xs text-outline">
                            {[item.issuer, item.date].filter(Boolean).join(" · ")}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          deleteAward(item.id);
                          notify("Entry deleted.");
                        }}
                        className="px-3 py-1 bg-red-500/10 text-red-400 rounded-lg text-xs font-bold shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                    <AttachmentManager
                      label="Attach Certificate / Letter"
                      materials={item.attachments}
                      defaultCategory="certificate"
                      onNotify={notify}
                      onChange={(attachments) =>
                        updateAward(item.id, { ...item, attachments })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. THEME & COLORS */}
          {tab === "theme" && (
            <div className="glass-card p-6 md:p-8 rounded-2xl border border-outline-variant/30 space-y-6">
              <div>
                <h2 className="text-xl font-bold font-[var(--font-display)]">
                  Theme &amp; Color Combinations
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  All 10 palettes update CSS variables immediately across the portfolio and LMS.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(THEME_PALETTES).map(([key, pal]) => {
                  const active = state.currentTheme === key;
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        setTheme(key);
                        notify(`Applied ${pal.name} theme!`);
                      }}
                      className={`p-5 rounded-xl border transition-all flex items-center justify-between text-start ${
                        active
                          ? "border-primary bg-primary/10 shadow-lg"
                          : "border-outline-variant/30 bg-surface-highest/30 hover:border-primary/50"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-sm">{pal.name}</h3>
                          {active && (
                            <span className="px-2 py-0.5 bg-primary text-on-primary rounded text-[10px] font-bold">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-3">
                          <span
                            className="w-5 h-5 rounded-full"
                            style={{ backgroundColor: pal.primary }}
                          />
                          <span
                            className="w-5 h-5 rounded-full"
                            style={{ backgroundColor: pal.secondary }}
                          />
                          <span
                            className="w-5 h-5 rounded-full"
                            style={{ backgroundColor: pal.container }}
                          />
                        </div>
                      </div>
                      <span
                        className={`material-symbols-outlined text-2xl ${
                          active ? "text-primary" : "text-outline"
                        }`}
                      >
                        {active ? "radio_button_checked" : "radio_button_unchecked"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 9. BACKUP & SECURITY */}
          {tab === "settings" && (
            <div className="space-y-6">
              <div className="glass-card p-6 md:p-8 rounded-2xl border border-outline-variant/30 space-y-4">
                <h2 className="text-xl font-bold font-[var(--font-display)]">
                  {authMode === "supabase"
                    ? "Account & Password (Supabase Auth)"
                    : "Change Local Preview Passcode"}
                </h2>
                {authMode === "supabase" && adminEmail && (
                  <p className="text-xs text-on-surface-variant">
                    Signed in as{" "}
                    <strong className="text-on-surface">{adminEmail}</strong>
                  </p>
                )}
                <div className="space-y-3 max-w-md">
                  <input
                    type="password"
                    placeholder="New password"
                    value={passForm.newPass}
                    onChange={(e) =>
                      setPassForm({ ...passForm, newPass: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={passForm.confirm}
                    onChange={(e) =>
                      setPassForm({ ...passForm, confirm: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-sm"
                  />
                  {passErr && <p className="text-red-400 text-xs">{passErr}</p>}
                  <button
                    onClick={async () => {
                      if (!passForm.newPass)
                        return setPassErr("Password cannot be empty.");
                      if (authMode === "supabase" && passForm.newPass.length < 8)
                        return setPassErr(
                          "Password must be at least 8 characters."
                        );
                      if (passForm.newPass !== passForm.confirm)
                        return setPassErr("Passwords do not match.");
                      const res = await changePassword(passForm.newPass);
                      if (!res.ok) {
                        setPassErr(res.error || "Failed to update password.");
                        return;
                      }
                      setPassErr("");
                      setPassForm({ newPass: "", confirm: "" });
                      notify(
                        authMode === "supabase"
                          ? "Supabase admin password updated!"
                          : "Local passcode updated!"
                      );
                    }}
                    className="px-5 py-2.5 bg-primary text-on-primary rounded-lg text-xs font-bold"
                  >
                    Update Password
                  </button>
                </div>
              </div>

              <div className="glass-card p-6 md:p-8 rounded-2xl border border-outline-variant/30 space-y-4">
                <h2 className="text-xl font-bold font-[var(--font-display)]">
                  Data Backup, Import &amp; Reset
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Export all CV metadata and LMS course structures as JSON, restore from
                  a backup, or reset back to Dr. Waseem Akram&apos;s initial CV data.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={exportData}
                    className="px-5 py-2.5 bg-surface-highest hover:bg-surface-container border border-outline-variant/30 rounded-lg text-xs font-bold flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">download</span>
                    Export JSON Backup
                  </button>
                  <button
                    onClick={() => importRef.current?.click()}
                    className="px-5 py-2.5 bg-secondary/15 hover:bg-secondary/25 text-secondary border border-secondary/30 rounded-lg text-xs font-bold flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">upload</span>
                    Import JSON Backup
                  </button>
                  <input
                    ref={importRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const txt = await f.text();
                      const ok = importData(txt);
                      notify(ok ? "Backup imported successfully!" : "Invalid JSON backup file.");
                      e.target.value = "";
                    }}
                  />
                  <button
                    onClick={() => {
                      if (
                        confirm("Reset all portfolio & LMS metadata to default CV seed data?")
                      ) {
                        resetToDefaults();
                        notify("Reset to defaults!");
                      }
                    }}
                    className="px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-bold flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">
                      restart_alt
                    </span>
                    Reset to Defaults
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
