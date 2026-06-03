import { useState } from "react";
import Layout from "../components/Layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Plus, X, Check, Users, Calendar } from "lucide-react";

const statusColor: Record<string, string> = {
  available: "var(--color-success)",
  occupied: "var(--color-danger)",
  reserved: "var(--color-warning)",
  cleaning: "var(--color-info)",
};

const statusBadge: Record<string, string> = {
  available: "badge-success",
  occupied: "badge-danger",
  reserved: "badge-warning",
  cleaning: "badge-info",
};

function TableModal({ table, onClose, onSave }: any) {
  const [form, setForm] = useState(table || { number: "", capacity: 4, status: "available", section: "indoor" });
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{table ? "Edit Table" : "Add Table"}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div className="grid-2" style={{ gap: 14 }}>
            <div>
              <label className="label">Table Number</label>
              <input className="input" value={form.number} onChange={e => setForm({ ...form, number: e.target.value })} placeholder="e.g. T1" />
            </div>
            <div>
              <label className="label">Capacity</label>
              <input className="input" type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) })} />
            </div>
            <div>
              <label className="label">Section</label>
              <select className="input" value={form.section || "indoor"} onChange={e => setForm({ ...form, section: e.target.value })}>
                <option value="indoor">Indoor</option>
                <option value="outdoor">Outdoor</option>
                <option value="vip">VIP</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="available">Available</option>
                <option value="occupied">Occupied</option>
                <option value="reserved">Reserved</option>
                <option value="cleaning">Cleaning</option>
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

function ReservationModal({ tables, onClose, onSave }: any) {
  const [form, setForm] = useState({ customerName: "", customerPhone: "", tableId: "", partySize: 2, date: "", time: "", notes: "" });
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>New Reservation</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div className="grid-2" style={{ gap: 14 }}>
            <div>
              <label className="label">Customer Name</label>
              <input className="input" value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })} placeholder="Full name" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.customerPhone} onChange={e => setForm({ ...form, customerPhone: e.target.value })} placeholder="+254..." />
            </div>
            <div>
              <label className="label">Table</label>
              <select className="input" value={form.tableId} onChange={e => setForm({ ...form, tableId: e.target.value })}>
                <option value="">Select table</option>
                {tables?.filter((t: any) => t.status === "available").map((t: any) => (
                  <option key={t.id} value={t.id}>Table {t.number} ({t.capacity} seats)</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Party Size</label>
              <input className="input" type="number" value={form.partySize} onChange={e => setForm({ ...form, partySize: parseInt(e.target.value) })} />
            </div>
            <div>
              <label className="label">Date</label>
              <input className="input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="label">Time</label>
              <input className="input" type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} />
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Special requests..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}><Check size={14} /> Reserve</button>
        </div>
      </div>
    </div>
  );
}

