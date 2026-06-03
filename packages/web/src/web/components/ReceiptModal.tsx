import { useRef } from "react";
import { X, Printer } from "lucide-react";

interface ReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
}

interface ReceiptProps {
  orderId: number;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod?: string;
  mpesaRef?: string;
  createdAt?: string;
  onClose: () => void;
}

export default function ReceiptModal({
  orderId, items, subtotal, tax, discount, total,
  paymentMethod, mpesaRef, createdAt, onClose,
}: ReceiptProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = printRef.current?.innerHTML;
    if (!content) return;
    const win = window.open("", "_blank", "width=400,height=700");
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt #${orderId}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Courier New', monospace; font-size: 12px; color: #111; background: #fff; padding: 16px; }
          .logo { text-align: center; font-size: 18px; font-weight: 700; letter-spacing: 2px; margin-bottom: 4px; }
          .sub { text-align: center; font-size: 11px; color: #555; margin-bottom: 12px; }
          .divider { border-top: 1px dashed #999; margin: 10px 0; }
          .row { display: flex; justify-content: space-between; margin: 3px 0; }
          .row.bold { font-weight: 700; font-size: 13px; }
          .row.total { font-size: 15px; font-weight: 700; margin-top: 6px; border-top: 2px solid #111; padding-top: 6px; }
          .label { color: #555; font-size: 10px; }
          .center { text-align: center; }
          .thank-you { text-align: center; margin-top: 16px; font-size: 11px; letter-spacing: 1px; }
        </style>
      </head>
      <body>${content}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 300);
  };

  const date = createdAt ? new Date(createdAt) : new Date();
  const methodLabel: Record<string, string> = { cash: "Cash", mpesa: "M-Pesa", card: "Card" };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 380 }}>
        <div className="modal-header">
          <h3>Receipt — Order #{orderId}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>

        <div className="modal-body" style={{ padding: "0 20px 16px" }}>
          {/* Receipt Preview */}
          <div
            ref={printRef}
            style={{
              fontFamily: "'Courier New', monospace",
              fontSize: 12,
              color: "var(--color-text)",
              background: "var(--color-surface)",
              border: "1px dashed var(--color-border)",
              borderRadius: 8,
              padding: 20,
            }}
          >
            {/* Header */}
            <div className="logo" style={{ textAlign: "center", fontSize: 17, fontWeight: 800, letterSpacing: 3, marginBottom: 2 }}>
              TIDINGS
            </div>
            <div style={{ textAlign: "center", fontSize: 10, color: "var(--color-muted)", marginBottom: 4 }}>
              Smart Restaurant & Hotel
            </div>
            <div style={{ textAlign: "center", fontSize: 10, color: "var(--color-muted)", marginBottom: 12 }}>
              Nairobi, Kenya · +254 700 000 000
            </div>

            <div style={{ borderTop: "1px dashed var(--color-border)", margin: "8px 0" }} />

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 2 }}>
              <span style={{ color: "var(--color-muted)" }}>Order #</span>
              <span style={{ fontWeight: 700 }}>{orderId}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 8 }}>
              <span style={{ color: "var(--color-muted)" }}>Date</span>
              <span>{date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            </div>

            <div style={{ borderTop: "1px dashed var(--color-border)", margin: "8px 0" }} />

            {/* Items */}
            <div style={{ marginBottom: 8 }}>
              {items.map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                  <div>
                    <div style={{ fontSize: 12 }}>{item.name}</div>
                    <div style={{ fontSize: 10, color: "var(--color-muted)" }}>
                      {item.quantity} × KES {item.unitPrice.toLocaleString()}
                    </div>
                  </div>
                  <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 12, fontWeight: 600 }}>
                    KES {(item.quantity * item.unitPrice).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "1px dashed var(--color-border)", margin: "8px 0" }} />

            {/* Totals */}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3 }}>
              <span style={{ color: "var(--color-muted)" }}>Subtotal</span>
              <span style={{ fontFamily: "JetBrains Mono, monospace" }}>KES {subtotal.toLocaleString()}</span>
            </div>
            {tax > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3 }}>
                <span style={{ color: "var(--color-muted)" }}>Tax</span>
                <span style={{ fontFamily: "JetBrains Mono, monospace" }}>KES {tax.toLocaleString()}</span>
              </div>
            )}
            {discount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3 }}>
                <span style={{ color: "var(--color-muted)" }}>Discount</span>
                <span style={{ fontFamily: "JetBrains Mono, monospace", color: "var(--color-success)" }}>− KES {discount.toLocaleString()}</span>
              </div>
            )}

            <div style={{
              borderTop: "2px solid var(--color-text)", marginTop: 8, paddingTop: 8,
              display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 15,
            }}>
              <span>TOTAL</span>
              <span style={{ fontFamily: "JetBrains Mono, monospace", color: "var(--color-gold)" }}>
                KES {total.toLocaleString()}
              </span>
            </div>

            <div style={{ borderTop: "1px dashed var(--color-border)", margin: "10px 0" }} />

            {/* Payment */}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3 }}>
              <span style={{ color: "var(--color-muted)" }}>Payment</span>
              <span style={{ fontWeight: 600 }}>{methodLabel[paymentMethod ?? ""] ?? paymentMethod ?? "—"}</span>
            </div>
            {mpesaRef && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                <span style={{ color: "var(--color-muted)" }}>M-Pesa Ref</span>
                <span style={{ fontFamily: "JetBrains Mono, monospace" }}>{mpesaRef}</span>
              </div>
            )}

            <div style={{ textAlign: "center", marginTop: 20, fontSize: 11, letterSpacing: 1, color: "var(--color-muted)" }}>
              ★ Asante Sana — Thank You! ★
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
          <button className="btn btn-primary" onClick={handlePrint}>
            <Printer size={14} /> Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
}
