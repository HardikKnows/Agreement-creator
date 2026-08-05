// src/components/ClauseList.js
// Two reusable clause editors shared by Scope, Specification, Inclusions/
// Exclusions and Consents.
//
//  ClauseList        - builder-owned list of free-text lines. Suggested wording
//                      can be inserted with one click and is fully editable
//                      afterwards, so nothing reaches the PDF unedited unless
//                      the builder chose it.
//  EditableChecklist - predefined contractual clauses: tick to include, and the
//                      wording itself can be adjusted per agreement.
import { btnStyle, dangerBtnStyle, inputStyle, labelStyle } from "./fields";

const chipStyle = {
  ...btnStyle,
  padding: "6px 10px",
  fontSize: "12px",
  fontWeight: 500,
  textAlign: "left",
  whiteSpace: "normal",
  lineHeight: 1.35,
};

export function ClauseList({
  value = [],
  onChange,
  suggestions = [],
  addLabel = "Add clause",
  placeholder = "Enter clause...",
  suggestionsLabel = "Insert suggested wording",
  rows = 2,
}) {
  const update = (i, text) => onChange(value.map((v, idx) => (idx === i ? text : v)));
  const remove = (i) => onChange(value.filter((_, idx) => idx !== i));
  const append = (text) => onChange([...value, text]);

  return (
    <div>
      {value.map((text, i) => (
        <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "8px", alignItems: "flex-start" }}>
          <textarea
            value={text}
            onChange={(e) => update(i, e.target.value)}
            placeholder={placeholder}
            rows={rows}
            style={{ ...inputStyle, resize: "vertical" }}
          />
          <button type="button" onClick={() => remove(i)} style={dangerBtnStyle} aria-label="Remove clause">
            ✕
          </button>
        </div>
      ))}

      <button type="button" onClick={() => append("")} style={btnStyle}>
        + {addLabel}
      </button>

      {suggestions.length > 0 && (
        <details style={{ marginTop: "12px" }}>
          <summary style={{ ...labelStyle, cursor: "pointer", color: "#2a8c80", marginBottom: 0 }}>
            {suggestionsLabel}
          </summary>
          <p style={{ fontSize: "12px", color: "#6b7280", margin: "8px 0" }}>
            Nothing below is added to the agreement until you insert it. Blanks (____) must be
            filled in with the values that actually apply to this project.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {suggestions.map((s, i) => (
              <button key={i} type="button" onClick={() => append(s)} style={chipStyle}>
                + {s}
              </button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export function EditableChecklist({ items, checks = {}, texts = {}, bucket, onToggle, onTextChange }) {
  const isChecked = (key) => (checks[key] === undefined ? true : checks[key]);
  const textOf = (item) => {
    const override = texts[`${bucket}.${item.key}`];
    return override === undefined ? item.label : override;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {items.map((item) => {
        const checked = isChecked(item.key);
        return (
          <div key={item.key} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggle(item.key)}
              style={{ marginTop: "10px" }}
            />
            <textarea
              value={textOf(item)}
              onChange={(e) => onTextChange(`${bucket}.${item.key}`, e.target.value)}
              rows={2}
              disabled={!checked}
              style={{
                ...inputStyle,
                resize: "vertical",
                fontSize: "13px",
                background: checked ? "#fff" : "#f9fafb",
                color: checked ? "#111827" : "#9ca3af",
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

export default ClauseList;
