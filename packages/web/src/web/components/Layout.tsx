import Sidebar from "./Sidebar";
import { Bell, Search, User } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export default function Layout({ children, title, subtitle }: LayoutProps) {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div className="main-layout">
        <header className="topbar">
          <div>
            <h1 style={{ fontFamily: "Playfair Display, serif", fontSize: 20, fontWeight: 600, color: "var(--color-text)" }}>{title}</h1>
            {subtitle && <p style={{ fontSize: 12, color: "var(--color-muted)", marginTop: 1 }}>{subtitle}</p>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ position: "relative" }}>
              <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--color-muted)" }} />
              <input
                className="input"
                placeholder="Search..."
                style={{ paddingLeft: 30, width: 200, fontSize: 12, height: 34 }}
              />
            </div>
            <button className="btn btn-ghost" style={{ position: "relative", padding: "6px 8px" }}>
              <Bell size={16} />
              <span style={{
                position: "absolute", top: 4, right: 4, width: 8, height: 8,
                background: "var(--color-danger)", borderRadius: "50%"
              }} />
            </button>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "linear-gradient(135deg, #C9A84C, #8a6f2e)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer"
            }}>
              <User size={14} color="#060d1a" />
            </div>
          </div>
        </header>
        <main className="page-content fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
