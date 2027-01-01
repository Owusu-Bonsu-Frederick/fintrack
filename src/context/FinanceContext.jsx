import { useState, useEffect } from "react";
import { FinanceContext } from "./useFinance";
import {
  DEFAULT_BUDGETS, currentMonthKey, reconcileBudgetHistory,
  parseBudgetAmount, sumBudgetAllocations, reconcileMonthlyBudgetHistory,
} from "./financeData";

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
  const previousHistory = readStored("ft_budget_history", {});
  const monthlyBudget = parseBudgetAmount(readStored("ft_monthly_budget", null))
    ?? sumBudgetAllocations(budgets);
  const budgetHistory = reconcileBudgetHistory(transactions, budgets, previousHistory, currentMonthKey());
  return {
    transactions, budgets, monthlyBudget, budgetHistory,
    monthlyBudgetHistory: reconcileMonthlyBudgetHistory(
      budgetHistory, readStored("ft_monthly_budget_history", {}), previousHistory, monthlyBudget,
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
  const { transactions, budgets, monthlyBudget, budgetHistory, monthlyBudgetHistory } = ledger;
  const [goals, setGoals] = useState(() => {
    const stored = readStored("ft_goals", []);
    return Array.isArray(stored) ? stored : [];
  });
  const [currentMonth, setSelectedMonth] = useState(currentMonthKey);

  // Reconcile transactions and their historical totals in one state update.
  function updateLedger(update) {
    const month = currentMonthKey();
    setLedger((prev) => {
      const historyBeforeUpdate = reconcileBudgetHistory(
        prev.transactions, prev.budgets, prev.budgetHistory, month,
      );
      const limitsBeforeUpdate = reconcileMonthlyBudgetHistory(
        historyBeforeUpdate, prev.monthlyBudgetHistory, prev.budgetHistory, prev.monthlyBudget,
      );
      const next = update(prev);
      const updatedHistory = reconcileBudgetHistory(
        next.transactions, next.budgets, historyBeforeUpdate, month,
      );
      return {
        ...next,
        budgetHistory: updatedHistory,
        monthlyBudgetHistory: reconcileMonthlyBudgetHistory(
          updatedHistory, limitsBeforeUpdate, historyBeforeUpdate, next.monthlyBudget,
        ),
      };
    });
  }

  function setCurrentMonth(month) {
    // A tab can stay open across a month boundary; reconcile the newly closed
    // month before switching the displayed period.
    updateLedger((prev) => prev);
    setSelectedMonth(month);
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
    localStorage.setItem("ft_monthly_budget", JSON.stringify(monthlyBudget));
  }, [monthlyBudget]);

  useEffect(() => {
    localStorage.setItem("ft_monthly_budget_history", JSON.stringify(monthlyBudgetHistory));
  }, [monthlyBudgetHistory]);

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
  const isCurrentBudgetMonth = currentMonth === currentMonthKey();
  const selectedBudgetHistory = budgetHistory[currentMonth];
  const selectedBudgets = isCurrentBudgetMonth ? budgets : selectedBudgetHistory
    ? Object.fromEntries(Object.entries(selectedBudgetHistory).map(([cat, value]) => [cat, value.budget]))
    : null;
  const totalBudget = isCurrentBudgetMonth ? monthlyBudget : monthlyBudgetHistory[currentMonth] ?? null;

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
    setLedger({
      transactions: [], budgets: DEFAULT_BUDGETS,
      monthlyBudget: sumBudgetAllocations(DEFAULT_BUDGETS),
      budgetHistory: {}, monthlyBudgetHistory: {},
    });
    setGoals([]);
    setUserName("");
    setOnboarded(false);
    setSelectedMonth(currentMonthKey());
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
    const value = parseBudgetAmount(amount);
    if (!isCurrentBudgetMonth || !Object.hasOwn(DEFAULT_BUDGETS, category) || value === null) return false;
    updateLedger((prev) => ({
      ...prev, budgets: { ...prev.budgets, [category]: value },
    }));
    return true;
  }

  function updateMonthlyBudget(amount) {
    const value = parseBudgetAmount(amount);
    if (!isCurrentBudgetMonth || value === null) return false;
    updateLedger((prev) => ({ ...prev, monthlyBudget: value }));
    return true;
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
        budgets: selectedBudgets,
        updateBudget,
        updateMonthlyBudget,
        budgetHistory,
        monthlyBudgetHistory,
        isCurrentBudgetMonth,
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
