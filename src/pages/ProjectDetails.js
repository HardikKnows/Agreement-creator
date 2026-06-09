// src/pages/ProjectDetails.js
import { Field, SelectField, grid2 } from "../components/fields";
import { PLOT_FACING_OPTIONS } from "../Services/defaults";

function ProjectDetails({ formData, setFormData }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  return (
    <div style={grid2}>
      <Field label="Total Plot Area (sq. ft.)" name="plotArea" formData={formData} onChange={handleChange} />
      <Field label="Covered Area (sq. ft.)" name="coveredArea" formData={formData} onChange={handleChange} />
      <SelectField label="Plot Facing" name="plotFacing" formData={formData} onChange={handleChange} options={PLOT_FACING_OPTIONS} />
      <SelectField
        label="Construction Type"
        name="constructionType"
        formData={formData}
        onChange={handleChange}
        options={["Residential", "Commercial", "Farm House", "Renovation"]}
      />
      <div style={{ gridColumn: "1 / -1" }}>
        <Field label="Project Address" name="projectAddress" formData={formData} onChange={handleChange} />
      </div>
    </div>
  );
}

export default ProjectDetails;
