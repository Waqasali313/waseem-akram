import { ThemePalette } from "./types";

export const THEME_PALETTES: Record<string, ThemePalette> = {
  cyberpunk: {
    name: "Cyberpunk Neon",
    primary: "#adc6ff",
    secondary: "#4cd7f6",
    container: "#4d8eff",
  },
  emerald: {
    name: "Emerald Tech",
    primary: "#34d399",
    secondary: "#2dd4bf",
    container: "#059669",
  },
  indigo: {
    name: "Royal Indigo",
    primary: "#a78bfa",
    secondary: "#f472b6",
    container: "#8b5cf6",
  },
  amber: {
    name: "Sunset Amber",
    primary: "#fbbf24",
    secondary: "#fb923c",
    container: "#f59e0b",
  },
  slate: {
    name: "Corporate Slate",
    primary: "#38bdf8",
    secondary: "#818cf8",
    container: "#0ea5e9",
  },
  crimson: {
    name: "Crimson Eclipse",
    primary: "#fb7185",
    secondary: "#f43f5e",
    container: "#e11d48",
  },
  violet: {
    name: "Neon Violet",
    primary: "#c084fc",
    secondary: "#e879f9",
    container: "#a855f7",
  },
  cyan: {
    name: "Quantum Cyan",
    primary: "#22d3ee",
    secondary: "#38bdf8",
    container: "#0891b2",
  },
  teal: {
    name: "Ocean Teal",
    primary: "#2dd4bf",
    secondary: "#34d399",
    container: "#0d9488",
  },
  rose: {
    name: "Rose Gold",
    primary: "#fda4af",
    secondary: "#fbcfe8",
    container: "#f43f5e",
  },
};

export function applyPaletteToDocument(themeKey: string) {
  const palette = THEME_PALETTES[themeKey];
  if (!palette || typeof document === "undefined") return;
  const root = document.documentElement;
  const isLight = root.classList.contains("light");
  if (isLight && themeKey === "cyberpunk") {
    root.style.setProperty("--color-primary", "#005ac2");
    root.style.setProperty("--color-secondary", "#006879");
    root.style.setProperty("--color-primary-container", "#d8e2ff");
    root.style.setProperty("--color-primary-glow", "#005ac233");
    return;
  }
  root.style.setProperty("--color-primary", palette.primary);
  root.style.setProperty("--color-secondary", palette.secondary);
  root.style.setProperty("--color-primary-container", palette.container);
  root.style.setProperty("--color-primary-glow", `${palette.primary}33`);
}
