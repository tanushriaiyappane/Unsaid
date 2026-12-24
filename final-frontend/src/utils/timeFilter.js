// Client-side time-window filtering for a single bus's history.
// Falls back gracefully if the backend doesn't support date-range queries —
// once /bus-history/{id} supports a ?window= param, swap the filtering in
// useBusTelemetry.js for a server-side query instead.

export function filterByWindow(history, tab) {
  if (!history || history.length === 0) return [];
  const now = new Date();

  if (tab === "live") {
    return history.slice(0, 12);
  }

  const cutoff = new Date(now);
  if (tab === "today") {
    cutoff.setHours(0, 0, 0, 0);
  } else if (tab === "week") {
    cutoff.setDate(cutoff.getDate() - 7);
  } else if (tab === "month") {
    cutoff.setDate(cutoff.getDate() - 30);
  }

  return history.filter((log) => new Date(log.created_at) >= cutoff);
}

import { buildTodayDummy, buildWeekDummy, buildMonthDummy } from "../data/dummyData";

// Blends real accumulated readings with seeded demo data so Today/Week/Month
// have something substantial to chart. Live stays 100% real — no simulated
// rows are ever mixed into it.
export function withDummy(realHistory, tab) {
  if (tab === "live") return filterByWindow(realHistory, tab);

  const real = filterByWindow(realHistory, tab);
  const dummy =
    tab === "today" ? buildTodayDummy() : tab === "week" ? buildWeekDummy() : buildMonthDummy();

  return [...real, ...dummy].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
}

export function riskTone(score) {
  if (score == null) return "muted";
  if (score > 60) return "danger";
  if (score > 35) return "caution";
  return "safe";
}

export const TONE_CLASSES = {
  danger: { text: "text-[#FF4D4D]", bg: "bg-[#FF4D4D]/10", ring: "border-[#FF4D4D]/40" },
  caution: { text: "text-[#F2C94C]", bg: "bg-[#F2C94C]/10", ring: "border-[#F2C94C]/40" },
  safe: { text: "text-[#35D0BA]", bg: "bg-[#35D0BA]/10", ring: "border-[#35D0BA]/40" },
  muted: { text: "text-[#7C8798]", bg: "bg-[#7C8798]/10", ring: "border-[#232B37]" },
};

export function formatTime(ts) {
  return new Date(ts).toLocaleTimeString("en-IN", { hour12: false });
}

export function formatDate(ts) {
  return new Date(ts).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}
