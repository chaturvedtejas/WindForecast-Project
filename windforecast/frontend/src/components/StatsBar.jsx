import React from "react";
import { TrendingUp, TrendingDown, Activity, AlertCircle } from "lucide-react";

export default function StatsBar({ stats }) {
  if (!stats) return null;

  const metrics = [
    {
      label: "MAE",
      value: `${stats.mae?.toLocaleString()} MW`,
      sublabel: `Average error, ${stats.count} points`,
      icon: <Activity size={15} />,
      color: "var(--accent-wind)",
    },
    {
      label: "Bias",
      value: `${stats.bias >= 0 ? "+" : ""}${stats.bias?.toLocaleString()} MW`,
      sublabel: stats.bias > 0 ? "Forecast too high" : stats.bias < 0 ? "Forecast too low" : "No bias",
      icon: stats.bias >= 0 ? <TrendingUp size={15} /> : <TrendingDown size={15} />,
      color: stats.bias >= 0 ? "#f59e0b" : "#f87171",
    },
    {
      label: "MAPE",
      value: stats.mape ? `${stats.mape}%` : "—",
      sublabel: "Average error in %",
      icon: <TrendingUp size={15} />,
      color: "var(--accent-forecast)",
    },
    {
      label: "P99 Error",
      value: stats.p99 != null ? `${stats.p99?.toLocaleString()} MW` : "—",
      sublabel: "99% are smaller",
      icon: <AlertCircle size={15} />,
      color: "#a78bfa",
    },
  ];

  return (
    <div style={styles.grid}>
      {metrics.map((m) => (
        <div key={m.label} style={styles.card}>
          <div style={{ ...styles.iconWrap, background: `${m.color}18`, color: m.color }}>
            {m.icon}
          </div>
          <div>
            <div style={styles.label}>{m.label}</div>
            <div style={{ ...styles.value, color: m.color }}>{m.value}</div>
            <div style={styles.sublabel}>{m.sublabel}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "12px",
    marginBottom: "16px",
  },
  card: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)",
    padding: "14px 16px",
    display: "flex",
    gap: "12px",
    alignItems: "center",
  },
  iconWrap: {
    width: "34px",
    height: "34px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  label: {
    fontFamily: "var(--font-mono)",
    fontSize: "0.65rem",
    color: "var(--text-muted)",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    marginBottom: "2px",
  },
  value: {
    fontFamily: "var(--font-mono)",
    fontSize: "1rem",
    fontWeight: 700,
    lineHeight: 1,
  },
  sublabel: {
    fontFamily: "var(--font-sans)",
    fontSize: "0.68rem",
    color: "var(--text-muted)",
    marginTop: "3px",
  },
};
