"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAdmin, useLanguage } from "@/components/Providers";
import { ThemeToggle } from "@/components/ThemeToggle";
import { uiTranslations } from "@/lib/i18n";

export default function CoursesPage() {
  const { state, completedMaterialIds } = useAdmin();
  const { language, toggleLanguage } = useLanguage();
  const t = uiTranslations[language];
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");

  const publishedCourses = useMemo(
    () => state.courses.filter((c) => c.published),
    [state.courses]
  );

  const tags = useMemo(
    () => ["All", ...Array.from(new Set(publishedCourses.flatMap((c) => c.tags || [])))],
    [publishedCourses]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedCourses.filter((c) => {
      const matchQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some((tag) => tag.toLowerCase().includes(q));
      const matchTag = selectedTag === "All" || c.tags.includes(selectedTag);
      return matchQ && matchTag;
    });
  }, [publishedCourses, search, selectedTag]);

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      <header className="border-b border-outline-variant/30 bg-surface-low/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-5 md:px-10 h-16 flex justify-between items-center">
          <Link
            href="/"
            className="font-[var(--font-display)] text-lg md:text-xl font-bold text-primary tracking-tight flex items-center gap-2"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            {state.personalInfo.shortName}
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/projects"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-highest text-on-surface text-xs font-bold hover:bg-surface-container transition-colors"
            >
              Projects
            </Link>
            <button
              onClick={toggleLanguage}
              className="px-3 py-1.5 rounded-full hover:bg-surface-high transition-colors text-xs font-bold"
            >
              {t.toggleLangLabel}
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="py-16 px-5 md:px-10 max-w-7xl mx-auto w-full flex-1">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-secondary/30 text-secondary text-sm font-medium mb-4 bg-secondary/5">
            Learning Management System (LMS)
          </span>
          <h1 className="font-[var(--font-display)] text-3xl md:text-5xl font-bold text-on-surface mb-4">
            {t.coursesTitle}
          </h1>
          <p className="text-on-surface-variant max-w-2xl mx-auto text-sm md:text-base">
            {t.coursesSubtitle}
          </p>
        </motion.div>

        <div className="mb-12 flex flex-col md:flex-row justify-center items-center gap-4 max-w-4xl mx-auto">
          <div className="relative w-full md:w-80">
            <span className="material-symbols-outlined absolute start-3 top-2.5 text-outline">
              search
            </span>
            <input
              type="text"
              placeholder="Search course code, title, or topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full ps-10 pe-4 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-xl text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedTag === tag
                    ? "bg-secondary text-on-secondary shadow-md"
                    : "bg-surface-highest/50 text-on-surface-variant hover:bg-surface-container"
                }`}
              >
                {tag === "All" ? t.allFilter : tag}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => {
            const allMats = course.modules.flatMap((m) =>
              m.materials.filter((mat) => mat.published !== false)
            );
            const doneCount = allMats.filter((m) =>
              completedMaterialIds.includes(m.id)
            ).length;
            const pct =
              allMats.length > 0 ? Math.round((doneCount / allMats.length) * 100) : 0;

            return (
              <Link
                key={course.id}
                href={`/courses/detail?slug=${encodeURIComponent(course.slug)}`}
                className="glass-card p-6 rounded-2xl border border-outline-variant/30 hover:border-secondary transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <span className="px-2.5 py-1 rounded-md bg-secondary/10 text-secondary text-xs font-bold">
                      {course.code}
                    </span>
                    <span className="material-symbols-outlined text-3xl text-secondary group-hover:scale-110 transition-transform">
                      {course.icon}
                    </span>
                  </div>
                  <h2 className="font-[var(--font-display)] text-xl font-bold text-on-surface mb-2 group-hover:text-secondary transition-colors">
                    {course.title}
                  </h2>
                  <p className="text-xs text-outline mb-3">
                    {[course.level, course.semester, course.instructor]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="text-sm text-on-surface-variant leading-relaxed mb-5">
                    {course.description}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-outline-variant/20">
                  <div className="flex items-center justify-between text-xs text-on-surface-variant">
                    <span>
                      {course.modules.length} module(s) · {allMats.length} material(s)
                    </span>
                    {allMats.length > 0 && (
                      <span className="font-bold text-secondary">{pct}% done</span>
                    )}
                  </div>
                  {allMats.length > 0 && (
                    <div className="w-full h-1.5 bg-surface-highest rounded-full overflow-hidden">
                      <div
                        className="h-full bg-secondary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {course.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-surface-highest rounded text-[11px] font-semibold text-on-surface-variant"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-on-surface-variant text-sm">
            No published courses match your search.
          </div>
        )}
      </main>
    </div>
  );
}
