import { createContext, useContext, useState, useEffect } from "react";

const FinanceContext = createContext();

const EXAMPLE_TRANSACTION = {
  id: "example-1",
  name: "Salary deposit",
  category: "Income",
  amount: 5400,
  type: "income",
  date: new Date().toISOString().split("T")[0],
  isExample: true,
};

const DEFAULT_BUDGETS = {
  Housing: 800,
  Food: 600,
  Transport: 300,
  Utilities: 250,
  Other: 400,
};

const CATS = ["Housing", "Food", "Transport", "Utilities", "Other"];

export function FinanceProvider({ children }) {
  const [userName, setUserName] = useState(
    () => localStorage.getItem("ft_name") || "",
  );
  const [onboarded, setOnboarded] = useState(
    () => localStorage.getItem("ft_onboarded") === "true",
  );
  const [transactions, setTransactions] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("ft_transactions")) || [
          EXAMPLE_TRANSACTION,
        ]
      );
    } catch {
      return [EXAMPLE_TRANSACTION];
    }
  });
  const [goals, setGoals] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ft_goals")) || [];
    } catch {
      return [];
    }
  });
  const [budgets, setBudgets] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("ft_budgets"));
      if (!stored || typeof Object.values(stored)[0] !== "number")
        return DEFAULT_BUDGETS;
      return stored;
    } catch {
      return DEFAULT_BUDGETS;
    }
  });
  const [budgetHistory, setBudgetHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ft_budget_history")) || {};
    } catch {
      return {};
    }
  });
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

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
  }, [userName]);

  useEffect(() => {
    localStorage.setItem("ft_onboarded", onboarded);
  }, [onboarded]);

  useEffect(() => {
    localStorage.setItem("ft_budget_history", JSON.stringify(budgetHistory));
  }, [budgetHistory]);

  // Auto-snapshot past months that have transactions but no snapshot yet
  useEffect(() => {
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    const pastMonths = [
      ...new Set(
        transactions
          .map((t) => t.date.slice(0, 7))
          .filter((m) => m < thisMonth),
      ),
    ];

    const missing = pastMonths.filter((m) => !budgetHistory[m]);
    if (missing.length === 0) return;

    setBudgetHistory((prev) => {
      const updated = { ...prev };
      missing.forEach((month) => {
        const monthTxs = transactions.filter((t) => t.date.startsWith(month));
        updated[month] = CATS.reduce((acc, cat) => {
          acc[cat] = {
            budget: budgets[cat] || 0,
            spent: monthTxs
              .filter((t) => t.category === cat && t.type === "expense")
              .reduce((s, t) => s + t.amount, 0),
          };
          return acc;
        }, {});
      });
      return updated;
    });
  }, [transactions]);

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
    setTransactions((prev) => [{ ...tx, id: Date.now().toString() }, ...prev]);
  }
  function deleteTransaction(id) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }
  function clearMonthTransactions(month) {
    setTransactions((prev) => prev.filter((t) => !t.date.startsWith(month)));
  }
  function clearAllData() {
    setTransactions([EXAMPLE_TRANSACTION]);
    setGoals([]);
    setBudgets(DEFAULT_BUDGETS);
    setBudgetHistory({});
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
    setBudgets((prev) => ({ ...prev, [category]: amount }));
  }

  function snapshotBudgetMonth(month) {
    const monthTxs = transactions.filter((t) => t.date.startsWith(month));
    const snapshot = CATS.reduce((acc, cat) => {
      acc[cat] = {
        budget: budgets[cat] || 0,
        spent: monthTxs
          .filter((t) => t.category === cat && t.type === "expense")
          .reduce((s, t) => s + t.amount, 0),
      };
      return acc;
    }, {});
    setBudgetHistory((prev) => ({ ...prev, [month]: snapshot }));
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
        clearAllData,
        goals,
        addGoal,
        addFundsToGoal,
        deleteGoal,
        budgets,
        updateBudget,
        budgetHistory,
        snapshotBudgetMonth,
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

export function useFinance() {
  return useContext(FinanceContext);
}
