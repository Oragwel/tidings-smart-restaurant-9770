import { useState } from "react";
import Layout from "../components/Layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Plus, X, Check, BedDouble } from "lucide-react";

const statusBadge: Record<string, string> = {
  available: "badge-success", occupied: "badge-danger", maintenance: "badge-warning", cleaning: "badge-info"
};

function RoomModal({ room, onClose, onSave }: any) {
  const [form, setForm] = useState(room || { number: "", type: "single", floor: 1, pricePerNight: 0, status: "available", description: "" });
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{room ? "Edit Room" : "Add Room"}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div className="grid-2" style={{ gap: 14 }}>
            <div><label className="label">Room Number</label><input className="input" value={form.number} onChange={e => setForm({ ...form, number: e.target.value })} placeholder="e.g. 101" /></div>
            <div>
              <label className="label">Type</label>
              <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="single">Single</option><option value="double">Double</option>
                <option value="suite">Suite</option><option value="deluxe">Deluxe</option>
              </select>
            </div>
            <div><label className="label">Floor</label><input className="input" type="number" value={form.floor} onChange={e => setForm({ ...form, floor: parseInt(e.target.value) })} /></div>
            <div><label className="label">Price per Night (KES)</label><input className="input" type="number" value={form.pricePerNight} onChange={e => setForm({ ...form, pricePerNight: parseFloat(e.target.value) || 0 })} /></div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="available">Available</option><option value="occupied">Occupied</option>
                <option value="maintenance">Maintenance</option><option value="cleaning">Cleaning</option>
              </select>
            </div>
          </div>
          <div style={{ marginTop: 14 }}><label className="label">Description</label><textarea className="input" rows={2} value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Amenities, view, etc." /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}><Check size={14} /> Save</button>
        </div>
      </div>
    </div>
  );
}

