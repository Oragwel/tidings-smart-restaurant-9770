import { useLocation } from "wouter";
import { useTheme } from "./ThemeContext";
import {
  LayoutDashboard, UtensilsCrossed, Table2, ClipboardList,
  ChefHat, Receipt, BedDouble, Sparkles, Users, Package,
  UserCircle, BarChart3, Settings, Palette
} from "lucide-react";

const navItems = [
  { section: "Overview" },
  { label: "Dashboard", icon: LayoutDashboard, path: "/" },
  { label: "Analytics", icon: BarChart3, path: "/analytics" },

  { section: "Restaurant" },
  { label: "Menu", icon: UtensilsCrossed, path: "/menu" },
  { label: "Tables", icon: Table2, path: "/tables" },
  { label: "Orders", icon: ClipboardList, path: "/orders" },
  { label: "Kitchen Display", icon: ChefHat, path: "/kitchen" },
  { label: "Billing", icon: Receipt, path: "/billing" },

  { section: "Hotel" },
  { label: "Rooms", icon: BedDouble, path: "/rooms" },
  { label: "Housekeeping", icon: Sparkles, path: "/housekeeping" },

  { section: "Management" },
  { label: "Staff", icon: Users, path: "/staff" },
  { label: "Inventory", icon: Package, path: "/inventory" },
  { label: "Customers", icon: UserCircle, path: "/customers" },
];

export default function Sidebar() {
  const [location, navigate] = useLocation();
  const { setShowPanel } = useTheme();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: "linear-gradient(135deg, var(--color-gold), var(--color-gold-dim))",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0
          }}>
            <UtensilsCrossed size={18} color="var(--color-bg)" />
          </div>
          <div>
            <div style={{ fontFamily: "Playfair Display, serif", fontSize: 13, fontWeight: 700, color: "var(--color-text)", lineHeight: 1.2 }}>
              Tidings
            </div>
            <div style={{ fontSize: 10, color: "var(--color-gold-dim)", letterSpacing: 1 }}>SMART RESTAURANT</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item, i) =>
          "section" in item ? (
            <div key={i} className="nav-section">{item.section}</div>
          ) : (
            <div
              key={i}
              className={`nav-item${location === item.path ? " active" : ""}`}
              onClick={() => navigate(item.path!)}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
            </div>
          )
        )}
      </nav>

      <div style={{ padding: "12px 0", borderTop: "1px solid var(--color-border)" }}>
        <div className="nav-item" onClick={() => setShowPanel(true)} style={{ cursor: "pointer" }}>
          <Palette size={16} />
          <span>Theme</span>
        </div>
        <div className="nav-item" onClick={() => {}}>
          <Settings size={16} />
          <span>Settings</span>
        </div>
      </div>

      <div style={{ padding: "12px 20px", borderTop: "1px solid var(--color-border)" }}>
        <div style={{ fontSize: 11, color: "var(--color-muted)" }}>Nairobi, Kenya</div>
        <div style={{ fontSize: 11, color: "var(--color-gold-dim)", marginTop: 2 }}>Somali Cuisine</div>
      </div>
    </aside>
  );
}
