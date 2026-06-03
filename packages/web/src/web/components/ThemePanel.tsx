import { useTheme, PRESETS, ThemeConfig } from "./ThemeContext";
import { X, Palette, Check } from "lucide-react";
import { useState } from "react";

export default function ThemePanel() {
  const { theme, setTheme, showPanel, setShowPanel } = useTheme();
  const [customAccent, setCustomAccent] = useState(theme.accent);

  if (!showPanel) return null;

  const isActive = (t: ThemeConfig) => t.accent === theme.accent && t.bg === theme.bg;

  const applyCustom = () => {
    // build a dark theme with custom accent
    const hex = customAccent;
    setTheme({
      ...theme,
      accent: hex,
      accentLight: hex + "cc",
      accentDim: hex + "66",
    });
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
      onClick={(e) => e.target === e.currentTarget && setShowPanel(false)}
    >
      <div style={{
        background: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: 16,
        padding: 28,
        width: 480,
        maxWidth: "95vw",
        boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
      }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Palette size={18} color="var(--color-gold)" />
            <h3 style={{ fontFamily: "Playfair Display, serif", fontSize: 18, color: "var(--color-text)" }}>
              Theme & Appearance
            </h3>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowPanel(false)}>
            <X size={16} />
          </button>
        </div>

        {/* Presets */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: "var(--color-muted)", letterSpacing: 1, marginBottom: 12 }}>
            PRESETS
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {PRESETS.map((p) => {
              const active = isActive(p.theme);
              return (
                <button
                  key={p.name}
                  onClick={() => setTheme(p.theme)}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "12px 14px",
                    background: active ? "var(--color-surface-2)" : "transparent",
                    border: `1.5px solid ${active ? p.theme.accent : "var(--color-border)"}`,
                    borderRadius: 10, cursor: "pointer",
                    transition: "all 0.2s",
                    color: "var(--color-text)",
                    textAlign: "left",
                  }}
                >
                  {/* Color swatch */}
                  <div style={{ display: "flex", gap: 3, flexShrink: 0 }}>
                    <div style={{ width: 12, height: 28, borderRadius: 3, background: p.theme.bg, border: "1px solid #ffffff22" }} />
                    <div style={{ width: 12, height: 28, borderRadius: 3, background: p.theme.accent }} />
                    <div style={{ width: 12, height: 28, borderRadius: 3, background: p.theme.surface2 }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{p.emoji} {p.name}</div>
                    <div style={{ fontSize: 11, color: "var(--color-muted)", marginTop: 1 }}>
                      {p.theme.mode === "light" ? "Light mode" : "Dark mode"}
                    </div>
                  </div>
                  {active && <Check size={14} color={p.theme.accent} style={{ marginLeft: "auto" }} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom accent */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: "var(--color-muted)", letterSpacing: 1, marginBottom: 12 }}>
            CUSTOM ACCENT COLOR
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              type="color"
              value={customAccent}
              onChange={(e) => setCustomAccent(e.target.value)}
              style={{
                width: 48, height: 40, border: "none", borderRadius: 8,
                cursor: "pointer", background: "transparent", padding: 2,
              }}
            />
            <input
              className="input"
              value={customAccent}
              onChange={(e) => setCustomAccent(e.target.value)}
              placeholder="#C9A84C"
              style={{ flex: 1, fontFamily: "JetBrains Mono, monospace", fontSize: 13 }}
            />
            <button className="btn btn-primary" onClick={applyCustom}>
              Apply
            </button>
          </div>
          <div style={{ fontSize: 11, color: "var(--color-muted)", marginTop: 8 }}>
            Applies accent to current theme's color palette
          </div>
        </div>

        {/* Preview bar */}
        <div style={{ marginTop: 24, padding: 14, background: "var(--color-bg)", borderRadius: 10, border: "1px solid var(--color-border)" }}>
          <div style={{ fontSize: 11, color: "var(--color-muted)", marginBottom: 8 }}>PREVIEW</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span className="badge badge-gold">Gold badge</span>
            <span className="badge badge-success">Available</span>
            <button className="btn btn-primary btn-sm">Primary</button>
            <button className="btn btn-outline btn-sm">Outline</button>
            <span style={{ fontFamily: "JetBrains Mono", fontSize: 13, color: "var(--color-gold)" }}>KES 1,250</span>
          </div>
        </div>
      </div>
    </div>
  );
}
