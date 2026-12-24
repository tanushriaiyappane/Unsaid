import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { bucketSeries } from "../utils/stats";

export default function CompositionChart({ history, tab }) {
  const points = bucketSeries(history, tab);

  return (
    <div className="border border-[#232B37] rounded-lg bg-[#12171F] p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-[#E7ECF3]">
          Seated vs. standing
        </h2>
        <p className="text-xs text-[#7C8798]">Average headcount per bucket</p>
      </div>

      {points.length === 0 ? (
        <div className="h-56 flex items-center justify-center">
          <p className="text-sm text-[#7C8798]">No readings in this window yet.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={points} margin={{ left: -20, right: 10, top: 5, bottom: 0 }}>
            <CartesianGrid stroke="#232B37" vertical={false} />
            <XAxis dataKey="label" stroke="#7C8798" fontSize={10} tickLine={false} axisLine={false} minTickGap={24} />
            <YAxis stroke="#7C8798" fontSize={11} tickLine={false} axisLine={false} width={30} />
            <Tooltip
              contentStyle={{ background: "#161C26", border: "1px solid #232B37", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#E7ECF3" }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: "#7C8798" }} />
            <Bar dataKey="seated" stackId="a" fill="#35D0BA" name="Seated" radius={[0, 0, 0, 0]} />
            <Bar dataKey="standing" stackId="a" fill="#FF7A45" name="Standing" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
