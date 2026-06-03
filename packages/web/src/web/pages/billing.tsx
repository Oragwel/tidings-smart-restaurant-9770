import { useState } from "react";
import Layout from "../components/Layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Plus, X, Check, Printer } from "lucide-react";
import ReceiptModal from "../components/ReceiptModal";

function BillModal({ orders, onClose, onSave }: any) {
  const [form, setForm] = useState({ orderId: "", subtotal: 0, tax: 0, discount: 0, paymentMethod: "cash", mpesaRef: "" });
  const total = form.subtotal + form.tax - form.discount;

  const handleOrderChange = (id: string) => {
    const order = orders?.find((o: any) => String(o.id) === id);
    setForm({ ...form, orderId: id, subtotal: order?.total ?? 0 });
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>Generate Bill</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div>
            <label className="label">Order</label>
            <select className="input" value={form.orderId} onChange={e => handleOrderChange(e.target.value)}>
              <option value="">Select order</option>
              {orders?.filter((o: any) => o.status !== "cancelled").map((o: any) => (
                <option key={o.id} value={o.id}>Order #{o.id} — KES {(o.total ?? 0).toLocaleString()}</option>
              ))}
            </select>
          </div>
          <div className="grid-3" style={{ marginTop: 14, gap: 12 }}>
            <div>
              <label className="label">Subtotal (KES)</label>
              <input className="input" type="number" value={form.subtotal} onChange={e => setForm({ ...form, subtotal: parseFloat(e.target.value) || 0 })} />
            </div>
            <div>
              <label className="label">Tax (KES)</label>
              <input className="input" type="number" value={form.tax} onChange={e => setForm({ ...form, tax: parseFloat(e.target.value) || 0 })} />
            </div>
            <div>
              <label className="label">Discount (KES)</label>
              <input className="input" type="number" value={form.discount} onChange={e => setForm({ ...form, discount: parseFloat(e.target.value) || 0 })} />
            </div>
          </div>
          <div style={{ marginTop: 14, padding: 14, background: "var(--color-bg)", borderRadius: 8, border: "1px solid var(--color-border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13, color: "var(--color-muted)" }}>
              <span>Subtotal</span><span>KES {form.subtotal.toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13, color: "var(--color-muted)" }}>
              <span>Tax</span><span>KES {form.tax.toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13, color: "var(--color-success)" }}>
              <span>Discount</span><span>− KES {form.discount.toLocaleString()}</span>
            </div>
            <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: 8, display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 16 }}>
              <span>Total</span>
              <span style={{ fontFamily: "JetBrains Mono", color: "var(--color-gold)" }}>KES {total.toLocaleString()}</span>
            </div>
          </div>
          <div className="grid-2" style={{ marginTop: 14, gap: 12 }}>
            <div>
              <label className="label">Payment Method</label>
              <select className="input" value={form.paymentMethod} onChange={e => setForm({ ...form, paymentMethod: e.target.value })}>
                <option value="cash">Cash</option>
                <option value="mpesa">M-Pesa</option>
                <option value="card">Card</option>
              </select>
            </div>
            {form.paymentMethod === "mpesa" && (
              <div>
                <label className="label">M-Pesa Reference</label>
                <input className="input" value={form.mpesaRef} onChange={e => setForm({ ...form, mpesaRef: e.target.value })} placeholder="QA1234..." />
              </div>
            )}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!form.orderId}
            onClick={() => onSave({ ...form, total, orderId: parseInt(form.orderId), paymentStatus: "paid" })}>
            <Check size={14} /> Generate & Mark Paid
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BillingPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [receiptBill, setReceiptBill] = useState<any>(null);
  const [orderItemsCache, setOrderItemsCache] = useState<Record<number, any[]>>({});

  const { data: billData, isLoading } = useQuery({
    queryKey: ["bills"],
    queryFn: async () => (await api.bills.$get()).json(),
  });
  const { data: orderData } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => (await api.orders.$get()).json(),
  });

  const createBill = useMutation({
    mutationFn: async (body: any) => (await api.bills.$post({ json: body })).json(),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["bills"] });
      setModal(false);
      // Auto-show receipt after generating bill
      const bill = data?.bill;
      if (bill) openReceipt(bill);
    },
  });

  const bills = billData?.bills ?? [];
  const orders = orderData?.orders ?? [];
  const totalRevenue = bills.filter((b: any) => b.paymentStatus === "paid").reduce((s: number, b: any) => s + (b.total ?? 0), 0);

  const payBadge: Record<string, string> = { paid: "badge-success", pending: "badge-warning", refunded: "badge-info" };
  const methodIcons: Record<string, string> = { cash: "💵", mpesa: "📱", card: "💳" };

  const openReceipt = async (bill: any) => {
    // Fetch order items if not cached
    if (!orderItemsCache[bill.orderId]) {
      try {
        const res = await fetch(`/api/orders/${bill.orderId}/items`);
        const data = await res.json();
        setOrderItemsCache(prev => ({ ...prev, [bill.orderId]: data.items ?? [] }));
        setReceiptBill({ ...bill, fetchedItems: data.items ?? [] });
      } catch {
        setReceiptBill({ ...bill, fetchedItems: [] });
      }
    } else {
      setReceiptBill({ ...bill, fetchedItems: orderItemsCache[bill.orderId] });
    }
  };

  return (
    <Layout title="Billing & Invoicing" subtitle="All bills · KES currency">
      <div className="page-header">
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ fontSize: 13, color: "var(--color-muted)" }}>
            Total Billed: <span style={{ fontFamily: "JetBrains Mono", color: "var(--color-gold)", fontWeight: 700 }}>KES {totalRevenue.toLocaleString()}</span>
          </div>
          <div style={{ fontSize: 13, color: "var(--color-muted)" }}>
            Bills: <span style={{ color: "var(--color-text)", fontWeight: 600 }}>{bills.length}</span>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={14} /> Generate Bill</button>
      </div>

      <div className="card">
        {isLoading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--color-muted)" }}>Loading bills...</div>
        ) : bills.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🧾</div>
            <div style={{ color: "var(--color-muted)" }}>No bills generated yet.</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Order</th><th>Subtotal</th><th>Tax</th><th>Discount</th><th>Total</th><th>Method</th><th>M-Pesa Ref</th><th>Status</th><th>Date</th><th>Receipt</th></tr>
            </thead>
            <tbody>
              {bills.map((b: any) => (
                <tr key={b.id}>
                  <td style={{ fontFamily: "JetBrains Mono", fontSize: 12 }}>#{b.id}</td>
                  <td>Order #{b.orderId}</td>
                  <td style={{ fontFamily: "JetBrains Mono", fontSize: 12 }}>KES {(b.subtotal ?? 0).toLocaleString()}</td>
                  <td style={{ fontFamily: "JetBrains Mono", fontSize: 12 }}>KES {(b.tax ?? 0).toLocaleString()}</td>
                  <td style={{ fontFamily: "JetBrains Mono", fontSize: 12, color: "var(--color-success)" }}>KES {(b.discount ?? 0).toLocaleString()}</td>
                  <td style={{ fontFamily: "JetBrains Mono", fontWeight: 700, color: "var(--color-gold)" }}>KES {(b.total ?? 0).toLocaleString()}</td>
                  <td>{methodIcons[b.paymentMethod] || ""} {b.paymentMethod}</td>
                  <td style={{ fontSize: 11, color: "var(--color-muted)" }}>{b.mpesaRef || "—"}</td>
                  <td><span className={`badge ${payBadge[b.paymentStatus] || "badge-muted"}`}>{b.paymentStatus}</span></td>
                  <td style={{ fontSize: 11, color: "var(--color-muted)" }}>{b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "—"}</td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      title="Print Receipt"
                      onClick={() => openReceipt(b)}
                      style={{ display: "flex", alignItems: "center", gap: 4 }}
                    >
                      <Printer size={13} /> Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <BillModal
          orders={orders}
          onClose={() => setModal(false)}
          onSave={(form: any) => createBill.mutate(form)}
        />
      )}

      {receiptBill && (
        <ReceiptModal
          orderId={receiptBill.orderId}
          items={receiptBill.fetchedItems ?? []}
          subtotal={receiptBill.subtotal ?? 0}
          tax={receiptBill.tax ?? 0}
          discount={receiptBill.discount ?? 0}
          total={receiptBill.total ?? 0}
          paymentMethod={receiptBill.paymentMethod}
          mpesaRef={receiptBill.mpesaRef}
          createdAt={receiptBill.createdAt}
          onClose={() => setReceiptBill(null)}
        />
      )}
    </Layout>
  );
}
