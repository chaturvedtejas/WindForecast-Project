import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { format, parseISO } from "date-fns";
import { Wind, AlertTriangle, Loader } from "lucide-react";

export default function ForecastChart({ data, loading, error, horizonHours }) {
  const chartData = useMemo(() =>
    data.map((d) => ({
      ...d,
      label: format(parseISO(d.time), "dd/MM HH:mm"),
    })),
    [data]
  );

  const yDomain = useMemo(() => {
    if (!chartData.length) return ["auto", "auto"];
    const vals = chartData.flatMap((d) =>
      [d.actual, d.forecast].filter((v) => v != null)
    );
    if (!vals.length) return ["auto", "auto"];
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const pad = (max - min) * 0.1;
    return [Math.floor((min - pad) / 1000) * 1000, Math.ceil((max + pad) / 1000) * 1000];
  }, [chartData]);

  if (loading) {
    return (
      <div style={styles.stateBox}>
        <Loader size={28} color="var(--accent-wind)" className="spin" style={{ animation: "spin 1s linear infinite" }} />
        <p style={styles.stateText}>Fetching wind data…</p>
        <p style={styles.stateSub}>Querying BMRS API for Jan 2024</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.stateBox}>
        <AlertTriangle size={28} color="#f87171" />
        <p style={{ ...styles.stateText, color: "#f87171" }}>Data fetch error</p>
        <p style={styles.stateSub}>{error}</p>
      </div>
    );
  }

  if (!chartData.length) {
    return (
      <div style={styles.stateBox}>
        <Wind size={28} color="var(--text-muted)" />
        <p style={styles.stateText}>No data available</p>
        <p style={styles.stateSub}>Try adjusting the time range or horizon</p>
      </div>
    );
  }

  const hasActuals = chartData.some((d) => d.actual != null);
  const hasForecasts = chartData.some((d) => d.forecast != null);

  return (
    <div style={styles.card}>
      {/* Chart header */}
      <div style={styles.chartHeader}>
        <div style={styles.chartTitle}>
          <span style={styles.chartTitleText}>Generation vs Forecast</span>
          <span style={styles.chartSubtitle}>Power (MW) · Target Time End (UTC)</span>
        </div>
        <div style={styles.legendRow}>
          {hasActuals && (
            <div style={styles.legendItem}>
              <span style={{ ...styles.legendDot, background: "var(--accent-wind)" }} />
              Actual
            </div>
          )}
          {hasForecasts && (
            <div style={styles.legendItem}>
              <span style={{ ...styles.legendDot, background: "var(--accent-forecast)" }} />
              Forecast (T−{horizonHours}h)
            </div>
          )}
        </div>
      </div>

      {/* Chart */}
      <div style={styles.chartWrap}>
        <ResponsiveContainer width="100%" height={380}>
          <LineChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="rgba(30,45,66,0.8)"
              vertical={true}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--text-muted)", fontFamily: "Space Mono", fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              interval="preserveStartEnd"
              minTickGap={60}
            />
            <YAxis
              domain={yDomain}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              tick={{ fill: "var(--text-muted)", fontFamily: "Space Mono", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={42}
            />
            <Tooltip content={<CustomTooltip />} />
            {hasActuals && (
              <Line
                type="monotone"
                dataKey="actual"
                stroke="var(--accent-wind)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: "var(--accent-wind)", stroke: "var(--bg-primary)", strokeWidth: 2 }}
                name="Actual"
                connectNulls={false}
              />
            )}
            {hasForecasts && (
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="var(--accent-forecast)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: "var(--accent-forecast)", stroke: "var(--bg-primary)", strokeWidth: 2 }}
                name="Forecast"
                connectNulls={false}
                strokeDasharray="0"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Data info row */}
      <div style={styles.dataInfo}>
        <span style={styles.infoItem}>{chartData.length} data points</span>
        <span style={styles.infoItem}>{chartData.filter(d => d.actual != null).length} actuals</span>
        <span style={styles.infoItem}>{chartData.filter(d => d.forecast != null).length} forecasts</span>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div style={tooltipStyles.wrap}>
      <div style={tooltipStyles.time}>{label} UTC</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} style={tooltipStyles.row}>
          <span style={{ ...tooltipStyles.dot, background: entry.stroke }} />
          <span style={tooltipStyles.key}>{entry.name}</span>
          <span style={{ ...tooltipStyles.val, color: entry.stroke }}>
            {entry.value != null ? `${entry.value.toLocaleString()} MW` : "—"}
          </span>
        </div>
      ))}
      {payload.length === 2 &&
        payload[0].value != null &&
        payload[1].value != null && (
          <div style={tooltipStyles.error}>
            Δ {Math.abs(payload[0].value - payload[1].value).toLocaleString()} MW
          </div>
        )}
    </div>
  );
}

const tooltipStyles = {
  wrap: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "12px 16px",
    minWidth: "200px",
    boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
  },
  time: {
    fontFamily: "var(--font-mono)",
    fontSize: "0.7rem",
    color: "var(--text-muted)",
    marginBottom: "8px",
    letterSpacing: "0.04em",
  },
  row: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "4px",
  },
  dot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  key: {
    fontFamily: "var(--font-sans)",
    fontSize: "0.78rem",
    color: "var(--text-secondary)",
    flex: 1,
  },
  val: {
    fontFamily: "var(--font-mono)",
    fontSize: "0.82rem",
    fontWeight: 700,
  },
  error: {
    marginTop: "8px",
    paddingTop: "8px",
    borderTop: "1px solid var(--border)",
    fontFamily: "var(--font-mono)",
    fontSize: "0.72rem",
    color: "#f59e0b",
    textAlign: "right",
  },
};

const styles = {
  card: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
  },
  chartHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "12px",
    padding: "20px 24px 0",
  },
  chartTitle: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  chartTitleText: {
    fontFamily: "var(--font-mono)",
    fontSize: "0.9rem",
    fontWeight: 700,
    color: "var(--text-primary)",
  },
  chartSubtitle: {
    fontFamily: "var(--font-sans)",
    fontSize: "0.72rem",
    color: "var(--text-muted)",
  },
  legendRow: {
    display: "flex",
    gap: "16px",
    alignItems: "center",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    fontFamily: "var(--font-sans)",
    fontSize: "0.78rem",
    color: "var(--text-secondary)",
  },
  legendDot: {
    width: "10px",
    height: "3px",
    borderRadius: "2px",
    display: "inline-block",
  },
  chartWrap: {
    padding: "16px 8px 8px",
  },
  dataInfo: {
    display: "flex",
    gap: "16px",
    padding: "12px 24px",
    borderTop: "1px solid var(--border-subtle)",
  },
  infoItem: {
    fontFamily: "var(--font-mono)",
    fontSize: "0.68rem",
    color: "var(--text-muted)",
  },
  stateBox: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    height: "380px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
  },
  stateText: {
    fontFamily: "var(--font-mono)",
    fontSize: "0.9rem",
    color: "var(--text-secondary)",
    marginTop: "4px",
  },
  stateSub: {
    fontFamily: "var(--font-sans)",
    fontSize: "0.78rem",
    color: "var(--text-muted)",
  },
};
