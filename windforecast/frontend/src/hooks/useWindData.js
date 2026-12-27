import { useEffect, useState } from "react";
import { fetchActuals, fetchForecasts } from "../utils/api";
import { errorStats, merge } from "../utils/stats";

const EMPTY = { data: [], stats: null, error: null, loading: false };

export function useWindData(startDate, endDate, horizonHours) {
  const [state, setState] = useState(EMPTY);

  useEffect(() => {
    if (!(startDate < endDate)) {
      setState({ ...EMPTY, error: "The start must be before the end." });
      return undefined;
    }
    // Wait until the slider stops, and cancel older requests so that a late answer cannot replace a newer one.
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setState((old) => ({ ...old, loading: true, error: null }));
      try {
        const [actuals, forecasts] = await Promise.all([
          fetchActuals(startDate, endDate, controller.signal),
          fetchForecasts(startDate, endDate, horizonHours, controller.signal),
        ]);
        const data = merge(actuals, forecasts);
        setState({ data, stats: errorStats(data), error: null, loading: false });
      } catch (error) {
        if (!controller.signal.aborted) setState({ ...EMPTY, error: error.message });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [startDate, endDate, horizonHours]);

  return state;
}
