import { useState, useEffect, useRef } from "react";

/* ─── Google Fonts loaded via @import in the style tag below ─── */

const STATS = [
  { label: "Cars in dataset", value: "8,128", mono: true },
  { label: "Model accuracy (R²)", value: "97.4%", mono: true },
  { label: "Avg prediction error", value: "±0.31L", mono: true },
  { label: "Features analysed", value: "9", mono: true },
];

const FEATURES = [
  { icon: "⬡", title: "XGBoost model", desc: "Gradient-boosted trees tuned via GridSearchCV for sub-lakh precision." },
  { icon: "⬡", title: "Live EDA dashboard", desc: "Explore distribution charts, correlation heatmaps, and brand averages." },
  { icon: "⬡", title: "Instant API", desc: "Flask REST backend — sub-100ms inference on any car configuration." },
  { icon: "⬡", title: "Smart preprocessing", desc: "Auto-encodes fuel type, seller type, transmission and scales numerics." },
  { icon: "⬡", title: "Model transparency", desc: "Feature importance plots and residual analysis baked in." },
  { icon: "⬡", title: "Confidence range", desc: "Every prediction ships with a ±price band and segment label." },
];

const SAMPLE_CARS = [
  { name: "Honda City 2019", fuel: "Petrol", km: "42,000 km", price: "6.85" },
  { name: "Toyota Fortuner 2018", fuel: "Diesel", km: "61,000 km", price: "24.30" },
  { name: "Maruti Swift 2020", fuel: "Petrol", km: "18,500 km", price: "5.20" },
  { name: "Hyundai Creta 2021", fuel: "Diesel", km: "29,000 km", price: "12.75" },
];

/* ── Odometer hook: counts from 0 → target over `duration` ms ── */
function useCounter(target, duration = 1800, decimals = 2) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null;
    const num = parseFloat(target);
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal((num * eased).toFixed(decimals));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, decimals]);
  return val;
}

/* ── Ticker row for the top bar ── */
function TickerRow() {
  const items = [
    "PETROL · MANUAL · 2019 · 45K KM → ₹6.2L",
    "DIESEL · AUTO · 2020 · 32K KM → ₹18.4L",
    "CNG · MANUAL · 2017 · 78K KM → ₹3.8L",
    "PETROL · AUTO · 2022 · 12K KM → ₹11.9L",
    "DIESEL · MANUAL · 2015 · 95K KM → ₹5.1L",
  ];
  const text = items.join("   ·   ");
  return (
    <div style={{
      overflow: "hidden", borderBottom: "1px solid #2a2a2a",
      background: "#0d0d0d", padding: "7px 0",
    }}>
      <div style={{ display: "flex", animation: "ticker 28s linear infinite", whiteSpace: "nowrap" }}>
        {[text, text].map((t, i) => (
          <span key={i} style={{
            fontFamily: "'DM Mono', monospace", fontSize: "11px",
            color: "#555", letterSpacing: "0.08em", paddingRight: "4rem",
          }}>{t}</span>
        ))}
      </div>
    </div>
  );
}

/* ── Nav ── */
function Navbar() {
  return (
    <nav style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 48px", height: "64px",
      borderBottom: "1px solid #1e1e1e", background: "#0a0a0a",
      position: "sticky", top: 0, zIndex: 50,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{
          width: 28, height: 28, background: "#e07b39",
          clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
        }} />
        <span style={{
          fontFamily: "'DM Mono', monospace", fontSize: "13px",
          color: "#fff", letterSpacing: "0.1em", fontWeight: 500,
        }}>CARPRICER</span>
      </div>
      <div style={{ display: "flex", gap: "32px" }}>
        {["Predict", "EDA Dashboard", "About"].map(link => (
          <a key={link} href="#" style={{
            fontFamily: "'DM Mono', monospace", fontSize: "12px",
            color: "#666", textDecoration: "none", letterSpacing: "0.06em",
            transition: "color .2s",
          }}
            onMouseEnter={e => e.target.style.color = "#e07b39"}
            onMouseLeave={e => e.target.style.color = "#666"}
          >{link}</a>
        ))}
      </div>
      <a href="#predict" style={{
        fontFamily: "'DM Mono', monospace", fontSize: "11px",
        color: "#0a0a0a", background: "#e07b39",
        padding: "8px 20px", borderRadius: "2px",
        textDecoration: "none", letterSpacing: "0.08em", fontWeight: 500,
        transition: "background .2s",
      }}
        onMouseEnter={e => e.target.style.background = "#f08c4a"}
        onMouseLeave={e => e.target.style.background = "#e07b39"}
      >GET PRICE →</a>
    </nav>
  );
}

