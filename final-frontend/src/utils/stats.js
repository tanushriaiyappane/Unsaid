// Groups a (potentially large) set of readings into display-sized buckets
// per tab, and produces the aggregate views the charts need.

export function bucketSeries(history, tab) {
  if (!history || history.length === 0) return [];
  const sorted = [...history].sort(
    (a, b) => new Date(a.created_at) - new Date(b.created_at)
  );

  const keyFor = (ts) => {
    const d = new Date(ts);
    if (tab === "live") {
      return d.toLocaleTimeString("en-IN", { hour12: false });
    }
    if (tab === "today") {
      return d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    }
    if (tab === "week") {
      return `${d.toLocaleDateString("en-IN", { weekday: "short" })} ${d.getHours()}h`;
    }
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
  };

  const buckets = new Map();
  for (const row of sorted) {
    const key = keyFor(row.created_at);
    if (!buckets.has(key)) {
      buckets.set(key, { label: key, seated: [], standing: [], risk: [] });
    }
    const b = buckets.get(key);
    b.seated.push(row.seated_count ?? 0);
    b.standing.push(row.standing_count ?? 0);
    b.risk.push(row.risk_score ?? 0);
  }

  const avg = (arr) => Math.round(arr.reduce((a, c) => a + c, 0) / arr.length);
  const result = [...buckets.values()].map((b) => ({
    label: b.label,
    seated: avg(b.seated),
    standing: avg(b.standing),
    risk: avg(b.risk),
  }));

  const MAX_POINTS = tab === "live" ? 20 : tab === "today" ? 24 : tab === "week" ? 28 : 30;
  return result.length > MAX_POINTS ? result.slice(-MAX_POINTS) : result;
}

export function riskDistribution(history) {
  let safe = 0;
  let watch = 0;
  let critical = 0;
  for (const row of history) {
    const r = row.risk_score ?? 0;
    if (r > 60) critical++;
    else if (r > 35) watch++;
    else safe++;
  }
  return [
    { name: "Safe", value: safe, color: "#35D0BA" },
    { name: "Watch", value: watch, color: "#F2C94C" },
    { name: "Critical", value: critical, color: "#FF4D4D" },
  ].filter((d) => d.value > 0);
}

export function hourlyPattern(history) {
  const buckets = Array.from({ length: 24 }, (_, h) => ({ hour: h, risk: [] }));
  for (const row of history) {
    const h = new Date(row.created_at).getHours();
    buckets[h].risk.push(row.risk_score ?? 0);
  }
  return buckets
    .map((b) => ({
      label: `${String(b.hour).padStart(2, "0")}:00`,
      avgRisk: b.risk.length
        ? Math.round(b.risk.reduce((a, c) => a + c, 0) / b.risk.length)
        : 0,
      readings: b.risk.length,
    }))
    .filter((b) => b.readings > 0);
}
