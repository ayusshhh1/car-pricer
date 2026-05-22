import { NavLink } from "react-router-dom";

const links = [
  { to: "/predict", label: "Predict" },
  { to: "/eda",     label: "EDA Dashboard" },
  { to: "/about",   label: "About" },
];

export default function Navbar() {
  return (
    <nav style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 48px", height: "60px",
      borderBottom: "1px solid #1e1e1e", background: "#0a0a0a",
      position: "sticky", top: 0, zIndex: 50,
    }}>
      {/* Logo */}
      <NavLink to="/" style={{ display: "flex", alignItems: "center", gap: "9px", textDecoration: "none" }}>
        <div style={{
          width: 24, height: 24, background: "#e07b39",
          clipPath: "polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)",
        }} />
        <span style={{
          fontFamily: "'DM Mono', monospace", fontSize: "13px",
          color: "#fff", letterSpacing: ".1em", fontWeight: 500,
        }}>CARPRICER</span>
      </NavLink>

      {/* Nav links */}
      <div style={{ display: "flex", gap: "28px" }}>
        {links.map(({ to, label }) => (
          <NavLink key={to} to={to} style={({ isActive }) => ({
            fontFamily: "'DM Mono', monospace", fontSize: "11px",
            color: isActive ? "#e07b39" : "#555",
            letterSpacing: ".06em", textDecoration: "none",
            borderBottom: isActive ? "1px solid #e07b39" : "none",
            paddingBottom: "2px",
          })}>{label}</NavLink>
        ))}
      </div>

      {/* CTA */}
      <NavLink to="/predict" style={{
        fontFamily: "'DM Mono', monospace", fontSize: "11px",
        color: "#0a0a0a", background: "#e07b39",
        padding: "8px 18px", borderRadius: "2px",
        textDecoration: "none", letterSpacing: ".08em", fontWeight: 500,
      }}>GET PRICE →</NavLink>
    </nav>
  );
}
