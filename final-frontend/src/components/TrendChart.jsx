import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { bucketSeries } from "../utils/stats";

export default function TrendChart({ history, tab }) {
  const points = bucketSeries(history, tab);

  return (
    <div className="border border-[#232B37] rounded-lg bg-[#12171F] p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-[#E7ECF3]">
          Risk score over time
        </h2>
        <p className="text-xs text-[#7C8798]">
          {points.length} bucket{points.length === 1 ? "" : "s"} in this window
        </p>
      </div>

      {points.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-center px-6">
          <p className="text-sm text-[#7C8798]">No readings in this window yet.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={points} margin={{ left: -20, right: 10, top: 5, bottom: 0 }}>
            <defs>
              <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#35D0BA" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#35D0BA" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#232B37" vertical={false} />
            <XAxis dataKey="label" stroke="#7C8798" fontSize={10} tickLine={false} axisLine={false} minTickGap={24} />
            <YAxis stroke="#7C8798" fontSize={11} tickLine={false} axisLine={false} width={30} domain={[0, 100]} />
            <Tooltip
              contentStyle={{ background: "#161C26", border: "1px solid #232B37", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#E7ECF3" }}
            />
            <Area type="monotone" dataKey="risk" stroke="#35D0BA" strokeWidth={2} fill="url(#riskFill)" />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
