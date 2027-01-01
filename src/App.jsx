import { useState } from "react";
import { FinanceProvider } from "./context/FinanceContext";
import { useFinance } from "./context/useFinance";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import Transactions from "./components/Transactions";
import Analytics from "./components/Analytics";
import SavingsGoals from "./components/SavingsGoals";
import Budgets from "./components/Budgets";
import Settings from "./components/Settings";
import AddTransactionModal from "./components/AddTransactionModal";
import WelcomeModal from "./components/WelcomeModal";
import OnboardingModal from "./components/OnboardingModal";

function AppInner() {
  const { userName, onboarded } = useFinance();
  const [page, setPage] = useState("dashboard");
  const [showAdd, setShowAdd] = useState(false);

  const pages = {
    dashboard: (
      <Dashboard onAddClick={() => setShowAdd(true)} setPage={setPage} />
    ),
    transactions: <Transactions onAddClick={() => setShowAdd(true)} />,
    analytics: <Analytics />,
    goals: <SavingsGoals />,
    budgets: <Budgets />,
    settings: <Settings onReset={() => setPage("dashboard")} />,
  };

  return (
    <div className="flex h-screen bg-[#F7F6F2] overflow-hidden">
      <Sidebar page={page} setPage={setPage} />
      <main className="flex-1 overflow-y-auto pt-16 lg:pt-0 min-w-0">
        {pages[page]}
      </main>
      {showAdd && <AddTransactionModal onClose={() => setShowAdd(false)} />}
      {!userName && <WelcomeModal />}
      {userName && !onboarded && <OnboardingModal />}
    </div>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <AppInner />
    </FinanceProvider>
  );
}
