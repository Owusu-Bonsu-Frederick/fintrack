import { useState } from 'react'
import { useFinance } from '../context/FinanceContext'

const GOAL_COLORS = ['#FF6B6B','#3B82F6','#22C55E','#FBBF24','#A78BFA','#F97316']

function NewGoalModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name: '', target: '' })
  const [error, setError] = useState('')

  function handleSave() {
    if (!form.name.trim()) { setError('Enter a goal name'); return }
    if (!form.target || isNaN(form.target) || Number(form.target) <= 0) {
      setError('Enter a valid target amount'); return
    }
    onSave(form)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center
                    justify-center px-0 sm:px-4"
         onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md
                      shadow-2xl"
           onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-6 pb-5
                        border-b border-[#F2EDE5]">
          <h2 className="text-lg font-semibold text-[#0F1D35]">New savings goal</h2>
          <button onClick={onClose}
                  className="w-8 h-8 rounded-lg border border-[#E8E3DB]
                             flex items-center justify-center text-[#9AA5B4]
                             hover:bg-[#F7F6F2] transition-colors">
            ✕
          </button>
        </div>
        <div className="px-6 py-6 space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-widest
                               text-[#9AA5B4] mb-2">Goal name</label>
            <input
              value={form.name}
              onChange={e => { setForm(p => ({ ...p, name: e.target.value })); setError('') }}
              placeholder="e.g. New laptop, Holiday fund..."
              autoFocus
              className="w-full border border-[#E8E3DB] rounded-xl px-4 py-3 text-sm
                         text-[#0F1D35] placeholder-[#C5BFB7] outline-none
                         focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/15
                         transition-all"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest
                               text-[#9AA5B4] mb-2">Target amount (GH₵)</label>
            <input
              type="number"
              value={form.target}
              onChange={e => { setForm(p => ({ ...p, target: e.target.value })); setError('') }}
              placeholder="0.00"
              className="w-full border border-[#E8E3DB] rounded-xl px-4 py-3 text-sm
                         text-[#0F1D35] placeholder-[#C5BFB7] outline-none
                         focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/15
                         transition-all"
            />
          </div>
          {error && <p className="text-[#FF6B6B] text-sm">{error}</p>}
        </div>
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-[#E8E3DB] rounded-xl text-sm
                       text-[#6B7A8D] hover:bg-[#F7F6F2] transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-[#FF6B6B] hover:bg-[#ff5252] text-white
                       rounded-xl text-sm font-medium transition-colors">
            Create goal
          </button>
        </div>
      </div>
    </div>
  )
}

function AddFundsModal({ goalId, onClose }) {
  const { addFundsToGoal } = useFinance()
  const [funds, setFunds] = useState('')

  function handleAdd() {
    if (!funds || isNaN(funds) || Number(funds) <= 0) return
    addFundsToGoal(goalId, Number(funds))
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center
                    justify-center px-0 sm:px-4"
         onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-xs
                      shadow-2xl p-6"
           onClick={e => e.stopPropagation()}>
        <h3 className="text-base font-semibold text-[#0F1D35] mb-4">Add funds</h3>
        <input
          type="number"
          value={funds}
          onChange={e => setFunds(e.target.value)}
          placeholder="Amount (GH₵)"
          autoFocus
          className="w-full border border-[#E8E3DB] rounded-xl px-4 py-3 text-sm
                     outline-none focus:border-[#FF6B6B] focus:ring-2
                     focus:ring-[#FF6B6B]/15 mb-4 transition-all"
        />
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 border border-[#E8E3DB] rounded-xl text-sm
                       text-[#6B7A8D] hover:bg-[#F7F6F2] transition-colors">
            Cancel
          </button>
          <button
            onClick={handleAdd}
            className="flex-1 py-2.5 bg-[#FF6B6B] text-white rounded-xl text-sm
                       font-medium hover:bg-[#ff5252] transition-colors">
            Add funds
          </button>
        </div>
      </div>
    </div>
  )
}

export default function SavingsGoals() {
  const { goals, addGoal, deleteGoal } = useFinance()
  const [showAdd, setShowAdd]     = useState(false)
  const [showFunds, setShowFunds] = useState(null)

  function handleSave(form) {
    addGoal({ name: form.name.trim(), target: Number(form.target) })
    setShowAdd(false)
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-semibold text-[#0F1D35]">
          Savings goals
        </h1>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-[#FF6B6B] hover:bg-[#ff5252]
                     text-white px-4 py-2.5 rounded-xl text-sm font-medium
                     transition-colors whitespace-nowrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New goal
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="bg-white border border-[#E8E3DB] rounded-2xl p-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF0F0] flex items-center
                          justify-center mx-auto mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                 stroke="#FF6B6B" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10"/>
              <circle cx="12" cy="12" r="6"/>
              <circle cx="12" cy="12" r="2"/>
            </svg>
          </div>
          <p className="text-base font-medium text-[#0F1D35] mb-1">No goals yet</p>
          <p className="text-sm text-[#9AA5B4]">
            Create your first savings goal to start tracking progress
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {goals.map((g, i) => {
            const pct   = Math.round((g.saved / g.target) * 100)
            const color = GOAL_COLORS[i % GOAL_COLORS.length]
            return (
              <div key={g.id}
                   className="bg-white border border-[#E8E3DB] rounded-2xl p-6 group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center
                                    justify-center flex-shrink-0"
                         style={{ background: `${color}18` }}>
                      <div className="w-3 h-3 rounded-full"
                           style={{ background: color }}/>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0F1D35]">{g.name}</p>
                      <p className="text-xs text-[#9AA5B4]">
                        Target: GH₵ {Number(g.target).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteGoal(g.id)}
                    className="opacity-0 group-hover:opacity-100 text-[#9AA5B4]
                               hover:text-[#FF6B6B] transition-all p-1">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                         stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    </svg>
                  </button>
                </div>

                <div className="flex justify-between text-sm mb-2">
                  <span className="font-semibold text-[#0F1D35]">
                    GH₵ {Number(g.saved).toLocaleString()} saved
                  </span>
                  <span className="text-[#9AA5B4]">
                    GH₵ {(Number(g.target) - Number(g.saved)).toLocaleString()} left
                  </span>
                </div>
                <div className="h-2 bg-[#F2EDE5] rounded-full overflow-hidden mb-3">
                  <div className="h-full rounded-full transition-all duration-500"
                       style={{ width: `${Math.min(pct,100)}%`, background: color }}/>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color }}>{pct}%</span>
                  {pct < 100 ? (
                    <button
                      onClick={() => setShowFunds(g.id)}
                      className="text-sm px-3 py-1.5 rounded-lg border transition-colors"
                      style={{ borderColor: `${color}50`, color }}>
                      + Add funds
                    </button>
                  ) : (
                    <span className="text-sm text-[#22C55E] font-medium">
                      Goal reached!
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showAdd && (
        <NewGoalModal
          onClose={() => setShowAdd(false)}
          onSave={handleSave}
        />
      )}
      {showFunds && (
        <AddFundsModal
          goalId={showFunds}
          onClose={() => setShowFunds(null)}
        />
      )}
    </div>
  )
}