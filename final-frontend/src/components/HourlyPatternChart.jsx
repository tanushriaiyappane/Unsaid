import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from "recharts";
import { hourlyPattern } from "../utils/stats";
import { riskTone } from "../utils/timeFilter";

const TONE_HEX = { danger: "#FF4D4D", caution: "#F2C94C", safe: "#35D0BA" };

export default function HourlyPatternChart({ history }) {
  const points = hourlyPattern(history);

  return (
    <div className="border border-[#232B37] rounded-lg bg-[#12171F] p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-[#E7ECF3]">
          Risk by hour of day
        </h2>
        <p className="text-xs text-[#7C8798]">Where crowding tends to peak</p>
      </div>

      {points.length === 0 ? (
        <div className="h-48 flex items-center justify-center">
          <p className="text-sm text-[#7C8798]">No readings in this window yet.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={points} margin={{ left: -20, right: 10, top: 5, bottom: 0 }}>
            <CartesianGrid stroke="#232B37" vertical={false} />
            <XAxis dataKey="label" stroke="#7C8798" fontSize={9} tickLine={false} axisLine={false} interval={2} />
            <YAxis stroke="#7C8798" fontSize={11} tickLine={false} axisLine={false} width={30} domain={[0, 100]} />
            <Tooltip
              contentStyle={{ background: "#161C26", border: "1px solid #232B37", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#E7ECF3" }}
            />
            <Bar dataKey="avgRisk" radius={[3, 3, 0, 0]}>
              {points.map((p) => (
                <Cell key={p.label} fill={TONE_HEX[riskTone(p.avgRisk)]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
