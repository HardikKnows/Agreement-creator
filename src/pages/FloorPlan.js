// src/pages/FloorPlan.js
// Uploaded drawings. Each entry: { file, kind, title, insertAfterPage }.
// PDFs and images are both accepted; each uploaded page is placed on a full
// agreement page with the same header, footer, margins and page numbering.
import { btnStyle, dangerBtnStyle, inputStyle, labelStyle } from "../components/fields";
import { ATTACHMENT_AFTER_OPTIONS, ATTACHMENT_KINDS, ATTACHMENT_ACCEPT } from "../Services/defaults";

function FloorPlan({ formData, setFormData }) {
  const attachments = formData.attachments || [];

  const update = (i, patch) => {
    const next = attachments.map((a, idx) => (idx === i ? { ...a, ...patch } : a));
    setFormData({ ...formData, attachments: next });
  };

  const addAttachment = () =>
    setFormData({
      ...formData,
      attachments: [...attachments, { file: null, kind: ATTACHMENT_KINDS[0], title: "", insertAfterPage: "end" }],
    });

  const removeAttachment = (i) =>
    setFormData({ ...formData, attachments: attachments.filter((_, idx) => idx !== i) });

  return (
    <div>
      <p style={{ fontSize: "14px", color: "#374151", marginTop: 0 }}>
        Attach floor plans, elevations, structural drawings or any extra PDF/image. Each one is
        placed on its own agreement page - same header, same footer, and included in the
        continuous page numbering.
      </p>

      {attachments.length === 0 && (
        <p style={{ fontSize: "13px", color: "#9ca3af", fontStyle: "italic" }}>No drawings added yet.</p>
      )}

      {attachments.map((a, i) => (
        <div
          key={i}
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            padding: "14px",
            marginBottom: "12px",
            background: "#fafafa",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <strong style={{ fontSize: "13px", color: "#374151" }}>Drawing #{i + 1}</strong>
            <button type="button" onClick={() => removeAttachment(i)} style={{ ...dangerBtnStyle, padding: "4px 10px" }}>
              Remove
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
            <div>
              <label style={labelStyle}>File (PDF, PNG or JPG)</label>
              <input
                type="file"
                accept={ATTACHMENT_ACCEPT}
                onChange={(e) => update(i, { file: e.target.files[0] || null })}
              />
              {a.file && (
                <div style={{ fontSize: "12px", color: "#2a8c80", marginTop: "4px" }}>
                  ✓ {a.file.name} ({Math.round(a.file.size / 1024)} KB)
                </div>
              )}
            </div>

            <div>
              <label style={labelStyle}>Type</label>
              <select
                style={inputStyle}
                value={a.kind || ""}
                onChange={(e) => update(i, { kind: e.target.value })}
              >
                <option value="">No label</option>
                {ATTACHMENT_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Title (optional)</label>
              <input
                type="text"
                style={inputStyle}
                placeholder="e.g. Ground Floor"
                value={a.title || ""}
                onChange={(e) => update(i, { title: e.target.value })}
              />
            </div>

            <div>
              <label style={labelStyle}>Insert After Page</label>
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
        + Add Drawing
      </button>
    </div>
  );
}

export default FloorPlan;
