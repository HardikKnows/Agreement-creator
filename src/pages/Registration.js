// src/pages/Registration.js
import { Field, SelectField, grid2, labelStyle } from "../components/fields";

const WORK_TYPES = [
  "New Construction",
  "Renovation",
  "Plan & Designing",
  "Interior",
  "Supervision & Consultation",
];

function Registration({ formData, setFormData }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const toggleWorkType = (type) => {
    const current = formData.workTypes || {};
    setFormData({
      ...formData,
      workTypes: { ...current, [type]: !current[type] },
    });
  };

  return (
    <div style={grid2}>
      <Field label="Registration Date" name="registrationDate" type="date" formData={formData} onChange={handleChange} />
      <Field label="Location" name="location" formData={formData} onChange={handleChange} />
      <Field label="First Name" name="firstName" formData={formData} onChange={handleChange} />
      <Field label="Last Name" name="lastName" formData={formData} onChange={handleChange} />
      <Field label="Date of Birth" name="dob" type="date" formData={formData} onChange={handleChange} />
      <Field label="Email" name="email" type="email" formData={formData} onChange={handleChange} />
      <SelectField label="Gender" name="gender" formData={formData} onChange={handleChange} options={["Male", "Female"]} />
      <Field label="Phone Number" name="phone" formData={formData} onChange={handleChange} />
      <SelectField
        label="Identity Type"
        name="identityType"
        formData={formData}
        onChange={handleChange}
        options={["Aadhaar", "PAN", "Driving Licence", "Voter ID"]}
      />
      <Field label="Identity Number" name="identityNumber" formData={formData} onChange={handleChange} />
      <Field label="Occupation" name="occupation" formData={formData} onChange={handleChange} />
      <Field label="Present Address" name="address" formData={formData} onChange={handleChange} />
      <Field label="City" name="city" formData={formData} onChange={handleChange} />
      <Field label="State" name="state" formData={formData} onChange={handleChange} />
      <Field label="Zip Code" name="zipCode" formData={formData} onChange={handleChange} />

      <div style={{ gridColumn: "1 / -1" }}>
        <label style={labelStyle}>Work Type</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
          {WORK_TYPES.map((type) => (
            <label key={type} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px" }}>
              <input
                type="checkbox"
                checked={!!(formData.workTypes && formData.workTypes[type])}
                onChange={() => toggleWorkType(type)}
              />
              {type}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Registration;
