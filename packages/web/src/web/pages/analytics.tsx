import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import Layout from "../components/Layout";

type Summary = {
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  activeStaff: number;
  totalRooms: number;
  occupiedRooms: number;
  pendingOrders: number;
  confirmedReservations: number;
};

type Dish = {
  menuItemId: number;
  name: string;
  totalOrdered: number;
  totalRevenue: number;
};

type Order = {
  id: number;
  status: string;
  orderType: string;
  createdAt: string;
  total?: number;
};

type InventoryAlert = {
  id: number;
  name: string;
  unit: string;
  currentStock: number;
  minStock: number;
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(n);
}

function kes(n: number) {
  return `KES ${fmt(n)}`;
}

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`card${accent ? " accent-card" : ""}`} style={{ padding: "1.5rem" }}>
      <div style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: "0.5rem" }}>
        {label}
      </div>
      <div style={{ fontSize: "2rem", fontFamily: "var(--font-mono)", fontWeight: 700, color: accent ? "var(--gold)" : "var(--text-primary)" }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{sub}</div>}
    </div>
  );
}

function BarChart({ data, maxVal, labelKey, valKey, color }: {
  data: Record<string, any>[];
  maxVal: number;
  labelKey: string;
  valKey: string;
  color?: string;
}) {
  if (!data.length) return <div style={{ color: "var(--text-muted)", textAlign: "center", padding: "2rem 0" }}>No data yet</div>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {data.map((item, i) => {
        const pct = maxVal > 0 ? (Number(item[valKey]) / maxVal) * 100 : 0;
        return (
          <div key={i}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem", fontSize: "0.82rem" }}>
              <span style={{ color: "var(--text-secondary)", maxWidth: "60%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item[labelKey] ?? "Unknown"}
              </span>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--text-primary)", fontWeight: 600 }}>
                {fmt(Number(item[valKey]))}
              </span>
            </div>
            <div style={{ height: "8px", borderRadius: "4px", background: "var(--surface-3)" }}>
              <div style={{
                height: "100%",
                borderRadius: "4px",
                width: `${pct}%`,
                background: color ?? "var(--gold)",
                transition: "width 0.6s ease",
              }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "#f59e0b",
    preparing: "#3b82f6",
    ready: "#8b5cf6",
    served: "#10b981",
    completed: "#10b981",
    cancelled: "#ef4444",
    paid: "#10b981",
    unpaid: "#f59e0b",
  };
  const bg = colors[status] ?? "#6b7280";
  return (
    <span style={{
      background: `${bg}22`,
      color: bg,
      border: `1px solid ${bg}44`,
      borderRadius: "4px",
      padding: "2px 8px",
      fontSize: "0.72rem",
      fontFamily: "var(--font-mono)",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
    }}>
      {status}
    </span>
  );
}

export default function AnalyticsPage() {
  const summaryQ = useQuery({
    queryKey: ["analytics-summary"],
    queryFn: async () => {
      const r = await api.analytics.summary.$get();
      const j = await r.json() as { summary: Summary };
      return j.summary;
    },
    refetchInterval: 30000,
  });

  const topDishesQ = useQuery({
    queryKey: ["analytics-top-dishes"],
    queryFn: async () => {
      const r = await api.analytics["top-dishes"].$get();
      const j = await r.json() as { dishes: Dish[] };
      return j.dishes;
    },
  });

  const recentOrdersQ = useQuery({
    queryKey: ["analytics-recent-orders"],
    queryFn: async () => {
      const r = await api.analytics["recent-orders"].$get();
      const j = await r.json() as { orders: Order[] };
      return j.orders;
    },
    refetchInterval: 15000,
  });

  const inventoryQ = useQuery({
    queryKey: ["analytics-inventory-alerts"],
    queryFn: async () => {
      const r = await api.analytics["inventory-alerts"].$get();
      const j = await r.json() as { alerts: InventoryAlert[] };
      return j.alerts;
    },
  });

  const s = summaryQ.data;
  const dishes = topDishesQ.data ?? [];
  const orders = recentOrdersQ.data ?? [];
  const alerts = inventoryQ.data ?? [];

  const maxDishOrders = dishes.length > 0 ? Math.max(...dishes.map(d => Number(d.totalOrdered))) : 1;
  const maxDishRevenue = dishes.length > 0 ? Math.max(...dishes.map(d => Number(d.totalRevenue))) : 1;

  const occupancyPct = s && s.totalRooms > 0 ? Math.round((s.occupiedRooms / s.totalRooms) * 100) : 0;

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Business performance overview — live</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "#10b981",
            display: "inline-block",
            animation: "pulse 2s infinite",
          }} />
          <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Live • refreshes every 30s</span>
        </div>
      </div>

      {/* Summary KPIs */}
      {summaryQ.isLoading ? (
        <div className="loading-spinner" style={{ margin: "2rem auto" }} />
      ) : (
        <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
          <StatCard label="Total Revenue" value={kes(s?.totalRevenue ?? 0)} sub="All paid bills" accent />
          <StatCard label="Total Orders" value={fmt(s?.totalOrders ?? 0)} sub={`${s?.pendingOrders ?? 0} pending`} />
          <StatCard label="Customers" value={fmt(s?.totalCustomers ?? 0)} />
          <StatCard label="Active Staff" value={fmt(s?.activeStaff ?? 0)} />
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: "1.5rem" }}>
        {/* Room Occupancy */}
        <div className="card" style={{ padding: "1.5rem" }}>
          <h3 className="section-title" style={{ marginBottom: "1.25rem" }}>Room Occupancy</h3>
          {summaryQ.isLoading ? <div className="loading-spinner" /> : (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "0.75rem" }}>
                <div>
                  <div style={{ fontSize: "2.5rem", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--gold)" }}>
                    {occupancyPct}%
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    {s?.occupiedRooms ?? 0} of {s?.totalRooms ?? 0} rooms occupied
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Reservations</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--text-primary)" }}>
                    {fmt(s?.confirmedReservations ?? 0)}
                  </div>
                </div>
              </div>
              {/* Occupancy bar */}
              <div style={{ height: "12px", borderRadius: "6px", background: "var(--surface-3)", overflow: "hidden" }}>
                <div style={{
                  height: "100%",
                  width: `${occupancyPct}%`,
                  borderRadius: "6px",
                  background: occupancyPct > 80 ? "#ef4444" : occupancyPct > 50 ? "#f59e0b" : "var(--gold)",
                  transition: "width 0.6s ease",
                }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem", fontSize: "0.72rem", color: "var(--text-muted)" }}>
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </>
          )}
        </div>

        {/* Inventory Alerts */}
        <div className="card" style={{ padding: "1.5rem" }}>
          <h3 className="section-title" style={{ marginBottom: "1rem" }}>
            Low Stock Alerts
            {alerts.length > 0 && (
              <span style={{
                marginLeft: "0.5rem",
                background: "#ef444422",
                color: "#ef4444",
                border: "1px solid #ef444444",
                borderRadius: "4px",
                padding: "1px 6px",
                fontSize: "0.72rem",
                fontFamily: "var(--font-mono)",
              }}>
                {alerts.length}
              </span>
            )}
          </h3>
          {inventoryQ.isLoading ? <div className="loading-spinner" /> :
            alerts.length === 0 ? (
              <div style={{ color: "#10b981", textAlign: "center", padding: "1.5rem 0", fontSize: "0.9rem" }}>
                All stock levels are healthy
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", maxHeight: "180px", overflowY: "auto" }}>
                {alerts.map(a => (
                  <div key={a.id} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "0.6rem 0.75rem",
                    background: "#ef444411",
                    borderRadius: "6px",
                    border: "1px solid #ef444422",
                  }}>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-primary)" }}>{a.name}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "#ef4444" }}>
                      {a.currentStock} / {a.minStock} {a.unit}
                    </span>
                  </div>
                ))}
              </div>
            )
          }
        </div>
      </div>

      {/* Top Dishes */}
      <div className="grid-2" style={{ marginBottom: "1.5rem" }}>
        <div className="card" style={{ padding: "1.5rem" }}>
          <h3 className="section-title" style={{ marginBottom: "1.25rem" }}>Top Dishes — By Orders</h3>
          {topDishesQ.isLoading ? <div className="loading-spinner" /> : (
            <BarChart
              data={dishes}
              maxVal={maxDishOrders}
              labelKey="name"
              valKey="totalOrdered"
              color="var(--gold)"
            />
          )}
        </div>

        <div className="card" style={{ padding: "1.5rem" }}>
          <h3 className="section-title" style={{ marginBottom: "1.25rem" }}>Top Dishes — Revenue (KES)</h3>
          {topDishesQ.isLoading ? <div className="loading-spinner" /> : (
            <BarChart
              data={dishes}
              maxVal={maxDishRevenue}
              labelKey="name"
              valKey="totalRevenue"
              color="#3b82f6"
            />
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h3 className="section-title">Recent Orders</h3>
          <a href="/orders" style={{ fontSize: "0.8rem", color: "var(--gold)", textDecoration: "none" }}>View all →</a>
        </div>
        {recentOrdersQ.isLoading ? <div className="loading-spinner" /> :
          orders.length === 0 ? (
            <div style={{ color: "var(--text-muted)", textAlign: "center", padding: "2rem 0" }}>No orders yet</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="data-table" style={{ width: "100%" }}>
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id}>
                      <td style={{ fontFamily: "var(--font-mono)" }}>#{o.id.toString().padStart(4, "0")}</td>
                      <td style={{ textTransform: "capitalize" }}>{o.orderType?.replace("_", " ") ?? "—"}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
                        {o.createdAt ? new Date(o.createdAt).toLocaleString("en-KE") : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </div>
    </Layout>
  );
}
