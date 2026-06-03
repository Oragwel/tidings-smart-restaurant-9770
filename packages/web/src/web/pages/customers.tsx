import { useState } from "react";
import Layout from "../components/Layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Plus, X, Check, Pencil, Trash2, UserCircle, Star } from "lucide-react";

function CustomerModal({ customer, onClose, onSave }: any) {
  const [form, setForm] = useState(customer || { name: "", phone: "", email: "", nationality: "", notes: "" });
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{customer ? "Edit Customer" : "Add Customer"}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div className="grid-2" style={{ gap: 14 }}>
            <div><label className="label">Full Name</label><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Customer name" /></div>
            <div><label className="label">Phone</label><input className="input" value={form.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+254..." /></div>
            <div><label className="label">Email</label><input className="input" value={form.email || ""} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@..." /></div>
            <div><label className="label">Nationality</label><input className="input" value={form.nationality || ""} onChange={e => setForm({ ...form, nationality: e.target.value })} placeholder="e.g. Kenyan, Somali" /></div>
          </div>
          <div style={{ marginTop: 14 }}><label className="label">Notes</label><textarea className="input" rows={2} value={form.notes || ""} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Preferences, allergies..." /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}><Check size={14} /> Save</button>
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState<any>(null);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({ queryKey: ["customers"], queryFn: async () => (await api.customers.$get()).json() });
  const add = useMutation({ mutationFn: async (b: any) => (await api.customers.$post({ json: b })).json(), onSuccess: () => { qc.invalidateQueries({ queryKey: ["customers"] }); setModal(null); } });
  const update = useMutation({ mutationFn: async ({ id, ...b }: any) => (await api.customers[":id"].$put({ param: { id: String(id) }, json: b })).json(), onSuccess: () => { qc.invalidateQueries({ queryKey: ["customers"] }); setModal(null); } });
  const remove = useMutation({ mutationFn: async (id: number) => (await api.customers[":id"].$delete({ param: { id: String(id) } })).json(), onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }) });

  const customers = data?.customers ?? [];
  const filtered = search ? customers.filter((c: any) => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search)) : customers;

  const loyaltyTier = (pts: number) => pts >= 500 ? { label: "Gold", color: "var(--color-gold)" } : pts >= 200 ? { label: "Silver", color: "var(--color-muted)" } : { label: "Bronze", color: "#cd7f32" };

  return (
    <Layout title="Customer Management" subtitle="Guest profiles & loyalty program">
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ position: "relative" }}>
            <input className="input" placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 12, width: 240 }} />
          </div>
          <span style={{ fontSize: 13, color: "var(--color-muted)" }}>{filtered.length} customer{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={14} /> Add Customer</button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--color-muted)" }}>Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 60 }}>
          <UserCircle size={40} color="var(--color-gold-dim)" style={{ margin: "0 auto 12px" }} />
          <div style={{ color: "var(--color-muted)" }}>{search ? "No customers match your search." : "No customers registered yet."}</div>
          {!search && <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setModal({})}><Plus size={14} /> Add Customer</button>}
        </div>
      ) : (
        <div className="card">
          <table className="data-table">
            <thead><tr><th>#</th><th>Name</th><th>Phone</th><th>Email</th><th>Nationality</th><th>Visits</th><th>Spent</th><th>Loyalty</th><th></th></tr></thead>
            <tbody>
              {filtered.map((c: any) => {
                const tier = loyaltyTier(c.loyaltyPoints ?? 0);
                return (
                  <tr key={c.id}>
                    <td style={{ fontFamily: "JetBrains Mono", fontSize: 11 }}>#{c.id}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: "50%",
                          background: "rgba(201,168,76,0.12)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 13, fontWeight: 700, color: "var(--color-gold)"
                        }}>{c.name[0].toUpperCase()}</div>
                        <span style={{ fontWeight: 500 }}>{c.name}</span>
                      </div>
                    </td>
                    <td style={{ color: "var(--color-muted)" }}>{c.phone || "—"}</td>
                    <td style={{ color: "var(--color-muted)", fontSize: 12 }}>{c.email || "—"}</td>
                    <td style={{ color: "var(--color-muted)" }}>{c.nationality || "—"}</td>
                    <td style={{ fontFamily: "JetBrains Mono" }}>{c.totalVisits ?? 0}</td>
                    <td style={{ fontFamily: "JetBrains Mono", color: "var(--color-gold)" }}>KES {(c.totalSpent ?? 0).toLocaleString()}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Star size={11} color={tier.color} fill={tier.color} />
                        <span style={{ fontSize: 11, color: tier.color, fontWeight: 600 }}>{tier.label}</span>
                        <span style={{ fontSize: 10, color: "var(--color-muted)", marginLeft: 2 }}>({c.loyaltyPoints ?? 0} pts)</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(c)}><Pencil size={12} /></button>
                        <button className="btn btn-ghost btn-sm" style={{ color: "var(--color-danger)" }} onClick={() => remove.mutate(c.id)}><Trash2 size={12} /></button>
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
        <CustomerModal customer={modal?.id ? modal : null} onClose={() => setModal(null)}
          onSave={(f: any) => modal?.id ? update.mutate({ ...f, id: modal.id }) : add.mutate(f)} />
      )}
    </Layout>
  );
}
