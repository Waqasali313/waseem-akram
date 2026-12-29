"use client";

import React, { useEffect, useRef, useState } from "react";
import { useAdmin } from "./Providers";
import { applyPaletteToDocument } from "@/lib/themes";

type ThemeMode = "light" | "dark" | "system";

export function ThemeToggle() {
  const { state } = useAdmin();
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = (localStorage.getItem("theme") as ThemeMode) || "system";
    setTheme(saved);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const choose = (next: ThemeMode) => {
    setTheme(next);
    localStorage.setItem("theme", next);
    const resolved =
      next === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : next;
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(resolved);
    applyPaletteToDocument(state.currentTheme);
    setOpen(false);
  };

  const icon =
    theme === "light"
      ? "light_mode"
      : theme === "dark"
      ? "dark_mode"
      : "desktop_windows";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-high transition-all"
        aria-label="Toggle theme"
        title={`Theme: ${theme}`}
      >
        <span className="material-symbols-outlined text-xl">{icon}</span>
      </button>
      {open && (
        <div className="absolute end-0 mt-2 w-36 rounded-xl bg-surface-container border border-outline-variant/40 shadow-xl py-1.5 z-50">
          {(["light", "dark", "system"] as ThemeMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => choose(mode)}
              className={`w-full px-3 py-2 text-xs font-medium flex items-center justify-between hover:bg-surface-highest transition-colors capitalize ${
                theme === mode ? "text-primary font-bold" : "text-on-surface-variant"
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base">
                  {mode === "light"
                    ? "light_mode"
                    : mode === "dark"
                    ? "dark_mode"
                    : "desktop_windows"}
                </span>
                {mode}
              </span>
              {theme === mode && (
                <span className="material-symbols-outlined text-sm text-primary">
                  check
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
