// src/pages/ProjectDetails.js
// Project Name and Agreement No. also feed the PDF header; both are optional
// and the header simply omits whatever is left blank.
import { Field, SelectField, grid2 } from "../components/fields";
import { PLOT_FACING_OPTIONS } from "../Services/defaults";

function ProjectDetails({ formData, setFormData }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div style={grid2}>
      <Field label="Project Name" name="projectName" placeholder="Shown in the PDF header" formData={formData} onChange={handleChange} />
      <Field label="Agreement No." name="agreementNumber" placeholder="Shown in the PDF header" formData={formData} onChange={handleChange} />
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
