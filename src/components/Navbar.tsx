"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAdmin, useLanguage } from "./Providers";
import { uiTranslations } from "@/lib/i18n";
import { ThemeToggle } from "./ThemeToggle";
import { useResolvedFileUrl } from "./MaterialBadge";
import { withBasePath } from "@/lib/paths";

export function Navbar({ homeAnchorMode = true }: { homeAnchorMode?: boolean }) {
  const { state } = useAdmin();
  const { language, toggleLanguage } = useLanguage();
  const t = uiTranslations[language];
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");

  const cvUrl = useResolvedFileUrl(state.personalInfo.cvFile?.url || "/cv.pdf");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (!homeAnchorMode) return;
      const sections = [
        "home",
        "about",
        "research",
        "projects",
        "experience",
        "publications",
        "skills",
        "contact",
      ];
      for (const id of [...sections].reverse()) {
        const el = document.getElementById(id);
        if (el && window.scrollY + 140 >= el.offsetTop) {
          setActiveId(id);
          break;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [homeAnchorMode]);

  const prefix = homeAnchorMode ? "" : "/";
  const navItems = [
    { id: "home", label: t.navHome, href: `${prefix}#home` },
    { id: "research", label: t.navResearch, href: `${prefix}#research` },
    { id: "projects", label: t.navProjects, href: `${prefix}#projects` },
    { id: "experience", label: t.navExperience, href: `${prefix}#experience` },
    { id: "publications", label: t.navPublications, href: `${prefix}#publications` },
    { id: "skills", label: t.navSkills, href: `${prefix}#skills` },
    { id: "courses", label: t.navCourses, href: "/courses" },
    { id: "contact", label: t.navContact, href: `${prefix}#contact` },
  ];

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "bg-surface-low/85 backdrop-blur-xl border-b border-outline-variant/25 shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="flex justify-between items-center px-5 md:px-16 py-4 max-w-[1280px] mx-auto">
        <Link
          href={homeAnchorMode ? "#home" : "/"}
          className="font-[var(--font-display)] text-xl md:text-[26px] font-bold text-primary tracking-tight whitespace-nowrap"
        >
          {state.personalInfo.shortName}
        </Link>

        <div className="hidden lg:flex gap-6 items-center">
          {navItems.map((item) => {
            const isActive = homeAnchorMode && activeId === item.id;
            const isRoute = item.href.startsWith("/courses");
            return isRoute ? (
              <Link
                key={item.id}
                href={item.href}
                className="text-sm font-medium transition-colors duration-200 text-secondary hover:text-primary flex items-center gap-1"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.id}
                href={item.href}
                className={`text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-primary font-bold border-b-2 border-primary pb-1"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <button
            onClick={toggleLanguage}
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-high transition-colors text-on-surface font-bold text-sm"
            aria-label="Toggle language"
            title="Toggle language"
          >
            {t.toggleLangLabel}
          </button>
          <ThemeToggle />
          <a
            href={cvUrl || withBasePath("/cv.pdf")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:flex items-center px-5 py-2 bg-primary text-on-primary text-sm font-semibold rounded-full hover:scale-105 active:scale-95 transition-all whitespace-nowrap"
          >
            {t.downloadCv}
          </a>
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-lg text-on-surface hover:bg-surface-high transition-colors"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined text-2xl">
              {mobileOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-surface-low/95 backdrop-blur-xl border-b border-outline-variant/30 px-5 pb-6 pt-2 space-y-2">
          {navItems.map((item) =>
            item.href.startsWith("/courses") ? (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 px-3 rounded-lg text-sm font-semibold text-secondary hover:bg-surface-highest"
              >
                {item.label} (LMS)
              </Link>
            ) : (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 px-3 rounded-lg text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-highest"
              >
                {item.label}
              </a>
            )
          )}
          <a
            href={cvUrl || withBasePath("/cv.pdf")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="mt-3 flex items-center justify-center gap-2 w-full py-2.5 bg-primary text-on-primary text-sm font-bold rounded-full"
          >
            <span className="material-symbols-outlined text-base">download</span>
            {t.downloadCv}
          </a>
        </div>
      )}
    </nav>
  );
}
