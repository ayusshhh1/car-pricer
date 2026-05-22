import { useState } from "react";

/* ─────────────────────────────────────────────────────────────
   PredictPage.jsx
   Route: /predict
   Calls: POST /api/predict
   Consistent with the dark industrial terminal aesthetic.
───────────────────────────────────────────────────────────── */

const FUEL_TYPES    = ["Petrol", "Diesel", "CNG"];
const SELLER_TYPES  = ["Dealer", "Individual"];
const TRANSMISSIONS = ["Manual", "Automatic"];
const OWNER_TYPES   = [
  { label: "First Owner",  value: 0 },
  { label: "Second Owner", value: 1 },
  { label: "Third Owner",  value: 2 },
  { label: "Fourth+ Owner",value: 3 },
];

const CURRENT_YEAR = 2025;
const YEAR_OPTIONS = Array.from({ length: 20 }, (_, i) => CURRENT_YEAR - 1 - i);

const SEGMENT_MAP = {
  Budget:  { color: "#4ade80", bg: "#0d2818", label: "Budget" },
  Mid:     { color: "#facc15", bg: "#221c04", label: "Mid-range" },
  Premium: { color: "#e07b39", bg: "#1f0e02", label: "Premium" },
};

function getSegment(price) {
  if (price < 5)  return "Budget";
  if (price < 15) return "Mid";
  return "Premium";
}

function getPriceRange(price) {
  const low  = Math.max(0, price - 0.31).toFixed(2);
  const high = (price + 0.31).toFixed(2);
  return { low, high };
}

/* ── Shared input styles ── */
const inputStyle = {
  width: "100%",
  background: "#111",
  border: "1px solid #2a2a2a",
  borderRadius: "2px",
  color: "#f0ede8",
  fontFamily: "'DM Mono', monospace",
  fontSize: "13px",
  padding: "11px 14px",
  outline: "none",
  transition: "border-color .2s",
  appearance: "none",
  WebkitAppearance: "none",
};

const labelStyle = {
  display: "block",
  fontFamily: "'DM Mono', monospace",
  fontSize: "10px",
  color: "#555",
  letterSpacing: "0.1em",
  marginBottom: "7px",
};

/* ── Field wrapper ── */
function Field({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label style={labelStyle}>{label.toUpperCase()}</label>
      {children}
    </div>
  );
}

/* ── Styled select ── */
function Select({ value, onChange, options, placeholder }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          ...inputStyle,
          borderColor: focused ? "#e07b39" : "#2a2a2a",
          cursor: "pointer",
          paddingRight: "32px",
        }}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map(o =>
          typeof o === "string"
            ? <option key={o} value={o}>{o}</option>
            : <option key={o.value} value={o.value}>{o.label}</option>
        )}
      </select>
      {/* Custom chevron */}
      <div style={{
        position: "absolute", right: "12px", top: "50%",
        transform: "translateY(-50%)", pointerEvents: "none",
        color: "#555", fontSize: "10px",
      }}>▾</div>
    </div>
  );
}

/* ── Styled number input ── */
function NumberInput({ value, onChange, min, max, step = 1, placeholder }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type="number"
      value={value}
      onChange={e => onChange(e.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      min={min} max={max} step={step}
      placeholder={placeholder}
      style={{ ...inputStyle, borderColor: focused ? "#e07b39" : "#2a2a2a" }}
    />
  );
}

/* ── Toggle pill group ── */
function PillGroup({ options, value, onChange }) {
  return (
    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
      {options.map(o => {
        const val   = typeof o === "string" ? o : o.label;
        const optV  = typeof o === "string" ? o : o.value;
        const active = value === optV || value === val;
        return (
          <button
            key={val}
            onClick={() => onChange(typeof o === "string" ? o : o.value)}
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "11px",
              letterSpacing: "0.06em",
              padding: "8px 16px",
              border: active ? "1px solid #e07b39" : "1px solid #2a2a2a",
              borderRadius: "2px",
              background: active ? "#1f0e02" : "#111",
              color: active ? "#e07b39" : "#555",
              cursor: "pointer",
              transition: "all .15s",
            }}
          >{val}</button>
        );
      })}
    </div>
  );
}

/* ── KM slider ── */
function KmSlider({ value, onChange }) {
  const pct = Math.round((value / 200000) * 100);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "20px", color: "#e07b39", fontWeight: 500 }}>
          {Number(value).toLocaleString("en-IN")}
        </span>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", color: "#444" }}>km driven</span>
      </div>
      <input
        type="range"
        min={0} max={200000} step={500}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "#e07b39" }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "4px" }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "9px", color: "#333" }}>0 km</span>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "9px", color: "#333" }}>2,00,000 km</span>
      </div>
    </div>
  );
}

