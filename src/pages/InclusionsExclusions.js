// src/pages/InclusionsExclusions.js
// Page 9: clauses as checkboxes; only checked ones render in the PDF.
import { EXCLUSIONS, INCLUSIONS } from "../Services/defaults";

function InclusionsExclusions({ formData, setFormData }) {
  // Stored as { [key]: true }. Default = checked when undefined (matches sample).
  const isChecked = (bucket, key) => {
    const map = formData[bucket] || {};
    return map[key] === undefined ? true : map[key];
  };

  const toggle = (bucket, key) => {
    const map = formData[bucket] || {};
    setFormData({
      ...formData,
      [bucket]: { ...map, [key]: !isChecked(bucket, key) },
    });
  };

  const renderList = (bucket, items) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {items.map((item) => (
        <label key={item.key} style={{ display: "flex", gap: "8px", fontSize: "14px", alignItems: "flex-start" }}>
          <input
            type="checkbox"
            checked={isChecked(bucket, item.key)}
            onChange={() => toggle(bucket, item.key)}
            style={{ marginTop: "3px" }}
          />
          <span>{item.label}</span>
        </label>
      ))}
    </div>
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
      <div>
        <h3 style={{ margin: "0 0 10px", fontSize: "15px", color: "#dc2626" }}>Exclusions</h3>
        {renderList("exclusions", EXCLUSIONS)}
      </div>
      <div>
        <h3 style={{ margin: "0 0 10px", fontSize: "15px", color: "#2a8c80" }}>Inclusions</h3>
        {renderList("inclusions", INCLUSIONS)}
      </div>
    </div>
  );
}

export default InclusionsExclusions;
