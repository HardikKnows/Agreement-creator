// src/components/Card.js
// Simple dashboard-style section wrapper.
function Card({ title, step, children }) {
  return (
    <section
      style={{
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        padding: "24px",
        marginBottom: "20px",
        boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
        {step != null && (
          <span
            style={{
              background: "#2a8c80",
              color: "#fff",
              borderRadius: "8px",
              width: "28px",
              height: "28px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "14px",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {step}
          </span>
        )}
        <h2 style={{ margin: 0, fontSize: "18px", color: "#111827" }}>{title}</h2>
      </div>
      <div>{children}</div>
    </section>
  );
}

export default Card;
