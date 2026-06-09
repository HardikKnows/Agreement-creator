// src/pages/Payment.js
// Page 12 (Terms of Payment table) + Page 13 (Payment Milestones).
import { useEffect } from "react";
import { btnStyle, dangerBtnStyle, inputStyle } from "../components/fields";
import {
  DEFAULT_PAYMENT_ROWS,
  DEFAULT_MILESTONES,
  computeAmount,
  computeGrandTotal,
  formatINR,
} from "../Services/defaults";

const cellInput = { ...inputStyle, padding: "6px 8px" };
const th = { textAlign: "left", padding: "8px", fontSize: "13px", color: "#374151", borderBottom: "2px solid #e5e7eb" };
const td = { padding: "6px", borderBottom: "1px solid #f1f1f1", verticalAlign: "top" };

// ---------------- Terms of Payment table ----------------
export function PaymentTable({ formData, setFormData }) {
  useEffect(() => {
    if (!formData.paymentRows) {
      setFormData((prev) => ({ ...prev, paymentRows: DEFAULT_PAYMENT_ROWS }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = formData.paymentRows || [];

  const update = (i, field, value) => {
    const next = rows.map((r, idx) => (idx === i ? { ...r, [field]: value } : r));
    setFormData({ ...formData, paymentRows: next });
  };
  const addRow = () =>
    setFormData({ ...formData, paymentRows: [...rows, { scope: "", area: "", rate: "", amount: "" }] });
  const removeRow = (i) =>
    setFormData({ ...formData, paymentRows: rows.filter((_, idx) => idx !== i) });

  const grandTotal = computeGrandTotal(rows);

  return (
    <div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={th}>Scope of Work</th>
            <th style={{ ...th, width: "90px" }}>Area</th>
            <th style={{ ...th, width: "90px" }}>Rate</th>
            <th style={{ ...th, width: "120px" }}>Amount</th>
            <th style={{ ...th, width: "40px" }}></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td style={td}>
                <input style={cellInput} value={row.scope || ""} onChange={(e) => update(i, "scope", e.target.value)} />
              </td>
              <td style={td}>
                <input style={cellInput} value={row.area || ""} onChange={(e) => update(i, "area", e.target.value)} />
              </td>
              <td style={td}>
                <input style={cellInput} value={row.rate || ""} onChange={(e) => update(i, "rate", e.target.value)} />
              </td>
              <td style={td}>
                <input
                  style={cellInput}
                  value={row.amount !== undefined && row.amount !== "" ? row.amount : computeAmount(row) || ""}
                  onChange={(e) => update(i, "amount", e.target.value)}
                  placeholder="auto"
                />
              </td>
              <td style={td}>
                <button type="button" onClick={() => removeRow(i)} style={{ ...dangerBtnStyle, padding: "4px 8px" }}>
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
        <button type="button" onClick={addRow} style={btnStyle}>
          + Add Payment Row
        </button>
        <strong style={{ fontSize: "15px" }}>Grand Total: ₹ {formatINR(grandTotal)}</strong>
      </div>
    </div>
  );
}

// ---------------- Payment Milestones ----------------
export function Milestones({ formData, setFormData }) {
  useEffect(() => {
    if (!formData.milestones) {
      setFormData((prev) => ({ ...prev, milestones: DEFAULT_MILESTONES }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const milestones = formData.milestones || [];
  const grandTotal = computeGrandTotal(formData.paymentRows || []);

  const update = (i, field, value) => {
    const next = milestones.map((m, idx) => (idx === i ? { ...m, [field]: value } : m));
    setFormData({ ...formData, milestones: next });
  };
  const addRow = () =>
    setFormData({ ...formData, milestones: [...milestones, { percentage: "", description: "" }] });
  const removeRow = (i) =>
    setFormData({ ...formData, milestones: milestones.filter((_, idx) => idx !== i) });

  const pctTotal = milestones.reduce((s, m) => s + (Number(m.percentage) || 0), 0);

  return (
    <div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ ...th, width: "80px" }}>%</th>
            <th style={th}>Description</th>
            <th style={{ ...th, width: "130px" }}>Amount</th>
            <th style={{ ...th, width: "40px" }}></th>
          </tr>
        </thead>
        <tbody>
          {milestones.map((m, i) => (
            <tr key={i}>
              <td style={td}>
                <input style={cellInput} value={m.percentage || ""} onChange={(e) => update(i, "percentage", e.target.value)} />
              </td>
              <td style={td}>
                <input style={cellInput} value={m.description || ""} onChange={(e) => update(i, "description", e.target.value)} />
              </td>
              <td style={{ ...td, fontSize: "14px" }}>
                ₹ {formatINR((grandTotal * (Number(m.percentage) || 0)) / 100)}
              </td>
              <td style={td}>
                <button type="button" onClick={() => removeRow(i)} style={{ ...dangerBtnStyle, padding: "4px 8px" }}>
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
        <button type="button" onClick={addRow} style={btnStyle}>
          + Add Milestone
        </button>
        <span style={{ fontSize: "13px", color: pctTotal === 100 ? "#2a8c80" : "#dc2626" }}>
          Total: {pctTotal}% {pctTotal !== 100 ? "(should be 100%)" : "✓"}
        </span>
      </div>
    </div>
  );
}
