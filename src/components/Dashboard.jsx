import { useFinance } from "../context/useFinance";
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const CATEGORY_COLORS = {
  Housing: "#FF6B6B",
  Food: "#3B82F6",
  Transport: "#22C55E",
  Utilities: "#FBBF24",
  Other: "#A78BFA",
  Income: "#22C55E",
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function MonthSelect({ value, onChange }) {
  const now = new Date();
  const options = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    return {
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
    };
  });
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="border border-[#E8E3DB] rounded-xl px-3 py-2 text-sm
                 text-[#6B7A8D] bg-white outline-none focus:border-[#FF6B6B]
                 max-w-[130px]"
    >
      {options.map((m) => (
        <option key={m.value} value={m.value}>
          {m.label}
        </option>
      ))}
    </select>
  );
}

export default function Dashboard({ onAddClick }) {
  const {
    userName,
    transactions,
    monthTransactions,
    goals,
    totalIncome,
    totalSpent,
    currentMonth,
    setCurrentMonth,
  } = useFinance();

  const savings = totalIncome - totalSpent;
  const savingsRate =
    totalIncome > 0 ? Math.round((savings / totalIncome) * 100) : 0;

  const now = new Date();
  const barData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const m = transactions.filter((t) => t.date.startsWith(key));
    return {
      name: MONTHS[d.getMonth()],
      income: m
        .filter((t) => t.type === "income")
        .reduce((s, t) => s + t.amount, 0),
      expense: m
        .filter((t) => t.type === "expense")
        .reduce((s, t) => s + t.amount, 0),
    };
  });

  const catTotals = monthTransactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
  const donutData = Object.entries(catTotals).map(([name, value]) => ({
    name,
    value,
  }));

  const recent = monthTransactions.slice(0, 5);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-serif font-semibold text-[#0F1D35]">
          {getGreeting()}, {userName}
        </h1>
        <div className="flex items-center gap-2">
          <MonthSelect value={currentMonth} onChange={setCurrentMonth} />
          <button
            onClick={onAddClick}
            className="flex items-center gap-1.5 bg-[#FF6B6B] hover:bg-[#ff5252]
                       text-white px-3 sm:px-4 py-2 rounded-xl text-sm font-medium
                       transition-colors whitespace-nowrap"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span className="hidden sm:inline">Add transaction</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: "Income",
            value: `GH₵ ${totalIncome.toLocaleString()}`,
            change: "Selected month",
            neutral: true,
          },
          {
            label: "Spent",
            value: `GH₵ ${totalSpent.toLocaleString()}`,
            change: "Selected month",
            neutral: true,
          },
          {
            label: "Savings",
            value: `GH₵ ${savings.toLocaleString()}`,
            change: totalIncome > 0 ? `${savingsRate}% rate` : "No income recorded",
            neutral: totalIncome === 0,
            up: savings >= 0,
          },
          {
            label: "Transactions",
            value: monthTransactions.length,
            change: "Selected month",
            neutral: true,
          },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white border border-[#E8E3DB] rounded-2xl p-4"
          >
            <p className="text-[10px] uppercase tracking-widest text-[#9AA5B4] mb-2">
              {s.label}
            </p>
            <p className="text-xl sm:text-2xl font-semibold text-[#0F1D35] mb-1 leading-none">
              {s.value}
            </p>
            <p
              className={`text-xs flex items-center gap-0.5
                          ${
                            s.neutral
                              ? "text-[#9AA5B4]"
                              : s.up
                                ? "text-[#22C55E]"
                                : "text-[#FF6B6B]"
                          }`}
            >
              {!s.neutral && (
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  {s.up ? (
                    <polyline points="18 15 12 9 6 15" />
                  ) : (
                    <polyline points="6 9 12 15 18 9" />
                  )}
                </svg>
              )}
              {s.change}
            </p>
          </div>
        ))}
      </div>

      {/* Goals strip */}
      {goals.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {goals.slice(0, 3).map((g) => {
            const pct = Math.round((g.saved / g.target) * 100);
            return (
              <div
                key={g.id}
                className="bg-white border border-[#E8E3DB] rounded-2xl p-4"
              >
                <div className="flex justify-between items-start mb-2">
                  <p className="text-sm font-medium text-[#0F1D35] truncate pr-2">
                    {g.name}
                  </p>
                  <span className="text-xs text-[#9AA5B4] whitespace-nowrap">
                    GH₵ {Number(g.target).toLocaleString()}
                  </span>
                </div>
                <p className="text-base font-semibold text-[#0F1D35] mb-2">
                  GH₵ {Number(g.saved).toLocaleString()}
                </p>
                <div className="h-1.5 bg-[#F2EDE5] rounded-full overflow-hidden mb-1">
                  <div
                    className="h-full rounded-full bg-[#FF6B6B] transition-all"
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-[#9AA5B4]">{pct}% complete</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-[55%_1fr] gap-4 items-stretch">
        {/* Bar chart */}
        <div className="bg-white border border-[#E8E3DB] rounded-2xl p-5 flex flex-col">
          <p className="text-[10px] uppercase tracking-widest text-[#9AA5B4] mb-4 flex-shrink-0">
            Income vs expenses · 6 months
          </p>
          <div className="flex-1 min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                barSize={10}
                barGap={4}
                margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
              >
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#9AA5B4" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "#0F1D35",
                    border: "none",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "#F7F6F2" }}
                  itemStyle={{ color: "#F7F6F2" }}
                  formatter={(v) => `GH₵ ${v.toLocaleString()}`}
                />
                <Bar
                  dataKey="income"
                  fill="#0F1D35"
                  radius={[4, 4, 0, 0]}
                  name="Income"
                />
                <Bar
                  dataKey="expense"
                  fill="#FF6B6B"
                  radius={[4, 4, 0, 0]}
                  name="Expenses"
                  fillOpacity={0.8}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut chart */}
        <div className="bg-[#0F1D35] rounded-2xl p-5 flex flex-col">
          <p className="text-[10px] uppercase tracking-widest text-[#3D5478] mb-2 flex-shrink-0">
            By category
          </p>
          {donutData.length > 0 ? (
            <>
              <div className="flex justify-center items-center py-4">
                <PieChart width={220} height={220}>
                  <Pie
                    data={donutData}
                    cx={110}
                    cy={110}
                    innerRadius={65}
                    outerRadius={105}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {donutData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={CATEGORY_COLORS[entry.name] || "#8B949E"}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </div>
              <div className="space-y-2.5 mt-1">
                {donutData.map((d) => {
                  const pct =
                    totalSpent > 0
                      ? Math.round((d.value / totalSpent) * 100)
                      : 0;
                  return (
                    <div key={d.name} className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{
                          background: CATEGORY_COLORS[d.name] || "#8B949E",
                        }}
                      />
                      <span className="text-xs text-[#7A94B8] flex-1 truncate">
                        {d.name} · {pct}%
                      </span>
                      <span className="text-xs text-[#F7F6F2] font-medium whitespace-nowrap">
                        GH₵ {d.value.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center min-h-[220px]">
              <p className="text-xs text-[#3D5478] text-center leading-relaxed px-4">
                Add expense transactions to see spending breakdown
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="bg-white border border-[#E8E3DB] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[10px] uppercase tracking-widest text-[#9AA5B4]">
            Recent transactions
          </p>
          <span className="text-xs text-[#FF6B6B] cursor-pointer">
            See all →
          </span>
        </div>
        {recent.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-[#9AA5B4]">No transactions yet.</p>
            <p className="text-xs text-[#C5BFB7] mt-1">
              Hit "+ Add" to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {recent.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-3 py-3
                              border-b border-[#F2EDE5] last:border-0"
              >
                <div
                  className="w-8 h-8 rounded-xl flex items-center
                                justify-center flex-shrink-0"
                  style={{
                    background: `${CATEGORY_COLORS[t.category] || "#8B949E"}18`,
                  }}
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{
                      background: CATEGORY_COLORS[t.category] || "#8B949E",
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#0F1D35] truncate">
                    {t.name}
                  </p>
                  <p className="text-xs text-[#9AA5B4]">{t.category}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p
                    className={`text-sm font-medium
                                 ${t.type === "income" ? "text-[#22C55E]" : "text-[#FF6B6B]"}`}
                  >
                    {t.type === "income" ? "+" : "−"} GH₵{" "}
                    {Number(t.amount).toLocaleString()}
                  </p>
                  <p className="text-xs text-[#9AA5B4]">
                    {new Date(t.date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
