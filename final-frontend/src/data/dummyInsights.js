// Instant, no-network stand-in for the Bedrock/Kiro call — picks a
// plausible-sounding insight based on the current reading's risk bucket.
// Swap generateInsight() for the real axios call in useBusTelemetry.js
// whenever you're ready to hit the live endpoint again; nothing else needs
// to change since InsightPanel just calls whatever function it's given.

export const DUMMY_INSIGHTS = {
  critical: [
    "Standing density near the rear doorway has crossed the safe threshold — recommend holding boarding at the next stop.",
    "Pose clustering shows passengers packed beyond rated capacity. Flagging for RTO review.",
    "Sustained high-risk reading for the last few cycles — this pattern matches prior overcrowding incidents on this route.",
    "Multiple passengers detected standing in the doorway zone, obstructing safe exit access.",
  ],
  watch: [
    "Occupancy is trending upward ahead of the next major stop — worth monitoring over the next few cycles.",
    "Standing count has grown steadily over recent readings. Not critical yet, but approaching the caution band.",
    "Moderate crowding detected near the entrance. No immediate action needed.",
    "Risk score is oscillating near the watch threshold — recommend a closer look if this persists.",
  ],
  safe: [
    "Occupancy is well within safe limits across both seated and standing zones.",
    "No abnormal crowding patterns detected in the current frame.",
    "Fleet-normal load — seated capacity has headroom, standing count is low.",
    "Doorway and aisle zones are clear. No footboard or overcrowding risk detected.",
  ],
};

export function riskBucket(score) {
  if (score == null) return "safe";
  if (score > 60) return "critical";
  if (score > 35) return "watch";
  return "safe";
}

export function generateInsight(reading) {
  if (!reading) return "Kiro is analyzing live telemetry...";
  const bucket = riskBucket(reading.risk_score);
  const pool = DUMMY_INSIGHTS[bucket];
  return pool[Math.floor(Math.random() * pool.length)];
}
