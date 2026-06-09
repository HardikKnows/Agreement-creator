// src/pages/FloorPlan.js
// Replaces PDF pages 2-4: user uploads their floor-plan PDF, appended at the end.
function FloorPlan({ formData, setFormData }) {
  const handleFile = (e) => {
    const file = e.target.files[0] || null;
    setFormData({ ...formData, floorPlanFile: file });
  };

  const clear = () => setFormData({ ...formData, floorPlanFile: null });

  const file = formData.floorPlanFile;

  return (
    <div>
      <p style={{ fontSize: "14px", color: "#374151", marginTop: 0 }}>
        Upload the floor plan / drawings PDF. Its pages will be appended at the end of the
        generated agreement.
      </p>
      <input type="file" accept="application/pdf" onChange={handleFile} />
      {file && (
        <div style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "14px", color: "#2a8c80" }}>
            ✓ {file.name} ({Math.round(file.size / 1024)} KB)
          </span>
          <button
            type="button"
            onClick={clear}
            style={{ border: "none", background: "none", color: "#dc2626", cursor: "pointer", fontSize: "13px" }}
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}

export default FloorPlan;
