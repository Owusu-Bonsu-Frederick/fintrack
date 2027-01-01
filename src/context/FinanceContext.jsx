import { useState, useEffect } from "react";
import { FinanceContext } from "./useFinance";
import { DEFAULT_BUDGETS, currentMonthKey, reconcileBudgetHistory } from "./financeData";

function readStored(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function initialLedger() {
  const storedTransactions = readStored("ft_transactions", []);
  // Remove only the known legacy sample, never ordinary transactions.
  const transactions = Array.isArray(storedTransactions)
    ? storedTransactions.filter((t) => !(t.id === "example-1" && t.isExample === true))
    : [];
  const storedBudgets = readStored("ft_budgets", DEFAULT_BUDGETS);
  const budgets = Object.fromEntries(
    Object.entries(DEFAULT_BUDGETS).map(([category, fallback]) => [
      category,
      Number.isFinite(storedBudgets?.[category]) && storedBudgets[category] >= 0
        ? storedBudgets[category]
        : fallback,
    ]),
  );
  return {
    transactions,
    budgets,
    budgetHistory: reconcileBudgetHistory(
      transactions, budgets, readStored("ft_budget_history", {}), currentMonthKey(),
    ),
  };
}

export function FinanceProvider({ children }) {
  const [userName, setUserName] = useState(
    () => localStorage.getItem("ft_name") || "",
  );
  const [onboarded, setOnboarded] = useState(
    () => localStorage.getItem("ft_onboarded") === "true",
  );
  const [ledger, setLedger] = useState(initialLedger);
  const { transactions, budgets, budgetHistory } = ledger;
  const [goals, setGoals] = useState(() => {
    const stored = readStored("ft_goals", []);
    return Array.isArray(stored) ? stored : [];
  });
  const [currentMonth, setCurrentMonth] = useState(currentMonthKey);

  // Reconcile transactions and their historical totals in one state update.
  function updateLedger(update) {
    const month = currentMonthKey();
    setLedger((prev) => {
      const historyBeforeUpdate = reconcileBudgetHistory(
        prev.transactions, prev.budgets, prev.budgetHistory, month,
      );
      const next = update(prev);
      return {
        ...next,
        budgetHistory: reconcileBudgetHistory(
          next.transactions, next.budgets, historyBeforeUpdate, month,
        ),
      };
    });
  }

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem("ft_transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("ft_goals", JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem("ft_budgets", JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    if (userName) localStorage.setItem("ft_name", userName);
    else localStorage.removeItem("ft_name");
  }, [userName]);

  useEffect(() => {
    localStorage.setItem("ft_onboarded", onboarded);
  }, [onboarded]);

  useEffect(() => {
    localStorage.setItem("ft_budget_history", JSON.stringify(budgetHistory));
  }, [budgetHistory]);

  // Derived values for current month
  const monthTransactions = transactions.filter((t) =>
    t.date.startsWith(currentMonth),
  );
  const totalIncome = monthTransactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const totalSpent = monthTransactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);
  const totalBudget = Object.values(budgets).reduce((s, v) => s + v, 0);

  // Transaction actions
  function addTransaction(tx) {
    const record = { ...tx, id: Date.now().toString() };
    updateLedger((prev) => ({ ...prev, transactions: [record, ...prev.transactions] }));
  }
  function deleteTransaction(id) {
    updateLedger((prev) => ({
      ...prev, transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  }
  function clearMonthTransactions(month) {
    updateLedger((prev) => ({
      ...prev, transactions: prev.transactions.filter((t) => !t.date.startsWith(month)),
    }));
  }
  function clearAllTransactions() {
    updateLedger((prev) => ({ ...prev, transactions: [] }));
  }
  function resetApp() {
    setLedger({ transactions: [], budgets: DEFAULT_BUDGETS, budgetHistory: {} });
    setGoals([]);
    setUserName("");
    setOnboarded(false);
    setCurrentMonth(currentMonthKey());
  }

  // Goal actions
  function addGoal(goal) {
    setGoals((prev) => [
      ...prev,
      { ...goal, id: Date.now().toString(), saved: 0 },
    ]);
  }
  function addFundsToGoal(id, amount) {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id ? { ...g, saved: Math.min(g.saved + amount, g.target) } : g,
      ),
    );
  }
  function deleteGoal(id) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }

  // Budget actions
  function updateBudget(category, amount) {
    updateLedger((prev) => ({
      ...prev, budgets: { ...prev.budgets, [category]: amount },
    }));
  }

  return (
    <FinanceContext.Provider
      value={{
        userName,
        setUserName,
        onboarded,
        setOnboarded,
        transactions,
        monthTransactions,
        addTransaction,
        deleteTransaction,
        clearMonthTransactions,
        clearAllTransactions,
        resetApp,
        goals,
        addGoal,
        addFundsToGoal,
        deleteGoal,
        budgets,
        updateBudget,
        budgetHistory,
        totalIncome,
        totalSpent,
        totalBudget,
        currentMonth,
        setCurrentMonth,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}