/* ── Hero ── */
function Hero() {
  const price = useCounter(12.83, 2000, 2);

  return (
    <section style={{
      minHeight: "92vh", display: "flex", alignItems: "center",
      padding: "0 48px", position: "relative", overflow: "hidden",
      background: "#0a0a0a",
    }}>
      {/* Grid overlay */}
      <div style={{
        position: "absolute", inset: 0, opacity: 0.035,
        backgroundImage: "linear-gradient(#e07b39 1px, transparent 1px), linear-gradient(90deg, #e07b39 1px, transparent 1px)",
        backgroundSize: "60px 60px",
        pointerEvents: "none",
      }} />

      {/* Big faint background text */}
      <div style={{
        position: "absolute", right: "-20px", top: "50%", transform: "translateY(-50%)",
        fontFamily: "'Playfair Display', serif", fontSize: "clamp(120px, 20vw, 240px)",
        color: "#111", fontWeight: 700, lineHeight: 1, userSelect: "none",
        pointerEvents: "none", letterSpacing: "-0.04em",
      }}>₹</div>

      <div style={{ maxWidth: "760px", position: "relative", zIndex: 2 }}>
        {/* Label pill */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "8px",
          border: "1px solid #2a2a2a", borderRadius: "2px",
          padding: "5px 14px", marginBottom: "32px",
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80", display: "inline-block", animation: "pulse 2s infinite" }} />
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#666", letterSpacing: "0.1em" }}>
            XGBoost · R² 97.4% · LIVE
          </span>
        </div>

        {/* Headline */}
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "clamp(42px, 6vw, 82px)",
          color: "#f0ede8", fontWeight: 700, lineHeight: 1.08,
          letterSpacing: "-0.02em", margin: "0 0 24px",
        }}>
          Know what your<br />
          <span style={{ color: "#e07b39", fontStyle: "italic" }}>used car</span> is<br />
          worth. Instantly.
        </h1>

        <p style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: "17px",
          color: "#888", lineHeight: 1.7, maxWidth: "480px", margin: "0 0 48px",
        }}>
          Enter your car's details — year, fuel type, kilometres driven —
          and our trained XGBoost model returns a precise market valuation in milliseconds.
        </p>

        {/* Odometer card */}
        <div style={{
          display: "inline-flex", flexDirection: "column",
          border: "1px solid #2a2a2a", background: "#0f0f0f",
          borderRadius: "4px", padding: "24px 32px", marginBottom: "40px",
          position: "relative",
        }}>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "11px",
            color: "#555", letterSpacing: "0.12em", marginBottom: "8px",
          }}>SAMPLE PREDICTION · TOYOTA FORTUNER 2019</span>
          <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
            <span style={{
              fontFamily: "'DM Mono', monospace", fontSize: "52px",
              color: "#e07b39", fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1,
            }}>₹{price}L</span>
            <span style={{
              fontFamily: "'DM Mono', monospace", fontSize: "13px",
              color: "#555", marginBottom: "4px",
            }}>est. market value</span>
          </div>
          <div style={{ display: "flex", gap: "20px", marginTop: "12px" }}>
            {["Diesel", "Manual", "45,000 km", "First Owner"].map(tag => (
              <span key={tag} style={{
                fontFamily: "'DM Mono', monospace", fontSize: "10px",
                color: "#444", letterSpacing: "0.08em",
              }}>{tag}</span>
            ))}
          </div>
          {/* Accent bar */}
          <div style={{
            position: "absolute", left: 0, top: 0, bottom: 0,
            width: "3px", background: "#e07b39", borderRadius: "4px 0 0 4px",
          }} />
        </div>

        {/* CTAs */}
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          <a href="#predict" style={{
            fontFamily: "'DM Mono', monospace", fontSize: "12px", fontWeight: 500,
            color: "#0a0a0a", background: "#e07b39",
            padding: "14px 32px", borderRadius: "2px",
            textDecoration: "none", letterSpacing: "0.1em",
            transition: "background .2s, transform .15s",
            display: "inline-block",
          }}
            onMouseEnter={e => { e.target.style.background = "#f08c4a"; e.target.style.transform = "translateY(-1px)"; }}
            onMouseLeave={e => { e.target.style.background = "#e07b39"; e.target.style.transform = "translateY(0)"; }}
          >PREDICT MY CAR →</a>
          <a href="#eda" style={{
            fontFamily: "'DM Mono', monospace", fontSize: "12px",
            color: "#666", border: "1px solid #2a2a2a",
            padding: "14px 32px", borderRadius: "2px",
            textDecoration: "none", letterSpacing: "0.1em",
            transition: "color .2s, border-color .2s",
            display: "inline-block",
          }}
            onMouseEnter={e => { e.target.style.color = "#f0ede8"; e.target.style.borderColor = "#444"; }}
            onMouseLeave={e => { e.target.style.color = "#666"; e.target.style.borderColor = "#2a2a2a"; }}
          >VIEW EDA DASHBOARD</a>
        </div>
      </div>
    </section>
  );
}

