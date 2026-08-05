// src/pages/ScopeWork.js
// Scope of Work is a two-column table - Scope of Work | Description.
// The four material rows come from the dropdowns; every other row is a named
// scope item the builder adds (scope name first, then description).
// Nothing is printed automatically; blank rows are dropped.
import { useState } from "react";
import { btnStyle, dangerBtnStyle, grid2, inputStyle, labelStyle } from "../components/fields";
import { ClauseList } from "../components/ClauseList";
import { SCOPE_OPTIONS, SCOPE_MATERIALS, SCOPE_SUGGESTED_LINES, material } from "../Services/defaults";

const th = {
  textAlign: "left",
  padding: "8px 10px",
  fontSize: "12px",
  fontWeight: 700,
  letterSpacing: "0.03em",
  textTransform: "uppercase",
  color: "#374151",
  background: "#f3f6f5",
  borderBottom: "1px solid #e5e7eb",
};

const td = { padding: "8px 10px", borderBottom: "1px solid #f1f1f1", verticalAlign: "middle", fontSize: "14px" };

function ScopeWork({ formData, setFormData }) {
  const [draft, setDraft] = useState({ scope: "", description: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const items = formData.scopeItems || [];
  const setItems = (next) => setFormData((prev) => ({ ...prev, scopeItems: next }));

  const addItem = () => {
    if (!draft.scope.trim() && !draft.description.trim()) return;
    setItems([...items, { id: Date.now(), scope: draft.scope.trim(), description: draft.description.trim() }]);
    setDraft({ scope: "", description: "" });
  };

  const updateItem = (id, field, value) =>
    setItems(items.map((it) => (it.id === id ? { ...it, [field]: value } : it)));

  const removeItem = (id) => setItems(items.filter((it) => it.id !== id));

  // Material dropdown + conditional "Other" text box, rendered inside the
  // Description cell of its fixed row.
  const materialCell = (name) => (
    <div>
      <select
        name={name}
        value={formData[name] || ""}
        onChange={handleChange}
        style={{ ...inputStyle, padding: "6px 8px" }}
      >
        <option value="">Not selected</option>
        {SCOPE_OPTIONS[name].map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
        <option value="Other">Other</option>
      </select>
      {formData[name] === "Other" && (
        <input
          type="text"
          name={`${name}Other`}
          placeholder="Enter the material actually used"
          value={formData[`${name}Other`] || ""}
          onChange={handleChange}
          style={{ ...inputStyle, padding: "6px 8px", marginTop: "6px" }}
        />
      )}
    </div>
  );

  return (
    <div>
      <p style={{ fontSize: "13px", color: "#6b7280", marginTop: 0 }}>
        This table prints in the agreement exactly as shown. Rows you leave blank are omitted.
      </p>

      <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
        <thead>
          <tr>
            <th style={{ ...th, width: "34%" }}>Scope of Work</th>
            <th style={th}>Description</th>
            <th style={{ ...th, width: "44px" }} />
          </tr>
        </thead>
        <tbody>
          {SCOPE_MATERIALS.map((m) => (
            <tr key={m.name}>
              <td style={{ ...td, fontWeight: 600 }}>{m.label}</td>
              <td style={td}>
                {materialCell(m.name)}
                {m.extra === "steelGrade" && material(formData, m.name) && (
                  <div style={{ fontSize: "11px", color: "#9ca3af", marginTop: "4px" }}>
                    Grade is taken from Specification of Work → RCC Work
                    {formData.steelGrade ? ` (${formData.steelGrade})` : ""}
                  </div>
                )}
              </td>
              <td style={td} />
            </tr>
          ))}

          {items.map((item) => (
            <tr key={item.id}>
              <td style={td}>
                <input
                  style={{ ...inputStyle, padding: "6px 8px" }}
                  value={item.scope || ""}
                  placeholder="Scope name"
                  onChange={(e) => updateItem(item.id, "scope", e.target.value)}
                />
              </td>
              <td style={td}>
                <input
                  style={{ ...inputStyle, padding: "6px 8px" }}
                  value={item.description || ""}
                  placeholder="Description"
                  onChange={(e) => updateItem(item.id, "description", e.target.value)}
                />
              </td>
              <td style={td}>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  style={{ ...dangerBtnStyle, padding: "4px 8px" }}
                  aria-label="Remove scope item"
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Add a scope item: name first, then description. */}
      <div
        style={{
          marginTop: "16px",
          padding: "14px",
          border: "1px dashed #d1d5db",
          borderRadius: "10px",
          background: "#fafafa",
        }}
      >
        <label style={{ ...labelStyle, color: "#2a8c80" }}>Add Scope Item</label>
        <div style={{ ...grid2, marginTop: "8px" }}>
          <div>
            <label style={labelStyle}>Scope of Work</label>
            <input
              style={inputStyle}
              value={draft.scope}
              placeholder="e.g. Wall Thickness"
              onChange={(e) => setDraft((p) => ({ ...p, scope: e.target.value }))}
            />
          </div>
          <div>
            <label style={labelStyle}>Description</label>
            <input
              style={inputStyle}
              value={draft.description}
              placeholder="e.g. 9 inch"
              onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addItem();
                }
              }}
            />
          </div>
        </div>
        <button type="button" onClick={addItem} style={{ ...btnStyle, marginTop: "12px" }}>
          + Add to Scope Table
        </button>
      </div>

      <div style={{ marginTop: "22px" }}>
        <label style={{ ...labelStyle, color: "#2a8c80" }}>Scope Clauses</label>
        <p style={{ fontSize: "12px", color: "#6b7280", margin: "0 0 8px" }}>
          Printed as bullet points below the table.
        </p>
        <ClauseList
          value={formData.scopeLines || []}
          onChange={(next) => setFormData((prev) => ({ ...prev, scopeLines: next }))}
          suggestions={SCOPE_SUGGESTED_LINES}
          addLabel="Add Scope Clause"
          placeholder="e.g. Earth work in excavations and back fill for foundations."
        />
      </div>
    </div>
  );
}

export default ScopeWork;
