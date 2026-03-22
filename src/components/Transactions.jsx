import { useState } from "react";
import { useFinance } from "../context/FinanceContext";

const FILTERS = [
  "All",
  "Income",
  "Housing",
  "Food",
  "Transport",
  "Utilities",
  "Other",
];
const CAT_COLORS = {
  Income: "#22C55E",
  Housing: "#FF6B6B",
  Food: "#3B82F6",
  Transport: "#22C55E",
  Utilities: "#FBBF24",
  Other: "#A78BFA",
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

export default function Transactions({ onAddClick }) {
  const {
    monthTransactions,
    deleteTransaction,
    currentMonth,
    setCurrentMonth,
  } = useFinance();
  const [filter, setFilter] = useState("All");
  const now = new Date();

  const filtered =
    filter === "All"
      ? monthTransactions
      : monthTransactions.filter((t) => t.category === filter);

  const monthOptions = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    return {
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
    };
  });

  return (
   <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-serif font-semibold text-[#0F1D35]">
          Transactions
        </h1>
        <div className="flex items-center gap-2">
          <select
            value={currentMonth}
            onChange={(e) => setCurrentMonth(e.target.value)}
            className="border border-[#E8E3DB] rounded-xl px-3 py-2 text-sm
                 text-[#6B7A8D] bg-white outline-none focus:border-[#FF6B6B]
                 max-w-[130px]"
          >
            {monthOptions.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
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

      <div className="flex gap-2 flex-wrap mb-6">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm border transition-all
                        ${
                          filter === f
                            ? "bg-[#FF6B6B] border-[#FF6B6B] text-white"
                            : "bg-white border-[#E8E3DB] text-[#6B7A8D] hover:border-[#FF6B6B]/40"
                        }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#E8E3DB] rounded-2xl p-6">
        <p className="text-xs uppercase tracking-widest text-[#9AA5B4] mb-4">
          {filtered.length} transaction{filtered.length !== 1 ? "s" : ""}
        </p>
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-sm text-[#9AA5B4]">No transactions found.</p>
          </div>
        ) : (
          <div>
            {filtered.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-4 py-3.5 border-b border-[#F2EDE5]
                              last:border-0 group"
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: `${CAT_COLORS[t.category] || "#8B949E"}18`,
                  }}
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: CAT_COLORS[t.category] || "#8B949E" }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#0F1D35] truncate">
                    {t.name}
                  </p>
                  <p className="text-xs text-[#9AA5B4]">
                    {t.category} ·{" "}
                    {new Date(t.date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <p
                  className={`text-sm font-medium ${t.type === "income" ? "text-[#22C55E]" : "text-[#FF6B6B]"}`}
                >
                  {t.type === "income" ? "+" : "−"} GH₵{" "}
                  {Number(t.amount).toLocaleString()}
                </p>
                <button
                  onClick={() => deleteTransaction(t.id)}
                  className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg
                             flex items-center justify-center text-[#9AA5B4]
                             hover:text-[#FF6B6B] hover:bg-[#FFF0F0] transition-all"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6M14 11v6" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
