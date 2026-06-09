// src/pages/InclusionsExclusions.js
// Page 9: clauses as checkboxes; only checked ones render in the PDF.
// Plus unlimited custom inclusions/exclusions.
import { EXCLUSIONS, INCLUSIONS } from "../Services/defaults";
import { btnStyle, dangerBtnStyle, inputStyle } from "../components/fields";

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

  // ---- Custom entries (unlimited) ----
  const customRenderer = (customKey, addLabel) => {
    const custom = formData[customKey] || [];
    const add = () => setFormData({ ...formData, [customKey]: [...custom, ""] });
    const updateItem = (i, value) => {
      const next = [...custom];
      next[i] = value;
      setFormData({ ...formData, [customKey]: next });
    };
    const remove = (i) =>
      setFormData({ ...formData, [customKey]: custom.filter((_, idx) => idx !== i) });

    return (
      <div style={{ marginTop: "12px" }}>
        {custom.map((text, i) => (
          <div key={i} style={{ display: "flex", gap: "6px", marginBottom: "8px" }}>
            <input
              style={inputStyle}
              value={text}
              placeholder="Custom entry..."
              onChange={(e) => updateItem(i, e.target.value)}
            />
            <button type="button" onClick={() => remove(i)} style={{ ...dangerBtnStyle, padding: "4px 8px" }}>
              ✕
            </button>
          </div>
        ))}
        <button type="button" onClick={add} style={btnStyle}>
          + {addLabel}
        </button>
      </div>
    );
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
      <div>
        <h3 style={{ margin: "0 0 10px", fontSize: "15px", color: "#dc2626" }}>Exclusions</h3>
        {renderList("exclusions", EXCLUSIONS)}
        {customRenderer("exclusionsCustom", "Add Exclusion")}
      </div>
      <div>
        <h3 style={{ margin: "0 0 10px", fontSize: "15px", color: "#2a8c80" }}>Inclusions</h3>
        {renderList("inclusions", INCLUSIONS)}
        {customRenderer("inclusionsCustom", "Add Inclusion")}
      </div>
    </div>
  );
}

export default InclusionsExclusions;
