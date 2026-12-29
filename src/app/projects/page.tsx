"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAdmin, useLanguage } from "@/components/Providers";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AttachmentPills, MaterialPreviewModal } from "@/components/MaterialBadge";
import { AttachedMaterial } from "@/lib/types";
import { uiTranslations } from "@/lib/i18n";

export default function ProjectsPage() {
  const { state } = useAdmin();
  const { language, toggleLanguage } = useLanguage();
  const t = uiTranslations[language];
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [previewMaterial, setPreviewMaterial] = useState<AttachedMaterial | null>(null);

  const tags = useMemo(
    () => [
      "All",
      ...Array.from(new Set(state.researchInterests.flatMap((p) => p.tags || []))),
    ],
    [state.researchInterests]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.researchInterests.filter((item) => {
      const matchQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q));
      const matchTag = selectedTag === "All" || item.tags.includes(selectedTag);
      return matchQ && matchTag;
    });
  }, [state.researchInterests, search, selectedTag]);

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
              href="/courses"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/10 text-secondary text-xs font-bold hover:bg-secondary/20 transition-colors"
            >
              <span className="material-symbols-outlined text-sm">school</span>
              LMS Courses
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
            {t.projectsBadge}
          </span>
          <h1 className="font-[var(--font-display)] text-3xl md:text-5xl font-bold text-on-surface mb-4">
            {t.projectsTitle}
          </h1>
          <p className="text-on-surface-variant max-w-2xl mx-auto text-sm md:text-base">
            Explore research pillars, attached papers, posters, datasets, and technical resources curated by {state.personalInfo.name}.
          </p>
        </motion.div>

        <div className="mb-12 flex flex-col md:flex-row justify-center items-center gap-4 max-w-4xl mx-auto">
          <div className="relative w-full md:w-80">
            <span className="material-symbols-outlined absolute start-3 top-2.5 text-outline">
              search
            </span>
            <input
              type="text"
              placeholder={t.searchPlaceholder}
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
                    ? "bg-primary text-on-primary shadow-md"
                    : "bg-surface-highest/50 text-on-surface-variant hover:bg-surface-container"
                }`}
              >
                {tag === "All" ? t.allFilter : tag}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="glass-card p-6 rounded-2xl border border-outline-variant/30 flex flex-col justify-between hover:border-primary/50 transition-all"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="material-symbols-outlined text-3xl text-primary">
                    {item.icon}
                  </span>
                  {item.badge && (
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-[11px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </div>
                <h2 className="font-[var(--font-display)] text-xl font-bold text-on-surface mb-2">
                  {item.title}
                </h2>
                <p className="text-on-surface-variant text-sm leading-relaxed mb-4">
                  {item.description}
                </p>
                {item.features && item.features.length > 0 && (
                  <ul className="space-y-1.5 text-xs text-on-surface-variant mb-4">
                    {item.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="material-symbols-outlined text-secondary text-sm">
                          check_circle
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {item.links && (item.links.repo || item.links.demo || item.links.paper) && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {item.links.paper && (
                      <a
                        href={item.links.paper}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                      >
                        Paper <span className="material-symbols-outlined text-xs">open_in_new</span>
                      </a>
                    )}
                    {item.links.demo && (
                      <a
                        href={item.links.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-secondary hover:underline flex items-center gap-1"
                      >
                        Demo <span className="material-symbols-outlined text-xs">open_in_new</span>
                      </a>
                    )}
                    {item.links.repo && (
                      <a
                        href={item.links.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-on-surface-variant hover:underline flex items-center gap-1"
                      >
                        Code <span className="material-symbols-outlined text-xs">open_in_new</span>
                      </a>
                    )}
                  </div>
                )}
                <AttachmentPills
                  attachments={item.attachments}
                  onPreview={setPreviewMaterial}
                />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-4 mt-4 border-t border-outline-variant/20">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 bg-surface-highest rounded text-xs font-semibold text-on-surface-variant"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-on-surface-variant text-sm">
            No matching projects found.
          </div>
        )}
      </main>

      <MaterialPreviewModal
        material={previewMaterial}
        onClose={() => setPreviewMaterial(null)}
      />
    </div>
  );
}
