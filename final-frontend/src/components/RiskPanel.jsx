import { riskTone, TONE_CLASSES } from "../utils/timeFilter";

function Kpi({ label, value, tone = "muted", sub }) {
  const t = TONE_CLASSES[tone];
  return (
    <div className={`border-l-2 pl-4 py-1 ${t.ring}`}>
      <div className="text-[11px] uppercase tracking-wide text-[#7C8798]">
        {label}
      </div>
      <div className={`text-3xl font-semibold mt-1 ${t.text}`}>{value}</div>
      {sub && <div className="text-xs text-[#7C8798] mt-1">{sub}</div>}
    </div>
  );
}

export default function RiskPanel({ data }) {
  if (!data) return null;
  const tone = riskTone(data.risk_score);
  const onboard = (data.standing_count ?? 0) + (data.seated_count ?? 0);

  return (
    <div className="border border-[#232B37] rounded-lg bg-[#12171F] p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-[#E7ECF3]">
          Current reading
        </h2>
        <span
          className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded ${TONE_CLASSES[tone].bg} ${TONE_CLASSES[tone].text}`}
        >
          {tone === "danger" ? "Overcrowded" : tone === "caution" ? "Watch" : "Normal"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Kpi
          label="Risk score"
          value={`${Math.round(data.risk_score ?? 0)}%`}
          tone={tone}
        />
        <Kpi label="Onboard" value={onboard} sub="seated + standing" />
        <Kpi label="Standing" value={data.standing_count ?? 0} />
        <Kpi label="Seated" value={data.seated_count ?? 0} />
      </div>
    </div>
  );
}
