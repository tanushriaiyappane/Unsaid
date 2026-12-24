// Simulated telemetry used to fill out the Today/Week/Month views.
// Seeded from an explicit hour-of-day table (not a formula) so the range
// is easy to reason about and never accidentally saturates at one value —
// rush hours read clearly higher than the middle of the night, everything
// else stays comfortably mid-range.

import { pickEvidence } from "./evidence";

const BASE_LAT = 11.9416;
const BASE_LNG = 79.8083;

const HOURLY_BASE = {
  0: 52, 1: 50, 2: 50, 3: 51, 4: 53, 5: 58,
  6: 62, 7: 70, 8: 85, 9: 80, 10: 65, 11: 60,
  12: 62, 13: 60, 14: 64, 15: 68, 16: 75, 17: 85,
  18: 90, 19: 82, 20: 66, 21: 58, 22: 53, 23: 51,
};

function reading({ minutesAgo, risk, standing, seated }) {
  const ts = new Date(Date.now() - minutesAgo * 60 * 1000);
  const hasEvidence = risk > 60;
  return {
    id: `sim-${minutesAgo}-${risk}-${standing}-${seated}-${Math.random().toString(36).slice(2, 6)}`,
    bus_id: "27a28c01-2ae2-4a7a-b482-a79cc739f1b6",
    bus_number: "PY-01-AX-1234",
    risk_score: risk,
    standing_count: standing,
    seated_count: seated,
    latitude: BASE_LAT + (Math.random() - 0.5) * 0.012,
    longitude: BASE_LNG + (Math.random() - 0.5) * 0.012,
    created_at: ts.toISOString(),
    has_evidence: hasEvidence,
    evidence_url: hasEvidence ? pickEvidence() : null,
    _source: "simulated",
  };
}

function riskForHour(hour, factor = 1) {
  const base = HOURLY_BASE[hour] ?? 55;
  const noise = Math.random() * 12 - 4; // biased slightly positive
  return Math.max(50, Math.min(98, Math.round(base * factor + noise)));
}

function riskToCounts(risk) {
  const onboard = Math.round(4 + (risk / 100) * 15);
  const standing = Math.round(onboard * (risk / 150));
  return { standing, seated: Math.max(0, onboard - standing) };
}

export function buildTodayDummy() {
  const rows = [];
  const now = new Date();
  const cutoffMinutesAgo = 15; // leave the most recent slice to the live feed
  for (let h = 5; h <= now.getHours(); h++) {
    for (let m = 0; m < 60; m += 10) {
      const slot = new Date(now);
      slot.setHours(h, m, 0, 0);
      const minutesAgo = Math.round((now - slot) / 60000);
      if (minutesAgo < cutoffMinutesAgo || minutesAgo < 0) continue;
      const risk = riskForHour(h);
      const { standing, seated } = riskToCounts(risk);
      rows.push(reading({ minutesAgo, risk, standing, seated }));
    }
  }
  return rows;
}

export function buildWeekDummy() {
  const rows = [];
  for (let d = 6; d >= 1; d--) {
    const weekendFactor = d % 7 === 0 || d % 7 === 6 ? 0.55 : 1;
    for (let h = 5; h <= 22; h += 1) {
      const risk = riskForHour(h, weekendFactor);
      const { standing, seated } = riskToCounts(risk);
      const minutesAgo = d * 24 * 60 + (23 - h) * 60;
      rows.push(reading({ minutesAgo, risk, standing, seated }));
    }
  }
  return rows;
}

export function buildMonthDummy() {
  const rows = [];
  for (let d = 29; d >= 1; d--) {
    const dow = d % 7;
    const weekendFactor = dow === 0 || dow === 6 ? 0.55 : 0.85 + Math.random() * 0.3;
    for (let h = 6; h <= 21; h += 3) {
      const risk = riskForHour(h, weekendFactor);
      const { standing, seated } = riskToCounts(risk);
      const minutesAgo = d * 24 * 60 + (23 - h) * 60;
      rows.push(reading({ minutesAgo, risk, standing, seated }));
    }
  }
  return rows;
}
