"use client";

import React from "react";
import Link from "next/link";
import { useAdmin, useLanguage } from "./Providers";
import { uiTranslations } from "@/lib/i18n";

export function Footer() {
  const { state } = useAdmin();
  const { language } = useLanguage();
  const t = uiTranslations[language];
  const { personalInfo } = state;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full bg-surface-lowest py-12 border-t border-outline-variant/30">
      <div className="px-5 md:px-16 max-w-[1280px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="text-center md:text-start">
          <span className="font-[var(--font-display)] text-xl font-semibold text-on-surface block mb-2">
            {personalInfo.name}
          </span>
          <p className="text-on-surface-variant text-xs">
            © {new Date().getFullYear()} {personalInfo.institution}. {t.footerRights}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6">
          <Link
            href="/courses"
            className="text-secondary hover:text-primary transition-colors text-xs font-semibold relative group"
          >
            {t.navCourses} (LMS)
          </Link>
          <Link
            href="/projects"
            className="text-secondary hover:text-primary transition-colors text-xs font-semibold relative group"
          >
            {t.navProjects}
          </Link>
          {personalInfo.linkedin && (
            <a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-secondary hover:text-primary transition-colors text-xs font-semibold"
            >
              LinkedIn
            </a>
          )}
          {personalInfo.orcid && (
            <a
              href={personalInfo.orcid}
              target="_blank"
              rel="noopener noreferrer"
              className="text-secondary hover:text-primary transition-colors text-xs font-semibold"
            >
              ORCID
            </a>
          )}
          {personalInfo.scholar && (
            <a
              href={personalInfo.scholar}
              target="_blank"
              rel="noopener noreferrer"
              className="text-secondary hover:text-primary transition-colors text-xs font-semibold"
            >
              Google Scholar
            </a>
          )}
          <a
            href={`mailto:${personalInfo.email}`}
            className="text-secondary hover:text-primary transition-colors text-xs font-semibold"
          >
            Email
          </a>
          <button
            onClick={scrollToTop}
            className="p-3 bg-surface-high rounded-full text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all hover:-translate-y-1"
            aria-label="Scroll to top"
          >
            <span className="material-symbols-outlined text-lg block">
              arrow_upward
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
