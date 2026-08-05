// src/pages/Consents.js
// Generic consent section: predefined clauses (tick to include, wording
// editable) plus unlimited custom clauses.
// Reused for both Client Consent and Contractor Consent.
import { ClauseList, EditableChecklist } from "../components/ClauseList";

function ConsentSection({ formData, setFormData, checksKey, customKey, items, intro, addLabel, bucket }) {
  const toggle = (key) =>
    setFormData((prev) => {
      const map = prev[checksKey] || {};
      return { ...prev, [checksKey]: { ...map, [key]: !(map[key] === undefined ? true : map[key]) } };
    });

  const setClauseText = (path, text) =>
    setFormData((prev) => ({ ...prev, clauseText: { ...(prev.clauseText || {}), [path]: text } }));

  return (
    <div>
      {intro && <p style={{ fontSize: "14px", color: "#374151", marginTop: 0 }}>{intro}</p>}

      <EditableChecklist
        items={items}
        bucket={bucket}
        checks={formData[checksKey] || {}}
        texts={formData.clauseText || {}}
        onToggle={toggle}
        onTextChange={setClauseText}
      />

      <div style={{ marginTop: "16px" }}>
        <ClauseList
          value={formData[customKey] || []}
          onChange={(next) => setFormData((prev) => ({ ...prev, [customKey]: next }))}
          addLabel={addLabel}
          placeholder="Enter custom clause..."
        />
      </div>
    </div>
  );
}

export default ConsentSection;
