import Layout from "../components/Layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { ChefHat, Clock, Check, RefreshCw } from "lucide-react";

export default function KitchenPage() {
  const qc = useQueryClient();

  const { data: orderData, isLoading } = useQuery({
    queryKey: ["kitchen-orders"],
    queryFn: async () => (await api.orders.$get()).json(),
    refetchInterval: 10000,
  });
  const { data: tableData } = useQuery({ queryKey: ["tables"], queryFn: async () => (await api.tables.$get()).json() });

  const updateOrder = useMutation({
    mutationFn: async ({ id, status }: any) => (await api.orders[":id"].$put({ param: { id: String(id) }, json: { status } })).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["kitchen-orders"] }),
  });

  const orders = (orderData?.orders ?? []).filter((o: any) => ["pending", "preparing"].includes(o.status));
  const tables = tableData?.tables ?? [];

  const elapsed = (createdAt: any) => {
    const diff = Date.now() - new Date(createdAt).getTime();
    const mins = Math.floor(diff / 60000);
    return mins;
  };

  const urgency = (mins: number) => {
    if (mins >= 20) return "var(--color-danger)";
    if (mins >= 10) return "var(--color-warning)";
    return "var(--color-success)";
  };

  return (
    <Layout title="Kitchen Display" subtitle="Live order queue for kitchen staff">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <ChefHat size={20} color="var(--color-gold)" />
          <span style={{ fontSize: 15, color: "var(--color-muted)" }}>
            {orders.length} active order{orders.length !== 1 ? "s" : ""}
          </span>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => qc.invalidateQueries({ queryKey: ["kitchen-orders"] })}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: "center", padding: 60, color: "var(--color-muted)" }}>
          <div className="pulse">Loading kitchen orders...</div>
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 80 }}>
          <ChefHat size={48} color="var(--color-gold-dim)" style={{ margin: "0 auto 16px" }} />
          <h3 style={{ color: "var(--color-muted)", fontWeight: 400 }}>No active orders</h3>
          <p style={{ fontSize: 13, color: "var(--color-muted)", marginTop: 4 }}>Kitchen is clear!</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {orders.map((o: any) => {
            const table = tables.find((t: any) => t.id === o.tableId);
            const mins = elapsed(o.createdAt);
            const color = urgency(mins);
            return (
              <div key={o.id} className="kitchen-card" style={{ borderTopColor: color }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "JetBrains Mono" }}>#{o.id}</div>
                    <div style={{ fontSize: 12, color: "var(--color-muted)", marginTop: 2 }}>
                      {table ? `Table ${table.number}` : o.type} · {o.type}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <Clock size={13} color={color} />
                    <span style={{ fontSize: 13, fontWeight: 600, color, fontFamily: "JetBrains Mono" }}>{mins}m</span>
                  </div>
                </div>

                {o.notes && (
                  <div style={{
                    background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.2)",
                    borderRadius: 6, padding: "6px 10px", fontSize: 12, color: "var(--color-gold)", marginBottom: 12
                  }}>
                    📝 {o.notes}
                  </div>
                )}

                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, color: "var(--color-muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>Items</div>
                  <div style={{ fontSize: 13, color: "var(--color-text)", lineHeight: 2 }}>
                    {/* Items would come from order_items — showing placeholder */}
                    <div style={{ color: "var(--color-muted)", fontStyle: "italic", fontSize: 12 }}>
                      KES {(o.total ?? 0).toLocaleString()} total
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  {o.status === "pending" && (
                    <button className="btn btn-outline btn-sm" style={{ flex: 1 }}
                      onClick={() => updateOrder.mutate({ id: o.id, status: "preparing" })}>
                      Start Preparing
                    </button>
                  )}
                  {o.status === "preparing" && (
                    <button className="btn btn-primary btn-sm" style={{ flex: 1 }}
                      onClick={() => updateOrder.mutate({ id: o.id, status: "ready" })}>
                      <Check size={13} /> Mark Ready
                    </button>
                  )}
                  <span className={`badge ${o.status === "pending" ? "badge-warning" : "badge-info"}`}>
                    {o.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
