import React from "react";
import { Wind } from "lucide-react";

export default function Header() {
  return (
    <header style={styles.header}>
      <div style={styles.logoRow}>
        <div style={styles.iconWrap}>
          <Wind size={22} color="var(--accent-wind)" />
        </div>
        <div>
          <h1 style={styles.title}>WindScope</h1>
          <p style={styles.subtitle}>UK National Wind Power · Forecast Monitor</p>
        </div>
      </div>
      <div style={styles.badge}>
        <span style={styles.dot} />
        Jan 2024 · Elexon BMRS data
      </div>
    </header>
  );
}

const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "28px",
    paddingBottom: "20px",
    borderBottom: "1px solid var(--border-subtle)",
  },
  logoRow: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  iconWrap: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "var(--accent-wind-dim)",
    border: "1px solid rgba(0,212,255,0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "var(--font-mono)",
    fontSize: "1.4rem",
    fontWeight: 700,
    color: "var(--text-primary)",
    letterSpacing: "-0.02em",
  },
  subtitle: {
    fontFamily: "var(--font-sans)",
    fontSize: "0.78rem",
    color: "var(--text-secondary)",
    marginTop: "2px",
    fontWeight: 400,
  },
  badge: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    fontFamily: "var(--font-mono)",
    fontSize: "0.72rem",
    color: "var(--text-muted)",
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "100px",
    padding: "6px 14px",
  },
  dot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "var(--accent-forecast)",
    boxShadow: "0 0 6px rgba(74,222,128,0.8)",
    display: "inline-block",
    animation: "pulse 2s infinite",
  },
};
