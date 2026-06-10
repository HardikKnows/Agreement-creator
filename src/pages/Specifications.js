// src/pages/Specifications.js
// Page 7-8: every numeric specification is editable, seeded with PDF defaults.
import { useEffect, useState } from "react";
import { Field, grid2, labelStyle } from "../components/fields";
import { SPEC_DEFAULTS } from "../Services/defaults";

function Specifications({ formData, setFormData }) {
  // Seed defaults once so the form opens pre-filled to match the original.
  useEffect(() => {
    if (!formData.__specSeeded) {
      setFormData((prev) => ({ ...SPEC_DEFAULTS, ...prev, __specSeeded: true }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleSpec = (key) => {
    setFormData((prev) => ({
      ...prev,
      specificationChecks: {
        ...(prev.specificationChecks || {}),
        [key]: !(prev.specificationChecks || {})[key],
      },
    }));
  };

  const toggleCustomSpec = (id) => {
    setFormData((prev) => ({
      ...prev,
      customSpecificationChecks: {
        ...(prev.customSpecificationChecks || {}),
        [id]: !((prev.customSpecificationChecks || {})[id] ?? true),
      },
    }));
  };

  const [customSpecTitle, setCustomSpecTitle] = useState("");

  const addCustomSpec = () => {
    if (!customSpecTitle.trim()) return;

    setFormData((prev) => ({
      ...prev,
      customSpecifications: [
        ...(prev.customSpecifications || []),
        {
          id: Date.now(),
          title: customSpecTitle,
        },
      ],
    }));

    setCustomSpecTitle("");
  };

  const group = (title, fields, key = title) => {
    const enabled = formData.specificationChecks?.[key] ?? true;

    return (
      <div style={{ marginBottom: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
          <input
            type="checkbox"
            checked={enabled}
            onChange={() => toggleSpec(key)}
          />
          <label style={{ ...labelStyle, color: "#2a8c80", fontSize: "14px" }}>
            {title}
          </label>
        </div>

        {enabled && (
          <div style={grid2}>
            {fields.map(([label, name]) => (
              <Field
                key={name}
                label={label}
                name={name}
                formData={formData}
                onChange={handleChange}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {group("Foundation Work", [
        ["Excavation Length", "excavationLength"],
        ["Excavation Width", "excavationWidth"],
        ["Excavation Depth", "excavationDepth"],
        ["Matting Dimensions", "foundationMatting"],
        ["Mortar Ratio", "foundationMortar"],
      ])}
      {group("Tie Beam", [
        ["Size", "tieBeamSize"],
        ["Number of Bars", "tieBeamBars"],
        ["Bars Used", "tieBeamBarSize"],
        ["Stirrup Bars", "tieBeamStirrups"],
        ["Spacing", "tieBeamSpacing"],
        ["Mortar Ratio", "tieBeamMortar"],
      ])}
      {group("Column Work", [
        ["Size", "columnSize"],
        ["Number of Bars", "columnBars"],
        ["Bars Used", "columnBarSize"],
        ["Stirrup Bars", "columnStirrups"],
        ["Spacing", "columnSpacing"],
        ["Mortar Ratio", "columnMortar"],
      ])}
      {group("Slab Details", [
        ["Matting Steel Bars", "slabMattingBars"],
        ["Beam Bars", "slabBeamBars"],
        ["Number of Bars", "slabBeamBarCount"],
        ["Spacing", "slabSpacing"],
        ["Mortar Ratio", "slabMortar"],
      ])}
      {group("Parapet Wall", [
        ["Height", "parapetHeight"],
        ["Mortar Ratio", "parapetMortar"],
      ])}

      {group("Plaster Work", [
        ["Plaster Ratio", "plasterRatio"],
      ])}

      {group("Below Tie Beam (Brick Work)", [
        ["Wall Thickness", "belowTieBeamWallThickness"],
        ["Mortar Ratio", "belowTieBeamMortar"],
      ])}

      {group("Above Tie Beam (Brick Work)", [
        ["Outer Wall Thickness", "outerWallThickness"],
        ["Inner Wall Thickness", "innerWallThickness"],
        ["Mortar Ratio", "aboveTieBeamMortar"],
      ])}

      {group("Mumty", [
        ["Mumty Notes", "mumtyNotes"],
      ])}

      {group("RCC Circular Septic Tank", [
        ["Tank Notes", "septicTankNotes"],
      ])}

      <div style={{ marginTop: "24px" }}>
        <label style={{ ...labelStyle, color: "#2a8c80" }}>
          Add Custom Specification Section
        </label>

        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
          <input
            type="text"
            value={customSpecTitle}
            onChange={(e) => setCustomSpecTitle(e.target.value)}
            placeholder="e.g. Rain Water Harvesting"
            style={{ flex: 1, padding: "10px" }}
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

        {(formData.customSpecifications || []).map((item) => (
          <div key={item.id} style={{ marginTop: "16px" }}>
            <div>
              <input
                type="checkbox"
                checked={formData.customSpecificationChecks?.[item.id] ?? true}
                onChange={() => toggleCustomSpec(item.id)}
              /> {item.title}
            </div>

            {(formData.customSpecificationChecks?.[item.id] ?? true) && (
              <textarea
                name={`customSpecNote_${item.id}`}
                value={formData[`customSpecNote_${item.id}`] || ""}
                onChange={handleChange}
                placeholder={`Notes for ${item.title}`}
                rows={3}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #d1d5db",
                  marginTop: "8px",
                  resize: "vertical",
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Specifications;
