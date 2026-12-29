"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAdmin, getMaterialCategoryIcon } from "@/components/Providers";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MaterialPreviewModal } from "@/components/MaterialBadge";
import { AttachedMaterial } from "@/lib/types";
import { formatBytes } from "@/lib/storage";

function CourseDetailInner() {
  const params = useSearchParams();
  const slug = params.get("slug") || "";
  const { state, completedMaterialIds, toggleMaterialCompleted } = useAdmin();
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({});
  const [previewMaterial, setPreviewMaterial] = useState<AttachedMaterial | null>(null);

  const course = useMemo(
    () => state.courses.find((c) => c.slug === slug),
    [state.courses, slug]
  );

  if (!course) {
    return (
      <div className="min-h-screen bg-background text-on-background flex flex-col items-center justify-center p-6 text-center gap-4">
        <span className="material-symbols-outlined text-5xl text-outline">
          menu_book
        </span>
        <h1 className="font-[var(--font-display)] text-2xl font-bold">
          Course not found
        </h1>
        <p className="text-sm text-on-surface-variant max-w-md">
          The requested course may have been unpublished or removed.
        </p>
        <Link
          href="/courses"
          className="px-5 py-2.5 bg-primary text-on-primary rounded-lg text-xs font-bold"
        >
          Back to Courses LMS
        </Link>
      </div>
    );
  }

  const allMaterials = course.modules.flatMap((m) =>
    m.materials.filter((mat) => mat.published !== false)
  );
  const completedCount = allMaterials.filter((m) =>
    completedMaterialIds.includes(m.id)
  ).length;
  const pct =
    allMaterials.length > 0
      ? Math.round((completedCount / allMaterials.length) * 100)
      : 0;

  const toggleModule = (id: string) =>
    setOpenModules((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      <header className="border-b border-outline-variant/30 bg-surface-low/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-5 md:px-10 h-16 flex justify-between items-center">
          <Link
            href="/courses"
            className="font-[var(--font-display)] text-base md:text-lg font-bold text-primary flex items-center gap-2"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            All Courses
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold text-on-surface-variant hover:text-primary"
            >
              Portfolio
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 md:px-10 py-12 w-full flex-1 space-y-8">
        {/* Course Hero */}
        <div className="glass-card p-8 rounded-2xl border border-outline-variant/30">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-secondary/15 text-secondary rounded-md text-xs font-bold">
                  {course.code}
                </span>
                {course.level && (
                  <span className="px-3 py-1 bg-surface-highest text-on-surface-variant rounded-md text-xs font-semibold">
                    {course.level}
                  </span>
                )}
                {course.semester && (
                  <span className="px-3 py-1 bg-primary/10 text-primary rounded-md text-xs font-semibold">
                    {course.semester}
                  </span>
                )}
              </div>
              <h1 className="font-[var(--font-display)] text-2xl md:text-4xl font-bold text-on-surface mb-3">
                {course.title}
              </h1>
              <p className="text-sm md:text-base text-on-surface-variant leading-relaxed mb-4">
                {course.description}
              </p>
              <p className="text-xs text-outline">
                Instructor: <span className="text-on-surface font-semibold">{course.instructor}</span>
              </p>
            </div>

            <div className="w-full md:w-64 shrink-0 p-5 rounded-xl bg-surface-highest/40 border border-outline-variant/20 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-on-surface-variant">Course Progress</span>
                <span className="font-bold text-secondary">{pct}%</span>
              </div>
              <div className="w-full h-2 bg-surface-highest rounded-full overflow-hidden">
                <div
                  className="h-full bg-secondary transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-[11px] text-outline">
                {completedCount} of {allMaterials.length} item(s) checked off locally
              </p>
              {course.syllabusFile && (
                <button
                  onClick={() => setPreviewMaterial(course.syllabusFile!)}
                  className="w-full py-2.5 bg-primary text-on-primary rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-primary-container transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">
                    menu_book
                  </span>
                  View Syllabus
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Modules Accordion */}
        <div className="space-y-4">
          {course.modules
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((mod) => {
              const isOpen = openModules[mod.id] ?? true;
              const mats = mod.materials.filter((m) => m.published !== false);

              return (
                <div
                  key={mod.id}
                  className="glass-card rounded-2xl border border-outline-variant/30 overflow-hidden"
                >
                  <button
                    onClick={() => toggleModule(mod.id)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 hover:bg-surface-highest/30 transition-colors text-start"
                  >
                    <div>
                      <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
                        {mod.weekLabel}
                      </span>
                      <h2 className="font-[var(--font-display)] text-lg md:text-xl font-bold text-on-surface mt-0.5">
                        {mod.title}
                      </h2>
                      {mod.summary && (
                        <p className="text-xs text-on-surface-variant mt-1">
                          {mod.summary}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-outline font-semibold">
                        {mats.length} item(s)
                      </span>
                      <span className="material-symbols-outlined text-on-surface-variant">
                        {isOpen ? "expand_less" : "expand_more"}
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 border-t border-outline-variant/20 space-y-3">
                      {mats.length === 0 ? (
                        <div className="p-5 rounded-xl bg-surface-highest/25 border border-dashed border-outline-variant/40 text-xs text-on-surface-variant flex items-center gap-2">
                          <span className="material-symbols-outlined text-base text-outline">
                            upload_file
                          </span>
                          No materials uploaded to this module yet. The instructor can upload slides, PDFs, lab manuals, or video links from the Admin Control Center.
                        </div>
                      ) : (
                        mats.map((mat) => {
                          const done = completedMaterialIds.includes(mat.id);
                          return (
                            <div
                              key={mat.id}
                              className="p-4 rounded-xl bg-surface-highest/40 border border-outline-variant/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <button
                                  onClick={() => toggleMaterialCompleted(mat.id)}
                                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                    done
                                      ? "bg-secondary border-secondary text-on-secondary"
                                      : "border-outline-variant hover:border-secondary"
                                  }`}
                                  title="Mark complete"
                                >
                                  {done && (
                                    <span className="material-symbols-outlined text-sm font-bold">
                                      check
                                    </span>
                                  )}
                                </button>
                                <span className="material-symbols-outlined text-primary text-2xl shrink-0">
                                  {getMaterialCategoryIcon(mat.category)}
                                </span>
                                <div className="min-w-0">
                                  <h3
                                    className={`text-sm font-bold ${
                                      done
                                        ? "line-through text-outline"
                                        : "text-on-surface"
                                    }`}
                                  >
                                    {mat.title}
                                  </h3>
                                  <p className="text-[11px] text-on-surface-variant capitalize">
                                    {mat.category}
                                    {mat.fileName ? ` · ${mat.fileName}` : ""}
                                    {mat.fileSize ? ` · ${formatBytes(mat.fileSize)}` : ""}
                                  </p>
                                  {mat.description && (
                                    <p className="text-xs text-outline mt-1">
                                      {mat.description}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <button
                                onClick={() => setPreviewMaterial(mat)}
                                className="px-4 py-2 bg-primary/10 hover:bg-primary text-primary hover:text-on-primary rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shrink-0"
                              >
                                <span className="material-symbols-outlined text-sm">
                                  {mat.externalUrl ? "open_in_new" : "visibility"}
                                </span>
                                {mat.externalUrl ? "Open" : "Preview / Download"}
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </main>

      <MaterialPreviewModal
        material={previewMaterial}
        onClose={() => setPreviewMaterial(null)}
      />
    </div>
  );
}

export default function CourseDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center text-primary">
          <span className="material-symbols-outlined animate-spin text-3xl">
            progress_activity
          </span>
        </div>
      }
    >
      <CourseDetailInner />
    </Suspense>
  );
}
