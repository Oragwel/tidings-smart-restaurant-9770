import { useState } from "react";
import Layout from "../components/Layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Plus, X, Check, Sparkles } from "lucide-react";

const priorityBadge: Record<string, string> = { low: "badge-muted", normal: "badge-info", high: "badge-warning", urgent: "badge-danger" };
const statusBadge: Record<string, string> = { pending: "badge-warning", "in-progress": "badge-info", done: "badge-success" };

function TaskModal({ rooms, staff, onClose, onSave }: any) {
  const [form, setForm] = useState({ roomId: "", assignedTo: "", task: "cleaning", priority: "normal", notes: "", scheduledFor: "" });
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>New Housekeeping Task</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div className="grid-2" style={{ gap: 14 }}>
            <div>
              <label className="label">Room</label>
              <select className="input" value={form.roomId} onChange={e => setForm({ ...form, roomId: e.target.value })}>
                <option value="">Select room</option>
                {rooms?.map((r: any) => <option key={r.id} value={r.id}>Room {r.number} ({r.status})</option>)}
              </select>
            </div>
            <div>
              <label className="label">Assign To</label>
              <select className="input" value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })}>
                <option value="">Unassigned</option>
                {staff?.filter((s: any) => ["housekeeper", "manager"].includes(s.role)).map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Task Type</label>
              <select className="input" value={form.task} onChange={e => setForm({ ...form, task: e.target.value })}>
                <option value="cleaning">Room Cleaning</option>
                <option value="laundry">Laundry</option>
                <option value="restocking">Restocking</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="label">Scheduled For</label>
              <input className="input" type="datetime-local" value={form.scheduledFor} onChange={e => setForm({ ...form, scheduledFor: e.target.value })} />
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Additional instructions..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave({
            ...form,
            roomId: form.roomId ? parseInt(form.roomId) : null,
            assignedTo: form.assignedTo ? parseInt(form.assignedTo) : null
          })}><Check size={14} /> Assign Task</button>
        </div>
      </div>
    </div>
  );
}

export default function HousekeepingPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [filter, setFilter] = useState("all");

  const { data: taskData, isLoading } = useQuery({ queryKey: ["housekeeping"], queryFn: async () => (await api.rooms.housekeeping.$get()).json() });
  const { data: roomData } = useQuery({ queryKey: ["rooms"], queryFn: async () => (await api.rooms.$get()).json() });
  const { data: staffData } = useQuery({ queryKey: ["staff"], queryFn: async () => (await api.staff.$get()).json() });

  const addTask = useMutation({
    mutationFn: async (b: any) => (await api.rooms.housekeeping.$post({ json: b })).json(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["housekeeping"] }); setModal(false); },
  });
  const updateTask = useMutation({
    mutationFn: async ({ id, ...b }: any) => (await api.rooms.housekeeping[":id"].$put({ param: { id: String(id) }, json: b })).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["housekeeping"] }),
  });

  const tasks = taskData?.tasks ?? [];
  const rooms = roomData?.rooms ?? [];
  const staff = staffData?.staff ?? [];
  const filtered = filter === "all" ? tasks : tasks.filter((t: any) => t.status === filter);

  const taskIcons: Record<string, string> = { cleaning: "🧹", laundry: "👕", restocking: "📦", maintenance: "🔧" };

  return (
    <Layout title="Housekeeping" subtitle="Room tasks & staff assignments">
      <div className="page-header">
        <div style={{ display: "flex", gap: 6 }}>
          {["all", "pending", "in-progress", "done"].map(s => (
            <button key={s} className={`btn btn-sm ${filter === s ? "btn-primary" : "btn-ghost"}`} onClick={() => setFilter(s)}>
              {s === "all" ? `All (${tasks.length})` : `${s} (${tasks.filter((t: any) => t.status === s).length})`}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={14} /> Assign Task</button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--color-muted)" }}>Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 60 }}>
          <Sparkles size={40} color="var(--color-gold-dim)" style={{ margin: "0 auto 12px" }} />
          <div style={{ color: "var(--color-muted)" }}>No housekeeping tasks.</div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
          {filtered.map((t: any) => {
            const room = rooms.find((r: any) => r.id === t.roomId);
            const assignee = staff.find((s: any) => s.id === t.assignedTo);
            return (
              <div key={t.id} className="card" style={{ borderLeft: `3px solid ${t.priority === "urgent" ? "var(--color-danger)" : t.priority === "high" ? "var(--color-warning)" : "var(--color-border)"}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 20 }}>{taskIcons[t.task] || "🧹"}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, textTransform: "capitalize" }}>{t.task}</div>
                      <div style={{ fontSize: 12, color: "var(--color-muted)" }}>{room ? `Room ${room.number}` : "Unassigned"}</div>
                    </div>
                  </div>
                  <span className={`badge ${priorityBadge[t.priority] || "badge-muted"}`}>{t.priority}</span>
                </div>
                {t.notes && <div style={{ fontSize: 12, color: "var(--color-muted)", marginBottom: 10 }}>{t.notes}</div>}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: 11, color: "var(--color-gold-dim)" }}>
                    {assignee ? `👤 ${assignee.name}` : "Unassigned"}
                  </div>
                  <span className={`badge ${statusBadge[t.status] || "badge-muted"}`}>{t.status}</span>
                </div>
                <div style={{ marginTop: 12, display: "flex", gap: 6 }}>
                  {t.status === "pending" && (
                    <button className="btn btn-outline btn-sm" onClick={() => updateTask.mutate({ id: t.id, status: "in-progress" })}>Start</button>
                  )}
                  {t.status === "in-progress" && (
                    <button className="btn btn-primary btn-sm" onClick={() => updateTask.mutate({ id: t.id, status: "done" })}><Check size={12} /> Done</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && <TaskModal rooms={rooms} staff={staff} onClose={() => setModal(false)} onSave={(f: any) => addTask.mutate(f)} />}
    </Layout>
  );
}
