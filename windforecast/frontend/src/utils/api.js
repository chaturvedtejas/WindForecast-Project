const BASE_URL = "https://windforecast-project.onrender.com";

export async function fetchActuals(start, end) {
  const params = new URLSearchParams({
    start: start.toISOString(),
    end: end.toISOString(),
  });

  const res = await fetch(`${BASE_URL}/api/actuals?${params}`);

  if (!res.ok) throw new Error(`Actuals fetch failed: ${res.status}`);

  return res.json();
}

export async function fetchForecasts(start, end, horizonHours) {
  const params = new URLSearchParams({
    start: start.toISOString(),
    end: end.toISOString(),
    horizon_hours: horizonHours,
  });

  const res = await fetch(`${BASE_URL}/api/forecasts?${params}`);

  if (!res.ok) throw new Error(`Forecasts fetch failed: ${res.status}`);

  return res.json();
}