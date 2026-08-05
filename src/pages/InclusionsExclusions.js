// src/pages/InclusionsExclusions.js
// Clauses as checkboxes; only checked ones render in the PDF. The wording of a
// predefined clause is editable so any product, pressure rating or standard it
// mentions is the builder's own statement, not a value baked into the app.
import { EXCLUSIONS, INCLUSIONS } from "../Services/defaults";
import { ClauseList, EditableChecklist } from "../components/ClauseList";

function InclusionsExclusions({ formData, setFormData }) {
  const toggle = (bucket, key) =>
    setFormData((prev) => {
      const map = prev[bucket] || {};
      return { ...prev, [bucket]: { ...map, [key]: !(map[key] === undefined ? true : map[key]) } };
    });

  const setClauseText = (path, text) =>
    setFormData((prev) => ({ ...prev, clauseText: { ...(prev.clauseText || {}), [path]: text } }));

  const setCustom = (customKey, next) =>
    setFormData((prev) => ({ ...prev, [customKey]: next }));

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
      <div>
        <h3 style={{ margin: "0 0 10px", fontSize: "15px", color: "#dc2626" }}>Exclusions</h3>
        <EditableChecklist
          items={EXCLUSIONS}
          bucket="exclusions"
          checks={formData.exclusions || {}}
          texts={formData.clauseText || {}}
          onToggle={(key) => toggle("exclusions", key)}
          onTextChange={setClauseText}
        />
        <div style={{ marginTop: "12px" }}>
          <ClauseList
            value={formData.exclusionsCustom || []}
            onChange={(next) => setCustom("exclusionsCustom", next)}
            addLabel="Add Exclusion"
            placeholder="Custom exclusion..."
          />
        </div>
      </div>

      <div>
        <h3 style={{ margin: "0 0 10px", fontSize: "15px", color: "#2a8c80" }}>Inclusions</h3>
        <EditableChecklist
          items={INCLUSIONS}
          bucket="inclusions"
          checks={formData.inclusions || {}}
          texts={formData.clauseText || {}}
          onToggle={(key) => toggle("inclusions", key)}
          onTextChange={setClauseText}
        />
        <div style={{ marginTop: "12px" }}>
          <ClauseList
            value={formData.inclusionsCustom || []}
            onChange={(next) => setCustom("inclusionsCustom", next)}
            addLabel="Add Inclusion"
            placeholder="Custom inclusion..."
          />
        </div>
      </div>
    </div>
  );
}

export default InclusionsExclusions;
