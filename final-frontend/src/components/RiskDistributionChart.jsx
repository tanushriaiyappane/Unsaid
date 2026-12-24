import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { riskDistribution } from "../utils/stats";

export default function RiskDistributionChart({ history }) {
  const data = riskDistribution(history);
  const total = data.reduce((a, d) => a + d.value, 0);

  return (
    <div className="border border-[#232B37] rounded-lg bg-[#12171F] p-5">
      <div className="mb-2">
        <h2 className="text-sm font-semibold text-[#E7ECF3]">Risk mix</h2>
        <p className="text-xs text-[#7C8798]">{total} readings in this window</p>
      </div>

      {total === 0 ? (
        <div className="h-48 flex items-center justify-center">
          <p className="text-sm text-[#7C8798]">No readings in this window yet.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={50}
              outerRadius={78}
              paddingAngle={2}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} stroke="#12171F" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: "#161C26", border: "1px solid #232B37", borderRadius: 8, fontSize: 12 }}
            />
            <Legend
              verticalAlign="bottom"
              height={24}
              wrapperStyle={{ fontSize: 11, color: "#7C8798" }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
