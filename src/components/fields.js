// src/components/fields.js
// Small reusable labelled inputs + shared styles. Keeps page code terse.

export const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "8px 10px",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  fontSize: "14px",
  background: "#fff",
};

export const labelStyle = {
  display: "block",
  fontSize: "13px",
  fontWeight: 600,
  color: "#374151",
  marginBottom: "4px",
};

export const grid2 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "14px",
};

export const btnStyle = {
  padding: "8px 14px",
  border: "1px solid #2a8c80",
  background: "#fff",
  color: "#2a8c80",
  borderRadius: "8px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
};

export const dangerBtnStyle = {
  ...btnStyle,
  border: "1px solid #dc2626",
  color: "#dc2626",
};

// Labelled text/number/date/email input bound to flat formData.
// `suggestions` renders a datalist: the builder may pick one, but nothing is
// ever pre-selected, and the placeholder is a hint only - it is never saved
// and never printed.
export function Field({ label, name, formData, onChange, type = "text", placeholder, suggestions, ...rest }) {
  const listId = suggestions && suggestions.length ? `${name}-options` : undefined;
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input
        type={type}
        name={name}
        placeholder={placeholder || label}
        value={formData[name] || ""}
        onChange={onChange}
        style={inputStyle}
        list={listId}
        {...rest}
      />
      {listId && (
        <datalist id={listId}>
          {suggestions.map((opt) => (
            <option key={opt} value={opt} />
          ))}
        </datalist>
      )}
    </div>
  );
}

// Labelled select bound to flat formData.
export function SelectField({ label, name, formData, onChange, options, includeOther }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <select name={name} value={formData[name] || ""} onChange={onChange} style={inputStyle}>
        <option value="">Select {label}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
        {includeOther && <option value="Other">Other</option>}
      </select>
    </div>
  );
}
