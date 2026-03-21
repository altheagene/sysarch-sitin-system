import { Link } from "react-router"

export default function Landing() {
  return (
    <div style={{ fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", background: "#f4f6f9", minHeight: "100vh" }}>

      {/* Nav */}
      <nav style={{
        background: "#1a3a5c",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0 2rem",
        height: 60,
        boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
      }}>
        <span style={{ color: "#fff", fontWeight: 700, fontSize: "1rem", letterSpacing: "0.03em" }}>
          🖥️ Sit-In Monitoring System
        </span>
        <ul style={{ display: "flex", gap: "1.5rem", listStyle: "none", margin: 0, padding: 0 }}>
          <li><Link to="/login" style={{ color: "#cce0ff", textDecoration: "none", fontSize: "0.9rem" }}>Login</Link></li>
          <li><Link to="/register" style={{ color: "#cce0ff", textDecoration: "none", fontSize: "0.9rem" }}>Register</Link></li>
        </ul>
      </nav>

      {/* Hero */}
      <div style={{
        background: "linear-gradient(to bottom, #1a3a5c, #24527a)",
        padding: "5rem 3rem 4rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: "1.25rem",
        position: "relative"
      }}>

        {/* Logos */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
          <img src="/images/ccs_logo.png" alt="CCS logo" style={{ height: 48, width: "auto" }} />
          <div style={{ background: "#fff", borderRadius: "50%", height: 52, width: 52, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <img src="/images/uc_logo.png" alt="UC logo" style={{ height: "78%", width: "auto" }} />
          </div>
        </div>

        {/* Badge */}
        <span style={{
          background: "#f0c040",
          color: "#1a3a5c",
          fontSize: "0.72rem",
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          padding: "0.3rem 0.75rem",
          borderRadius: "3px"
        }}>
          Laboratory Sit-In Management
        </span>

        {/* Headline */}
        <h1 style={{ color: "#ffffff", fontSize: "2.4rem", fontWeight: 700, margin: 0, lineHeight: 1.2, maxWidth: 520 }}>
          Manage Labs, <span style={{ color: "#f0c040" }}>Maximize Learning.</span>
        </h1>

        {/* Subtext */}
        <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "1rem", lineHeight: 1.7, maxWidth: 480, margin: 0 }}>
          Request, manage, and track laboratory sit-in sessions seamlessly. Designed for students, faculty, and department administrators.
        </p>

        {/* Buttons */}
        <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
          <a href="/login" style={{
            padding: "0.7rem 1.75rem",
            background: "#f0c040",
            color: "#1a3a5c",
            fontWeight: 700,
            fontSize: "0.9rem",
            borderRadius: "4px",
            textDecoration: "none",
            border: "none"
          }}>
            Get Started
          </a>
          <a href="/learn-more" style={{
            padding: "0.7rem 1.75rem",
            background: "transparent",
            color: "#fff",
            fontWeight: 600,
            fontSize: "0.9rem",
            borderRadius: "4px",
            textDecoration: "none",
            border: "1px solid rgba(255,255,255,0.4)"
          }}>
            Learn More
          </a>
        </div>
      </div>

      {/* Info Cards */}
      <div style={{ display: "flex", gap: "1.5rem", padding: "2.5rem 3rem", flexWrap: "wrap" }}>
        {[
          { icon: "📋", title: "Easy Requests", desc: "Students can submit sit-in requests quickly and track their status." },
          { icon: "👨‍💼", title: "Admin Control", desc: "Faculty and admins manage approvals, schedules, and lab usage." },
          { icon: "📊", title: "Usage Reports", desc: "Generate reports on lab utilization and student attendance." },
        ].map(({ icon, title, desc }) => (
          <div key={title} style={{
            background: "#fff",
            border: "1px solid #dce3ec",
            borderRadius: "6px",
            padding: "1.5rem",
            flex: "1 1 220px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)"
          }}>
            <div style={{ fontSize: "1.75rem", marginBottom: "0.6rem" }}>{icon}</div>
            <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "#1a3a5c", marginBottom: "0.4rem" }}>{title}</div>
            <div style={{ fontSize: "0.85rem", color: "#6b7a8d", lineHeight: 1.6 }}>{desc}</div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer style={{ textAlign: "center", padding: "1.5rem", fontSize: "0.8rem", color: "#9aa5b4", borderTop: "1px solid #dce3ec" }}>
        © {new Date().getFullYear()} University of Cebu — College of Computer Studies
      </footer>
    </div>
  )
}