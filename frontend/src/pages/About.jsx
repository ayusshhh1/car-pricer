import Navbar from "../components/Navbar.jsx";

const mono = { fontFamily: "'DM Mono', monospace" };

const STACK = [
  { layer: "ML Model",   tech: "XGBoost · scikit-learn · pandas · numpy",   color: "#e07b39" },
  { layer: "Backend",    tech: "Python 3.10 · Flask · joblib · gunicorn",    color: "#4ade80" },
  { layer: "Frontend",   tech: "React 18 · Vite · Tailwind CSS · Recharts",  color: "#60a5fa" },
  { layer: "DevOps",     tech: "Docker · Docker Hub · AWS EC2",              color: "#facc15" },
];

const FEATURES_LIST = [
  { name: "Car Name",       type: "categorical", note: "Brand / model identifier" },
  { name: "Year",           type: "numeric",     note: "Manufacture year → car_age" },
  { name: "Present Price",  type: "numeric",     note: "Ex-showroom price (₹ lakhs)" },
  { name: "Kms Driven",     type: "numeric",     note: "Total kilometres driven" },
  { name: "Fuel Type",      type: "categorical", note: "Petrol | Diesel | CNG" },
  { name: "Seller Type",    type: "categorical", note: "Dealer | Individual" },
  { name: "Transmission",   type: "categorical", note: "Manual | Automatic" },
  { name: "Owner",          type: "numeric",     note: "Number of previous owners" },
];

export default function About() {
  return (
    <>
      <Navbar />
      <div style={{ background: "#0a0a0a", minHeight: "100vh", padding: "40px 48px" }}>

        {/* Header */}
        <div style={{ marginBottom: "48px", maxWidth: "680px" }}>
          <span style={{ ...mono, fontSize: "11px", color: "#e07b39", letterSpacing: ".15em" }}>ABOUT</span>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(26px,4vw,44px)", color: "#f0ede8",
            fontWeight: 700, margin: "10px 0 14px", letterSpacing: "-.02em",
          }}>How it works</h1>
          <p style={{ fontSize: "15px", color: "#666", lineHeight: 1.8 }}>
            CarPricer is an end-to-end machine learning system that predicts the
            resale value of a used car based on 9 features from the Kaggle car
            dataset. A tuned XGBoost regressor is served via a Flask REST API
            and consumed by this React frontend.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1px", background: "#1e1e1e", border: "1px solid #1e1e1e", marginBottom: "24px" }}>

          {/* Tech stack */}
          <div style={{ background: "#0d0d0d", padding: "28px 32px" }}>
            <div style={{ ...mono, fontSize: "10px", color: "#e07b39", letterSpacing: ".12em", marginBottom: "20px" }}>
              TECH STACK
            </div>
            {STACK.map(s => (
              <div key={s.layer} style={{
                display: "flex", alignItems: "flex-start", gap: "14px",
                padding: "14px 0", borderBottom: "1px solid #141414",
              }}>
                <div style={{ width: 3, height: 36, background: s.color, borderRadius: 2, flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ ...mono, fontSize: "12px", color: "#f0ede8", marginBottom: "4px" }}>{s.layer}</div>
                  <div style={{ ...mono, fontSize: "11px", color: "#555" }}>{s.tech}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Model info */}
          <div style={{ background: "#0d0d0d", padding: "28px 32px" }}>
            <div style={{ ...mono, fontSize: "10px", color: "#e07b39", letterSpacing: ".12em", marginBottom: "20px" }}>
              MODEL DETAILS
            </div>
            {[
              ["Algorithm",     "XGBoost Regressor"],
              ["Tuning",        "GridSearchCV (5-fold CV)"],
              ["Train / Test",  "80% / 20% split"],
              ["R² Score",      "~97.4%"],
              ["RMSE",          "~1.2 lakhs"],
              ["MAE",           "~0.87 lakhs"],
              ["Dataset size",  "8,128 cars"],
              ["Serialization", "joblib (.pkl)"],
            ].map(([k, v]) => (
              <div key={k} style={{
                display: "flex", justifyContent: "space-between",
                padding: "11px 0", borderBottom: "1px solid #141414",
              }}>
                <span style={{ ...mono, fontSize: "11px", color: "#555" }}>{k}</span>
                <span style={{ ...mono, fontSize: "11px", color: "#f0ede8" }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Feature table */}
        <div style={{ border: "1px solid #1e1e1e", background: "#0d0d0d", marginBottom: "24px" }}>
          <div style={{ ...mono, fontSize: "10px", color: "#e07b39", letterSpacing: ".12em", padding: "20px 24px 12px" }}>
            INPUT FEATURES
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 2fr", padding: "10px 24px", borderBottom: "1px solid #1e1e1e" }}>
            {["Feature", "Type", "Description"].map(h => (
              <span key={h} style={{ ...mono, fontSize: "10px", color: "#333", letterSpacing: ".08em" }}>{h.toUpperCase()}</span>
            ))}
          </div>
          {FEATURES_LIST.map((f, i) => (
            <div key={i} style={{
              display: "grid", gridTemplateColumns: "2fr 1fr 2fr",
              padding: "13px 24px",
              borderBottom: i < FEATURES_LIST.length - 1 ? "1px solid #141414" : "none",
            }}>
              <span style={{ ...mono, fontSize: "13px", color: "#d0cdc8" }}>{f.name}</span>
              <span style={{
                ...mono, fontSize: "10px",
                color: f.type === "categorical" ? "#e07b39" : "#60a5fa",
                padding: "2px 0",
              }}>{f.type}</span>
              <span style={{ ...mono, fontSize: "12px", color: "#555" }}>{f.note}</span>
            </div>
          ))}
        </div>

        {/* API endpoints */}
        <div style={{ border: "1px solid #1e1e1e", background: "#0d0d0d" }}>
          <div style={{ ...mono, fontSize: "10px", color: "#e07b39", letterSpacing: ".12em", padding: "20px 24px 12px" }}>
            API ENDPOINTS
          </div>
          {[
            { method: "POST", route: "/api/predict",       desc: "Predict selling price from car features" },
            { method: "POST", route: "/api/eda/summary",   desc: "Dataset statistics and correlation matrix" },
            { method: "GET",  route: "/api/model/metrics", desc: "RMSE, MAE, R² of the deployed model" },
            { method: "POST", route: "/api/preprocess",    desc: "Encode + scale features, return vector" },
            { method: "GET",  route: "/api/health",        desc: "API liveness probe" },
          ].map((e, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: "16px",
              padding: "14px 24px",
              borderBottom: i < 4 ? "1px solid #141414" : "none",
            }}>
              <span style={{
                ...mono, fontSize: "11px", fontWeight: 500,
                padding: "3px 10px", borderRadius: "2px",
                background: e.method === "GET" ? "#0d2818" : "#1f0e02",
                color:      e.method === "GET" ? "#4ade80" : "#e07b39",
                border:     `1px solid ${e.method === "GET" ? "#4ade8033" : "#e07b3933"}`,
                minWidth: "52px", textAlign: "center",
              }}>{e.method}</span>
              <span style={{ ...mono, fontSize: "13px", color: "#f0ede8", minWidth: "220px" }}>{e.route}</span>
              <span style={{ ...mono, fontSize: "12px", color: "#555" }}>{e.desc}</span>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}
