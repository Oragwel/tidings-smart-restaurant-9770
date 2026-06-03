import { useState } from "react";
import Layout from "../components/Layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Plus, X, Check, Printer } from "lucide-react";
import ReceiptModal from "../components/ReceiptModal";

const statusBadge: Record<string, string> = {
  pending: "badge-warning", preparing: "badge-info", ready: "badge-gold",
  served: "badge-success", cancelled: "badge-danger",
};

function NewOrderModal({ tables, menuItems, staff, onClose, onSave }: any) {
  const [form, setForm] = useState({ tableId: "", staffId: "", type: "dine-in", notes: "" });
  const [selectedItems, setSelectedItems] = useState<any[]>([]);

  const addItem = (item: any) => {
    const existing = selectedItems.find(i => i.menuItemId === item.id);
    if (existing) {
      setSelectedItems(selectedItems.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setSelectedItems([...selectedItems, { menuItemId: item.id, name: item.name, unitPrice: item.price, quantity: 1 }]);
    }
  };

  const removeItem = (menuItemId: number) => setSelectedItems(selectedItems.filter(i => i.menuItemId !== menuItemId));
  const total = selectedItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 680 }}>
        <div className="modal-header">
          <h3>New Order</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div className="grid-3" style={{ gap: 12, marginBottom: 16 }}>
            <div>
              <label className="label">Order Type</label>
              <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="dine-in">Dine-in</option>
                <option value="takeaway">Takeaway</option>
                <option value="delivery">Delivery</option>
              </select>
            </div>
            <div>
              <label className="label">Table</label>
              <select className="input" value={form.tableId} onChange={e => setForm({ ...form, tableId: e.target.value })}>
                <option value="">No table</option>
                {tables?.map((t: any) => <option key={t.id} value={t.id}>Table {t.number}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Staff</label>
              <select className="input" value={form.staffId} onChange={e => setForm({ ...form, staffId: e.target.value })}>
                <option value="">Select staff</option>
                {staff?.filter((s: any) => ["waiter", "cashier"].includes(s.role)).map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 16 }}>
            {/* Menu */}
            <div>
              <label className="label">Select Dishes</label>
              <div style={{ maxHeight: 260, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
                {menuItems?.filter((m: any) => m.isAvailable).map((item: any) => (
                  <div key={item.id} onClick={() => addItem(item)} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "8px 12px", background: "var(--color-surface)", borderRadius: 6,
                    cursor: "pointer", border: "1px solid var(--color-border)",
                    transition: "border-color 0.15s",
                  }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--color-gold-dim)")}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--color-border)")}
                  >
                    <span style={{ fontSize: 13 }}>{item.name}</span>
                    <span style={{ fontSize: 12, color: "var(--color-gold)", fontFamily: "JetBrains Mono" }}>KES {item.price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Order list */}
            <div>
              <label className="label">Order Items</label>
              <div style={{ maxHeight: 220, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
                {selectedItems.length === 0 ? (
                  <div style={{ color: "var(--color-muted)", fontSize: 12, padding: 10 }}>Click dishes to add →</div>
                ) : selectedItems.map((i: any) => (
                  <div key={i.menuItemId} style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "6px 10px", background: "var(--color-surface)", borderRadius: 6,
                    border: "1px solid var(--color-border)"
                  }}>
                    <button className="btn btn-ghost btn-sm" style={{ padding: "0 4px" }}
                      onClick={() => setSelectedItems(selectedItems.map(x => x.menuItemId === i.menuItemId ? { ...x, quantity: Math.max(1, x.quantity - 1) } : x))}>−</button>
                    <span style={{ fontSize: 13, flex: 1 }}>{i.name}</span>
                    <span style={{ fontSize: 12, fontFamily: "JetBrains Mono" }}>×{i.quantity}</span>
                    <span style={{ fontSize: 12, color: "var(--color-gold)", fontFamily: "JetBrains Mono" }}>
                      KES {(i.unitPrice * i.quantity).toLocaleString()}
                    </span>
                    <button className="btn btn-ghost btn-sm" style={{ padding: "0 4px", color: "var(--color-danger)" }}
                      onClick={() => removeItem(i.menuItemId)}>×</button>
                  </div>
                ))}
              </div>
              {selectedItems.length > 0 && (
                <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: 10, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontWeight: 600 }}>Total</span>
                  <span style={{ fontFamily: "JetBrains Mono", color: "var(--color-gold)", fontWeight: 700 }}>KES {total.toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <label className="label">Notes</label>
            <input className="input" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Special requests..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={selectedItems.length === 0}
            onClick={() => onSave({
              ...form, items: selectedItems, total,
              tableId: form.tableId ? parseInt(form.tableId) : null,
              staffId: form.staffId ? parseInt(form.staffId) : null,
            })}>
            <Check size={14} /> Place Order
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [receiptOrder, setReceiptOrder] = useState<any>(null);

  const { data: orderData, isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => (await api.orders.$get()).json(),
    refetchInterval: 15000,
  });
  const { data: tableData } = useQuery({ queryKey: ["tables"], queryFn: async () => (await api.tables.$get()).json() });
  const { data: menuData } = useQuery({ queryKey: ["menu-items"], queryFn: async () => (await api.menu.items.$get()).json() });
  const { data: staffData } = useQuery({ queryKey: ["staff"], queryFn: async () => (await api.staff.$get()).json() });

  const createOrder = useMutation({
    mutationFn: async (body: any) => (await api.orders.$post({ json: body })).json(),
    onSuccess: async (data, variables) => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      setModal(false);
      // Fetch items for the new order then show receipt
      try {
        const res = await fetch(`/api/orders/${data.order.id}/items`);
        const itemsData = await res.json();
        setReceiptOrder({
          id: data.order.id,
          total: data.order.total ?? variables.total,
          items: itemsData.items ?? variables.items ?? [],
          createdAt: data.order.createdAt,
        });
      } catch {
        setReceiptOrder({
          id: data.order.id,
          total: variables.total,
          items: variables.items ?? [],
          createdAt: null,
        });
      }
    },
  });
  const updateOrder = useMutation({
    mutationFn: async ({ id, ...body }: any) => (await api.orders[":id"].$put({ param: { id: String(id) }, json: body })).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });

  const openOrderReceipt = async (order: any) => {
    try {
      const res = await fetch(`/api/orders/${order.id}/items`);
      const data = await res.json();
      setReceiptOrder({ ...order, items: data.items ?? [] });
    } catch {
      setReceiptOrder({ ...order, items: [] });
    }
  };

  const orders = orderData?.orders ?? [];
  const tables = tableData?.tables ?? [];
  const filtered = filterStatus === "all" ? orders : orders.filter((o: any) => o.status === filterStatus);

  const statuses = ["all", "pending", "preparing", "ready", "served", "cancelled"];

  return (
    <Layout title="Order Management" subtitle="Track & manage all orders">
      <div className="page-header">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {statuses.map(s => (
            <button key={s} className={`btn btn-sm ${filterStatus === s ? "btn-primary" : "btn-ghost"}`} onClick={() => setFilterStatus(s)}>
              {s === "all" ? `All (${orders.length})` : `${s} (${orders.filter((o: any) => o.status === s).length})`}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={14} /> New Order</button>
      </div>

      <div className="card">
        {isLoading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--color-muted)" }}>Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--color-muted)" }}>No orders found.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Type</th><th>Table</th><th>Status</th><th>Total</th><th>Time</th><th>Update Status</th><th>Receipt</th></tr>
            </thead>
            <tbody>
              {filtered.map((o: any) => {
                const table = tables.find((t: any) => t.id === o.tableId);
                return (
                  <tr key={o.id}>
                    <td style={{ fontFamily: "JetBrains Mono", fontSize: 12 }}>#{o.id}</td>
                    <td style={{ textTransform: "capitalize" }}>{o.type}</td>
                    <td>{table ? `Table ${table.number}` : "—"}</td>
                    <td><span className={`badge ${statusBadge[o.status] || "badge-muted"}`}>{o.status}</span></td>
                    <td style={{ fontFamily: "JetBrains Mono" }}>KES {(o.total ?? 0).toLocaleString()}</td>
                    <td style={{ color: "var(--color-muted)", fontSize: 11 }}>{new Date(o.createdAt).toLocaleTimeString()}</td>
                    <td>
                      <select className="input" style={{ width: 130, fontSize: 11, padding: "3px 6px" }}
                        value={o.status}
                        onChange={e => updateOrder.mutate({ id: o.id, status: e.target.value })}>
                        <option value="pending">Pending</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="served">Served</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        title="View Receipt"
                        onClick={() => openOrderReceipt(o)}
                        style={{ display: "flex", alignItems: "center", gap: 4 }}
                      >
                        <Printer size={13} /> Receipt
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <NewOrderModal
          tables={tables}
          menuItems={menuData?.items ?? []}
          staff={staffData?.staff ?? []}
          onClose={() => setModal(false)}
          onSave={(form: any) => createOrder.mutate(form)}
        />
      )}

      {receiptOrder && (
        <ReceiptModal
          orderId={receiptOrder.id}
          items={(receiptOrder.items ?? []).map((i: any) => ({
            name: i.name ?? (menuData?.items?.find((m: any) => m.id === i.menuItemId)?.name ?? `Item #${i.menuItemId}`),
            quantity: i.quantity,
            unitPrice: i.unitPrice,
          }))}
          subtotal={receiptOrder.total ?? 0}
          tax={0}
          discount={0}
          total={receiptOrder.total ?? 0}
          createdAt={receiptOrder.createdAt}
          onClose={() => setReceiptOrder(null)}
        />
      )}
    </Layout>
  );
}
