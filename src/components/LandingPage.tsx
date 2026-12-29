"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { useAdmin, useLanguage } from "./Providers";
import { uiTranslations } from "@/lib/i18n";
import { AttachmentPills, MaterialPreviewModal } from "./MaterialBadge";
import { AttachedMaterial } from "@/lib/types";

export function LandingPage() {
  const { state } = useAdmin();
  const { language } = useLanguage();
  const t = uiTranslations[language];
  const {
    personalInfo,
    researchInterests,
    education,
    experience,
    publications,
    skillGroups,
    awards,
    courses,
  } = state;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [pubTab, setPubTab] = useState<"journal" | "chapter">("journal");
  const [previewMaterial, setPreviewMaterial] = useState<AttachedMaterial | null>(null);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [formSent, setFormSent] = useState(false);

  const allTags = useMemo(() => {
    const tags = Array.from(
      new Set(researchInterests.flatMap((r) => r.tags || []))
    );
    return ["All", ...tags];
  }, [researchInterests]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return researchInterests.filter((item) => {
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.tags || []).some((tag) => tag.toLowerCase().includes(q));
      const matchesTag =
        selectedTag === "All" || (item.tags || []).includes(selectedTag);
      return matchesQuery && matchesTag;
    });
  }, [researchInterests, searchQuery, selectedTag]);

  const journalPubs = useMemo(
    () => publications.filter((p) => p.type === "journal"),
    [publications]
  );
  const chapterPubs = useMemo(
    () => publications.filter((p) => p.type === "chapter"),
    [publications]
  );
  const displayedPubs = pubTab === "journal" ? journalPubs : chapterPubs;

  const editorialItems = useMemo(
    () => awards.filter((a) => a.category === "editorial"),
    [awards]
  );
  const serviceItems = useMemo(
    () => awards.filter((a) => a.category === "service"),
    [awards]
  );
  const trainingItems = useMemo(
    () => awards.filter((a) => a.category === "training" || a.category === "award"),
    [awards]
  );

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.published),
    [courses]
  );

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      formState.subject || `Inquiry from ${formState.name}`
    );
    const body = encodeURIComponent(
      `Name: ${formState.name}\nEmail: ${formState.email}\n\n${formState.message}`
    );
    window.location.href = `mailto:${personalInfo.email}?subject=${subject}&body=${body}`;
    setFormSent(true);
    setTimeout(() => setFormSent(false), 4000);
  };

  return (
    <div className="min-h-screen bg-background text-on-background">
      <Navbar homeAnchorMode />

      <main>
        {/* 1. HERO */}
        <section
          id="home"
          className="relative min-h-screen flex items-center pt-20 overflow-hidden"
        >
          <div className="absolute inset-0 z-0">
            <div className="w-full h-full bg-gradient-to-br from-surface via-surface-low to-surface-lowest opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
          </div>
          <div className="absolute inset-0 z-0 opacity-[0.04]">
            <div
              className="w-full h-full"
              style={{
                backgroundImage:
                  "linear-gradient(var(--color-outline-variant) 1px, transparent 1px), linear-gradient(90deg, var(--color-outline-variant) 1px, transparent 1px)",
                backgroundSize: "60px 60px",
              }}
            />
          </div>
          <div className="absolute top-1/4 start-1/4 w-[400px] h-[400px] rounded-full bg-primary/10 blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 end-1/4 w-[300px] h-[300px] rounded-full bg-secondary/10 blur-[100px] animate-pulse" />

          <div className="relative z-10 px-5 md:px-16 max-w-[1280px] mx-auto w-full flex flex-col items-center justify-center text-center">
            <div className="max-w-4xl flex flex-col items-center">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-block px-4 py-1.5 rounded-full border border-secondary/30 text-secondary text-sm font-medium mb-6 bg-secondary/5">
                  {personalInfo.heroBadge}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.1 }}
                className="font-[var(--font-display)] text-[32px] md:text-[56px] font-bold text-on-surface mb-6 leading-tight tracking-tight mx-auto max-w-[880px]"
              >
                {personalInfo.heroHeadlinePrefix} <br />
                <span className="text-primary text-glow">
                  {personalInfo.heroHighlight}
                </span>{" "}
                {personalInfo.heroHeadlineSuffix}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.2 }}
                className="text-base md:text-xl text-on-surface-variant mb-10 max-w-3xl leading-relaxed mx-auto"
              >
                {personalInfo.subtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-col sm:flex-row justify-center gap-4 w-full sm:w-auto"
              >
                <a
                  href="#research"
                  className="px-8 py-4 bg-primary text-on-primary text-sm font-bold tracking-wide rounded-lg flex items-center justify-center gap-2 hover:bg-primary-container hover:shadow-lg transition-all duration-300"
                >
                  {t.exploreResearch}
                  <span className="material-symbols-outlined text-lg">
                    arrow_forward
                  </span>
                </a>
                <Link
                  href="/courses"
                  className="px-8 py-4 border border-secondary/40 bg-secondary/5 text-secondary text-sm font-bold tracking-wide rounded-lg flex items-center justify-center gap-2 hover:bg-secondary/15 transition-all duration-300"
                >
                  <span className="material-symbols-outlined text-lg">
                    school
                  </span>
                  {t.viewCourses}
                </Link>
                <a
                  href="#contact"
                  className="px-8 py-4 border border-outline-variant text-on-surface text-sm font-bold tracking-wide rounded-lg flex items-center justify-center gap-2 hover:bg-surface-highest hover:border-primary/50 transition-all duration-300"
                >
                  {t.letsConnect}
                </a>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="flex flex-wrap justify-center gap-8 md:gap-14 mt-16 pt-8 border-t border-outline-variant/30 w-full max-w-2xl"
              >
                {personalInfo.stats.map((st, idx) => (
                  <div key={idx}>
                    <div
                      className={`text-2xl md:text-3xl font-bold font-[var(--font-display)] ${
                        st.color === "primary"
                          ? "text-primary"
                          : st.color === "secondary"
                          ? "text-secondary"
                          : "text-tertiary"
                      }`}
                    >
                      {st.value}
                    </div>
                    <div className="text-xs text-on-surface-variant mt-1">
                      {st.label}
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>

          <div className="absolute bottom-10 end-10 hidden lg:block opacity-10 pointer-events-none">
            <span className="material-symbols-outlined text-[200px] text-primary">
              precision_manufacturing
            </span>
          </div>
        </section>

        {/* 2. ABOUT */}
        <section id="about" className="py-20 bg-surface-lowest">
          <div className="px-5 md:px-16 max-w-[1280px] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.6 }}
                className="md:col-span-5 relative group"
              >
                <div className="absolute -inset-4 bg-primary/15 rounded-xl blur-2xl group-hover:bg-primary/25 transition-all duration-700" />
                <div className="relative rounded-xl overflow-hidden border border-outline-variant/30 aspect-square bg-surface-container flex items-center justify-center">
                  {personalInfo.profileImage ? (
                    <img
                      src={personalInfo.profileImage}
                      alt={`Portrait of ${personalInfo.name}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center p-8 gap-4">
                      <div className="w-28 h-28 rounded-full bg-primary/15 border-2 border-primary/50 flex items-center justify-center">
                        <span className="font-[var(--font-display)] text-4xl font-bold text-primary">
                          {personalInfo.initials}
                        </span>
                      </div>
                      <div>
                        <p className="font-[var(--font-display)] font-bold text-lg text-on-surface">
                          {personalInfo.name}
                        </p>
                        <p className="text-xs text-on-surface-variant mt-1">
                          {personalInfo.institution}
                        </p>
                        <p className="text-[11px] text-outline mt-2">
                          Portrait can be uploaded in Admin Control Center
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.6 }}
                className="md:col-span-7"
              >
                <h2 className="font-[var(--font-display)] text-[32px] font-semibold text-primary mb-6">
                  {t.expertiseTitle}
                </h2>
                <p className="text-lg text-justify text-on-surface mb-6 leading-relaxed">
                  {personalInfo.bio}
                </p>
                <p className="text-base text-justify text-on-surface-variant mb-8 leading-relaxed">
                  {personalInfo.vision}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {personalInfo.highlights.map((h, i) => (
                    <div key={i} className="glass-card p-4 rounded-lg">
                      <h4 className="text-secondary font-bold mb-1">{h.title}</h4>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        {h.description}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 3. RESEARCH INTERESTS BENTO GRID */}
        <section id="research" className="py-20">
          <div className="px-5 md:px-16 max-w-[1280px] mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              className="text-center mb-16"
            >
              <h2 className="font-[var(--font-display)] text-[32px] font-semibold text-on-surface mb-4">
                {t.researchTitle}
              </h2>
              <div className="w-20 h-1 bg-primary mx-auto rounded-full" />
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {researchInterests.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                  className={`glass-card p-8 rounded-xl flex hover:border-primary/50 transition-all duration-300 group relative overflow-hidden ${
                    item.large
                      ? "md:col-span-2 flex-col md:flex-row gap-8"
                      : "flex-col"
                  }`}
                >
                  <div className={item.large ? "flex-1" : ""}>
                    <span
                      className={`material-symbols-outlined text-4xl mb-6 inline-block group-hover:scale-110 transition-transform ${
                        item.color === "primary"
                          ? "text-primary"
                          : "text-secondary"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <h3 className="font-[var(--font-display)] text-2xl font-semibold text-on-surface mb-3">
                      {item.title}
                    </h3>
                    <p className="text-on-surface-variant mb-6 text-justify text-sm md:text-base leading-relaxed">
                      {item.description}
                    </p>
                    {item.features && item.features.length > 0 && (
                      <ul className="space-y-2 text-sm text-on-surface-variant mb-4">
                        {item.features.map((feat, fi) => (
                          <li key={fi} className="flex items-start gap-2">
                            <span className="material-symbols-outlined text-secondary text-sm mt-0.5">
                              check_circle
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-auto flex flex-wrap gap-2 items-center">
                      {item.badge && (
                        <span className="text-primary font-bold text-xs me-2">
                          {item.badge}
                        </span>
                      )}
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-surface-highest px-3 py-1 rounded text-xs font-semibold text-on-surface-variant"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  {item.large && (
                    <div className="w-full md:w-1/3 bg-surface-highest/30 rounded-lg flex items-center justify-center min-h-[140px] relative overflow-hidden group-hover:bg-primary/5 transition-colors duration-500">
                      <span className="material-symbols-outlined text-[96px] text-primary/80 group-hover:scale-110 transition-transform duration-500">
                        memory
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. SEARCHABLE PROJECTS SHOWCASE */}
        <section id="projects" className="py-20 bg-surface-low/30">
          <div className="px-5 md:px-16 max-w-[1280px] mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              className="text-center mb-12"
            >
              <span className="inline-block px-4 py-1.5 rounded-full border border-secondary/30 text-secondary text-sm font-medium mb-4 bg-secondary/5">
                {t.projectsBadge}
              </span>
              <h2 className="font-[var(--font-display)] text-[32px] md:text-4xl font-bold text-on-surface mb-4">
                {t.projectsTitle}
              </h2>
              <div className="w-20 h-1 bg-primary mx-auto rounded-full" />
            </motion.div>

            <div className="mb-12 flex flex-col md:flex-row justify-center items-center gap-4 max-w-4xl mx-auto">
              <div className="relative w-full md:w-80 shrink-0">
                <span className="material-symbols-outlined absolute start-3 top-2.5 text-outline">
                  search
                </span>
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full ps-10 pe-4 py-2.5 bg-surface-highest/50 border border-outline-variant/30 rounded-xl text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {allTags.map((tag) => (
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
              {filteredProjects.map((item) => (
                <div
                  key={item.id}
                  className="glass-card p-6 rounded-2xl border border-outline-variant/30 flex flex-col justify-between hover:border-primary/50 transition-all duration-300 group"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span className="material-symbols-outlined text-3xl text-primary group-hover:scale-110 transition-transform">
                        {item.icon}
                      </span>
                      {item.badge && (
                        <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-[11px] font-bold">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="font-[var(--font-display)] text-xl font-bold text-on-surface mb-2">
                      {item.title}
                    </h3>
                    <p className="text-on-surface-variant text-sm mb-4 leading-relaxed">
                      {item.description}
                    </p>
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

            <div className="text-center mt-10">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 px-6 py-3 border border-primary/40 text-primary hover:bg-primary hover:text-on-primary rounded-lg text-sm font-bold transition-all"
              >
                {t.viewAllProjects}
                <span className="material-symbols-outlined text-base">
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* 5. DUAL TIMELINE: EDUCATION & EXPERIENCE */}
        <section id="experience" className="py-20 bg-surface-low">
          <div className="px-5 md:px-16 max-w-[1280px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div>
                <h2 className="font-[var(--font-display)] text-[28px] md:text-[32px] font-semibold text-on-surface mb-10 flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-3xl">
                    school
                  </span>
                  {t.educationTitle}
                </h2>
                <div className="space-y-12 relative timeline-track ps-10 ms-4">
                  {education.map((edu, idx) => (
                    <motion.div
                      key={edu.id}
                      initial={{ opacity: 0, x: -24 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.45, delay: idx * 0.05 }}
                      className="relative group"
                    >
                      <div className="absolute -start-[56px] top-0 w-8 h-8 rounded-full bg-surface-highest border-2 border-primary flex items-center justify-center text-xs font-bold text-on-surface group-hover:bg-primary group-hover:text-on-primary transition-all">
                        {String(idx + 1).padStart(2, "0")}
                      </div>
                      <span className="text-secondary text-xs font-bold tracking-wider uppercase mb-2 block">
                        {edu.period}
                      </span>
                      <h3 className="font-[var(--font-display)] text-xl md:text-2xl font-bold text-on-surface mb-1.5">
                        {edu.degree}
                      </h3>
                      <p className="text-on-surface-variant font-medium mb-1">
                        {edu.institution}
                      </p>
                      <p className="text-xs text-outline flex items-center gap-1 mb-4">
                        <span className="material-symbols-outlined text-[15px]">
                          location_on
                        </span>
                        {edu.location}
                      </p>
                      <div className="bg-surface-highest/50 border border-outline-variant/20 rounded-lg p-4">
                        {edu.grade && (
                          <span className="inline-block px-3 py-1 bg-surface-highest rounded text-xs font-bold text-on-surface mb-3 border border-outline-variant/30">
                            {edu.grade}
                          </span>
                        )}
                        {edu.details && (
                          <p className="text-sm text-on-surface-variant leading-relaxed">
                            <span className="font-semibold text-primary me-1">
                              {edu.degree.toLowerCase().includes("bs")
                                ? t.fypLabel
                                : t.thesisLabel}
                            </span>
                            {edu.details}
                          </p>
                        )}
                        {edu.researchAreas && edu.researchAreas.length > 0 && (
                          <ul className="mt-3 space-y-1 text-xs text-on-surface-variant list-disc list-inside">
                            {edu.researchAreas.map((ra, i) => (
                              <li key={i}>{ra}</li>
                            ))}
                          </ul>
                        )}
                        <AttachmentPills
                          attachments={edu.attachments}
                          onPreview={setPreviewMaterial}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-[var(--font-display)] text-[28px] md:text-[32px] font-semibold text-on-surface mb-10 flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-3xl">
                    work
                  </span>
                  {t.experienceTitle}
                </h2>
                <div className="space-y-12 relative timeline-track ps-10 ms-4">
                  {experience.map((exp, idx) => (
                    <motion.div
                      key={exp.id}
                      initial={{ opacity: 0, x: -24 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.45, delay: idx * 0.05 }}
                      className="relative group"
                    >
                      <div className="absolute -start-[56px] top-0 w-8 h-8 rounded-full bg-surface-highest border-2 border-secondary flex items-center justify-center text-xs font-bold text-on-surface group-hover:bg-secondary group-hover:text-on-secondary transition-all">
                        {String(idx + 1).padStart(2, "0")}
                      </div>
                      <span className="text-secondary text-xs font-bold tracking-wider uppercase mb-2 block">
                        {exp.period}
                      </span>
                      <h3 className="font-[var(--font-display)] text-xl md:text-2xl font-bold text-on-surface mb-1.5">
                        {exp.role}
                      </h3>
                      <p className="text-on-surface-variant font-medium mb-1 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[17px]">
                          business
                        </span>
                        {exp.company}
                      </p>
                      {exp.department && (
                        <p className="text-xs text-outline mb-3">
                          {exp.department}
                        </p>
                      )}
                      <div className="bg-surface-highest/50 border border-outline-variant/20 rounded-lg p-4">
                        <p className="text-sm text-on-surface-variant leading-relaxed">
                          {exp.description}
                        </p>
                        <AttachmentPills
                          attachments={exp.attachments}
                          onPreview={setPreviewMaterial}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. PUBLICATIONS & BOOK CHAPTERS */}
        <section id="publications" className="py-20">
          <div className="px-5 md:px-16 max-w-[1280px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <h2 className="font-[var(--font-display)] text-[32px] font-semibold text-on-surface">
                  {t.publicationsTitle}
                </h2>
                <p className="text-sm text-on-surface-variant mt-1">
                  {journalPubs.length} journal articles &amp; {chapterPubs.length}{" "}
                  book chapters
                </p>
              </div>
              <div className="inline-flex bg-surface-highest/50 p-1 rounded-xl border border-outline-variant/30 self-start">
                <button
                  onClick={() => setPubTab("journal")}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    pubTab === "journal"
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {t.journalTab} ({journalPubs.length})
                </button>
                <button
                  onClick={() => setPubTab("chapter")}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    pubTab === "chapter"
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {t.chapterTab} ({chapterPubs.length})
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {displayedPubs.map((pub) => (
                <div
                  key={pub.id}
                  className="glass-card p-6 rounded-lg hover:bg-surface-highest/40 transition-colors border-s-4 border-s-primary group"
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="text-secondary text-xs font-semibold">
                          {pub.publisher}
                        </span>
                        {pub.impactFactor && (
                          <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[11px] font-bold">
                            IF: {pub.impactFactor}
                          </span>
                        )}
                        {pub.status && (
                          <span className="px-2 py-0.5 rounded bg-secondary/10 text-secondary text-[11px] font-bold">
                            {pub.status}
                          </span>
                        )}
                        {pub.issn && (
                          <span className="text-[11px] text-outline">
                            ISSN: {pub.issn}
                          </span>
                        )}
                      </div>
                      <h4 className="font-[var(--font-display)] text-base md:text-lg font-semibold text-on-surface mb-1.5">
                        {pub.title}
                      </h4>
                      <p className="text-on-surface-variant text-sm mb-1 italic">
                        {pub.authors}
                      </p>
                      <p className="text-outline text-xs">{pub.venue}</p>
                      <AttachmentPills
                        attachments={pub.attachments}
                        onPreview={setPreviewMaterial}
                      />
                    </div>
                    {pub.link && (
                      <a
                        href={pub.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 border border-primary/30 text-primary hover:bg-primary hover:text-on-primary rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 shrink-0"
                      >
                        {t.viewPublication}
                        <span className="material-symbols-outlined text-[16px]">
                          open_in_new
                        </span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. SKILLS, COURSES (LMS) & SERVICE / TRAINING */}
        <section id="skills" className="py-20 bg-surface-lowest">
          <div className="px-5 md:px-16 max-w-[1280px] mx-auto">
            <h2 className="font-[var(--font-display)] text-[32px] font-semibold text-on-surface mb-12 text-center">
              {t.skillsTitle}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
              {skillGroups.map((group) => (
                <div key={group.id} className="glass-card p-6 rounded-xl">
                  <div className="flex items-center gap-3 mb-5">
                    <span className="material-symbols-outlined text-primary">
                      {group.icon}
                    </span>
                    <h3 className="font-[var(--font-display)] text-lg font-semibold text-on-surface">
                      {group.title}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1.5 bg-surface-highest rounded-full text-xs font-semibold text-on-surface-variant hover:bg-primary/20 hover:text-primary transition-colors cursor-default"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Courses / LMS Bridge */}
            <div className="glass-card p-8 rounded-2xl mb-14 border border-secondary/30">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-secondary text-3xl mt-0.5">
                    cast_for_education
                  </span>
                  <div>
                    <h3 className="font-[var(--font-display)] text-xl md:text-2xl font-semibold text-on-surface">
                      {t.coursesTitle}
                    </h3>
                    <p className="text-xs md:text-sm text-on-surface-variant mt-1 max-w-2xl">
                      {t.coursesSubtitle}
                    </p>
                  </div>
                </div>
                <Link
                  href="/courses"
                  className="px-5 py-2.5 bg-secondary text-on-secondary rounded-lg text-xs font-bold hover:opacity-90 transition-opacity flex items-center gap-1.5 self-start whitespace-nowrap"
                >
                  {t.openLms}
                  <span className="material-symbols-outlined text-sm">
                    arrow_forward
                  </span>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {publishedCourses.map((course) => {
                  const matCount = course.modules.reduce(
                    (sum, m) => sum + m.materials.length,
                    0
                  );
                  return (
                    <Link
                      key={course.id}
                      href={`/courses/detail?slug=${encodeURIComponent(course.slug)}`}
                      className="p-4 rounded-xl bg-surface-highest/40 border border-outline-variant/30 hover:border-secondary hover:bg-secondary/5 transition-all group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold text-secondary">
                          {course.code}
                        </span>
                        <span className="material-symbols-outlined text-base text-outline group-hover:text-secondary transition-colors">
                          {course.icon}
                        </span>
                      </div>
                      <h4 className="font-semibold text-sm text-on-surface mb-1 group-hover:text-secondary transition-colors">
                        {course.title}
                      </h4>
                      <p className="text-[11px] text-on-surface-variant">
                        {course.modules.length} module(s) · {matCount} material(s)
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Editorial, Service & Training */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="glass-card p-6 rounded-xl">
                <div className="flex items-center gap-2.5 mb-5">
                  <span className="material-symbols-outlined text-primary">
                    rate_review
                  </span>
                  <h3 className="font-[var(--font-display)] text-lg font-semibold text-on-surface">
                    {t.editorialTitle}
                  </h3>
                </div>
                <div className="space-y-3">
                  {editorialItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg bg-surface-highest/30 border border-outline-variant/20"
                    >
                      <p className="text-sm text-on-surface font-medium leading-snug">
                        {item.title}
                      </p>
                      <AttachmentPills
                        attachments={item.attachments}
                        onPreview={setPreviewMaterial}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card p-6 rounded-xl">
                <div className="flex items-center gap-2.5 mb-5">
                  <span className="material-symbols-outlined text-secondary">
                    account_balance
                  </span>
                  <h3 className="font-[var(--font-display)] text-lg font-semibold text-on-surface">
                    {t.serviceTitle}
                  </h3>
                </div>
                <div className="space-y-2.5">
                  {serviceItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-2.5 p-2.5 rounded-lg bg-surface-highest/30"
                    >
                      <span className="material-symbols-outlined text-secondary text-base mt-0.5">
                        verified
                      </span>
                      <div>
                        <p className="text-sm text-on-surface font-medium">
                          {item.title}
                        </p>
                        <AttachmentPills
                          attachments={item.attachments}
                          onPreview={setPreviewMaterial}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card p-6 rounded-xl">
                <div className="flex items-center gap-2.5 mb-5">
                  <span className="material-symbols-outlined text-primary">
                    military_tech
                  </span>
                  <h3 className="font-[var(--font-display)] text-lg font-semibold text-on-surface">
                    {t.trainingTitle}
                  </h3>
                </div>
                <div className="space-y-3">
                  {trainingItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg bg-surface-highest/30 border border-outline-variant/20"
                    >
                      <p className="text-sm text-on-surface font-medium leading-snug">
                        {item.title}
                      </p>
                      {(item.issuer || item.date) && (
                        <p className="text-[11px] text-outline mt-1">
                          {[item.issuer, item.date].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      <AttachmentPills
                        attachments={item.attachments}
                        onPreview={setPreviewMaterial}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. CONTACT */}
        <section id="contact" className="py-20 relative overflow-hidden">
          <div className="absolute top-0 end-0 w-1/3 h-full bg-primary/5 blur-[120px] -z-10" />
          <div className="px-5 md:px-16 max-w-[1280px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
              <div>
                <h2 className="font-[var(--font-display)] text-[32px] font-semibold text-on-surface mb-6">
                  {t.contactTitle}
                </h2>
                <p className="text-base md:text-lg text-on-surface-variant mb-8 leading-relaxed">
                  {t.contactDesc}
                </p>

                <div className="space-y-4">
                  <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-highest/30 border border-outline-variant/20 hover:border-primary/30 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-primary">
                        mail
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-on-surface font-bold text-sm mb-0.5">
                        {t.emailLabel}
                      </h4>
                      <a
                        href={`mailto:${personalInfo.email}`}
                        className="text-on-surface-variant hover:text-primary transition-colors text-sm block break-all"
                        dir="ltr"
                      >
                        {personalInfo.email}
                      </a>
                      {personalInfo.secondaryEmail && (
                        <a
                          href={`mailto:${personalInfo.secondaryEmail}`}
                          className="text-outline hover:text-primary transition-colors text-xs block mt-0.5 break-all"
                          dir="ltr"
                        >
                          {personalInfo.secondaryEmail}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-highest/30 border border-outline-variant/20 hover:border-primary/30 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-primary">
                        call
                      </span>
                    </div>
                    <div>
                      <h4 className="text-on-surface font-bold text-sm mb-0.5">
                        {t.phoneLabel}
                      </h4>
                      <a
                        href={`tel:${personalInfo.phone.replace(/[^+\d]/g, "")}`}
                        className="text-on-surface-variant hover:text-primary text-sm"
                        dir="ltr"
                      >
                        {personalInfo.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-highest/30 border border-outline-variant/20 hover:border-primary/30 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-primary">
                        location_on
                      </span>
                    </div>
                    <div>
                      <h4 className="text-on-surface font-bold text-sm mb-0.5">
                        {t.locationLabel}
                      </h4>
                      <p className="text-on-surface-variant text-sm leading-relaxed">
                        {personalInfo.address}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card p-8 rounded-xl border border-outline-variant/30">
                <form onSubmit={handleContactSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label
                        className="text-sm font-medium text-on-surface block"
                        htmlFor="name"
                      >
                        {t.formName}
                      </label>
                      <input
                        id="name"
                        type="text"
                        required
                        placeholder="Your name"
                        value={formState.name}
                        onChange={(e) =>
                          setFormState({ ...formState, name: e.target.value })
                        }
                        className="w-full bg-surface-container border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary rounded-lg p-3 text-sm text-on-surface placeholder:text-outline/60 outline-none transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label
                        className="text-sm font-medium text-on-surface block"
                        htmlFor="email"
                      >
                        {t.formEmail}
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={formState.email}
                        onChange={(e) =>
                          setFormState({ ...formState, email: e.target.value })
                        }
                        className="w-full bg-surface-container border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary rounded-lg p-3 text-sm text-on-surface placeholder:text-outline/60 outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label
                      className="text-sm font-medium text-on-surface block"
                      htmlFor="subject"
                    >
                      {t.formSubject}
                    </label>
                    <input
                      id="subject"
                      type="text"
                      required
                      placeholder="Research Collaboration / Course Inquiry"
                      value={formState.subject}
                      onChange={(e) =>
                        setFormState({ ...formState, subject: e.target.value })
                      }
                      className="w-full bg-surface-container border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary rounded-lg p-3 text-sm text-on-surface placeholder:text-outline/60 outline-none transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      className="text-sm font-medium text-on-surface block"
                      htmlFor="message"
                    >
                      {t.formMessage}
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      required
                      placeholder="Write your message..."
                      value={formState.message}
                      onChange={(e) =>
                        setFormState({ ...formState, message: e.target.value })
                      }
                      className="w-full bg-surface-container border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary rounded-lg p-3 text-sm text-on-surface placeholder:text-outline/60 outline-none transition-colors resize-none"
                    />
                  </div>
                  {formSent && (
                    <div className="p-3 rounded-lg bg-secondary/10 border border-secondary/30 text-secondary text-xs font-semibold">
                      {t.formSent}
                    </div>
                  )}
                  <button
                    type="submit"
                    className="w-full py-4 font-bold rounded-lg flex items-center justify-center gap-2 transition-all bg-primary text-on-primary hover:bg-primary-container hover:shadow-lg text-sm"
                  >
                    {t.formSubmit}
                    <span className="material-symbols-outlined text-lg">send</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <MaterialPreviewModal
        material={previewMaterial}
        onClose={() => setPreviewMaterial(null)}
      />
    </div>
  );
}
