// src/pages/Specifications.js
// Specification of Work, organised into the same categories and sub-groups the
// PDF prints (Foundation / Brick / RCC / Wood / Plaster / General).
//
// Every field starts EMPTY: the greyed text inside an input is a hint, not a
// value, and nothing is written to the PDF unless the builder types it here.
// Rows marked "from <step>" are values entered elsewhere in the form and are
// shown read-only so the same fact is never captured twice.
import { useState } from "react";
import { Field, grid2, labelStyle, inputStyle } from "../components/fields";
import { ClauseList } from "../components/ClauseList";
import { SPEC_SECTIONS, SPEC_SUGGESTED_CLAUSES, value as val } from "../Services/defaults";

const cardStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: "10px",
  padding: "14px 16px 4px",
  marginBottom: "14px",
  background: "#fff",
};

const groupTitleStyle = {
  fontSize: "12px",
  fontWeight: 700,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  color: "#2a8c80",
  margin: "6px 0 8px",
};

function Specifications({ formData, setFormData }) {
  const [customSpecTitle, setCustomSpecTitle] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isEnabled = (key) => formData.specificationChecks?.[key] ?? true;

  const toggleSpec = (key) =>
    setFormData((prev) => ({
      ...prev,
      specificationChecks: {
        ...(prev.specificationChecks || {}),
        [key]: !(prev.specificationChecks?.[key] ?? true),
      },
    }));

  const toggleCustomSpec = (id) =>
    setFormData((prev) => ({
      ...prev,
      customSpecificationChecks: {
        ...(prev.customSpecificationChecks || {}),
        [id]: !(prev.customSpecificationChecks?.[id] ?? true),
      },
    }));

  const addCustomSpec = () => {
    if (!customSpecTitle.trim()) return;
    setFormData((prev) => ({
      ...prev,
      customSpecifications: [
        ...(prev.customSpecifications || []),
        { id: Date.now(), title: customSpecTitle.trim() },
      ],
    }));
    setCustomSpecTitle("");
  };

  const removeCustomSpec = (id) =>
    setFormData((prev) => ({
      ...prev,
      customSpecifications: (prev.customSpecifications || []).filter((s) => s.id !== id),
    }));

  const renderField = (field, i) => {
    // Value owned by another step - displayed, never re-entered.
    if (field.derive) {
      const current = val(field.derive(formData));
      return (
        <div key={`derived-${field.label}-${i}`}>
          <label style={labelStyle}>{field.label}</label>
          <div
            style={{
              ...inputStyle,
              background: "#f9fafb",
              color: current ? "#111827" : "#9ca3af",
              minHeight: "36px",
              display: "flex",
              alignItems: "center",
            }}
          >
            {current || "Not selected"}
          </div>
          <div style={{ fontSize: "11px", color: "#9ca3af", marginTop: "4px" }}>from {field.source}</div>
        </div>
      );
    }

    if (field.inputs) {
      return field.inputs.map((sub) => (
        <Field
          key={sub.name}
          label={sub.label}
          name={sub.name}
          placeholder={sub.hint || sub.label}
          formData={formData}
          onChange={handleChange}
        />
      ));
    }

    if (field.type === "notes") {
      return (
        <div key={field.name} style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>{field.label}</label>
          <textarea
            name={field.name}
            value={formData[field.name] || ""}
            onChange={handleChange}
            rows={3}
            placeholder="Printed exactly as written. Leave empty to omit."
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </div>
      );
    }

    return (
      <Field
        key={field.name}
        label={field.label}
        name={field.name}
        placeholder={field.hint || field.label}
        suggestions={field.suggestions}
        formData={formData}
        onChange={handleChange}
      />
    );
  };

  return (
    <div>
      <p style={{ fontSize: "13px", color: "#6b7280", marginTop: 0 }}>
        Grey text inside a box is only an example. Anything you leave blank is left out of the
        agreement entirely - no construction method, thickness or ratio is ever assumed. Each
        category prints as its own block and is never split across two pages.
      </p>

      <div style={{ marginBottom: "20px" }}>
        <label style={{ ...labelStyle, color: "#2a8c80" }}>General Specification Clauses</label>
        <ClauseList
          value={formData.generalSpecClauses || []}
          onChange={(next) => setFormData((prev) => ({ ...prev, generalSpecClauses: next }))}
          suggestions={SPEC_SUGGESTED_CLAUSES}
          addLabel="Add General Clause"
          placeholder="e.g. All RCC work will be of mixture 1:2:4."
        />
      </div>

      {SPEC_SECTIONS.map((section) => {
        const enabled = isEnabled(section.key);
        return (
          <div key={section.key} style={cardStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: enabled ? "12px" : "10px" }}>
              <input type="checkbox" checked={enabled} onChange={() => toggleSpec(section.key)} />
              <label style={{ ...labelStyle, color: "#111827", fontSize: "14px", marginBottom: 0 }}>
                {section.title}
              </label>
            </div>

            {enabled && (
              <>
                {section.fields?.length > 0 && <div style={grid2}>{section.fields.map(renderField)}</div>}
                {(section.groups || []).map((group) => (
                  <div key={group.key} style={{ marginTop: "14px" }}>
                    <div style={groupTitleStyle}>{group.title}</div>
                    <div style={grid2}>{group.fields.map(renderField)}</div>
                  </div>
                ))}
                <div style={{ height: "10px" }} />
              </>
            )}
          </div>
        );
      })}

      <div style={{ marginTop: "20px" }}>
        <label style={{ ...labelStyle, color: "#2a8c80" }}>Add Custom Specification Section</label>

        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
          <input
            type="text"
            value={customSpecTitle}
            onChange={(e) => setCustomSpecTitle(e.target.value)}
            placeholder="e.g. Rain Water Harvesting"
            style={{ ...inputStyle, flex: 1 }}
          />
          <button
            type="button"
            onClick={addCustomSpec}
            style={{
              padding: "10px 16px",
              background: "#2a8c80",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Add More
          </button>
        </div>

        {(formData.customSpecifications || []).map((item) => {
          const enabled = formData.customSpecificationChecks?.[item.id] ?? true;
          return (
            <div key={item.id} style={{ ...cardStyle, marginTop: "14px", padding: "12px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <input type="checkbox" checked={enabled} onChange={() => toggleCustomSpec(item.id)} />
                <span style={{ fontSize: "14px", fontWeight: 600 }}>{item.title}</span>
                <button
                  type="button"
                  onClick={() => removeCustomSpec(item.id)}
                  style={{ marginLeft: "auto", border: "none", background: "none", color: "#dc2626", cursor: "pointer" }}
                >
                  ✕
                </button>
              </div>

              {enabled && (
                <textarea
                  name={`customSpecNote_${item.id}`}
                  value={formData[`customSpecNote_${item.id}`] || ""}
                  onChange={handleChange}
                  placeholder={`Details for ${item.title}`}
                  rows={3}
                  style={{ ...inputStyle, resize: "vertical", margin: "8px 0" }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Specifications;
