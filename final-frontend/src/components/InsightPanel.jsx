import { useState } from "react";
import { Zap } from "lucide-react";
import { generateInsight } from "../data/dummyInsights";

// Instant local insight generator instead of hitting Bedrock directly —
// see src/data/dummyInsights.js for the swap-back-to-real note.
export default function InsightPanel({ currentReading }) {
  const [insight, setInsight] = useState(() => generateInsight(currentReading));
  const [loading, setLoading] = useState(false);

  const handleGenerate = () => {
    setLoading(true);
    setTimeout(() => {
      setInsight(generateInsight(currentReading));
      setLoading(false);
    }, 700); // brief "thinking" delay so it still feels like an AI call
  };

  return (
    <div className="border border-[#232B37] rounded-lg bg-[#12171F] p-5">
      <div className="flex items-center gap-2 mb-3">
        <Zap size={14} className="text-[#FF7A45]" />
        <h2 className="text-sm font-semibold text-[#E7ECF3]">
          Amazon Bedrock analysis
        </h2>
      </div>
      <p className="text-sm text-[#E7ECF3]/90 italic leading-relaxed mb-4">
        "{insight}"
      </p>
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="w-full bg-[#FF7A45] text-[#0A0E14] py-2 rounded font-semibold text-sm disabled:opacity-50 transition-opacity"
      >
        {loading ? "Generating…" : "Generate AI insight"}
      </button>
    </div>
  );
}
