"use client";

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";

type Theme = "dark" | "light";
const THEME_KEY = "toolbox123:theme";

/** Accent themes named after Cambodian places; layered on top of dark/light. */
export type Accent = "royal" | "classic" | "angkor" | "tonlesap" | "mekong" | "kohrong" | "preahvihear" | "bokor" | "kampot" | "battambang" | "sihanoukville";
export const ACCENTS: { id: Accent; label: string; km: string; swatch: string }[] = [
  { id: "royal", label: "Royal blue", km: "ខៀវ", swatch: "#2140d4" },
  { id: "classic", label: "Classic gold", km: "បែបដើម (មាស)", swatch: "#c9a24b" },
  { id: "angkor", label: "Angkor", km: "អង្គរ", swatch: "#d4a94e" },
  { id: "tonlesap", label: "Tonlé Sap", km: "ទន្លេសាប", swatch: "#46b5cf" },
  { id: "mekong", label: "Mekong", km: "ទន្លេមេគង្គ", swatch: "#52b788" },
  { id: "kohrong", label: "Koh Rong", km: "កោះរ៉ុង", swatch: "#2ec4b6" },
  { id: "preahvihear", label: "Preah Vihear", km: "ព្រះវិហារ", swatch: "#9d8cd8" },
  { id: "bokor", label: "Bokor", km: "បូកគោ", swatch: "#93a8bd" },
  { id: "kampot", label: "Kampot", km: "កំពត", swatch: "#d99a4e" },
  { id: "battambang", label: "Battambang", km: "បាត់ដំបង", swatch: "#cf7a54" },
  { id: "sihanoukville", label: "Sihanoukville", km: "ព្រះសីហនុ", swatch: "#58a6e8" },
];

const ACCENT_KEY = "toolbox123:accent";
/** The default for anyone who has not picked an accent: royal blue on a neutral ground. */
export const DEFAULT_ACCENT: Accent = "royal";
// The retired homepage skins (Classic / Aurora / Focus) stored their choice here; it is cleared once.
const LEGACY_HOME_DESIGN_KEY = "toolbox123:home-design";

function readAccent(): Accent {
  const stored = window.localStorage.getItem(ACCENT_KEY);
  return ACCENTS.some((a) => a.id === stored) ? (stored as Accent) : DEFAULT_ACCENT;
}

function isEditableTarget(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || Boolean(target.closest("input, textarea, select, [contenteditable='true']")));
}

const ThemeContext = createContext<{ theme: Theme; toggle: () => void; setTheme: (t: Theme) => void; accent: Accent; setAccent: (a: Accent) => void }>({
  theme: "dark",
  toggle: () => {},
  setTheme: () => {},
  accent: DEFAULT_ACCENT,
  setAccent: () => {},
});

function applyAccent(accent: Accent) {
  if (accent === "classic") document.documentElement.removeAttribute("data-accent");
  else document.documentElement.setAttribute("data-accent", accent);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  const [accent, setAccentState] = useState<Accent>(DEFAULT_ACCENT);

  useEffect(() => {
    const stored = window.localStorage.getItem(THEME_KEY) as Theme | null;
    // First visit: light (the Sandstone default); the toggle remembers any later choice.
    const preferred: Theme = stored ?? "light";
    // Intentional one-time hydration read after mount (SSR-safe).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(preferred);
    document.documentElement.setAttribute("data-theme", preferred);
    document.documentElement.style.colorScheme = preferred;
    const storedAccent = readAccent();
    setAccentState(storedAccent);
    applyAccent(storedAccent);
    try {
      window.localStorage.removeItem(LEGACY_HOME_DESIGN_KEY);
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    document.documentElement.setAttribute("data-theme", t);
    document.documentElement.style.colorScheme = t;
    try {
      window.localStorage.setItem(THEME_KEY, t);
    } catch {
      // ignore
    }
  }, []);

  const setAccent = useCallback((a: Accent) => {
    setAccentState(a);
    applyAccent(a);
    try {
      window.localStorage.setItem(ACCENT_KEY, a);
    } catch {
      // ignore
    }
  }, []);

  const toggle = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || isEditableTarget(event.target)) return;
      if (event.key.toLowerCase() !== "t") return;
      event.preventDefault();
      toggle();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  return <ThemeContext.Provider value={{ theme, toggle, setTheme, accent, setAccent }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

/** Inline script injected before hydration so the correct theme applies with no flash of wrong theme. */
export const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('${THEME_KEY}');
    var theme = stored || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    var accent = localStorage.getItem('${ACCENT_KEY}') || '${DEFAULT_ACCENT}';
    if (accent !== 'classic') document.documentElement.setAttribute('data-accent', accent);
  } catch (e) {}
})();
`;
