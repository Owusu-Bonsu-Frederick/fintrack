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

// Budgets are independent of the category allocations. Convert user input to
// whole pesewas before accepting it, so an invalid or fractional-pesewa limit
// cannot silently replace a saved budget.
export function parseBudgetAmount(value) {
  const text = String(value).trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return null;
  const amount = Number(text);
  return Number.isFinite(amount) && Number.isSafeInteger(Math.round(amount * 100))
    ? amount
    : null;
}

export function sumBudgetAllocations(budgets) {
  return Math.round(Object.values(budgets).reduce((sum, amount) => sum + amount, 0) * 100) / 100;
}

export function reconcileMonthlyBudgetHistory(history, previousLimits, previousSnapshots, monthlyBudget) {
  return Object.fromEntries(Object.entries(history).map(([month, snapshot]) => {
    const savedLimit = parseBudgetAmount(previousLimits?.[month]);
    const legacyLimit = sumBudgetAllocations(
      Object.fromEntries(Object.entries(snapshot).map(([category, entry]) => [category, entry.budget])),
    );
    return [month, savedLimit ?? (Object.hasOwn(previousSnapshots ?? {}, month) ? legacyLimit : monthlyBudget)];
  }));
}
