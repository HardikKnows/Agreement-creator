// src/pages/ScopeWork.js
import { Field, SelectField, grid2, inputStyle, labelStyle } from "../components/fields";
import { SCOPE_OPTIONS, SCOPE_STATIC_LINES } from "../Services/defaults";

function ScopeWork({ formData, setFormData }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Dropdown + conditional "Other" text box.
  const renderMaterial = (label, name) => (
    <div>
      <SelectField
        label={label}
        name={name}
        formData={formData}
        onChange={handleChange}
        options={SCOPE_OPTIONS[name]}
        includeOther
      />
      {formData[name] === "Other" && (
        <input
          type="text"
          name={`${name}Other`}
          placeholder={`Enter custom ${label.toLowerCase()}`}
          value={formData[`${name}Other`] || ""}
          onChange={handleChange}
          style={{ ...inputStyle, marginTop: "8px" }}
        />
      )}
    </div>
  );

  return (
    <div>
      <div style={grid2}>
        {renderMaterial("Cement", "cement")}
        {renderMaterial("Bricks", "bricks")}
        {renderMaterial("Steel", "steel")}
        {renderMaterial("Wood", "wood")}
        <Field
          label="Structural Warranty (Years)"
          name="structuralWarrantyYears"
          type="number"
          min="0"
          placeholder="1"
          formData={formData}
          onChange={handleChange}
        />
      </div>

      <div style={{ marginTop: "16px" }}>
        <label style={labelStyle}>Fixed scope items (always included)</label>
        <ul style={{ margin: 0, paddingLeft: "20px", color: "#6b7280", fontSize: "13px" }}>
          {SCOPE_STATIC_LINES.map((line, i) => (
            <li key={i} style={{ marginBottom: "2px" }}>{line}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default ScopeWork;
