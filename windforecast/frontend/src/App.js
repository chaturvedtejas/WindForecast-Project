import React, { useState } from "react";
import "./index.css";
import Header from "./components/Header";
import Controls from "./components/Controls";
import ForecastChart from "./components/ForecastChart";
import StatsBar from "./components/StatsBar";
import { useWindData } from "./hooks/useWindData";

const DEFAULT_START = new Date("2024-01-15T08:00:00Z");
const DEFAULT_END = new Date("2024-01-16T08:00:00Z");

export default function App() {
  const [startDate, setStartDate] = useState(DEFAULT_START);
  const [endDate, setEndDate] = useState(DEFAULT_END);
  const [horizonHours, setHorizonHours] = useState(4);

  const { data, loading, error, stats } = useWindData(startDate, endDate, horizonHours);

  return (
    <div style={styles.app}>
      <div style={styles.bgGrid} aria-hidden="true" />
      <div style={styles.bgGlow} aria-hidden="true" />

      <div style={styles.container}>
        <Header />

        <Controls
          startDate={startDate}
          endDate={endDate}
          horizonHours={horizonHours}
          onStartChange={setStartDate}
          onEndChange={setEndDate}
          onHorizonChange={setHorizonHours}
        />

        {stats && <StatsBar stats={stats} />}

        <ForecastChart
          data={data}
          loading={loading}
          error={error}
          horizonHours={horizonHours}
        />
      </div>
    </div>
  );
}

const styles = {
  app: {
    position: "relative",
    minHeight: "100vh",
    backgroundColor: "var(--bg-primary)",
    overflowX: "hidden",
  },
  bgGrid: {
    position: "fixed",
    inset: 0,
    backgroundImage: `
      linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
    `,
    backgroundSize: "48px 48px",
    pointerEvents: "none",
    zIndex: 0,
  },
  bgGlow: {
    position: "fixed",
    top: "-30vh",
    left: "50%",
    transform: "translateX(-50%)",
    width: "80vw",
    height: "60vh",
    background: "radial-gradient(ellipse at center, rgba(0,212,255,0.05) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  container: {
    position: "relative",
    zIndex: 1,
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "24px 20px 48px",
    animation: "fadeInUp 0.4s ease both",
  },
};
