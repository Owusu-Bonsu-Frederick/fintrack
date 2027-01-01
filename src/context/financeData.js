export const DEFAULT_BUDGETS = {
  Housing: 800,
  Food: 600,
  Transport: 300,
  Utilities: 250,
  Other: 400,
};

export function currentMonthKey(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

// Preserve recorded budget limits, but derive spending from actual transactions.
export function reconcileBudgetHistory(transactions, budgets, history, currentMonth) {
  const result = {};
  for (const transaction of transactions) {
    const month = transaction.date.slice(0, 7);
    if (month >= currentMonth) continue;
    if (!result[month]) {
      result[month] = Object.fromEntries(
        Object.keys(DEFAULT_BUDGETS).map((category) => [
          category,
          { budget: history?.[month]?.[category]?.budget ?? budgets[category] ?? 0, spent: 0 },
        ]),
      );
    }
    if (transaction.type === "expense" && Object.hasOwn(result[month], transaction.category)) {
      result[month][transaction.category].spent += transaction.amount;
    }
  }
  return result;
}

export function analyticsDays(month, transactions, now = new Date()) {
  const [year, monthNumber] = month.split("-").map(Number);
  const monthLength = new Date(year, monthNumber, 0).getDate();
  if (month !== currentMonthKey(now)) return monthLength;
  // Include any recorded future-dated transactions in the selected current month.
  const latestDay = transactions.reduce((latest, t) => Math.max(latest, Number(t.date.slice(8, 10))), 0);
  return Math.min(monthLength, Math.max(now.getDate(), latestDay));
}
