/** Put measured and forecast values with the same time together. */
export function merge(actuals, forecasts) {
  const byTime = new Map();
  for (const { startTime, generation } of actuals) byTime.set(startTime, { time: startTime, actual: generation });
  for (const { startTime, generation } of forecasts) {
    byTime.set(startTime, { ...(byTime.get(startTime) ?? { time: startTime }), forecast: generation });
  }
  return [...byTime.values()].sort((a, b) => a.time.localeCompare(b.time));
}

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** Errors over the times that have both values. Forecasts are hourly, so that is about half of the points. */
export function errorStats(rows) {
  const pairs = rows.filter((row) => row.actual != null && row.forecast != null);
  if (!pairs.length) return null;
  const errors = pairs.map((row) => row.forecast - row.actual);
  const sizes = errors.map(Math.abs).sort((a, b) => a - b);
  const percents = pairs.filter((row) => row.actual > 0).map((row) => (Math.abs(row.forecast - row.actual) / row.actual) * 100);
  return {
    count: pairs.length,
    mae: Math.round(mean(sizes)),
    bias: Math.round(mean(errors)),
    mape: percents.length ? mean(percents).toFixed(1) : null,
    p99: Math.round(sizes[Math.ceil(sizes.length * 0.99) - 1]),
  };
}

// All times are UTC, whatever the time zone of the computer.
export const toInput = (date) => date.toISOString().slice(0, 16);
export const fromInput = (text) => new Date(`${text}Z`);
export const label = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)} ${iso.slice(11, 16)}`;
