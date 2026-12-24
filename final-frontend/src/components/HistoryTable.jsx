import { formatTime, formatDate, riskTone, TONE_CLASSES } from "../utils/timeFilter";

export default function HistoryTable({ history, tab, onViewEvidence }) {
  return (
    <div className="border border-[#232B37] rounded-lg bg-[#12171F] overflow-hidden">
      <div className="px-5 pt-5 pb-3">
        <h2 className="text-sm font-semibold text-[#E7ECF3]">Readings</h2>
        <p className="text-xs text-[#7C8798]">
          {history.length} in this window
        </p>
      </div>

      {history.length === 0 ? (
        <p className="px-5 pb-6 text-sm text-[#7C8798]">
          No readings recorded in this window yet.
        </p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-[10px] uppercase tracking-wide text-[#7C8798] border-y border-[#232B37]">
              <th className="px-5 py-2 font-normal">Time</th>
              <th className="px-5 py-2 font-normal">Risk</th>
              <th className="px-5 py-2 font-normal">Onboard</th>
              <th className="px-5 py-2 font-normal text-right">Evidence</th>
            </tr>
          </thead>
          <tbody>
            {history.map((log, idx) => {
              const tone = riskTone(log.risk_score);
              return (
                <tr
                  key={idx}
                  className="border-b border-[#232B37] last:border-0"
                >
                  <td className="px-5 py-3 font-mono text-xs text-[#7C8798]">
                    {tab === "live" ? formatTime(log.created_at) : formatDate(log.created_at)}{" "}
                    {tab !== "live" && (
                      <span className="text-[#7C8798]">
                        {formatTime(log.created_at)}
                      </span>
                    )}
                  </td>
                  <td className={`px-5 py-3 font-semibold ${TONE_CLASSES[tone].text}`}>
                    {Math.round(log.risk_score ?? 0)}%
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-[#E7ECF3]">
                    {(log.standing_count ?? 0) + (log.seated_count ?? 0)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {log.has_evidence && (
                      <button
                        onClick={() => onViewEvidence(log.evidence_url)}
                        className="text-[#35D0BA] font-medium hover:underline"
                      >
                        View
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
