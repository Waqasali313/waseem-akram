"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  AttachedMaterial,
  AwardEntry,
  EducationEntry,
  ExperienceEntry,
  LmsCourse,
  PersonalInfo,
  PortfolioState,
  PublicationEntry,
  ResearchProject,
  SkillGroup,
} from "@/lib/types";
import { SEED_DATA } from "@/data/seed";
import { applyPaletteToDocument } from "@/lib/themes";
import { Language } from "@/lib/i18n";

const DATA_KEY = "waseem_portfolio_lms_data_v1";
const AUTH_KEY = "waseem_portfolio_is_auth";
const PASS_KEY = "waseem_portfolio_admin_password";
const LANG_KEY = "waseem_portfolio_language";
const PROGRESS_KEY = "waseem_lms_completed_materials";
const DEFAULT_PASSCODE = "admin123";

interface AdminContextValue {
  state: PortfolioState;
  loading: boolean;
  isAuthenticated: boolean;
  hasCustomPasscode: boolean;
  login: (password: string) => boolean;
  logout: () => void;
  changePassword: (newPassword: string) => void;
  updatePersonalInfo: (partial: Partial<PersonalInfo>) => void;
  setTheme: (themeKey: string) => void;
  // Research / Projects
  addProject: (project: ResearchProject) => void;
  updateProject: (id: string, project: ResearchProject) => void;
  deleteProject: (id: string) => void;
  // Publications & Chapters
  addPublication: (pub: PublicationEntry) => void;
  updatePublication: (id: string, pub: PublicationEntry) => void;
  deletePublication: (id: string) => void;
  // Experience
  addExperience: (exp: ExperienceEntry) => void;
  updateExperience: (id: string, exp: ExperienceEntry) => void;
  deleteExperience: (id: string) => void;
  // Education
  addEducation: (edu: EducationEntry) => void;
  updateEducation: (id: string, edu: EducationEntry) => void;
  deleteEducation: (id: string) => void;
  // Skills & Awards
  updateSkillGroups: (groups: SkillGroup[]) => void;
  updateCoursesTaught: (coursesTaught: string[]) => void;
  addAward: (award: AwardEntry) => void;
  updateAward: (id: string, award: AwardEntry) => void;
  deleteAward: (id: string) => void;
  // LMS Courses
  addCourse: (course: LmsCourse) => void;
  updateCourse: (id: string, course: LmsCourse) => void;
  deleteCourse: (id: string) => void;
  // Student progress (local visitor)
  completedMaterialIds: string[];
  toggleMaterialCompleted: (materialId: string) => void;
  // Backup
  exportData: () => void;
  importData: (jsonText: string) => boolean;
  resetToDefaults: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

interface LanguageContextValue {
  language: Language;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function getMaterialCategoryIcon(category: AttachedMaterial["category"]): string {
  const map: Record<AttachedMaterial["category"], string> = {
    slides: "slideshow",
    notes: "description",
    lab: "science",
    assignment: "assignment",
    syllabus: "menu_book",
    dataset: "table_chart",
    video: "play_circle",
    paper: "article",
    certificate: "workspace_premium",
    code: "code",
    link: "link",
    other: "attach_file",
  };
  return map[category] || "attach_file";
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortfolioState>(SEED_DATA);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasCustomPasscode, setHasCustomPasscode] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [langReady, setLangReady] = useState(false);
  const [completedMaterialIds, setCompletedMaterialIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      setIsAuthenticated(localStorage.getItem(AUTH_KEY) === "true");
      setHasCustomPasscode(Boolean(localStorage.getItem(PASS_KEY)));

      const savedData = localStorage.getItem(DATA_KEY);
      if (savedData) {
        const parsed = JSON.parse(savedData) as Partial<PortfolioState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          personalInfo: {
            ...prev.personalInfo,
            ...(parsed.personalInfo || {}),
          },
        }));
        if (parsed.currentTheme) {
          applyPaletteToDocument(parsed.currentTheme);
        }
      } else {
        applyPaletteToDocument(SEED_DATA.currentTheme);
      }

      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === "en" || savedLang === "ur") {
        setLanguage(savedLang);
      }

      const savedProgress = localStorage.getItem(PROGRESS_KEY);
      if (savedProgress) {
        const arr = JSON.parse(savedProgress);
        if (Array.isArray(arr)) setCompletedMaterialIds(arr);
      }
    } catch (err) {
      console.error("Failed to hydrate portfolio state:", err);
    } finally {
      setLoading(false);
      setLangReady(true);
    }
  }, []);

  useEffect(() => {
    if (!langReady) return;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
    localStorage.setItem(LANG_KEY, language);
  }, [language, langReady]);

  const persist = useCallback((next: PortfolioState) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    setState(stamped);
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(stamped));
    } catch (err) {
      console.error("Failed to save state to localStorage:", err);
    }
  }, []);

  const login = (password: string) => {
    const expected = localStorage.getItem(PASS_KEY) || DEFAULT_PASSCODE;
    if (password === expected) {
      setIsAuthenticated(true);
      localStorage.setItem(AUTH_KEY, "true");
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem(AUTH_KEY);
  };

  const changePassword = (newPassword: string) => {
    localStorage.setItem(PASS_KEY, newPassword);
    setHasCustomPasscode(true);
  };

  const updatePersonalInfo = (partial: Partial<PersonalInfo>) => {
    persist({
      ...state,
      personalInfo: { ...state.personalInfo, ...partial },
    });
  };

  const setTheme = (themeKey: string) => {
    applyPaletteToDocument(themeKey);
    persist({ ...state, currentTheme: themeKey });
  };

  const addProject = (project: ResearchProject) =>
    persist({ ...state, researchInterests: [project, ...state.researchInterests] });
  const updateProject = (id: string, project: ResearchProject) =>
    persist({
      ...state,
      researchInterests: state.researchInterests.map((p) => (p.id === id ? project : p)),
    });
  const deleteProject = (id: string) =>
    persist({
      ...state,
      researchInterests: state.researchInterests.filter((p) => p.id !== id),
    });

  const addPublication = (pub: PublicationEntry) =>
    persist({ ...state, publications: [pub, ...state.publications] });
  const updatePublication = (id: string, pub: PublicationEntry) =>
    persist({
      ...state,
      publications: state.publications.map((p) => (p.id === id ? pub : p)),
    });
  const deletePublication = (id: string) =>
    persist({
      ...state,
      publications: state.publications.filter((p) => p.id !== id),
    });

  const addExperience = (exp: ExperienceEntry) =>
    persist({ ...state, experience: [exp, ...state.experience] });
  const updateExperience = (id: string, exp: ExperienceEntry) =>
    persist({
      ...state,
      experience: state.experience.map((e) => (e.id === id ? exp : e)),
    });
  const deleteExperience = (id: string) =>
    persist({
      ...state,
      experience: state.experience.filter((e) => e.id !== id),
    });

  const addEducation = (edu: EducationEntry) =>
    persist({ ...state, education: [edu, ...state.education] });
  const updateEducation = (id: string, edu: EducationEntry) =>
    persist({
      ...state,
      education: state.education.map((e) => (e.id === id ? edu : e)),
    });
  const deleteEducation = (id: string) =>
    persist({
      ...state,
      education: state.education.filter((e) => e.id !== id),
    });

  const updateSkillGroups = (skillGroups: SkillGroup[]) =>
    persist({ ...state, skillGroups });

  const updateCoursesTaught = (coursesTaught: string[]) =>
    persist({ ...state, coursesTaught });

  const addAward = (award: AwardEntry) =>
    persist({ ...state, awards: [award, ...state.awards] });
  const updateAward = (id: string, award: AwardEntry) =>
    persist({
      ...state,
      awards: state.awards.map((a) => (a.id === id ? award : a)),
    });
  const deleteAward = (id: string) =>
    persist({ ...state, awards: state.awards.filter((a) => a.id !== id) });

  const addCourse = (course: LmsCourse) =>
    persist({ ...state, courses: [course, ...state.courses] });
  const updateCourse = (id: string, course: LmsCourse) =>
    persist({
      ...state,
      courses: state.courses.map((c) => (c.id === id ? course : c)),
    });
  const deleteCourse = (id: string) =>
    persist({ ...state, courses: state.courses.filter((c) => c.id !== id) });

  const toggleMaterialCompleted = (materialId: string) => {
    setCompletedMaterialIds((prev) => {
      const next = prev.includes(materialId)
        ? prev.filter((id) => id !== materialId)
        : [...prev, materialId];
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "waseem-akram-portfolio-lms-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<PortfolioState>;
      const merged: PortfolioState = {
        ...SEED_DATA,
        ...parsed,
        personalInfo: {
          ...SEED_DATA.personalInfo,
          ...(parsed.personalInfo || {}),
        },
      };
      persist(merged);
      if (merged.currentTheme) applyPaletteToDocument(merged.currentTheme);
      return true;
    } catch (err) {
      console.error("Invalid backup JSON:", err);
      return false;
    }
  };

  const resetToDefaults = () => {
    localStorage.removeItem(DATA_KEY);
    setState(SEED_DATA);
    applyPaletteToDocument(SEED_DATA.currentTheme);
  };

  const toggleLanguage = () => setLanguage((prev) => (prev === "en" ? "ur" : "en"));

  return (
    <AdminContext.Provider
      value={{
        state,
        loading,
        isAuthenticated,
        hasCustomPasscode,
        login,
        logout,
        changePassword,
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
        updateSkillGroups,
        updateCoursesTaught,
        addAward,
        updateAward,
        deleteAward,
        addCourse,
        updateCourse,
        deleteCourse,
        completedMaterialIds,
        toggleMaterialCompleted,
        exportData,
        importData,
        resetToDefaults,
      }}
    >
      <LanguageContext.Provider value={{ language, toggleLanguage }}>
        {children}
      </LanguageContext.Provider>
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within Providers");
  return ctx;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within Providers");
  return ctx;
}
