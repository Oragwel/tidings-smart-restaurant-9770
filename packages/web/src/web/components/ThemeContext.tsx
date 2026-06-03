import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export interface ThemeConfig {
  accent: string;
  accentLight: string;
  accentDim: string;
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  muted: string;
  mode: "dark" | "light";
}

export const PRESETS: { name: string; emoji: string; theme: ThemeConfig }[] = [
  {
    name: "Gold Night",
    emoji: "🌙",
    theme: {
      accent: "#C9A84C", accentLight: "#e6c96e", accentDim: "#8a6f2e",
      bg: "#060d1a", surface: "#0a1628", surface2: "#0f1f3d", border: "#1a2f52",
      text: "#f0ead8", muted: "#8899aa", mode: "dark",
    },
  },
  {
    name: "Emerald",
    emoji: "💎",
    theme: {
      accent: "#10b981", accentLight: "#34d399", accentDim: "#065f46",
      bg: "#060d0a", surface: "#0a1a12", surface2: "#0f2d1e", border: "#1a4030",
      text: "#ecfdf5", muted: "#6b8c7a", mode: "dark",
    },
  },
  {
    name: "Royal Blue",
    emoji: "👑",
    theme: {
      accent: "#6366f1", accentLight: "#818cf8", accentDim: "#3730a3",
      bg: "#06060f", surface: "#0e0e2c", surface2: "#14143d", border: "#1e1e4a",
      text: "#eef2ff", muted: "#7c7caa", mode: "dark",
    },
  },
  {
    name: "Rose",
    emoji: "🌹",
    theme: {
      accent: "#f43f5e", accentLight: "#fb7185", accentDim: "#9f1239",
      bg: "#0d0608", surface: "#1a0a0e", surface2: "#2a1018", border: "#3d1520",
      text: "#fff1f2", muted: "#9e7a83", mode: "dark",
    },
  },
  {
    name: "Amber Light",
    emoji: "☀️",
    theme: {
      accent: "#d97706", accentLight: "#f59e0b", accentDim: "#92400e",
      bg: "#fefce8", surface: "#fffbeb", surface2: "#fef3c7", border: "#fde68a",
      text: "#1c1408", muted: "#78716c", mode: "light",
    },
  },
  {
    name: "Clean Light",
    emoji: "🤍",
    theme: {
      accent: "#3b82f6", accentLight: "#60a5fa", accentDim: "#1d4ed8",
      bg: "#f8fafc", surface: "#ffffff", surface2: "#f1f5f9", border: "#e2e8f0",
      text: "#0f172a", muted: "#64748b", mode: "light",
    },
  },
];

const ThemeContext = createContext<{
  theme: ThemeConfig;
  setTheme: (t: ThemeConfig) => void;
  presets: typeof PRESETS;
  showPanel: boolean;
  setShowPanel: (v: boolean) => void;
}>({
  theme: PRESETS[0].theme,
  setTheme: () => {},
  presets: PRESETS,
  showPanel: false,
  setShowPanel: () => {},
});

function applyTheme(t: ThemeConfig) {
  const root = document.documentElement;
  root.style.setProperty("--color-gold", t.accent);
  root.style.setProperty("--color-gold-light", t.accentLight);
  root.style.setProperty("--color-gold-dim", t.accentDim);
  root.style.setProperty("--color-bg", t.bg);
  root.style.setProperty("--color-surface", t.surface);
  root.style.setProperty("--color-surface-2", t.surface2);
  root.style.setProperty("--color-border", t.border);
  root.style.setProperty("--color-text", t.text);
  root.style.setProperty("--color-muted", t.muted);
  // update body bg
  document.body.style.background = t.bg;
  document.body.style.color = t.text;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeConfig>(() => {
    try {
      const saved = localStorage.getItem("tidings-theme");
      if (saved) return JSON.parse(saved);
    } catch {}
    return PRESETS[0].theme;
  });
  const [showPanel, setShowPanel] = useState(false);

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem("tidings-theme", JSON.stringify(theme));
  }, [theme]);

  const setTheme = (t: ThemeConfig) => {
    setThemeState(t);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, presets: PRESETS, showPanel, setShowPanel }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
