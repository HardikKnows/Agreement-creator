import { useState } from "react";
import Card from "./components/Card";
import Registration from "./pages/Registration";
import ProjectDetails from "./pages/ProjectDetails";
import ScopeWork from "./pages/ScopeWork";
import Specifications from "./pages/Specifications";
import InclusionsExclusions from "./pages/InclusionsExclusions";
import ConsentSection from "./pages/Consents";
import { PaymentTable, Milestones } from "./pages/Payment";
import FloorPlan from "./pages/FloorPlan";
import { BRAND, CLIENT_CONSENT, CONTRACTOR_CONSENT, CONTRACTOR_CONSENT_INTRO } from "./Services/defaults";
import { generateAgreementPdf, downloadPdf } from "./Services/pdfGenerator";

function App() {
  const [formData, setFormData] = useState({});
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [showDebug, setShowDebug] = useState(false);

  const handleGenerate = async () => {
    setError("");
    setGenerating(true);
    try {
      const bytes = await generateAgreementPdf(formData);
      const name = `${formData.firstName || "Client"}-${formData.lastName || ""}`.replace(/\s+/g, "");
      const brandSlug = BRAND.name.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
      downloadPdf(bytes, `${brandSlug}-Agreement-${name || "Client"}.pdf`);
    } catch (e) {
      console.error(e);
      setError(e.message || "Something went wrong while generating the PDF.");
    } finally {
      setGenerating(false);
    }
  };

  const shared = { formData, setFormData };

  return (
    <div style={{ background: "#f3f4f6", minHeight: "100vh", paddingBottom: "80px" }}>
      {/* Top bar */}
      <header
        style={{
          background: BRAND.colors.ink,
          color: "#fff",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ fontSize: "18px", fontWeight: 700 }}>{BRAND.name} — Agreement Generator</div>
          <div style={{ fontSize: "12px", color: "#9ca3af" }}>{BRAND.tagline}</div>
        </div>
        <button
          onClick={() => setShowDebug((s) => !s)}
          style={{ background: "transparent", color: "#9ca3af", border: "1px solid #374151", borderRadius: "8px", padding: "6px 10px", cursor: "pointer", fontSize: "12px" }}
        >
          {showDebug ? "Hide" : "Show"} data
        </button>
      </header>

      <main style={{ maxWidth: "900px", margin: "24px auto", padding: "0 16px" }}>
        <Card title="Registration Details" step={1}>
          <Registration {...shared} />
        </Card>

        <Card title="Project Details" step={2}>
          <ProjectDetails {...shared} />
        </Card>

        <Card title="Scope of Work" step={3}>
          <ScopeWork {...shared} />
        </Card>

        <Card title="Specification of Work" step={4}>
          <Specifications {...shared} />
        </Card>

        <Card title="Inclusions & Exclusions" step={5}>
          <InclusionsExclusions {...shared} />
        </Card>

        <Card title="Client Consent" step={6}>
          <ConsentSection
            {...shared}
            checksKey="clientConsentChecks"
            customKey="clientConsentCustom"
            bucket="clientConsent"
            items={CLIENT_CONSENT}
            addLabel="Add Client Consent"
          />
        </Card>

        <Card title="Contractor Consent" step={7}>
          <ConsentSection
            {...shared}
            checksKey="contractorConsentChecks"
            customKey="contractorConsentCustom"
            bucket="contractorConsent"
            items={CONTRACTOR_CONSENT}
            intro={CONTRACTOR_CONSENT_INTRO}
            addLabel="Add Contractor Clause"
          />
        </Card>

        <Card title="Terms of Payment" step={8}>
          <PaymentTable {...shared} />
        </Card>

        <Card title="Payment Milestones" step={9}>
          <Milestones {...shared} />
        </Card>

        <Card title="Drawings & Attachments" step={10}>
          <FloorPlan {...shared} />
        </Card>

        {error && (
          <div style={{ background: "#fee2e2", color: "#991b1b", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px", fontSize: "14px" }}>
            {error}
          </div>
        )}

        {showDebug && (
          <pre style={{ background: "#111827", color: "#a7f3d0", padding: "16px", borderRadius: "8px", fontSize: "12px", overflow: "auto" }}>
            {JSON.stringify(formData, (k, v) => (v instanceof File ? `File(${v.name})` : v), 2)}
          </pre>
        )}
      </main>

      {/* Sticky generate bar */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "#fff",
          borderTop: "1px solid #e5e7eb",
          padding: "12px 24px",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <button
          onClick={handleGenerate}
          disabled={generating}
          style={{
            background: generating ? "#9ca3af" : "#2a8c80",
            color: "#fff",
            border: "none",
            borderRadius: "10px",
            padding: "12px 32px",
            fontSize: "16px",
            fontWeight: 700,
            cursor: generating ? "default" : "pointer",
            minWidth: "320px",
          }}
        >
          {generating ? "Generating..." : "Generate Agreement PDF"}
        </button>
      </div>
    </div>
  );
}

export default App;
