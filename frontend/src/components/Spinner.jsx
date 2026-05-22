export default function Spinner({ message = "LOADING..." }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: "16px",
      padding: "48px",
    }}>
      <div style={{ display: "flex", gap: "6px" }}>
        {[0, 1, 2].map(i => (
          <span key={i} style={{
            width: 6, height: 6, borderRadius: "50%",
            background: "#e07b39",
            animation: `pulse 1s ${i * 0.2}s infinite`,
          }} />
        ))}
      </div>
      <span style={{
        fontFamily: "'DM Mono', monospace", fontSize: "11px",
        color: "#555", letterSpacing: "0.15em",
        animation: "blink 1s step-start infinite",
      }}>{message}</span>
    </div>
  );
}
