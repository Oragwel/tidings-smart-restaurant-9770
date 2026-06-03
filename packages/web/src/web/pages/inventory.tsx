import { useState } from "react";
import Layout from "../components/Layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Plus, X, Check, Pencil, Trash2, AlertTriangle, Package } from "lucide-react";

function ItemModal({ item, onClose, onSave }: any) {
  const [form, setForm] = useState(item || { name: "", category: "produce", unit: "kg", currentStock: 0, minStock: 0, costPerUnit: 0, supplier: "" });
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{item ? "Edit Inventory Item" : "Add Inventory Item"}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div className="grid-2" style={{ gap: 14 }}>
            <div><label className="label">Item Name</label><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Basmati Rice" /></div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category || ""} onChange={e => setForm({ ...form, category: e.target.value })}>
                <option value="produce">Produce</option><option value="meat">Meat</option><option value="dairy">Dairy</option>
                <option value="spices">Spices</option><option value="beverages">Beverages</option><option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Unit</label>
              <select className="input" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                <option value="kg">kg</option><option value="litre">litre</option>
                <option value="pieces">pieces</option><option value="pack">pack</option>
              </select>
            </div>
            <div><label className="label">Cost per Unit (KES)</label><input className="input" type="number" value={form.costPerUnit || 0} onChange={e => setForm({ ...form, costPerUnit: parseFloat(e.target.value) || 0 })} /></div>
            <div><label className="label">Current Stock</label><input className="input" type="number" step="0.1" value={form.currentStock} onChange={e => setForm({ ...form, currentStock: parseFloat(e.target.value) || 0 })} /></div>
            <div><label className="label">Min Stock (Alert Level)</label><input className="input" type="number" step="0.1" value={form.minStock} onChange={e => setForm({ ...form, minStock: parseFloat(e.target.value) || 0 })} /></div>
            <div style={{ gridColumn: "span 2" }}><label className="label">Supplier</label><input className="input" value={form.supplier || ""} onChange={e => setForm({ ...form, supplier: e.target.value })} placeholder="Supplier name or contact" /></div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}><Check size={14} /> Save</button>
        </div>
      </div>
    </div>
  );
}

export default function InventoryPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState<any>(null);
  const [filterCat, setFilterCat] = useState("all");

  const { data, isLoading } = useQuery({ queryKey: ["inventory"], queryFn: async () => (await api.inventory.$get()).json() });
  const add = useMutation({ mutationFn: async (b: any) => (await api.inventory.$post({ json: b })).json(), onSuccess: () => { qc.invalidateQueries({ queryKey: ["inventory"] }); setModal(null); } });
  const update = useMutation({ mutationFn: async ({ id, ...b }: any) => (await api.inventory[":id"].$put({ param: { id: String(id) }, json: b })).json(), onSuccess: () => { qc.invalidateQueries({ queryKey: ["inventory"] }); setModal(null); } });
  const remove = useMutation({ mutationFn: async (id: number) => (await api.inventory[":id"].$delete({ param: { id: String(id) } })).json(), onSuccess: () => qc.invalidateQueries({ queryKey: ["inventory"] }) });

  const items = data?.items ?? [];
  const categories = ["all", "produce", "meat", "dairy", "spices", "beverages", "other"];
  const filtered = filterCat === "all" ? items : items.filter((i: any) => i.category === filterCat);
  const lowStock = items.filter((i: any) => i.currentStock <= i.minStock);

  const catIcon: Record<string, string> = { produce: "🥬", meat: "🥩", dairy: "🥛", spices: "🌶️", beverages: "🥤", other: "📦" };

  const stockPercent = (item: any) => {
    if (!item.minStock) return 100;
    return Math.min(100, Math.round((item.currentStock / (item.minStock * 3)) * 100));
  };

  return (
    <Layout title="Inventory Management" subtitle="Stock levels & low-stock alerts">
      {lowStock.length > 0 && (
        <div style={{
          background: "rgba(231,76,60,0.08)", border: "1px solid rgba(231,76,60,0.25)",
          borderRadius: 8, padding: "10px 16px", marginBottom: 20,
          display: "flex", alignItems: "center", gap: 10
        }}>
          <AlertTriangle size={16} color="var(--color-danger)" />
          <span style={{ fontSize: 13, color: "var(--color-danger)" }}>
            {lowStock.length} item{lowStock.length !== 1 ? "s" : ""} below minimum stock: {lowStock.map((i: any) => i.name).join(", ")}
          </span>
        </div>
      )}

      <div className="page-header">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {categories.map(c => (
            <button key={c} className={`btn btn-sm ${filterCat === c ? "btn-primary" : "btn-ghost"}`} onClick={() => setFilterCat(c)}>
              {c === "all" ? `All (${items.length})` : `${catIcon[c] || ""} ${c}`}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={14} /> Add Item</button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--color-muted)" }}>Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 60 }}>
          <Package size={40} color="var(--color-gold-dim)" style={{ margin: "0 auto 12px" }} />
          <div style={{ color: "var(--color-muted)" }}>No inventory items.</div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setModal({})}><Plus size={14} /> Add Item</button>
        </div>
      ) : (
        <div className="card">
          <table className="data-table">
            <thead><tr><th>Item</th><th>Category</th><th>Stock</th><th>Level</th><th>Min Stock</th><th>Cost/Unit</th><th>Supplier</th><th></th></tr></thead>
            <tbody>
              {filtered.map((i: any) => {
                const isLow = i.currentStock <= i.minStock;
                const pct = stockPercent(i);
                return (
                  <tr key={i.id}>
                    <td style={{ fontWeight: 500 }}>
                      {isLow && <AlertTriangle size={12} color="var(--color-danger)" style={{ marginRight: 6, display: "inline" }} />}
                      {i.name}
                    </td>
                    <td>{catIcon[i.category] || ""} <span style={{ textTransform: "capitalize" }}>{i.category || "—"}</span></td>
                    <td>
                      <span style={{ fontFamily: "JetBrains Mono", color: isLow ? "var(--color-danger)" : "var(--color-text)", fontWeight: isLow ? 700 : 400 }}>
                        {i.currentStock} {i.unit}
                      </span>
                    </td>
                    <td style={{ minWidth: 100 }}>
                      <div style={{ background: "var(--color-bg)", borderRadius: 999, height: 6, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, borderRadius: 999, background: isLow ? "var(--color-danger)" : pct < 40 ? "var(--color-warning)" : "var(--color-success)", transition: "width 0.3s" }} />
                      </div>
                    </td>
                    <td style={{ fontFamily: "JetBrains Mono", fontSize: 12 }}>{i.minStock} {i.unit}</td>
                    <td style={{ fontFamily: "JetBrains Mono", fontSize: 12 }}>KES {(i.costPerUnit ?? 0).toLocaleString()}</td>
                    <td style={{ color: "var(--color-muted)", fontSize: 12 }}>{i.supplier || "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(i)}><Pencil size={12} /></button>
                        <button className="btn btn-ghost btn-sm" style={{ color: "var(--color-danger)" }} onClick={() => remove.mutate(i.id)}><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal !== null && (
        <ItemModal item={modal?.id ? modal : null} onClose={() => setModal(null)}
          onSave={(f: any) => modal?.id ? update.mutate({ ...f, id: modal.id }) : add.mutate(f)} />
      )}
    </Layout>
  );
}