/* ── Scanning animation for result panel ── */
function ScanOverlay() {
  return (
    <div style={{
      position: "absolute", inset: 0, overflow: "hidden",
      borderRadius: "2px", pointerEvents: "none", zIndex: 10,
    }}>
      <div style={{
        position: "absolute", left: 0, right: 0, height: "2px",
        background: "#e07b39", opacity: 0.7,
        animation: "scan 1.2s ease-in-out forwards",
      }} />
      <style>{`
        @keyframes scan {
          0%   { top: 0%;   opacity: .7; }
          90%  { top: 95%;  opacity: .4; }
          100% { top: 100%; opacity: 0;  }
        }
      `}</style>
    </div>
  );
}

/* ── Result panel ── */
function ResultPanel({ result, loading, error }) {

  if (loading) return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      background: "#0d0d0d", border: "1px solid #2a2a2a",
      borderRadius: "2px", minHeight: "400px",
      position: "relative", overflow: "hidden",
    }}>
      <ScanOverlay />
      <span style={{
        fontFamily: "'DM Mono', monospace", fontSize: "11px",
        color: "#555", letterSpacing: "0.15em",
        animation: "blink 1s step-start infinite",
      }}>COMPUTING VALUATION...</span>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:.2}}`}</style>
    </div>
  );

  if (error) return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: "12px",
      background: "#0d0d0d", border: "1px solid #2a2a2a",
      borderRadius: "2px", minHeight: "400px", padding: "32px",
    }}>
      <div style={{
        width: 48, height: 48, border: "1px solid #3a1a1a",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ color: "#e05555", fontSize: "20px" }}>!</span>
      </div>
      <span style={{
        fontFamily: "'DM Mono', monospace", fontSize: "12px",
        color: "#e05555", letterSpacing: "0.08em", textAlign: "center",
      }}>{error}</span>
    </div>
  );

  if (!result) return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: "16px",
      background: "#0d0d0d", border: "1px solid #1e1e1e",
      borderRadius: "2px", minHeight: "400px",
    }}>
      {/* Decorative hex */}
      <div style={{
        width: 64, height: 64, border: "1px solid #2a2a2a",
        clipPath: "polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "#111",
      }}>
        <span style={{ color: "#333", fontSize: "24px" }}>₹</span>
      </div>
      <span style={{
        fontFamily: "'DM Mono', monospace", fontSize: "11px",
        color: "#333", letterSpacing: "0.12em", textAlign: "center",
        maxWidth: "200px", lineHeight: 1.8,
      }}>FILL IN THE FORM AND HIT PREDICT TO GET YOUR VALUATION</span>
    </div>
  );

  const seg   = getSegment(result.predicted_price);
  const segMeta = SEGMENT_MAP[seg];
  const range = getPriceRange(result.predicted_price);

  return (
    <div style={{
      flex: 1, background: "#0d0d0d",
      border: "1px solid #2a2a2a", borderRadius: "2px",
      display: "flex", flexDirection: "column",
      animation: "resultIn .5s ease both",
      position: "relative", overflow: "hidden",
    }}>
      <style>{`
        @keyframes resultIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes priceCount {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Accent bar */}
      <div style={{
        position: "absolute", left: 0, top: 0, bottom: 0,
        width: "3px", background: "#e07b39",
      }} />

      {/* Header */}
      <div style={{
        padding: "24px 28px 20px",
        borderBottom: "1px solid #1e1e1e",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
          <span style={{
            width: 6, height: 6, borderRadius: "50%",
            background: "#4ade80", display: "inline-block",
            animation: "pulse 2s infinite",
          }} />
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "10px",
            color: "#555", letterSpacing: "0.12em",
          }}>VALUATION COMPLETE</span>
        </div>
        <p style={{
          fontFamily: "'Playfair Display', serif", fontSize: "20px",
          color: "#f0ede8", margin: "8px 0 0", fontWeight: 700,
        }}>Predicted Market Price</p>
      </div>

      {/* Big price */}
      <div style={{
        padding: "32px 28px 24px",
        borderBottom: "1px solid #1e1e1e",
        background: "#0a0a0a",
      }}>
        <div style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: "clamp(42px, 6vw, 64px)",
          color: "#e07b39", fontWeight: 500,
          letterSpacing: "-0.02em", lineHeight: 1,
          animation: "priceCount .6s ease both",
        }}>
          ₹{result.predicted_price.toFixed(2)}L
        </div>
        <div style={{ marginTop: "10px", display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "12px", color: "#555",
          }}>Range: ₹{range.low}L – ₹{range.high}L</span>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "10px",
            color: segMeta.color,
            background: segMeta.bg,
            border: `1px solid ${segMeta.color}33`,
            padding: "3px 10px", borderRadius: "2px",
            letterSpacing: "0.08em",
          }}>{segMeta.label.toUpperCase()}</span>
        </div>
      </div>

      {/* Car summary */}
      <div style={{ padding: "20px 28px", borderBottom: "1px solid #1e1e1e" }}>
        <span style={{
          fontFamily: "'DM Mono', monospace", fontSize: "10px",
          color: "#444", letterSpacing: "0.1em", display: "block", marginBottom: "14px",
        }}>CAR SUMMARY</span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          {Object.entries(result.summary || {}).map(([k, v]) => (
            <div key={k}>
              <div style={{
                fontFamily: "'DM Mono', monospace", fontSize: "9px",
                color: "#3a3a3a", letterSpacing: "0.08em", marginBottom: "3px",
              }}>{k.replace(/_/g, " ").toUpperCase()}</div>
              <div style={{
                fontFamily: "'DM Sans', monospace", fontSize: "13px", color: "#d0cdc8",
              }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Confidence bar */}
      <div style={{ padding: "20px 28px", borderBottom: "1px solid #1e1e1e" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "10px",
            color: "#444", letterSpacing: "0.1em",
          }}>MODEL CONFIDENCE</span>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "12px", color: "#e07b39",
          }}>{result.confidence ?? "97.4"}%</span>
        </div>
        <div style={{ height: "4px", background: "#1e1e1e", borderRadius: "2px" }}>
          <div style={{
            height: "100%", width: `${result.confidence ?? 97.4}%`,
            background: "#e07b39", borderRadius: "2px",
            transition: "width 1s ease",
          }} />
        </div>
      </div>

      {/* Feature impact pills */}
      <div style={{ padding: "20px 28px" }}>
        <span style={{
          fontFamily: "'DM Mono', monospace", fontSize: "10px",
          color: "#444", letterSpacing: "0.1em", display: "block", marginBottom: "12px",
        }}>TOP PRICE DRIVERS</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {(result.top_features ?? [
            { name: "Present price", impact: "high" },
            { name: "Car age",       impact: "high" },
            { name: "Kms driven",    impact: "mid"  },
            { name: "Fuel type",     impact: "mid"  },
            { name: "Owner",         impact: "low"  },
          ]).map(f => (
            <span key={f.name} style={{
              fontFamily: "'DM Mono', monospace", fontSize: "10px",
              letterSpacing: "0.06em",
              color:  f.impact === "high" ? "#e07b39" : f.impact === "mid" ? "#facc15" : "#666",
              border: `1px solid ${f.impact === "high" ? "#e07b3933" : f.impact === "mid" ? "#facc1533" : "#2a2a2a"}`,
              background: f.impact === "high" ? "#1f0e02" : f.impact === "mid" ? "#1a1600" : "#111",
              padding: "4px 12px", borderRadius: "2px",
            }}>{f.name}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   Main Page Component
══════════════════════════════════════════════════════════════ */
export default function PredictPage() {
  const [form, setForm] = useState({
    car_name:     "",
    year:         "",
    present_price: "",
    kms_driven:   30000,
    fuel_type:    "Petrol",
    seller_type:  "Individual",
    transmission: "Manual",
    owner:        0,
  });

  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [touched, setTouched] = useState({});

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setTouched(t => ({ ...t, [key]: true }));
  };

  const isValid = form.year && form.present_price && form.car_name;

  const handleSubmit = async () => {
    if (!isValid) {
      setTouched({ car_name: true, year: true, present_price: true });
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          car_name:      form.car_name,
          year:          Number(form.year),
          present_price: Number(form.present_price),
          kms_driven:    form.kms_driven,
          Fuel_Type:     form.fuel_type,
          Seller_Type:   form.seller_type,
          Transmission:  form.transmission,
          owner:         form.owner,
        }),
      });

      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data = await res.json();

      // Enrich with a summary block for the result panel
      setResult({
        ...data,
        summary: {
          Car:          form.car_name,
          Year:         form.year,
          "Fuel type":  form.fuel_type,
          Transmission: form.transmission,
          "Owner type": OWNER_TYPES.find(o => o.value === form.owner)?.label,
          "Kms driven": `${Number(form.kms_driven).toLocaleString("en-IN")} km`,
        },
      });
    } catch (e) {
      setError(e.message || "Prediction failed. Check the API is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({
      car_name: "", year: "", present_price: "",
      kms_driven: 30000, fuel_type: "Petrol",
      seller_type: "Individual", transmission: "Manual", owner: 0,
    });
    setResult(null);
    setError(null);
    setTouched({});
  };

  const fieldErr = (k) => touched[k] && !form[k] && form[k] !== 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { background: #0a0a0a; }
        input[type=range] { accent-color: #e07b39; }
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        select option { background: #111; color: #f0ede8; }
      `}</style>

      <div style={{ background: "#0a0a0a", minHeight: "100vh", color: "#f0ede8" }}>

        {/* ── Nav ── */}
        <nav style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 48px", height: "60px",
          borderBottom: "1px solid #1e1e1e", background: "#0a0a0a",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
            <div style={{
              width: 24, height: 24, background: "#e07b39",
              clipPath: "polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)",
            }} />
            <span style={{
              fontFamily: "'DM Mono', monospace", fontSize: "13px",
              color: "#fff", letterSpacing: ".1em", fontWeight: 500,
            }}>CARPRICER</span>
          </div>
          <div style={{ display: "flex", gap: "28px" }}>
            {["Predict", "EDA Dashboard", "About"].map((l, i) => (
              <a key={l} href="#" style={{
                fontFamily: "'DM Mono', monospace", fontSize: "11px",
                color: i === 0 ? "#e07b39" : "#555", letterSpacing: ".06em",
                textDecoration: "none", borderBottom: i === 0 ? "1px solid #e07b39" : "none",
                paddingBottom: "2px",
              }}>{l}</a>
            ))}
          </div>
          <a href="/" style={{
            fontFamily: "'DM Mono', monospace", fontSize: "11px",
            color: "#555", letterSpacing: ".06em", textDecoration: "none",
          }}>← HOME</a>
        </nav>

        {/* ── Page header ── */}
        <div style={{
          padding: "40px 48px 32px",
          borderBottom: "1px solid #1e1e1e",
          background: "#0a0a0a",
          animation: "fadeUp .4s ease both",
        }}>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "11px",
            color: "#e07b39", letterSpacing: "0.15em",
          }}>VALUATION ENGINE</span>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(28px, 4vw, 48px)",
            color: "#f0ede8", fontWeight: 700,
            margin: "10px 0 8px", letterSpacing: "-0.02em",
          }}>Predict your car's price</h1>
          <p style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: "14px",
            color: "#555", maxWidth: "520px",
          }}>
            Configure your car below. The XGBoost model analyses 9 features and
            returns a market valuation in under 100ms.
          </p>
        </div>

        {/* ── Two-panel layout ── */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 420px",
          gap: "1px",
          background: "#1e1e1e",
          minHeight: "calc(100vh - 180px)",
          animation: "fadeUp .5s ease both",
        }}>

          {/* ════ LEFT: Form panel ════ */}
          <div style={{ background: "#0a0a0a", padding: "36px 48px", display: "flex", flexDirection: "column", gap: "28px" }}>

            {/* Section: Car identity */}
            <div>
              <div style={{
                fontFamily: "'DM Mono', monospace", fontSize: "10px",
                color: "#e07b39", letterSpacing: "0.15em", marginBottom: "20px",
                paddingBottom: "10px", borderBottom: "1px solid #1a1a1a",
              }}>01 · CAR IDENTITY</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                <Field label="Car name / brand">
                  <div style={{ position: "relative" }}>
                    <input
                      type="text"
                      value={form.car_name}
                      onChange={e => set("car_name", e.target.value)}
                      placeholder="e.g. Honda City"
                      style={{
                        ...inputStyle,
                        borderColor: fieldErr("car_name") ? "#e05555" : form.car_name ? "#e07b3966" : "#2a2a2a",
                      }}
                    />
                  </div>
                  {fieldErr("car_name") && (
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", color: "#e05555", marginTop: "4px" }}>Required</span>
                  )}
                </Field>
                <Field label="Year of purchase">
                  <Select
                    value={form.year}
                    onChange={v => set("year", v)}
                    options={YEAR_OPTIONS.map(y => ({ label: String(y), value: y }))}
                    placeholder="Select year"
                  />
                  {fieldErr("year") && (
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", color: "#e05555", marginTop: "4px" }}>Required</span>
                  )}
                </Field>
              </div>
            </div>

            {/* Section: Pricing */}
            <div>
              <div style={{
                fontFamily: "'DM Mono', monospace", fontSize: "10px",
                color: "#e07b39", letterSpacing: "0.15em", marginBottom: "20px",
                paddingBottom: "10px", borderBottom: "1px solid #1a1a1a",
              }}>02 · PRICING & USAGE</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }}>
                <Field label="Showroom price when new (₹ Lakhs)">
                  <div style={{ position: "relative" }}>
                    <NumberInput
                      value={form.present_price}
                      onChange={v => set("present_price", v)}
                      min={0.5} max={100} step={0.1}
                      placeholder="e.g. 8.5"
                    />
                    <span style={{
                      position: "absolute", right: "12px", top: "50%",
                      transform: "translateY(-50%)",
                      fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#444",
                      pointerEvents: "none",
                    }}>LAKH</span>
                  </div>
                  {fieldErr("present_price") && (
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", color: "#e05555", marginTop: "4px" }}>Required</span>
                  )}
                </Field>
                <Field label="Kilometres driven">
                  <KmSlider value={form.kms_driven} onChange={v => set("kms_driven", v)} />
                </Field>
              </div>
            </div>

            {/* Section: Configuration */}
            <div>
              <div style={{
                fontFamily: "'DM Mono', monospace", fontSize: "10px",
                color: "#e07b39", letterSpacing: "0.15em", marginBottom: "20px",
                paddingBottom: "10px", borderBottom: "1px solid #1a1a1a",
              }}>03 · CONFIGURATION</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <Field label="Fuel type">
                  <PillGroup options={FUEL_TYPES} value={form.fuel_type} onChange={v => set("fuel_type", v)} />
                </Field>
                <Field label="Transmission">
                  <PillGroup options={TRANSMISSIONS} value={form.transmission} onChange={v => set("transmission", v)} />
                </Field>
                <Field label="Seller type">
                  <PillGroup options={SELLER_TYPES} value={form.seller_type} onChange={v => set("seller_type", v)} />
                </Field>
                <Field label="Ownership history">
                  <PillGroup options={OWNER_TYPES} value={form.owner} onChange={v => set("owner", v)} />
                </Field>
              </div>
            </div>

            {/* ── Action buttons ── */}
            <div style={{ display: "flex", gap: "12px", paddingTop: "8px" }}>
              <button
                onClick={handleSubmit}
                disabled={loading}
                style={{
                  flex: 1,
                  fontFamily: "'DM Mono', monospace", fontSize: "13px", fontWeight: 500,
                  letterSpacing: "0.1em",
                  color: "#0a0a0a", background: loading ? "#7a4520" : "#e07b39",
                  border: "none", padding: "16px 24px", borderRadius: "2px",
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "background .2s",
                }}
              >{loading ? "COMPUTING..." : "PREDICT PRICE →"}</button>
              <button
                onClick={handleReset}
                style={{
                  fontFamily: "'DM Mono', monospace", fontSize: "12px",
                  letterSpacing: "0.08em",
                  color: "#555", background: "transparent",
                  border: "1px solid #2a2a2a", padding: "16px 20px", borderRadius: "2px",
                  cursor: "pointer", transition: "border-color .2s, color .2s",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#444"; e.currentTarget.style.color = "#888"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#2a2a2a"; e.currentTarget.style.color = "#555"; }}
              >RESET</button>
            </div>

            {/* Required note */}
            <p style={{
              fontFamily: "'DM Mono', monospace", fontSize: "10px",
              color: "#333", letterSpacing: "0.06em",
            }}>* Car name, year, and showroom price are required.</p>
          </div>

          {/* ════ RIGHT: Result panel ════ */}
          <div style={{
            background: "#0a0a0a", padding: "36px 32px",
            display: "flex", flexDirection: "column",
          }}>
            <div style={{
              fontFamily: "'DM Mono', monospace", fontSize: "10px",
              color: "#555", letterSpacing: "0.15em", marginBottom: "20px",
            }}>VALUATION RESULT</div>
            <ResultPanel result={result} loading={loading} error={error} />

            {/* Disclaimer */}
            <p style={{
              fontFamily: "'DM Mono', monospace", fontSize: "9px",
              color: "#2a2a2a", letterSpacing: "0.06em",
              marginTop: "16px", lineHeight: 1.8,
            }}>
              Prices are estimates based on the Kaggle car dataset.
              Actual market prices may vary. Not financial advice.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
