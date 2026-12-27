import assert from "node:assert/strict";
import { test } from "node:test";
import { errorStats, fromInput, label, merge, toInput } from "../src/utils/stats.js";

const row = (startTime, generation) => ({ startTime, generation });

test("merges by time and sorts", () => {
  assert.deepEqual(merge([row("b", 2), row("a", 1)], [row("b", 5), row("c", 3)]), [
    { time: "a", actual: 1 }, { time: "b", actual: 2, forecast: 5 }, { time: "c", forecast: 3 }]);
});

test("calculates the errors", () => {
  const rows = [{ actual: 100, forecast: 110 }, { actual: 200, forecast: 160 }, { actual: 5 }, { actual: 0, forecast: 3 }];
  assert.deepEqual(errorStats(rows), { count: 3, mae: 18, bias: -9, mape: "15.0", p99: 40 });
  assert.equal(errorStats([{ actual: 5 }]), null);
  assert.equal(errorStats([{ actual: 5, forecast: 5 }]).mape, "0.0");
});

test("times stay in UTC", () => {
  assert.equal(toInput(fromInput("2024-01-15T08:00")), "2024-01-15T08:00");
  assert.equal(fromInput("2024-01-15T08:00").toISOString(), "2024-01-15T08:00:00.000Z");
  assert.equal(label("2024-01-15T08:30:00+00:00"), "15/01 08:30");
});