export default function TablesPage() {
  const qc = useQueryClient();
  const [tableModal, setTableModal] = useState<any>(null);
  const [resModal, setResModal] = useState(false);
  const [tab, setTab] = useState<"floor" | "reservations">("floor");

  const { data: tableData, isLoading } = useQuery({
    queryKey: ["tables"],
    queryFn: async () => (await api.tables.$get()).json(),
  });
  const { data: resData } = useQuery({
    queryKey: ["reservations"],
    queryFn: async () => (await api.tables.reservations.$get()).json(),
  });

  const addTable = useMutation({
    mutationFn: async (body: any) => (await api.tables.$post({ json: body })).json(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tables"] }); setTableModal(null); },
  });
  const updateTable = useMutation({
    mutationFn: async ({ id, ...body }: any) => (await api.tables[":id"].$put({ param: { id: String(id) }, json: body })).json(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tables"] }); setTableModal(null); },
  });
  const addReservation = useMutation({
    mutationFn: async (body: any) => (await api.tables.reservations.$post({ json: body })).json(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["reservations"] }); setResModal(false); },
  });
  const updateReservation = useMutation({
    mutationFn: async ({ id, ...body }: any) => (await api.tables.reservations[":id"].$put({ param: { id: String(id) }, json: body })).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reservations"] }),
  });

  const tables = tableData?.tables ?? [];
  const reservations = resData?.reservations ?? [];

  const resBadge: Record<string, string> = { confirmed: "badge-success", cancelled: "badge-danger", completed: "badge-muted", "no-show": "badge-warning" };

  return (
    <Layout title="Table Management" subtitle="Floor map & reservations">
      <div className="page-header">
        <div style={{ display: "flex", gap: 8 }}>
          <button className={`btn btn-sm ${tab === "floor" ? "btn-primary" : "btn-ghost"}`} onClick={() => setTab("floor")}>Floor Map</button>
          <button className={`btn btn-sm ${tab === "reservations" ? "btn-primary" : "btn-ghost"}`} onClick={() => setTab("reservations")}>
            <Calendar size={13} /> Reservations ({reservations.length})
          </button>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {tab === "floor" && <button className="btn btn-outline btn-sm" onClick={() => setTableModal({})}><Plus size={13} /> Add Table</button>}
          <button className="btn btn-primary btn-sm" onClick={() => setResModal(true)}><Plus size={13} /> New Reservation</button>
        </div>
      </div>

      {/* Status Legend */}
      {tab === "floor" && (
        <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
          {Object.entries(statusColor).map(([s, c]) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
              <span style={{ textTransform: "capitalize", color: "var(--color-muted)" }}>{s}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "floor" ? (
        isLoading ? (
          <div style={{ color: "var(--color-muted)", textAlign: "center", padding: 40 }}>Loading tables...</div>
        ) : tables.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🪑</div>
            <div style={{ color: "var(--color-muted)" }}>No tables yet.</div>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setTableModal({})}><Plus size={14} /> Add Table</button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 16 }}>
            {tables.map((t: any) => (
              <div key={t.id} onClick={() => setTableModal(t)} style={{
                background: "var(--color-surface-2)",
                border: `2px solid ${statusColor[t.status] || "var(--color-border)"}`,
                borderRadius: 12, padding: 18, cursor: "pointer", textAlign: "center",
                transition: "transform 0.15s, box-shadow 0.15s",
              }}
                onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-2px)")}
                onMouseLeave={e => (e.currentTarget.style.transform = "none")}
              >
                <div style={{ fontSize: 24, fontWeight: 700, fontFamily: "Playfair Display, serif", color: "var(--color-text)", marginBottom: 4 }}>
                  {t.number}
                </div>
                <div style={{ fontSize: 12, color: "var(--color-muted)", marginBottom: 8 }}>
                  <Users size={11} style={{ display: "inline" }} /> {t.capacity} seats
                </div>
                <span className={`badge ${statusBadge[t.status] || "badge-muted"}`}>{t.status}</span>
                {t.section && <div style={{ fontSize: 10, color: "var(--color-gold-dim)", marginTop: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>{t.section}</div>}
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="card">
          {reservations.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "var(--color-muted)" }}>No reservations found.</div>
          ) : (
            <table className="data-table">
              <thead><tr><th>#</th><th>Customer</th><th>Phone</th><th>Table</th><th>Party</th><th>Date</th><th>Time</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {reservations.map((r: any) => {
                  const table = tables.find((t: any) => t.id === r.tableId);
                  return (
                    <tr key={r.id}>
                      <td style={{ fontFamily: "JetBrains Mono", fontSize: 12 }}>#{r.id}</td>
                      <td style={{ fontWeight: 500 }}>{r.customerName}</td>
                      <td style={{ color: "var(--color-muted)" }}>{r.customerPhone || "—"}</td>
                      <td>{table ? `Table ${table.number}` : "—"}</td>
                      <td><Users size={12} style={{ display: "inline" }} /> {r.partySize}</td>
                      <td>{r.date}</td>
                      <td>{r.time}</td>
                      <td><span className={`badge ${resBadge[r.status] || "badge-muted"}`}>{r.status}</span></td>
                      <td>
                        <select className="input" style={{ width: 120, fontSize: 11, padding: "3px 6px" }}
                          value={r.status}
                          onChange={e => updateReservation.mutate({ id: r.id, status: e.target.value })}>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="no-show">No-show</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tableModal !== null && (
        <TableModal
          table={tableModal?.id ? tableModal : null}
          onClose={() => setTableModal(null)}
          onSave={(form: any) => tableModal?.id ? updateTable.mutate({ ...form, id: tableModal.id }) : addTable.mutate(form)}
        />
      )}
      {resModal && (
        <ReservationModal
          tables={tables}
          onClose={() => setResModal(false)}
          onSave={(form: any) => addReservation.mutate({ ...form, tableId: form.tableId ? parseInt(form.tableId) : null, partySize: parseInt(form.partySize) })}
        />
      )}
    </Layout>
  );
}
