import { useFinance } from "../context/useFinance";
import { analyticsDays } from "../context/financeData";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const CAT_COLORS = {
  Housing: "#FF6B6B",
  Food: "#3B82F6",
  Transport: "#22C55E",
  Utilities: "#FBBF24",
  Other: "#A78BFA",
};

export default function Analytics() {
  const { monthTransactions, totalIncome, totalSpent, currentMonth } = useFinance();
  const savingsRate =
    totalIncome > 0
      ? Math.round(((totalIncome - totalSpent) / totalIncome) * 100)
      : 0;
  const days = analyticsDays(currentMonth, monthTransactions);
  const avgDaily =
    monthTransactions.filter((t) => t.type === "expense").length > 0
      ? Math.round(totalSpent / days)
      : 0;

  const catTotals = monthTransactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
  const catData = Object.entries(catTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));
  const maxCat = catData[0]?.name || "—";

  const dailyMap = monthTransactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => {
      const d = Number(t.date.slice(8, 10));
      acc[d] = (acc[d] || 0) + t.amount;
      return acc;
    }, {});
  const dailyData = Array.from({ length: days }, (_, i) => ({
    day: String(i + 1).padStart(2, "0"),
    amount: dailyMap[i + 1] || 0,
  }));

  return (
    <div className="p-8">
      <h1 className="text-2xl font-serif font-semibold text-[#0F1D35] mb-6">
        Analytics
      </h1>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          {
            label: "Avg daily spend",
            value: `GH₵ ${avgDaily.toLocaleString()}`,
            color: "#0F1D35",
          },
          { label: "Top category", value: maxCat, color: "#FF6B6B" },
          { label: "Savings rate", value: `${savingsRate}%`, color: "#22C55E" },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white border border-[#E8E3DB] rounded-2xl p-4"
          >
            <p className="text-[10px] uppercase tracking-widest text-[#9AA5B4] mb-2 leading-tight">
              {s.label}
            </p>
            <p
              className="text-lg sm:text-2xl font-semibold"
              style={{ color: s.color }}
            >
              {s.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-[#E8E3DB] rounded-2xl p-6">
          <p className="text-xs uppercase tracking-widest text-[#9AA5B4] mb-5">
            Spending by category
          </p>
          {catData.length === 0 ? (
            <p className="text-sm text-[#9AA5B4] text-center py-8">
              No expenses yet
            </p>
          ) : (
            <div className="space-y-4">
              {catData.map((d) => {
                const pct =
                  totalSpent > 0 ? Math.round((d.value / totalSpent) * 100) : 0;
                return (
                  <div key={d.name}>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-sm text-[#0F1D35]">{d.name}</span>
                      <span className="text-sm font-medium text-[#0F1D35]">
                        GH₵ {d.value.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2 bg-[#F2EDE5] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          background: CAT_COLORS[d.name] || "#8B949E",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E8E3DB] rounded-2xl p-6">
          <p className="text-xs uppercase tracking-widest text-[#9AA5B4] mb-5">
            Daily spending · {currentMonth}
          </p>
          {dailyData.some((d) => d.amount > 0) ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={dailyData} barSize={8}>
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: "#9AA5B4" }}
                  axisLine={false}
                  tickLine={false}
                  interval={4}
                />
                <YAxis hide />
                <Tooltip
                  contentStyle={{
                    background: "#0F1D35",
                    border: "none",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "#F7F6F2" }}
                  itemStyle={{ color: "#F7F6F2" }}
                  formatter={(v) => [`GH₵ ${v.toLocaleString()}`, "Spent"]}
                />
                <Bar
                  dataKey="amount"
                  fill="#FF6B6B"
                  fillOpacity={0.75}
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-[#9AA5B4] text-center py-8">
              No expenses in this month
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
