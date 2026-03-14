import { useState, useEffect, useCallback } from "react";
import { fetchActuals, fetchForecasts } from "../utils/api";

export function useWindData(startDate, endDate, horizonHours) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);

  const load = useCallback(async () => {
    if (!startDate || !endDate || startDate >= endDate) return;

    setLoading(true);
    setError(null);

    try {
      const [actuals, forecasts] = await Promise.all([
        fetchActuals(startDate, endDate),
        fetchForecasts(startDate, endDate, horizonHours),
      ]);

      // Build a merged dataset keyed by startTime
      const map = {};

      for (const a of actuals) {
        map[a.startTime] = { time: a.startTime, actual: a.generation };
      }
      for (const f of forecasts) {
        if (map[f.startTime]) {
          map[f.startTime].forecast = f.generation;
        } else {
          map[f.startTime] = { time: f.startTime, forecast: f.generation };
        }
      }

      const merged = Object.values(map).sort((a, b) =>
        a.time.localeCompare(b.time)
      );

      // Compute stats
      const paired = merged.filter(
        (d) => d.actual !== undefined && d.forecast !== undefined
      );
      if (paired.length > 0) {
        const errors = paired.map((d) => Math.abs(d.actual - d.forecast));
        const mae = errors.reduce((s, e) => s + e, 0) / errors.length;
        const signedErrors = paired.map((d) => d.forecast - d.actual);
        const bias = signedErrors.reduce((s, e) => s + e, 0) / signedErrors.length;
        const mapes = paired
          .filter((d) => d.actual > 0)
          .map((d) => Math.abs((d.actual - d.forecast) / d.actual) * 100);
        const mape = mapes.length
          ? mapes.reduce((s, e) => s + e, 0) / mapes.length
          : null;
        const sorted = [...errors].sort((a, b) => a - b);
        const p99 = sorted[Math.floor(sorted.length * 0.99)] ?? null;

        setStats({ mae: Math.round(mae), bias: Math.round(bias), mape: mape ? mape.toFixed(1) : null, p99: Math.round(p99) });
      } else {
        setStats(null);
      }

      setData(merged);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, horizonHours]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, stats, refetch: load };
}
