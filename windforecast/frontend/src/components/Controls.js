import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { CalendarDays, Timer } from "lucide-react";

const JAN_MIN = new Date("2024-01-01T00:00:00Z");
const JAN_MAX = new Date("2024-01-31T23:30:00Z");

export default function Controls({
  startDate, endDate, horizonHours,
  onStartChange, onEndChange, onHorizonChange,
}) {
  return (
    <div style={styles.card}>
      <div style={styles.grid}>
        {/* Start Time */}
        <FieldWrap label="Start Time" icon={<CalendarDays size={14} />}>
          <DatePicker
            selected={startDate}
            onChange={onStartChange}
            showTimeSelect
            timeFormat="HH:mm"
            timeIntervals={30}
            dateFormat="dd/MM/yyyy HH:mm"
            minDate={JAN_MIN}
            maxDate={endDate || JAN_MAX}
            placeholderText="Select start..."
            utcOffset={0}
          />
        </FieldWrap>

        {/* End Time */}
        <FieldWrap label="End Time" icon={<CalendarDays size={14} />}>
          <DatePicker
            selected={endDate}
            onChange={onEndChange}
            showTimeSelect
            timeFormat="HH:mm"
            timeIntervals={30}
            dateFormat="dd/MM/yyyy HH:mm"
            minDate={startDate || JAN_MIN}
            maxDate={JAN_MAX}
            placeholderText="Select end..."
          />
        </FieldWrap>

        {/* Horizon Slider */}
        <FieldWrap label="Forecast Horizon" icon={<Timer size={14} />}>
          <div style={styles.sliderWrap}>
            <input
              type="range"
              min={0}
              max={48}
              step={1}
              value={horizonHours}
              onChange={(e) => onHorizonChange(Number(e.target.value))}
              style={{
                ...styles.slider,
                background: `linear-gradient(to right, #00d4ff 0%, #00d4ff ${(horizonHours / 48) * 100}%, #1e2d42 ${(horizonHours / 48) * 100}%, #1e2d42 100%)`,
              }}
            />
            <div style={styles.sliderMeta}>
              <span style={styles.horizonValue}>{horizonHours}h</span>
              <div style={styles.horizonTicks}>
                {[0, 12, 24, 36, 48].map((v) => (
                  <span key={v} style={styles.tick}>{v}h</span>
                ))}
              </div>
            </div>
          </div>
        </FieldWrap>
      </div>
    </div>
  );
}

function FieldWrap({ label, icon, children }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>
        <span style={styles.labelIcon}>{icon}</span>
        {label}
      </label>
      {children}
    </div>
  );
}

const styles = {
  card: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    padding: "20px 24px",
    marginBottom: "16px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
    alignItems: "start",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontFamily: "var(--font-sans)",
    fontSize: "0.75rem",
    fontWeight: 500,
    color: "var(--text-secondary)",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  labelIcon: {
    color: "var(--accent-wind)",
    display: "flex",
    alignItems: "center",
  },
  sliderWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    paddingTop: "4px",
  },
  slider: {
    width: "100%",
    height: "4px",
    appearance: "none",
    background: `linear-gradient(to right, var(--accent-wind) 0%, var(--accent-wind) var(--val, 0%), var(--border) var(--val, 0%))`,
    borderRadius: "2px",
    outline: "none",
    cursor: "pointer",
    accentColor: "var(--accent-wind)",
  },
  sliderMeta: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  horizonValue: {
    fontFamily: "var(--font-mono)",
    fontSize: "0.9rem",
    fontWeight: 700,
    color: "var(--accent-wind)",
  },
  horizonTicks: {
    display: "flex",
    gap: "10px",
  },
  tick: {
    fontFamily: "var(--font-mono)",
    fontSize: "0.65rem",
    color: "var(--text-muted)",
  },
};
