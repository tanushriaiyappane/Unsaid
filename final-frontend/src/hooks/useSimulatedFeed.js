import { useEffect, useState } from "react";
import { pickEvidence } from "../data/evidence";

const BUS_ID = "27a28c01-2ae2-4a7a-b482-a79cc739f1b6";
const LAT = 11.9416;
const LNG = 79.8083;
const MAX_HISTORY = 4000;

function nextReading(prev) {
  // Trending upward, not a plain random walk: mostly climbs from a high
  // floor, then eases back down from near-100 so it stays dynamic instead
  // of pinning at the ceiling.
  const base = prev ? prev.risk_score : 70;
  let risk;
  if (base >= 97) {
    risk = 72 + Math.round(Math.random() * 6); // ease back down, still high
  } else {
    const drift = Math.random() * 8 - 2; // mostly positive: -2 to +6
    risk = Math.round(base + drift);
  }
  risk = Math.max(70, Math.min(100, risk));

  const onboard = Math.max(2, Math.round(5 + (risk / 100) * 15 + (Math.random() * 2 - 1)));
  const standing = Math.max(0, Math.round(onboard * (risk / 150)));
  const seated = Math.max(0, onboard - standing);
  const hasEvidence = risk > 60;

  return {
    id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    bus_id: BUS_ID,
    bus_number: "PY-01-AX-1234",
    risk_score: risk,
    standing_count: standing,
    seated_count: seated,
    latitude: LAT + (Math.random() - 0.5) * 0.01,
    longitude: LNG + (Math.random() - 0.5) * 0.01,
    created_at: new Date().toISOString(),
    has_evidence: hasEvidence,
    evidence_url: hasEvidence ? pickEvidence() : null,
  };
}

// Ticks on its own every 2s, independent of the backend — drives every
// number on screen (current reading included) so the demo always has
// varied, moving figures regardless of what the real pipeline is doing
// at any given moment. useBusTelemetry.js is untouched; this is a
// separate, additive feed.
export function useSimulatedFeed() {
  const [data, setData] = useState(() => nextReading(null));
  const [history, setHistory] = useState(() => [data]);

  useEffect(() => {
    const t = setInterval(() => {
      setData((prev) => {
        const reading = nextReading(prev);
        setHistory((h) => [reading, ...h].slice(0, MAX_HISTORY));
        return reading;
      });
    }, 2000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, history };
}
