// src/pages/Payment.js
// Terms of Payment table + Payment Milestones.
// No scope, area, rate, amount or percentage is ever pre-filled: commercial
// terms must be typed in (or explicitly loaded from the suggested schedule and
// then reviewed) before they can reach the agreement.
import { useEffect } from "react";
import { btnStyle, dangerBtnStyle, inputStyle } from "../components/fields";
import {
  SUGGESTED_MILESTONES,
  computeAmount,
  computeGrandTotal,
  formatINR,
} from "../Services/defaults";

const EMPTY_PAYMENT_ROW = { scope: "", area: "", rate: "", amount: "" };

const cellInput = { ...inputStyle, padding: "6px 8px" };
const th = { textAlign: "left", padding: "8px", fontSize: "13px", color: "#374151", borderBottom: "2px solid #e5e7eb" };
const td = { padding: "6px", borderBottom: "1px solid #f1f1f1", verticalAlign: "top" };

// ---------------- Terms of Payment table ----------------
export function PaymentTable({ formData, setFormData }) {
  useEffect(() => {
    if (!formData.paymentRows) {
      setFormData((prev) => ({ ...prev, paymentRows: [{ ...EMPTY_PAYMENT_ROW }] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = formData.paymentRows || [];

  const update = (i, field, value) => {
    const next = rows.map((r, idx) => (idx === i ? { ...r, [field]: value } : r));
    setFormData({ ...formData, paymentRows: next });
  };
  const addRow = () =>
    setFormData({ ...formData, paymentRows: [...rows, { ...EMPTY_PAYMENT_ROW }] });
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
      setFormData((prev) => ({ ...prev, milestones: [] }));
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
  // Explicit opt-in: the suggested schedule is appended only on a click, and
  // every row stays editable afterwards.
  const loadSuggested = () =>
    setFormData({
      ...formData,
      milestones: [...milestones, ...SUGGESTED_MILESTONES.map((m) => ({ ...m }))],
    });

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

      {milestones.length === 0 && (
        <p style={{ fontSize: "13px", color: "#6b7280", margin: "8px 0" }}>
          No milestones yet. Add your own, or load the suggested schedule and edit it - nothing is
          applied to the agreement until it appears in this table.
        </p>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px", gap: "10px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: "10px" }}>
          <button type="button" onClick={addRow} style={btnStyle}>
            + Add Milestone
          </button>
          <button type="button" onClick={loadSuggested} style={btnStyle}>
            Load suggested schedule
          </button>
        </div>
        <span style={{ fontSize: "13px", color: pctTotal === 100 ? "#2a8c80" : "#dc2626" }}>
          Total: {pctTotal}% {pctTotal !== 100 ? "(should be 100%)" : "✓"}
        </span>
      </div>
    </div>
  );
}
