// src/pages/Consents.js
// Generic consent section: predefined checkbox clauses + unlimited custom clauses.
// Reused for both Client Consent (page 10) and Contractor Consent (page 11).
import { btnStyle, dangerBtnStyle, inputStyle } from "../components/fields";

function ConsentSection({ formData, setFormData, checksKey, customKey, items, intro, addLabel }) {
  // Predefined clauses default to checked when undefined.
  const isChecked = (key) => {
    const map = formData[checksKey] || {};
    return map[key] === undefined ? true : map[key];
  };

  const toggle = (key) => {
    const map = formData[checksKey] || {};
    setFormData({ ...formData, [checksKey]: { ...map, [key]: !isChecked(key) } });
  };

  const custom = formData[customKey] || [];

  const addCustom = () => setFormData({ ...formData, [customKey]: [...custom, ""] });

  const updateCustom = (i, value) => {
    const next = [...custom];
    next[i] = value;
    setFormData({ ...formData, [customKey]: next });
  };

  const removeCustom = (i) => {
    setFormData({ ...formData, [customKey]: custom.filter((_, idx) => idx !== i) });
  };

  return (
    <div>
      {intro && <p style={{ fontSize: "14px", color: "#374151", marginTop: 0 }}>{intro}</p>}

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {items.map((item) => (
          <label key={item.key} style={{ display: "flex", gap: "8px", fontSize: "14px", alignItems: "flex-start" }}>
            <input
              type="checkbox"
              checked={isChecked(item.key)}
              onChange={() => toggle(item.key)}
              style={{ marginTop: "3px" }}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>

      <div style={{ marginTop: "16px" }}>
        {custom.map((text, i) => (
          <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "10px", alignItems: "flex-start" }}>
            <textarea
              value={text}
              onChange={(e) => updateCustom(i, e.target.value)}
              placeholder="Enter custom clause..."
              rows={2}
              style={{ ...inputStyle, resize: "vertical" }}
            />
            <button type="button" onClick={() => removeCustom(i)} style={dangerBtnStyle}>
              ✕
            </button>
          </div>
        ))}
        <button type="button" onClick={addCustom} style={btnStyle}>
          + {addLabel}
        </button>
      </div>
    </div>
  );
}

export default ConsentSection;
