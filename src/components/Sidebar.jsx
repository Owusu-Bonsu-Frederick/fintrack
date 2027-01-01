import { useState } from 'react'
import { useFinance } from '../context/useFinance'

const NAV = [
  {
    section: 'Overview',
    items: [
      { id: 'dashboard',    label: 'Dashboard',     icon: <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/> },
      { id: 'transactions', label: 'Transactions',  icon: <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/> },
      { id: 'analytics',    label: 'Analytics',     icon: <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></> },
    ]
  },
  {
    section: 'Planning',
    items: [
      { id: 'goals',    label: 'Savings goals', icon: <><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></> },
      { id: 'budgets',  label: 'Budgets',        icon: <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/> },
    ]
  },
  {
    section: 'General',
    items: [
      { id: 'settings', label: 'Settings', icon: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></> },
    ]
  }
]

function SidebarContent({ page, setPage, onClose }) {
  const { totalBudget, totalSpent, currentMonth } = useFinance()
  const usedPct   = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : null
  const pct       = usedPct === null ? (totalBudget === 0 && totalSpent > 0 ? 100 : 0) : Math.min(usedPct, 100)
  const overBudget = totalBudget !== null && totalSpent > totalBudget

  return (
    <div className="flex flex-col h-full bg-[#0F1D35]">
      {/* Brand */}
      <div className="px-6 pt-7 pb-8 flex items-center justify-between">
        <span className="font-serif text-xl font-semibold text-[#F7F6F2] tracking-wide">
          Fin<span className="text-[#FF6B6B]">Track</span>
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden w-8 h-8 flex items-center justify-center
                       rounded-lg text-[#7A94B8] hover:text-[#F7F6F2]
                       hover:bg-white/10 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto">
        {NAV.map(group => (
          <div key={group.section} className="mb-6">
            <p className="text-[11px] uppercase tracking-widest text-[#3D5478] px-6 mb-2">
              {group.section}
            </p>
            {group.items.map(item => (
              <button
                key={item.id}
                onClick={() => { setPage(item.id); onClose?.() }}
                className={`w-full flex items-center gap-3 px-6 py-3 text-sm
                            border-l-2 transition-all text-left font-sans
                            ${page === item.id
                              ? 'text-[#F7F6F2] bg-[#FF6B6B]/10 border-[#FF6B6B]'
                              : 'text-[#7A94B8] border-transparent hover:text-[#F7F6F2] hover:bg-white/5'}`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="2"
                     strokeLinecap="round" strokeLinejoin="round">
                  {item.icon}
                </svg>
                {item.label}
              </button>
            ))}
          </div>
        ))}
      </nav>

      {/* Budget widget */}
      <div className="mx-4 mb-6 bg-[#FF6B6B]/10 border border-[#FF6B6B]/25 rounded-xl p-4">
        <p className="text-[11px] uppercase tracking-widest text-[#FF6B6B] mb-2">
          Monthly budget · {currentMonth}
        </p>
        <p className="text-xl font-semibold text-[#F7F6F2] mb-0.5">
          {totalBudget === null ? 'Not recorded' : `GH₵ ${totalBudget.toLocaleString()}`}
        </p>
        <p className="text-xs text-[#7A94B8]">
          GH₵ {totalSpent.toLocaleString()} spent{usedPct === null ? '' : ` · ${usedPct}%`}{overBudget ? ' · Over budget' : ''}
        </p>
        <button
          onClick={() => { setPage('budgets'); onClose?.() }}
          className="text-xs text-[#F7F6F2] mt-2 underline hover:text-[#FF6B6B]"
        >
          Manage budget
        </button>
        <div className="h-1 bg-white/10 rounded-full mt-3 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: overBudget ? '#F87171' : '#FF6B6B'
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default function Sidebar({ page, setPage }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 flex-shrink-0 flex-col h-full">
        <SidebarContent page={page} setPage={setPage} />
      </aside>

      {/* Mobile hamburger button */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40
                      bg-[#0F1D35] flex items-center justify-between
                      px-5 py-4 shadow-lg">
        <span className="font-serif text-lg font-semibold text-[#F7F6F2]">
          Fin<span className="text-[#FF6B6B]">Track</span>
        </span>
        <button
          onClick={() => setMobileOpen(true)}
          className="w-9 h-9 flex items-center justify-center rounded-lg
                     text-[#7A94B8] hover:text-[#F7F6F2] hover:bg-white/10 transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6"  x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Mobile drawer backdrop */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div className={`lg:hidden fixed top-0 left-0 bottom-0 w-72 z-50
                       transform transition-transform duration-300 ease-in-out
                       ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent
          page={page}
          setPage={setPage}
          onClose={() => setMobileOpen(false)}
        />
      </div>
    </>
  )
}