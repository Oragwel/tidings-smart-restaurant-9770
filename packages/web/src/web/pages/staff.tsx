import { useState } from "react";
import Layout from "../components/Layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Plus, X, Check, Pencil, Trash2, Users } from "lucide-react";

const roleColors: Record<string, string> = {
  manager: "var(--color-gold)", waiter: "var(--color-info)", cashier: "var(--color-success)",
  chef: "var(--color-warning)", housekeeper: "#9b59b6", receptionist: "#1abc9c"
};

function StaffModal({ member, onClose, onSave }: any) {
  const [form, setForm] = useState(member || { name: "", role: "waiter", phone: "", email: "", salary: "", shift: "morning", status: "active" });
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{member ? "Edit Staff" : "Add Staff Member"}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div className="grid-2" style={{ gap: 14 }}>
            <div><label className="label">Full Name</label><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Staff name" /></div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="manager">Manager</option><option value="waiter">Waiter</option>
                <option value="cashier">Cashier</option><option value="chef">Chef</option>
                <option value="housekeeper">Housekeeper</option><option value="receptionist">Receptionist</option>
              </select>
            </div>
            <div><label className="label">Phone</label><input className="input" value={form.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+254..." /></div>
            <div><label className="label">Email</label><input className="input" value={form.email || ""} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@..." /></div>
            <div><label className="label">Salary (KES)</label><input className="input" type="number" value={form.salary || ""} onChange={e => setForm({ ...form, salary: parseFloat(e.target.value) || null })} /></div>
            <div>
              <label className="label">Shift</label>
              <select className="input" value={form.shift || "morning"} onChange={e => setForm({ ...form, shift: e.target.value })}>
                <option value="morning">Morning</option><option value="afternoon">Afternoon</option><option value="night">Night</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option><option value="inactive">Inactive</option>
              </select>
            </div>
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

export default function StaffPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState<any>(null);
  const [filterRole, setFilterRole] = useState("all");

  const { data, isLoading } = useQuery({ queryKey: ["staff"], queryFn: async () => (await api.staff.$get()).json() });
  const add = useMutation({ mutationFn: async (b: any) => (await api.staff.$post({ json: b })).json(), onSuccess: () => { qc.invalidateQueries({ queryKey: ["staff"] }); setModal(null); } });
  const update = useMutation({ mutationFn: async ({ id, ...b }: any) => (await api.staff[":id"].$put({ param: { id: String(id) }, json: b })).json(), onSuccess: () => { qc.invalidateQueries({ queryKey: ["staff"] }); setModal(null); } });
  const remove = useMutation({ mutationFn: async (id: number) => (await api.staff[":id"].$delete({ param: { id: String(id) } })).json(), onSuccess: () => qc.invalidateQueries({ queryKey: ["staff"] }) });

  const staffList = data?.staff ?? [];
  const roles = ["all", "manager", "waiter", "cashier", "chef", "housekeeper", "receptionist"];
  const filtered = filterRole === "all" ? staffList : staffList.filter((s: any) => s.role === filterRole);

  const shiftIcon: Record<string, string> = { morning: "🌅", afternoon: "☀️", night: "🌙" };

  return (
    <Layout title="Staff Management" subtitle="Team members, roles & shifts">
      <div className="page-header">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {roles.map(r => (
            <button key={r} className={`btn btn-sm ${filterRole === r ? "btn-primary" : "btn-ghost"}`} onClick={() => setFilterRole(r)}>
              {r === "all" ? `All (${staffList.length})` : `${r} (${staffList.filter((s: any) => s.role === r).length})`}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={14} /> Add Staff</button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--color-muted)" }}>Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 60 }}>
          <Users size={40} color="var(--color-gold-dim)" style={{ margin: "0 auto 12px" }} />
          <div style={{ color: "var(--color-muted)" }}>No staff added yet.</div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setModal({})}><Plus size={14} /> Add Staff</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
          {filtered.map((s: any) => (
            <div key={s.id} className="card">
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: "50%",
                    background: `${roleColors[s.role] || "var(--color-gold)"}22`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16, fontWeight: 700, color: roleColors[s.role] || "var(--color-gold)"
                  }}>
                    {s.name[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                    <div style={{ fontSize: 11, textTransform: "capitalize", color: roleColors[s.role] || "var(--color-muted)" }}>{s.role}</div>
                  </div>
                </div>
                <span className={`badge ${s.status === "active" ? "badge-success" : "badge-muted"}`}>{s.status}</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--color-muted)", display: "flex", flexDirection: "column", gap: 4, marginBottom: 12 }}>
                {s.phone && <span>📞 {s.phone}</span>}
                {s.email && <span>✉️ {s.email}</span>}
                {s.shift && <span>{shiftIcon[s.shift] || ""} {s.shift} shift</span>}
                {s.salary && <span style={{ color: "var(--color-gold)", fontFamily: "JetBrains Mono" }}>💰 KES {s.salary?.toLocaleString()}</span>}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-outline btn-sm" onClick={() => setModal(s)}><Pencil size={12} /> Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove.mutate(s.id)}><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal !== null && (
        <StaffModal member={modal?.id ? modal : null} onClose={() => setModal(null)}
          onSave={(f: any) => modal?.id ? update.mutate({ ...f, id: modal.id }) : add.mutate(f)} />
      )}
    </Layout>
  );
}
