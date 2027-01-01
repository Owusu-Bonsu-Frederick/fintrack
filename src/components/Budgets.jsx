import { useState } from "react";
import { useFinance } from "../context/useFinance";
import { currentMonthKey, parseBudgetAmount, sumBudgetAllocations } from "../context/financeData";

const CATEGORIES = ["Housing", "Food", "Transport", "Utilities", "Other"];
const CAT_COLORS = {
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

function formatMonth(key) {
  const [year, month] = key.split("-");
  return `${MONTHS[parseInt(month) - 1]} ${year}`;
}

export default function Budgets() {
  const {
    budgets,
    updateBudget,
    updateMonthlyBudget,
    totalBudget,
    totalSpent,
    isCurrentBudgetMonth,
    monthlyBudgetHistory,
    monthTransactions,
    budgetHistory,
    currentMonth,
    setCurrentMonth,
  } = useFinance();

  const [editing, setEditing] = useState(null);
  const [editVal, setEditVal] = useState("");
  const [expandedMonth, setExpanded] = useState(null);
  const [monthlyEdit, setMonthlyEdit] = useState(false);
  const [monthlyValue, setMonthlyValue] = useState("");
  const [error, setError] = useState("");
  const [monthlyError, setMonthlyError] = useState("");
  const allocated = budgets ? sumBudgetAllocations(budgets) : null;
  const allocationBalance = allocated === null || totalBudget === null ? null
    : Math.round((totalBudget - allocated) * 100) / 100;
  const spentBalance = totalBudget === null ? null : Math.round((totalBudget - totalSpent) * 100) / 100;

  function editMonthly() {
    setMonthlyValue(String(totalBudget));
    setMonthlyError("");
    setMonthlyEdit(true);
  }

  function saveMonthly() {
    const amount = parseBudgetAmount(monthlyValue);
    if (amount === null || !updateMonthlyBudget(amount)) {
      setMonthlyError("Enter a valid non-negative amount with up to two decimal places.");
      return;
    }
    setMonthlyEdit(false);
    setMonthlyError("");
  }

  const spent = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = monthTransactions
      .filter((t) => t.category === cat && t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    return acc;
  }, {});

  function startEdit(cat) {
    setEditing(cat);
    setEditVal(budgets[cat]);
    setError("");
  }
  function saveEdit(cat) {
    const val = parseBudgetAmount(editVal);
    if (val === null || !updateBudget(cat, val)) {
      setError("Enter a valid non-negative amount with up to two decimal places.");
      return;
    }
    setError("");
    setEditing(null);
  }

  const historyMonths = Object.keys(budgetHistory).sort((a, b) =>
    b.localeCompare(a),
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <h1 className="text-2xl font-serif font-semibold text-[#0F1D35]">
        Budgets
      </h1>

      <section className="bg-white border border-[#E8E3DB] rounded-2xl p-4 sm:p-6 space-y-4" aria-labelledby="monthly-budget-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="monthly-budget-heading" className="text-xs uppercase tracking-widest text-[#6B7A8D] mb-2">
              Monthly budget · {formatMonth(currentMonth)}
            </h2>
            <p className="text-3xl font-semibold text-[#0F1D35]">
              {totalBudget === null ? "Not recorded" : `GH₵ ${totalBudget.toLocaleString()}`}
            </p>
            {isCurrentBudgetMonth && <p className="mt-1 text-xs text-[#6B7A8D]">Set a monthly spending limit. It carries forward until you change it.</p>}
          </div>
          {isCurrentBudgetMonth ? (
            !monthlyEdit && <button onClick={editMonthly} className="px-3 py-2 rounded-xl bg-[#0F1D35] text-white text-sm">Edit monthly budget</button>
          ) : (
            <button onClick={() => setCurrentMonth(currentMonthKey())} className="px-3 py-2 rounded-xl bg-[#0F1D35] text-white text-sm">Go to current month</button>
          )}
        </div>
        {isCurrentBudgetMonth && monthlyEdit && (
          <div className="space-y-2">
            <label htmlFor="monthly-budget-input" className="text-sm font-medium text-[#0F1D35]">Monthly limit (GH₵)</label>
            <div className="flex flex-wrap items-center gap-2">
              <input id="monthly-budget-input" type="number" min="0" step="0.01"
                value={monthlyValue} onChange={e => { setMonthlyValue(e.target.value); setMonthlyError(""); }}
                onKeyDown={e => { if (e.key === "Enter") saveMonthly(); }}
                autoFocus className="w-full sm:w-48 border border-[#E8E3DB] rounded-xl p-2 text-sm outline-none focus:border-[#FF6B6B]" />
              <button onClick={saveMonthly} className="px-3 py-2 bg-[#FF6B6B] text-white rounded-xl text-sm">Save monthly budget</button>
              <button onClick={() => { setMonthlyEdit(false); setMonthlyError(""); }} className="px-3 py-2 border border-[#E8E3DB] rounded-xl text-sm">Cancel</button>
            </div>
            {monthlyError && <p role="alert" className="text-sm text-[#B91C1C]">{monthlyError}</p>}
          </div>
        )}
        {totalBudget !== null && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#F7F6F2] p-3 rounded-xl">
              <p className="text-xs text-[#6B7A8D]">Category allocations</p>
              <p className="font-semibold text-[#0F1D35]">GH₵ {allocated.toLocaleString()}</p>
            </div>
            <div className="bg-[#F7F6F2] p-3 rounded-xl">
              <p className="text-xs text-[#6B7A8D]">{allocationBalance < 0 ? "Overallocated" : "Unallocated"}</p>
              <p className={`font-semibold ${allocationBalance < 0 ? "text-[#B91C1C]" : "text-[#0F1D35]"}`}>GH₵ {Math.abs(allocationBalance).toLocaleString()}</p>
            </div>
            <div className="bg-[#F7F6F2] p-3 rounded-xl">
              <p className="text-xs text-[#6B7A8D]">{spentBalance < 0 ? "Over monthly limit" : "Remaining to spend"}</p>
              <p className={`font-semibold ${spentBalance < 0 ? "text-[#B91C1C]" : "text-[#0F1D35]"}`}>GH₵ {Math.abs(spentBalance).toLocaleString()}</p>
            </div>
          </div>
        )}
        {allocationBalance < 0 && <p role="status" className="text-sm text-[#B91C1C]">Category allocations exceed your monthly budget. Adjust the categories or monthly limit to balance your plan.</p>}
        {!isCurrentBudgetMonth && <p className="text-xs text-[#6B7A8D]">Historical budgets are read-only. Edit the current month's budget to change your recurring limits.</p>}
      </section>

      {/* Category budgets */}
      {budgets && <div className="bg-white border border-[#E8E3DB] rounded-2xl p-4 sm:p-6">
        <p className="text-xs uppercase tracking-widest text-[#9AA5B4] mb-6">
          {formatMonth(currentMonth)} · category budgets
        </p>

        <div className="space-y-6">
          {CATEGORIES.map((cat) => {
            const budget = budgets[cat] || 0;
            const s = spent[cat] || 0;
            const pct =
              budget > 0 ? Math.min(Math.round((s / budget) * 100), 100) : s > 0 ? 100 : 0;
            const over = s > budget;
            const nearly = pct >= 80 && !over;
            const color = CAT_COLORS[cat];

            return (
              <div key={cat}>
                <div className="flex items-center justify-between mb-2 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ background: color }}
                    />
                    <span className="text-sm font-medium text-[#0F1D35]">
                      {cat}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium
                                      ${
                                        over
                                          ? "bg-[#FFF0F0] text-[#FF6B6B]"
                                          : nearly
                                            ? "bg-[#FFFBEB] text-[#F59E0B]"
                                            : "bg-[#F0FDF4] text-[#22C55E]"
                                      }`}
                    >
                      {over ? "Over" : nearly ? "Nearly full" : "On track"}
                    </span>
                    {isCurrentBudgetMonth && editing !== cat && (
                      <button
                        onClick={() => startEdit(cat)}
                        aria-label={`Edit ${cat} budget`}
                        className="text-xs text-[#9AA5B4] hover:text-[#FF6B6B] transition-colors"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                </div>

                <div className="h-2.5 bg-[#F2EDE5] rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      background: over ? "#EF4444" : nearly ? "#F59E0B" : color,
                    }}
                  />
                </div>

                {isCurrentBudgetMonth && editing === cat ? (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-[#9AA5B4]">New limit:</span>
                    <input
                      type="number"
                      aria-label={`${cat} budget (GH₵)`}
                      min="0" step="0.01"
                      value={editVal}
                      onChange={(e) => { setEditVal(e.target.value); setError(""); }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit(cat);
                      }}
                      autoFocus
                      className="flex-1 border border-[#FF6B6B] rounded-lg px-3 py-1.5
                                 text-sm outline-none text-[#0F1D35] max-w-[140px]"
                    />
                    <button
                      onClick={() => saveEdit(cat)}
                      className="text-xs text-[#22C55E] font-medium hover:underline"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditing(null)}
                      className="text-xs text-[#9AA5B4] hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-[#9AA5B4]">
                    GH₵ {s.toLocaleString()} spent of GH₵{" "}
                    {budget.toLocaleString()} budget
                  </p>
                )}
                {editing === cat && error && <p role="alert" className="mt-2 text-sm text-[#B91C1C]">{error}</p>}
              </div>
            );
          })}
        </div>
      </div>}

      {/* Budget history */}
      <div>
        <p className="text-xs uppercase tracking-widest text-[#9AA5B4] mb-3">
          Monthly history
        </p>

        {historyMonths.length === 0 ? (
          <div className="bg-white border border-[#E8E3DB] rounded-2xl p-8 text-center">
            <div
              className="w-12 h-12 rounded-2xl bg-[#F7F6F2] flex items-center
                            justify-center mx-auto mb-3"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#9AA5B4"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <p className="text-sm text-[#9AA5B4]">No history yet.</p>
            <p className="text-xs text-[#C5BFB7] mt-1">
              Past months with transactions will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {historyMonths.map((month) => {
              const snap = budgetHistory[month];
              const isOpen = expandedMonth === month;
              const totalBud = monthlyBudgetHistory[month];
              const totalSpt = Object.values(snap).reduce(
                (s, v) => s + (v.spent || 0),
                0,
              );
              const overAll = totalSpt > totalBud;
              const diff = Math.abs(totalBud - totalSpt);

              return (
                <div
                  key={month}
                  className="bg-white border border-[#E8E3DB] rounded-2xl overflow-hidden"
                >
                  {/* Month header */}
                  <button
                    onClick={() => setExpanded(isOpen ? null : month)}
                    className="w-full flex items-center justify-between p-4 sm:p-5
                               hover:bg-[#F7F6F2] transition-colors text-left gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0F1D35]">
                        {formatMonth(month)}
                      </p>
                      <p className="text-xs text-[#9AA5B4] mt-0.5">
                        GH₵ {totalSpt.toLocaleString()} of GH₵{" "}
                        {totalBud.toLocaleString()} spent
                        {" · "}
                        <span
                          className={
                            overAll ? "text-[#FF6B6B]" : "text-[#22C55E]"
                          }
                        >
                          {overAll
                            ? `GH₵ ${diff.toLocaleString()} over`
                            : `GH₵ ${diff.toLocaleString()} under`}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium
                                        ${
                                          overAll
                                            ? "bg-[#FFF0F0] text-[#FF6B6B]"
                                            : "bg-[#F0FDF4] text-[#22C55E]"
                                        }`}
                      >
                        {overAll ? "Over budget" : "Under budget"}
                      </span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#9AA5B4"
                        strokeWidth="2"
                        strokeLinecap="round"
                        className={`transition-transform duration-200
                                       ${isOpen ? "rotate-180" : ""}`}
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </button>

                  {/* Expanded breakdown */}
                  {isOpen && (
                    <div className="border-t border-[#F2EDE5] px-4 sm:px-5 py-5 space-y-4">
                      {CATEGORIES.map((cat) => {
                        const d = snap[cat];
                        if (!d) return null;
                        const pct =
                          d.budget > 0
                            ? Math.min(
                                Math.round((d.spent / d.budget) * 100),
                                100,
                              )
                            : d.spent > 0 ? 100 : 0;
                        const over = d.spent > d.budget;
                        const cdiff = Math.abs(d.budget - d.spent);
                        const color = CAT_COLORS[cat];

                        return (
                          <div key={cat}>
                            <div className="flex items-center justify-between mb-2 gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <div
                                  className="w-2 h-2 rounded-full flex-shrink-0"
                                  style={{ background: color }}
                                />
                                <span className="text-sm text-[#0F1D35]">
                                  {cat}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-xs flex-shrink-0">
                                <span className="text-[#9AA5B4]">
                                  GH₵ {d.spent.toLocaleString()} / GH₵{" "}
                                  {d.budget.toLocaleString()}
                                </span>
                                <span
                                  className={`font-medium
                                                  ${over ? "text-[#FF6B6B]" : "text-[#22C55E]"}`}
                                >
                                  {over
                                    ? `+GH₵ ${cdiff.toLocaleString()} over`
                                    : `GH₵ ${cdiff.toLocaleString()} saved`}
                                </span>
                              </div>
                            </div>
                            <div className="h-2 bg-[#F2EDE5] rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${pct}%`,
                                  background: over ? "#EF4444" : color,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
