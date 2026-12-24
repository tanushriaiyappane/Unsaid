import { riskTone, TONE_CLASSES, formatTime, formatDate } from "../utils/timeFilter";

export default function AlertsPanel({ history, tab }) {
  const flagged = history.filter((log) => riskTone(log.risk_score) !== "safe");

  return (
    <div className="border border-[#232B37] rounded-lg bg-[#12171F] p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-[#E7ECF3]">
          Flagged readings
        </h2>
        <span className="text-[11px] font-mono text-[#7C8798]">
          {flagged.length} in window
        </span>
      </div>

      {flagged.length === 0 ? (
        <p className="text-sm text-[#7C8798]">
          Nothing flagged in this window — occupancy has stayed within safe
          limits.
        </p>
      ) : (
        <ul className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
          {flagged.slice(0, 10).map((log, i) => {
            const tone = riskTone(log.risk_score);
            return (
              <li key={i} className={`border-l-2 pl-3 py-1 ${TONE_CLASSES[tone].ring}`}>
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className={TONE_CLASSES[tone].text}>
                    {Math.round(log.risk_score)}% risk
                  </span>
                  <span className="text-[#7C8798]">
                    {tab === "live" ? formatTime(log.created_at) : formatDate(log.created_at)}
                  </span>
                </div>
                <p className="text-sm text-[#E7ECF3] mt-0.5">
                  {(log.standing_count ?? 0) + (log.seated_count ?? 0)} onboard
                  {log.has_evidence ? " · evidence captured" : ""}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
