import { useEffect, useState } from "react";
import { fetchEDASummary, fetchMetrics } from "../utils/api.js";
import Navbar from "../components/Navbar.jsx";
import Spinner from "../components/Spinner.jsx";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";

const mono = { fontFamily: "'DM Mono', monospace" };

export default function EDADashboard() {
  const [summary, setSummary] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    Promise.all([fetchEDASummary(), fetchMetrics()])
      .then(([s, m]) => { setSummary(s); setMetrics(m); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <div style={{ background: "#0a0a0a", minHeight: "100vh", padding: "40px 48px" }}>
        {/* Header */}
        <div style={{ marginBottom: "40px" }}>
          <span style={{ ...mono, fontSize: "11px", color: "#e07b39", letterSpacing: ".15em" }}>
            EXPLORATORY DATA ANALYSIS
          </span>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(26px,4vw,44px)", color: "#f0ede8",
            fontWeight: 700, margin: "10px 0 8px", letterSpacing: "-.02em",
          }}>Dataset dashboard</h1>
          <p style={{ fontSize: "14px", color: "#555", maxWidth: "500px" }}>
            Distribution charts, model metrics, brand averages and feature correlations
            from the Kaggle car dataset.
          </p>
        </div>

        {loading && <Spinner message="LOADING DATASET..." />}
        {error   && (
          <div style={{
            border: "1px solid #2a2a2a", padding: "32px", textAlign: "center",
          }}>
            <p style={{ ...mono, fontSize: "12px", color: "#e05555" }}>
              {error} — ensure Flask API is running on :5000
            </p>
          </div>
        )}

        {summary && (
          <>
            {/* Stats strip */}
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(4,1fr)",
              gap: "1px", background: "#1e1e1e",
              border: "1px solid #1e1e1e", marginBottom: "32px",
            }}>
              {[
                { label: "Total cars",   value: summary.shape.rows },
                { label: "Features",     value: summary.shape.columns },
                { label: "Model R²",     value: metrics ? `${(metrics.r2 * 100).toFixed(1)}%` : "—" },
                { label: "Model RMSE",   value: metrics ? `${metrics.rmse?.toFixed(2)}L` : "—" },
              ].map((s, i) => (
                <div key={i} style={{ background: "#0d0d0d", padding: "22px 28px" }}>
                  <div style={{ ...mono, fontSize: "24px", color: "#e07b39", fontWeight: 500 }}>{s.value}</div>
                  <div style={{ ...mono, fontSize: "11px", color: "#555", marginTop: "4px" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Brand avg price chart */}
            {summary.brand_avg_price && Object.keys(summary.brand_avg_price).length > 0 && (
              <div style={{
                border: "1px solid #1e1e1e", background: "#0d0d0d",
                padding: "28px", marginBottom: "24px",
              }}>
                <div style={{ ...mono, fontSize: "10px", color: "#e07b39", letterSpacing: ".12em", marginBottom: "20px" }}>
                  TOP BRANDS — AVG SELLING PRICE (₹ LAKHS)
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={
                    Object.entries(summary.brand_avg_price)
                      .map(([name, price]) => ({ name, price }))
                  }>
                    <XAxis dataKey="name" tick={{ fontFamily: "'DM Mono',monospace", fontSize: 10, fill: "#555" }} />
                    <YAxis tick={{ fontFamily: "'DM Mono',monospace", fontSize: 10, fill: "#555" }} />
                    <Tooltip
                      contentStyle={{ background: "#111", border: "1px solid #2a2a2a", fontFamily: "'DM Mono',monospace", fontSize: 12 }}
                      formatter={(v) => [`₹${v.toFixed(2)}L`, "Avg Price"]}
                    />
                    <Bar dataKey="price" radius={[2, 2, 0, 0]}>
                      {Object.keys(summary.brand_avg_price).map((_, i) => (
                        <Cell key={i} fill={i === 0 ? "#e07b39" : "#2a2a2a"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Value counts */}
            {summary.value_counts && (
              <div style={{
                display: "grid", gridTemplateColumns: "repeat(3,1fr)",
                gap: "1px", background: "#1e1e1e",
                border: "1px solid #1e1e1e", marginBottom: "24px",
              }}>
                {Object.entries(summary.value_counts).map(([col, counts]) => (
                  <div key={col} style={{ background: "#0d0d0d", padding: "22px 24px" }}>
                    <div style={{ ...mono, fontSize: "10px", color: "#e07b39", letterSpacing: ".1em", marginBottom: "14px" }}>
                      {col.toUpperCase()}
                    </div>
                    {Object.entries(counts).map(([k, v]) => (
                      <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                        <span style={{ ...mono, fontSize: "12px", color: "#888" }}>{k}</span>
                        <span style={{ ...mono, fontSize: "12px", color: "#e07b39" }}>{v}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* Null counts */}
            <div style={{ border: "1px solid #1e1e1e", background: "#0d0d0d", padding: "22px 24px" }}>
              <div style={{ ...mono, fontSize: "10px", color: "#e07b39", letterSpacing: ".1em", marginBottom: "14px" }}>
                NULL VALUES PER COLUMN
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {Object.entries(summary.null_counts).map(([col, count]) => (
                  <div key={col} style={{
                    border: `1px solid ${count > 0 ? "#e05555" : "#2a2a2a"}`,
                    background: count > 0 ? "#1a0808" : "#111",
                    padding: "6px 14px", borderRadius: "2px",
                  }}>
                    <span style={{ ...mono, fontSize: "11px", color: count > 0 ? "#e05555" : "#555" }}>
                      {col}: {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