/* ── Stats strip ── */
function StatsStrip() {
  return (
    <div style={{
      display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
      borderTop: "1px solid #1e1e1e", borderBottom: "1px solid #1e1e1e",
      background: "#0d0d0d",
    }}>
      {STATS.map((s, i) => (
        <div key={i} style={{
          padding: "28px 40px",
          borderRight: i < 3 ? "1px solid #1e1e1e" : "none",
          display: "flex", flexDirection: "column", gap: "6px",
        }}>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "28px",
            color: "#e07b39", fontWeight: 500, letterSpacing: "-0.02em",
          }}>{s.value}</span>
          <span style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: "12px",
            color: "#555", letterSpacing: "0.04em",
          }}>{s.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Features grid ── */
function Features() {
  return (
    <section style={{ background: "#0a0a0a", padding: "96px 48px" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <div style={{ marginBottom: "56px" }}>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "11px",
            color: "#e07b39", letterSpacing: "0.15em",
          }}>CAPABILITIES</span>
          <h2 style={{
            fontFamily: "'Playfair Display', serif", fontSize: "clamp(28px, 4vw, 44px)",
            color: "#f0ede8", fontWeight: 700, margin: "12px 0 0",
            letterSpacing: "-0.02em",
          }}>Everything under the hood</h2>
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1px",
          background: "#1e1e1e", border: "1px solid #1e1e1e",
        }}>
          {FEATURES.map((f, i) => (
            <div key={i} style={{
              background: "#0a0a0a", padding: "36px 32px",
              transition: "background .2s",
              cursor: "default",
            }}
              onMouseEnter={e => e.currentTarget.style.background = "#0f0f0f"}
              onMouseLeave={e => e.currentTarget.style.background = "#0a0a0a"}
            >
              <div style={{
                fontFamily: "'DM Mono', monospace", fontSize: "18px",
                color: "#e07b39", marginBottom: "16px",
              }}>{f.icon}</div>
              <h3 style={{
                fontFamily: "'DM Sans', sans-serif", fontSize: "15px",
                color: "#f0ede8", fontWeight: 500, margin: "0 0 10px",
              }}>{f.title}</h3>
              <p style={{
                fontFamily: "'DM Sans', sans-serif", fontSize: "13px",
                color: "#555", lineHeight: 1.7, margin: 0,
              }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Sample predictions table ── */
function SampleTable() {
  return (
    <section style={{ background: "#0d0d0d", padding: "96px 48px", borderTop: "1px solid #1e1e1e" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ marginBottom: "40px" }}>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "11px",
            color: "#e07b39", letterSpacing: "0.15em",
          }}>LIVE SAMPLES</span>
          <h2 style={{
            fontFamily: "'Playfair Display', serif", fontSize: "clamp(24px, 3vw, 36px)",
            color: "#f0ede8", fontWeight: 700, margin: "12px 0 0",
            letterSpacing: "-0.02em",
          }}>Recent predictions</h2>
        </div>

        <div style={{ border: "1px solid #1e1e1e" }}>
          {/* Header */}
          <div style={{
            display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr",
            padding: "12px 24px", borderBottom: "1px solid #1e1e1e",
          }}>
            {["Car", "Fuel", "Kilometres", "Predicted price"].map(h => (
              <span key={h} style={{
                fontFamily: "'DM Mono', monospace", fontSize: "10px",
                color: "#444", letterSpacing: "0.1em",
              }}>{h.toUpperCase()}</span>
            ))}
          </div>
          {/* Rows */}
          {SAMPLE_CARS.map((car, i) => (
            <div key={i} style={{
              display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr",
              padding: "18px 24px",
              borderBottom: i < SAMPLE_CARS.length - 1 ? "1px solid #141414" : "none",
              transition: "background .15s",
            }}
              onMouseEnter={e => e.currentTarget.style.background = "#0f0f0f"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <span style={{
                fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#d0cdc8",
              }}>{car.name}</span>
              <span style={{
                fontFamily: "'DM Mono', monospace", fontSize: "12px", color: "#666",
              }}>{car.fuel}</span>
              <span style={{
                fontFamily: "'DM Mono', monospace", fontSize: "12px", color: "#666",
              }}>{car.km}</span>
              <span style={{
                fontFamily: "'DM Mono', monospace", fontSize: "14px", color: "#e07b39", fontWeight: 500,
              }}>₹{car.price}L</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: "28px", textAlign: "center" }}>
          <a href="#predict" style={{
            fontFamily: "'DM Mono', monospace", fontSize: "12px",
            color: "#e07b39", textDecoration: "none", letterSpacing: "0.08em",
            borderBottom: "1px solid #e07b39", paddingBottom: "2px",
            transition: "opacity .2s",
          }}
            onMouseEnter={e => e.target.style.opacity = "0.7"}
            onMouseLeave={e => e.target.style.opacity = "1"}
          >PREDICT YOUR CAR NOW →</a>
        </div>
      </div>
    </section>
  );
}

/* ── How it works ── */
function HowItWorks() {
  const steps = [
    { num: "01", title: "Enter car details", desc: "Fill in year, brand, fuel type, transmission, kilometres driven, and ownership history." },
    { num: "02", title: "Preprocessing", desc: "The API encodes categorical variables, scales numerics, and derives car_age automatically." },
    { num: "03", title: "XGBoost inference", desc: "The tuned model runs in under 100ms and returns a predicted selling price in lakhs." },
    { num: "04", title: "Get your result", desc: "See the price, a confidence range, a segment label (Budget/Mid/Premium), and comparable listings." },
  ];

  return (
    <section style={{ background: "#0a0a0a", padding: "96px 48px", borderTop: "1px solid #1e1e1e" }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <div style={{ marginBottom: "56px" }}>
          <span style={{
            fontFamily: "'DM Mono', monospace", fontSize: "11px",
            color: "#e07b39", letterSpacing: "0.15em",
          }}>PROCESS</span>
          <h2 style={{
            fontFamily: "'Playfair Display', serif", fontSize: "clamp(28px, 4vw, 44px)",
            color: "#f0ede8", fontWeight: 700, margin: "12px 0 0", letterSpacing: "-0.02em",
          }}>Four steps to your price</h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0", position: "relative" }}>
          {/* Connecting line */}
          <div style={{
            position: "absolute", top: "28px", left: "12.5%", right: "12.5%",
            height: "1px", background: "#1e1e1e", zIndex: 0,
          }} />
          {steps.map((s, i) => (
            <div key={i} style={{ padding: "0 20px", position: "relative", zIndex: 1 }}>
              <div style={{
                width: "56px", height: "56px", border: "1px solid #2a2a2a",
                background: "#0a0a0a", display: "flex", alignItems: "center",
                justifyContent: "center", marginBottom: "24px",
              }}>
                <span style={{
                  fontFamily: "'DM Mono', monospace", fontSize: "13px",
                  color: "#e07b39", fontWeight: 500,
                }}>{s.num}</span>
              </div>
              <h3 style={{
                fontFamily: "'DM Sans', sans-serif", fontSize: "15px",
                color: "#f0ede8", fontWeight: 500, margin: "0 0 10px",
              }}>{s.title}</h3>
              <p style={{
                fontFamily: "'DM Sans', sans-serif", fontSize: "13px",
                color: "#555", lineHeight: 1.7, margin: 0,
              }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── CTA Banner ── */
function CTABanner() {
  return (
    <section style={{
      background: "#e07b39", padding: "80px 48px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      gap: "32px", flexWrap: "wrap",
    }}>
      <div>
        <h2 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "clamp(28px, 4vw, 48px)",
          color: "#0a0a0a", fontWeight: 700, margin: "0 0 12px",
          letterSpacing: "-0.02em",
        }}>Ready to price your car?</h2>
        <p style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: "16px",
          color: "#5a2d0c", margin: 0,
        }}>Get a data-driven valuation in under 5 seconds.</p>
      </div>
      <a href="#predict" style={{
        fontFamily: "'DM Mono', monospace", fontSize: "13px", fontWeight: 500,
        color: "#e07b39", background: "#0a0a0a",
        padding: "16px 40px", borderRadius: "2px",
        textDecoration: "none", letterSpacing: "0.1em",
        whiteSpace: "nowrap", transition: "background .2s",
        display: "inline-block",
      }}
        onMouseEnter={e => e.target.style.background = "#1a1a1a"}
        onMouseLeave={e => e.target.style.background = "#0a0a0a"}
      >PREDICT NOW →</a>
    </section>
  );
}

/* ── Footer ── */
function Footer() {
  return (
    <footer style={{
      background: "#0d0d0d", borderTop: "1px solid #1e1e1e",
      padding: "40px 48px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      flexWrap: "wrap", gap: "16px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{
          width: 20, height: 20, background: "#e07b39",
          clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
        }} />
        <span style={{
          fontFamily: "'DM Mono', monospace", fontSize: "11px",
          color: "#444", letterSpacing: "0.1em",
        }}>CARPRICER · XGBoost · Flask · React</span>
      </div>
      <span style={{
        fontFamily: "'DM Mono', monospace", fontSize: "11px",
        color: "#333", letterSpacing: "0.06em",
      }}>Built with scikit-learn · pandas · Tailwind CSS</span>
    </footer>
  );
}

/* ══════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { background: #0a0a0a; }
        @keyframes ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: .4; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        section { animation: fadeUp .6s ease both; }
      `}</style>

      <div style={{ background: "#0a0a0a", minHeight: "100vh", color: "#f0ede8" }}>
        <TickerRow />
        <Navbar />
        <Hero />
        <StatsStrip />
        <Features />
        <SampleTable />
        <HowItWorks />
        <CTABanner />
        <Footer />
      </div>
    </>
  );
}
