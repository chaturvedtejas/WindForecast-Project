// While developing, Vite sends /api to the local backend. The built website uses the hosted one.
const BASE_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? "https://windforecast-project.onrender.com" : "");

async function get(path, params, signal) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}?${new URLSearchParams(params)}`, { signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("The server cannot be reached. Please try again.");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(typeof body?.detail === "string" ? body.detail : `The server answered with error ${res.status}.`);
  return body;
}

export const fetchActuals = (start, end, signal) =>
  get("/api/actuals", { start: start.toISOString(), end: end.toISOString() }, signal);

export const fetchForecasts = (start, end, horizonHours, signal) =>
  get("/api/forecasts", { start: start.toISOString(), end: end.toISOString(), horizon_hours: horizonHours }, signal);