function BookingModal({ rooms, onClose, onSave }: any) {
  const [form, setForm] = useState({ roomId: "", customerName: "", customerPhone: "", customerEmail: "", checkIn: "", checkOut: "", paymentMethod: "cash", notes: "" });

  const room = rooms?.find((r: any) => String(r.id) === form.roomId);
  const nights = form.checkIn && form.checkOut ? Math.max(1, Math.round((new Date(form.checkOut).getTime() - new Date(form.checkIn).getTime()) / 86400000)) : 0;
  const total = room ? room.pricePerNight * nights : 0;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <h3>New Room Booking</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div className="grid-2" style={{ gap: 14 }}>
            <div><label className="label">Guest Name</label><input className="input" value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })} placeholder="Full name" /></div>
            <div><label className="label">Phone</label><input className="input" value={form.customerPhone} onChange={e => setForm({ ...form, customerPhone: e.target.value })} placeholder="+254..." /></div>
            <div><label className="label">Email</label><input className="input" value={form.customerEmail} onChange={e => setForm({ ...form, customerEmail: e.target.value })} placeholder="email@..." /></div>
            <div>
              <label className="label">Room</label>
              <select className="input" value={form.roomId} onChange={e => setForm({ ...form, roomId: e.target.value })}>
                <option value="">Select room</option>
                {rooms?.filter((r: any) => r.status === "available").map((r: any) => (
                  <option key={r.id} value={r.id}>Room {r.number} — {r.type} — KES {r.pricePerNight}/night</option>
                ))}
              </select>
            </div>
            <div><label className="label">Check-in</label><input className="input" type="date" value={form.checkIn} onChange={e => setForm({ ...form, checkIn: e.target.value })} /></div>
            <div><label className="label">Check-out</label><input className="input" type="date" value={form.checkOut} onChange={e => setForm({ ...form, checkOut: e.target.value })} /></div>
            <div>
              <label className="label">Payment Method</label>
              <select className="input" value={form.paymentMethod} onChange={e => setForm({ ...form, paymentMethod: e.target.value })}>
                <option value="cash">Cash</option><option value="mpesa">M-Pesa</option><option value="card">Card</option>
              </select>
            </div>
          </div>
          {total > 0 && (
            <div style={{ marginTop: 14, padding: 12, background: "var(--color-bg)", borderRadius: 8, border: "1px solid var(--color-border)", fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--color-muted)", marginBottom: 4 }}>
                <span>{nights} night{nights !== 1 ? "s" : ""} × KES {room?.pricePerNight?.toLocaleString()}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 15 }}>
                <span>Total</span><span style={{ color: "var(--color-gold)", fontFamily: "JetBrains Mono" }}>KES {total.toLocaleString()}</span>
              </div>
            </div>
          )}
          <div style={{ marginTop: 14 }}><label className="label">Notes</label><input className="input" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Special requests..." /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!form.roomId || !form.customerName || !form.checkIn || !form.checkOut}
            onClick={() => onSave({ ...form, roomId: parseInt(form.roomId), nights, totalAmount: total })}>
            <Check size={14} /> Confirm Booking
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RoomsPage() {
  const qc = useQueryClient();
  const [roomModal, setRoomModal] = useState<any>(null);
  const [bookingModal, setBookingModal] = useState(false);
  const [tab, setTab] = useState<"rooms" | "bookings">("rooms");

  const { data: roomData, isLoading } = useQuery({ queryKey: ["rooms"], queryFn: async () => (await api.rooms.$get()).json() });
  const { data: bookData } = useQuery({ queryKey: ["bookings"], queryFn: async () => (await api.rooms.bookings.$get()).json() });

  const addRoom = useMutation({ mutationFn: async (b: any) => (await api.rooms.$post({ json: b })).json(), onSuccess: () => { qc.invalidateQueries({ queryKey: ["rooms"] }); setRoomModal(null); } });
  const updateRoom = useMutation({ mutationFn: async ({ id, ...b }: any) => (await api.rooms[":id"].$put({ param: { id: String(id) }, json: b })).json(), onSuccess: () => { qc.invalidateQueries({ queryKey: ["rooms"] }); setRoomModal(null); } });
  const addBooking = useMutation({ mutationFn: async (b: any) => (await api.rooms.bookings.$post({ json: b })).json(), onSuccess: () => { qc.invalidateQueries({ queryKey: ["bookings"] }); setBookingModal(false); } });
  const updateBooking = useMutation({ mutationFn: async ({ id, ...b }: any) => (await api.rooms.bookings[":id"].$put({ param: { id: String(id) }, json: b })).json(), onSuccess: () => qc.invalidateQueries({ queryKey: ["bookings"] }) });

  const rooms = roomData?.rooms ?? [];
  const bookings = bookData?.bookings ?? [];

  const typeIcon: Record<string, string> = { single: "🛏️", double: "🛏️🛏️", suite: "🏨", deluxe: "⭐" };
  const bookBadge: Record<string, string> = { confirmed: "badge-gold", "checked-in": "badge-success", "checked-out": "badge-muted", cancelled: "badge-danger" };

  return (
    <Layout title="Hotel Rooms" subtitle="Room management & guest bookings">
      <div className="page-header">
        <div style={{ display: "flex", gap: 8 }}>
          <button className={`btn btn-sm ${tab === "rooms" ? "btn-primary" : "btn-ghost"}`} onClick={() => setTab("rooms")}>Rooms ({rooms.length})</button>
          <button className={`btn btn-sm ${tab === "bookings" ? "btn-primary" : "btn-ghost"}`} onClick={() => setTab("bookings")}>Bookings ({bookings.length})</button>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {tab === "rooms" && <button className="btn btn-outline btn-sm" onClick={() => setRoomModal({})}><Plus size={13} /> Add Room</button>}
          <button className="btn btn-primary btn-sm" onClick={() => setBookingModal(true)}><Plus size={13} /> New Booking</button>
        </div>
      </div>

      {tab === "rooms" ? (
        isLoading ? <div style={{ textAlign: "center", padding: 40, color: "var(--color-muted)" }}>Loading...</div> :
        rooms.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 60 }}>
            <BedDouble size={40} color="var(--color-gold-dim)" style={{ margin: "0 auto 12px" }} />
            <div style={{ color: "var(--color-muted)" }}>No rooms added yet.</div>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setRoomModal({})}><Plus size={14} /> Add Room</button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
            {rooms.map((r: any) => (
              <div key={r.id} className="card" style={{ cursor: "pointer", transition: "border-color 0.15s" }}
                onClick={() => setRoomModal(r)}
                onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--color-gold-dim)")}
                onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--color-border)")}
              >
                <div style={{ fontSize: 24, marginBottom: 8 }}>{typeIcon[r.type] || "🛏️"}</div>
                <div style={{ fontFamily: "Playfair Display, serif", fontSize: 18, fontWeight: 700 }}>Room {r.number}</div>
                <div style={{ fontSize: 12, color: "var(--color-muted)", textTransform: "capitalize", marginBottom: 8 }}>{r.type} · Floor {r.floor}</div>
                <div style={{ fontFamily: "JetBrains Mono", fontSize: 14, color: "var(--color-gold)", marginBottom: 10 }}>
                  KES {r.pricePerNight?.toLocaleString()}/night
                </div>
                <span className={`badge ${statusBadge[r.status] || "badge-muted"}`}>{r.status}</span>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="card">
          {bookings.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "var(--color-muted)" }}>No bookings yet.</div>
          ) : (
            <table className="data-table">
              <thead><tr><th>#</th><th>Guest</th><th>Phone</th><th>Room</th><th>Check-in</th><th>Check-out</th><th>Nights</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {bookings.map((b: any) => {
                  const room = rooms.find((r: any) => r.id === b.roomId);
                  return (
                    <tr key={b.id}>
                      <td style={{ fontFamily: "JetBrains Mono", fontSize: 12 }}>#{b.id}</td>
                      <td style={{ fontWeight: 500 }}>{b.customerName}</td>
                      <td style={{ color: "var(--color-muted)" }}>{b.customerPhone || "—"}</td>
                      <td>{room ? `Room ${room.number}` : "—"}</td>
                      <td>{b.checkIn}</td>
                      <td>{b.checkOut}</td>
                      <td>{b.nights}</td>
                      <td style={{ fontFamily: "JetBrains Mono", color: "var(--color-gold)" }}>KES {(b.totalAmount ?? 0).toLocaleString()}</td>
                      <td><span className={`badge ${bookBadge[b.status] || "badge-muted"}`}>{b.status}</span></td>
                      <td>
                        <select className="input" style={{ width: 130, fontSize: 11, padding: "3px 6px" }}
                          value={b.status} onChange={e => updateBooking.mutate({ id: b.id, status: e.target.value })}>
                          <option value="confirmed">Confirmed</option>
                          <option value="checked-in">Check-in</option>
                          <option value="checked-out">Check-out</option>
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

      {roomModal !== null && <RoomModal room={roomModal?.id ? roomModal : null} onClose={() => setRoomModal(null)}
        onSave={(f: any) => roomModal?.id ? updateRoom.mutate({ ...f, id: roomModal.id }) : addRoom.mutate(f)} />}
      {bookingModal && <BookingModal rooms={rooms} onClose={() => setBookingModal(false)} onSave={(f: any) => addBooking.mutate(f)} />}
    </Layout>
  );
}
