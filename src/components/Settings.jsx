import { useState } from 'react'
import { useFinance } from '../context/FinanceContext'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun',
                'Jul','Aug','Sep','Oct','Nov','Dec']

export default function Settings() {
  const { transactions, clearMonthTransactions, clearAllData, setUserName, setOnboarded } = useFinance()
  const [confirmAll, setConfirmAll] = useState(false)

  // Get unique months that have transactions
  const months = [...new Set(transactions.map(t => t.date.slice(0, 7)))]
    .sort((a, b) => b.localeCompare(a))

  function formatMonth(key) {
    const [year, month] = key.split('-')
    return `${MONTHS[parseInt(month) - 1]} ${year}`
  }

  function handleClearAll() {
    clearAllData()
    setConfirmAll(false)
  }

  function handleReset() {
    clearAllData()
    setUserName('')
    setOnboarded(false)
    localStorage.clear()
    window.location.reload()
  }

  return (
    <div className="p-4 sm:p-8 max-w-8xl w-full">
      <h1 className="text-2xl font-serif font-semibold text-[#0F1D35] mb-8">Settings</h1>

      {/* Transaction history */}
      <div className="bg-white border border-[#E8E3DB] rounded-2xl p-6 mb-4">
        <p className="text-xs uppercase tracking-widest text-[#9AA5B4] mb-1">
          Transaction history
        </p>
        <p className="text-sm text-[#6B7A8D] mb-5">
          Delete transactions from specific months to keep things clean.
        </p>

        {months.length === 0 ? (
          <p className="text-sm text-[#9AA5B4]">No transaction history yet.</p>
        ) : (
          <div className="space-y-2">
            {months.map(m => {
              const count = transactions.filter(t => t.date.startsWith(m)).length
              return (
                <div key={m}
                     className="flex items-center justify-between py-3 px-4
                                bg-[#F7F6F2] rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-[#0F1D35]">{formatMonth(m)}</p>
                    <p className="text-xs text-[#9AA5B4]">
                      {count} transaction{count !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => clearMonthTransactions(m)}
                    className="text-xs px-3 py-1.5 border border-[#E8E3DB] rounded-lg
                               text-[#9AA5B4] hover:border-[#FF6B6B] hover:text-[#FF6B6B]
                               hover:bg-[#FFF0F0] transition-all"
                  >
                    Delete month
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Danger zone */}
      <div className="bg-white border border-[#FECACA] rounded-2xl p-6">
        <p className="text-xs uppercase tracking-widest text-[#FF6B6B] mb-1">
          Danger zone
        </p>
        <p className="text-sm text-[#6B7A8D] mb-5">
          These actions are permanent and cannot be undone.
        </p>

        <div className="space-y-3">
          {!confirmAll ? (
            <div className="flex items-center justify-between py-3 px-4
                            bg-[#FFF0F0] rounded-xl">
              <div>
                <p className="text-sm font-medium text-[#0F1D35]">Clear all transactions</p>
                <p className="text-xs text-[#9AA5B4]">Removes all data, keeps your name and budgets</p>
              </div>
              <button
                onClick={() => setConfirmAll(true)}
                className="text-xs px-3 py-1.5 border border-[#FF6B6B]/40 rounded-lg
                           text-[#FF6B6B] hover:bg-[#FF6B6B] hover:text-white transition-all"
              >
                Clear all
              </button>
            </div>
          ) : (
            <div className="py-3 px-4 bg-[#FFF0F0] rounded-xl">
              <p className="text-sm font-medium text-[#0F1D35] mb-3">
                Are you sure? This cannot be undone.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmAll(false)}
                  className="flex-1 py-2 border border-[#E8E3DB] rounded-lg text-sm
                             text-[#6B7A8D] hover:bg-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearAll}
                  className="flex-1 py-2 bg-[#FF6B6B] text-white rounded-lg text-sm
                             font-medium hover:bg-[#ff5252] transition-colors"
                >
                  Yes, clear all
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between py-3 px-4
                          bg-[#FFF0F0] rounded-xl">
            <div>
              <p className="text-sm font-medium text-[#0F1D35]">Reset app completely</p>
              <p className="text-xs text-[#9AA5B4]">Wipes everything including your name — fresh start</p>
            </div>
            <button
              onClick={handleReset}
              className="text-xs px-3 py-1.5 border border-[#FF6B6B]/40 rounded-lg
                         text-[#FF6B6B] hover:bg-[#FF6B6B] hover:text-white transition-all"
            >
              Reset app
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}