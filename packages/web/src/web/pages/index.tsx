import Layout from "../components/Layout";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import {
  TrendingUp, ShoppingBag, Users, BedDouble, ClipboardList, Calendar,
  UtensilsCrossed, Package, AlertTriangle, ArrowUpRight
} from "lucide-react";

function KpiCard({ icon: Icon, label, value, sub, color = "var(--color-gold)" }: any) {
  return (
    <div className="kpi-card">
      <div className="kpi-icon" style={{ background: `${color}18` }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "JetBrains Mono, monospace", color: "var(--color-text)" }}>
          {value}
        </div>
        <div style={{ fontSize: 12, color: "var(--color-muted)", marginTop: 1 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color, marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["analytics-summary"],
    queryFn: async () => (await api.analytics.summary.$get()).json(),
    refetchInterval: 30000,
  });

  const { data: topDishes } = useQuery({
    queryKey: ["top-dishes"],
    queryFn: async () => (await api.analytics["top-dishes"].$get()).json(),
  });

  const { data: recentOrders } = useQuery({
    queryKey: ["recent-orders"],
    queryFn: async () => (await api.analytics["recent-orders"].$get()).json(),
  });

  const { data: alerts } = useQuery({
    queryKey: ["inventory-alerts"],
    queryFn: async () => (await api.analytics["inventory-alerts"].$get()).json(),
  });

  const s = data?.summary;
  const occupancy = s ? Math.round((s.occupiedRooms / Math.max(s.totalRooms, 1)) * 100) : 0;

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: "badge-warning", preparing: "badge-info", served: "badge-success",
      ready: "badge-gold", cancelled: "badge-danger",
    };
    return map[status] || "badge-muted";
  };

  return (
    <Layout title="Dashboard" subtitle="Tidings Smart Restaurant — Overview">
      {isLoading ? (
        <div style={{ color: "var(--color-muted)", textAlign: "center", padding: 40 }}>Loading...</div>
      ) : (
        <>
          {/* KPI Grid */}
          <div className="grid-kpi" style={{ marginBottom: 24 }}>
            <KpiCard icon={TrendingUp} label="Total Revenue" value={`KES ${(s?.totalRevenue ?? 0).toLocaleString()}`} sub="From paid bills" />
            <KpiCard icon={ShoppingBag} label="Total Orders" value={s?.totalOrders ?? 0} sub={`${s?.pendingOrders ?? 0} pending`} color="var(--color-info)" />
            <KpiCard icon={Users} label="Customers" value={s?.totalCustomers ?? 0} sub="Registered" color="var(--color-success)" />
            <KpiCard icon={BedDouble} label="Room Occupancy" value={`${occupancy}%`} sub={`${s?.occupiedRooms ?? 0} / ${s?.totalRooms ?? 0} rooms`} color="var(--color-warning)" />
            <KpiCard icon={ClipboardList} label="Active Orders" value={s?.pendingOrders ?? 0} sub="Pending & preparing" color="var(--color-danger)" />
            <KpiCard icon={Calendar} label="Reservations" value={s?.confirmedReservations ?? 0} sub="Confirmed today" color="#9b59b6" />
            <KpiCard icon={Users} label="Active Staff" value={s?.activeStaff ?? 0} sub="On duty" color="#1abc9c" />
            <KpiCard icon={Package} label="Low Stock Alerts" value={alerts?.alerts?.length ?? 0} sub="Inventory items" color="var(--color-danger)" />
          </div>

          <div className="grid-2" style={{ gap: 20 }}>
            {/* Recent Orders */}
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>Recent Orders</h3>
                <span style={{ fontSize: 11, color: "var(--color-gold)", cursor: "pointer" }}>View all →</span>
              </div>
              {recentOrders?.orders?.length === 0 ? (
                <div style={{ color: "var(--color-muted)", textAlign: "center", padding: 20 }}>No orders yet</div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders?.orders?.map((o: any) => (
                      <tr key={o.id}>
                        <td style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 12 }}>#{o.id}</td>
                        <td style={{ textTransform: "capitalize" }}>{o.type}</td>
                        <td><span className={`badge ${statusBadge(o.status)}`}>{o.status}</span></td>
                        <td style={{ fontFamily: "JetBrains Mono, monospace" }}>KES {(o.total ?? 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Top Dishes */}
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>Top Somali Dishes</h3>
                <UtensilsCrossed size={16} color="var(--color-gold)" />
              </div>
              {topDishes?.dishes?.length === 0 ? (
                <div style={{ color: "var(--color-muted)", textAlign: "center", padding: 20 }}>No order data yet</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {topDishes?.dishes?.slice(0, 6).map((d: any, i: number) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: 6,
                        background: "rgba(201,168,76,0.1)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 12, fontWeight: 700, color: "var(--color-gold)"
                      }}>
                        {i + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, color: "var(--color-text)" }}>{d.name || "Unknown"}</div>
                        <div style={{ fontSize: 11, color: "var(--color-muted)" }}>{d.totalOrdered} orders</div>
                      </div>
                      <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 12, color: "var(--color-gold)" }}>
                        KES {(d.totalRevenue ?? 0).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Low Stock Alerts */}
          {(alerts?.alerts?.length ?? 0) > 0 && (
            <div className="card" style={{ marginTop: 20, borderColor: "rgba(231,76,60,0.3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <AlertTriangle size={16} color="var(--color-danger)" />
                <h3 style={{ fontSize: 15, color: "var(--color-danger)" }}>Low Stock Alerts</h3>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {alerts?.alerts?.map((a: any) => (
                  <div key={a.id} style={{
                    background: "rgba(231,76,60,0.1)",
                    border: "1px solid rgba(231,76,60,0.2)",
                    borderRadius: 6, padding: "6px 12px", fontSize: 12
                  }}>
                    <span style={{ color: "var(--color-text)" }}>{a.name}</span>
                    <span style={{ color: "var(--color-danger)", marginLeft: 6 }}>
                      {a.currentStock} {a.unit} left
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
