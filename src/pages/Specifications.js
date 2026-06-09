// src/pages/Specifications.js
// Page 7-8: every numeric specification is editable, seeded with PDF defaults.
import { useEffect } from "react";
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

  const group = (title, fields) => (
    <div style={{ marginBottom: "18px" }}>
      <label style={{ ...labelStyle, color: "#2a8c80", fontSize: "14px" }}>{title}</label>
      <div style={grid2}>
        {fields.map(([label, name]) => (
          <Field key={name} label={label} name={name} formData={formData} onChange={handleChange} />
        ))}
      </div>
    </div>
  );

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
    </div>
  );
}

export default Specifications;
