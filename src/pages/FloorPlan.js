// src/pages/FloorPlan.js
// Dynamic PDF attachments. Each entry: { file, title, insertAfterPage }.
// Pages are merged into the generated agreement at the chosen position.
import { btnStyle, dangerBtnStyle, inputStyle, labelStyle } from "../components/fields";
import { ATTACHMENT_AFTER_OPTIONS } from "../Services/defaults";

function FloorPlan({ formData, setFormData }) {
  const attachments = formData.attachments || [];

  const update = (i, patch) => {
    const next = attachments.map((a, idx) => (idx === i ? { ...a, ...patch } : a));
    setFormData({ ...formData, attachments: next });
  };

  const addAttachment = () =>
    setFormData({
      ...formData,
      attachments: [...attachments, { file: null, title: "", insertAfterPage: "end" }],
    });

  const removeAttachment = (i) =>
    setFormData({ ...formData, attachments: attachments.filter((_, idx) => idx !== i) });

  return (
    <div>
      <p style={{ fontSize: "14px", color: "#374151", marginTop: 0 }}>
        Attach floor plans, drawings or any extra PDFs. Each one is merged into the agreement at
        the position you choose.
      </p>

      {attachments.length === 0 && (
        <p style={{ fontSize: "13px", color: "#9ca3af", fontStyle: "italic" }}>No PDFs added yet.</p>
      )}

      {attachments.map((a, i) => (
        <div
          key={i}
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "14px",
            marginBottom: "12px",
            background: "#fafafa",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <strong style={{ fontSize: "13px", color: "#374151" }}>PDF #{i + 1}</strong>
            <button type="button" onClick={() => removeAttachment(i)} style={{ ...dangerBtnStyle, padding: "4px 10px" }}>
              Remove
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
            <div>
              <label style={labelStyle}>PDF File</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => update(i, { file: e.target.files[0] || null })}
              />
              {a.file && (
                <div style={{ fontSize: "12px", color: "#2a8c80", marginTop: "4px" }}>
                  ✓ {a.file.name} ({Math.round(a.file.size / 1024)} KB)
                </div>
              )}
            </div>

            <div>
              <label style={labelStyle}>Title (optional)</label>
              <input
                type="text"
                style={inputStyle}
                placeholder="e.g. Ground Floor Plan"
                value={a.title || ""}
                onChange={(e) => update(i, { title: e.target.value })}
              />
            </div>

            <div>
              <label style={labelStyle}>Append After Page</label>
              <select
                style={inputStyle}
                value={a.insertAfterPage}
                onChange={(e) => {
                  const v = e.target.value;
                  update(i, { insertAfterPage: v === "end" ? "end" : Number(v) });
                }}
              >
                {ATTACHMENT_AFTER_OPTIONS.map((opt) => (
                  <option key={String(opt.value)} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ))}

      <button type="button" onClick={addAttachment} style={btnStyle}>
        + Add PDF
      </button>
    </div>
  );
}

export default FloorPlan;
