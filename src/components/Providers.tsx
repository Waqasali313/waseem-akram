"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import type { User } from "@supabase/supabase-js";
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
import {
  getSupabaseClient,
  isSupabaseConfigured,
  PORTFOLIO_STATE_ROW_ID,
} from "@/lib/supabase";

const DATA_KEY = "waseem_portfolio_lms_data_v1";
const AUTH_KEY = "waseem_portfolio_is_auth";
const PASS_KEY = "waseem_portfolio_admin_password";
const LANG_KEY = "waseem_portfolio_language";
const PROGRESS_KEY = "waseem_lms_completed_materials";
const DEFAULT_PASSCODE = "admin123";

export type AuthMode = "supabase" | "local";
export type SyncStatus = "idle" | "saving" | "saved" | "error";

function mergeWithSeed(parsed?: Partial<PortfolioState> | null): PortfolioState {
  if (!parsed) return SEED_DATA;
  return {
    ...SEED_DATA,
    ...parsed,
    personalInfo: {
      ...SEED_DATA.personalInfo,
      ...(parsed.personalInfo || {}),
    },
  };
}

interface AdminContextValue {
  state: PortfolioState;
  loading: boolean;
  authMode: AuthMode;
  isAuthenticated: boolean;
  adminEmail: string | null;
  hasCustomPasscode: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  hasCloudRecord: boolean;
  login: (password: string) => boolean;
  loginWithEmail: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  changePassword: (
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  syncStateToCloud: () => Promise<{ ok: boolean; error?: string }>;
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
  const authMode: AuthMode = isSupabaseConfigured ? "supabase" : "local";

  const [state, setState] = useState<PortfolioState>(SEED_DATA);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [adminUserId, setAdminUserId] = useState<string | null>(null);
  const [hasCustomPasscode, setHasCustomPasscode] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [hasCloudRecord, setHasCloudRecord] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [langReady, setLangReady] = useState(false);
  const [completedMaterialIds, setCompletedMaterialIds] = useState<string[]>([]);

  const stateRef = useRef<PortfolioState>(SEED_DATA);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const adminUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    adminUserIdRef.current = adminUserId;
  }, [adminUserId]);

  const checkAdminMembership = useCallback(
    async (user: User | null): Promise<boolean> => {
      const supabase = getSupabaseClient();
      if (!supabase || !user) return false;

      const { data, error } = await supabase
        .from("waseem_admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error || !data) {
        return false;
      }
      return true;
    },
    []
  );

  const pushStateToSupabase = useCallback(
    async (
      nextState: PortfolioState
    ): Promise<{ ok: boolean; error?: string }> => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return { ok: false, error: "Supabase is not configured." };
      }

      setSyncStatus("saving");
      setSyncError(null);

      const { error } = await supabase.from("waseem_portfolio_state").upsert(
        {
          id: PORTFOLIO_STATE_ROW_ID,
          data: nextState,
          updated_at: nextState.updatedAt,
          updated_by: adminUserIdRef.current,
        },
        { onConflict: "id" }
      );

      if (error) {
        setSyncStatus("error");
        setSyncError(error.message || "Failed to save changes to Supabase.");
        return { ok: false, error: error.message };
      }

      setHasCloudRecord(true);
      setSyncStatus("saved");
      setSyncError(null);
      return { ok: true };
    },
    []
  );

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      try {
        const savedLang = localStorage.getItem(LANG_KEY);
        if (savedLang === "en" || savedLang === "ur") {
          setLanguage(savedLang);
        }

        const savedProgress = localStorage.getItem(PROGRESS_KEY);
        if (savedProgress) {
          const arr = JSON.parse(savedProgress);
          if (Array.isArray(arr)) setCompletedMaterialIds(arr);
        }

        const supabase = getSupabaseClient();

        if (!supabase) {
          // Local static preview fallback when Supabase env vars are absent
          setIsAuthenticated(localStorage.getItem(AUTH_KEY) === "true");
          setHasCustomPasscode(Boolean(localStorage.getItem(PASS_KEY)));

          const savedData = localStorage.getItem(DATA_KEY);
          if (savedData) {
            const merged = mergeWithSeed(
              JSON.parse(savedData) as Partial<PortfolioState>
            );
            setState(merged);
            stateRef.current = merged;
            applyPaletteToDocument(merged.currentTheme);
          } else {
            applyPaletteToDocument(SEED_DATA.currentTheme);
          }
          return;
        }

        // Supabase mode: load public portfolio state + verify auth session in parallel
        const [cloudRes, sessionRes] = await Promise.all([
          supabase
            .from("waseem_portfolio_state")
            .select("data, updated_at")
            .eq("id", PORTFOLIO_STATE_ROW_ID)
            .maybeSingle(),
          supabase.auth.getSession(),
        ]);

        if (!active) return;

        if (cloudRes.data?.data) {
          const merged = mergeWithSeed(
            cloudRes.data.data as Partial<PortfolioState>
          );
          setState(merged);
          stateRef.current = merged;
          setHasCloudRecord(true);
          applyPaletteToDocument(merged.currentTheme);
        } else {
          setHasCloudRecord(false);
          applyPaletteToDocument(SEED_DATA.currentTheme);
        }

        const user = sessionRes.data.session?.user ?? null;
        if (user) {
          const authorized = await checkAdminMembership(user);
          if (!active) return;
          setIsAuthenticated(authorized);
          setAdminEmail(authorized ? user.email ?? null : null);
          setAdminUserId(authorized ? user.id : null);
          adminUserIdRef.current = authorized ? user.id : null;
        } else {
          setIsAuthenticated(false);
          setAdminEmail(null);
          setAdminUserId(null);
          adminUserIdRef.current = null;
        }
      } catch (err) {
        console.error("Failed to hydrate portfolio state:", err);
        applyPaletteToDocument(SEED_DATA.currentTheme);
      } finally {
        if (active) {
          setLoading(false);
          setLangReady(true);
        }
      }
    };

    void hydrate();

    const supabase = getSupabaseClient();
    const authSub = supabase?.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      if (!user) {
        setIsAuthenticated(false);
        setAdminEmail(null);
        setAdminUserId(null);
        adminUserIdRef.current = null;
        return;
      }

      // Defer membership query to avoid locking inside onAuthStateChange callback
      setTimeout(() => {
        void checkAdminMembership(user).then((authorized) => {
          if (!active) return;
          setIsAuthenticated(authorized);
          setAdminEmail(authorized ? user.email ?? null : null);
          setAdminUserId(authorized ? user.id : null);
          adminUserIdRef.current = authorized ? user.id : null;
        });
      }, 0);
    });

    return () => {
      active = false;
      authSub?.data.subscription.unsubscribe();
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [checkAdminMembership]);

  useEffect(() => {
    if (!langReady) return;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
    localStorage.setItem(LANG_KEY, language);
  }, [language, langReady]);

  const persist = useCallback(
    (next: PortfolioState, immediate = false) => {
      const stamped = { ...next, updatedAt: new Date().toISOString() };
      setState(stamped);
      stateRef.current = stamped;

      if (authMode === "local") {
        try {
          localStorage.setItem(DATA_KEY, JSON.stringify(stamped));
        } catch (err) {
          console.error("Failed to save state to localStorage:", err);
        }
        return;
      }

      // Cloud mode: debounce rapid keystrokes, or flush immediately for structural actions
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (immediate) {
        void pushStateToSupabase(stamped);
      } else {
        setSyncStatus("saving");
        saveTimerRef.current = setTimeout(() => {
          void pushStateToSupabase(stateRef.current);
        }, 500);
      }
    },
    [authMode, pushStateToSupabase]
  );

  const login = (password: string) => {
    if (authMode === "supabase") {
      return false;
    }
    const expected = localStorage.getItem(PASS_KEY) || DEFAULT_PASSCODE;
    if (password === expected) {
      setIsAuthenticated(true);
      localStorage.setItem(AUTH_KEY, "true");
      return true;
    }
    return false;
  };

  const loginWithEmail = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, error: "Supabase is not configured." };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: error?.message || "Invalid email or password.",
      };
    }

    const authorized = await checkAdminMembership(data.user);
    if (!authorized) {
      await supabase.auth.signOut();
      return {
        ok: false,
        error:
          "Account signed in, but is not authorized as an admin. Add this user's ID to public.waseem_admins in Supabase.",
      };
    }

    setIsAuthenticated(true);
    setAdminEmail(data.user.email ?? null);
    setAdminUserId(data.user.id);
    adminUserIdRef.current = data.user.id;
    return { ok: true };
  };

  const logout = async () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem(AUTH_KEY);
    }
    setIsAuthenticated(false);
    setAdminEmail(null);
    setAdminUserId(null);
    adminUserIdRef.current = null;
    setSyncStatus("idle");
    setSyncError(null);
  };

  const changePassword = async (
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      localStorage.setItem(PASS_KEY, newPassword);
      setHasCustomPasscode(true);
      return { ok: true };
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  };

  const syncStateToCloud = async (): Promise<{ ok: boolean; error?: string }> => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    const stamped = { ...stateRef.current, updatedAt: new Date().toISOString() };
    setState(stamped);
    stateRef.current = stamped;
    return pushStateToSupabase(stamped);
  };

  const updatePersonalInfo = (partial: Partial<PersonalInfo>) => {
    persist({
      ...stateRef.current,
      personalInfo: { ...stateRef.current.personalInfo, ...partial },
    });
  };

  const setTheme = (themeKey: string) => {
    applyPaletteToDocument(themeKey);
    persist({ ...stateRef.current, currentTheme: themeKey }, true);
  };

  const addProject = (project: ResearchProject) =>
    persist(
      {
        ...stateRef.current,
        researchInterests: [project, ...stateRef.current.researchInterests],
      },
      true
    );
  const updateProject = (id: string, project: ResearchProject) =>
    persist(
      {
        ...stateRef.current,
        researchInterests: stateRef.current.researchInterests.map((p) =>
          p.id === id ? project : p
        ),
      },
      true
    );
  const deleteProject = (id: string) =>
    persist(
      {
        ...stateRef.current,
        researchInterests: stateRef.current.researchInterests.filter(
          (p) => p.id !== id
        ),
      },
      true
    );

  const addPublication = (pub: PublicationEntry) =>
    persist(
      {
        ...stateRef.current,
        publications: [pub, ...stateRef.current.publications],
      },
      true
    );
  const updatePublication = (id: string, pub: PublicationEntry) =>
    persist(
      {
        ...stateRef.current,
        publications: stateRef.current.publications.map((p) =>
          p.id === id ? pub : p
        ),
      },
      true
    );
  const deletePublication = (id: string) =>
    persist(
      {
        ...stateRef.current,
        publications: stateRef.current.publications.filter((p) => p.id !== id),
      },
      true
    );

  const addExperience = (exp: ExperienceEntry) =>
    persist(
      { ...stateRef.current, experience: [exp, ...stateRef.current.experience] },
      true
    );
  const updateExperience = (id: string, exp: ExperienceEntry) =>
    persist(
      {
        ...stateRef.current,
        experience: stateRef.current.experience.map((e) =>
          e.id === id ? exp : e
        ),
      },
      true
    );
  const deleteExperience = (id: string) =>
    persist(
      {
        ...stateRef.current,
        experience: stateRef.current.experience.filter((e) => e.id !== id),
      },
      true
    );

  const addEducation = (edu: EducationEntry) =>
    persist(
      { ...stateRef.current, education: [edu, ...stateRef.current.education] },
      true
    );
  const updateEducation = (id: string, edu: EducationEntry) =>
    persist(
      {
        ...stateRef.current,
        education: stateRef.current.education.map((e) =>
          e.id === id ? edu : e
        ),
      },
      true
    );
  const deleteEducation = (id: string) =>
    persist(
      {
        ...stateRef.current,
        education: stateRef.current.education.filter((e) => e.id !== id),
      },
      true
    );

  const updateSkillGroups = (skillGroups: SkillGroup[]) =>
    persist({ ...stateRef.current, skillGroups }, true);

  const updateCoursesTaught = (coursesTaught: string[]) =>
    persist({ ...stateRef.current, coursesTaught }, true);

  const addAward = (award: AwardEntry) =>
    persist(
      { ...stateRef.current, awards: [award, ...stateRef.current.awards] },
      true
    );
  const updateAward = (id: string, award: AwardEntry) =>
    persist(
      {
        ...stateRef.current,
        awards: stateRef.current.awards.map((a) => (a.id === id ? award : a)),
      },
      true
    );
  const deleteAward = (id: string) =>
    persist(
      {
        ...stateRef.current,
        awards: stateRef.current.awards.filter((a) => a.id !== id),
      },
      true
    );

  const addCourse = (course: LmsCourse) =>
    persist(
      { ...stateRef.current, courses: [course, ...stateRef.current.courses] },
      true
    );
  const updateCourse = (id: string, course: LmsCourse) =>
    persist(
      {
        ...stateRef.current,
        courses: stateRef.current.courses.map((c) =>
          c.id === id ? course : c
        ),
      },
      true
    );
  const deleteCourse = (id: string) =>
    persist(
      {
        ...stateRef.current,
        courses: stateRef.current.courses.filter((c) => c.id !== id),
      },
      true
    );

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
    const blob = new Blob([JSON.stringify(stateRef.current, null, 2)], {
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
      const merged = mergeWithSeed(parsed);
      persist(merged, true);
      if (merged.currentTheme) applyPaletteToDocument(merged.currentTheme);
      return true;
    } catch (err) {
      console.error("Invalid backup JSON:", err);
      return false;
    }
  };

  const resetToDefaults = () => {
    if (authMode === "local") {
      localStorage.removeItem(DATA_KEY);
      setState(SEED_DATA);
      stateRef.current = SEED_DATA;
      applyPaletteToDocument(SEED_DATA.currentTheme);
      return;
    }
    applyPaletteToDocument(SEED_DATA.currentTheme);
    persist(SEED_DATA, true);
  };

  const toggleLanguage = () =>
    setLanguage((prev) => (prev === "en" ? "ur" : "en"));

  return (
    <AdminContext.Provider
      value={{
        state,
        loading,
        authMode,
        isAuthenticated,
        adminEmail,
        hasCustomPasscode,
        syncStatus,
        syncError,
        hasCloudRecord,
        login,
        loginWithEmail,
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
