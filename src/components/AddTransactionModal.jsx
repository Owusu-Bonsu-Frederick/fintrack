import { useState } from 'react'
import { useFinance } from '../context/FinanceContext'

const EXPENSE_CATEGORIES = ['Housing', 'Food', 'Transport', 'Utilities', 'Other']

export default function AddTransactionModal({ onClose }) {
  const { addTransaction } = useFinance()
  const [type, setType]   = useState('expense')
  const [form, setForm]   = useState({
    name: '', amount: '',
    category: 'Housing',
    date: new Date().toISOString().split('T')[0]
  })
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  function handleSubmit() {
    if (!form.name.trim()) { setError('Please enter a description'); return }
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      setError('Please enter a valid amount'); return
    }
    addTransaction({
      ...form,
      amount:   Number(form.amount),
      type,
      category: type === 'income' ? 'Income' : form.category,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center
                    justify-center px-0 sm:px-4"
         onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md
                      shadow-2xl max-h-[92vh] overflow-y-auto"
           onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-5
                        border-b border-[#F2EDE5]">
          <h2 className="text-lg font-semibold text-[#0F1D35]">Add transaction</h2>
          <button onClick={onClose}
                  className="w-8 h-8 rounded-lg border border-[#E8E3DB]
                             flex items-center justify-center text-[#9AA5B4]
                             hover:bg-[#F7F6F2] transition-colors text-base">
            ✕
          </button>
        </div>

        <div className="px-6 py-6 space-y-5">

          {/* Transaction type toggle — FIRST thing user sees */}
          <div>
            <label className="block text-xs uppercase tracking-widest
                               text-[#9AA5B4] mb-3">
              Transaction type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setType('expense')}
                className={`py-3 rounded-xl text-sm font-medium border-2 transition-all
                            ${type === 'expense'
                              ? 'bg-[#FF6B6B] border-[#FF6B6B] text-white'
                              : 'bg-white border-[#E8E3DB] text-[#6B7A8D] hover:border-[#FF6B6B]/40'}`}
              >
                Expense
              </button>
              <button
                onClick={() => setType('income')}
                className={`py-3 rounded-xl text-sm font-medium border-2 transition-all
                            ${type === 'income'
                              ? 'bg-[#22C55E] border-[#22C55E] text-white'
                              : 'bg-white border-[#E8E3DB] text-[#6B7A8D] hover:border-[#22C55E]/40'}`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs uppercase tracking-widest
                               text-[#9AA5B4] mb-2">
              Description
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder={type === 'income'
                ? 'e.g. Salary, Freelance payment...'
                : 'e.g. Groceries, Rent...'}
              autoFocus
              className="w-full border border-[#E8E3DB] rounded-xl px-4 py-3 text-sm
                         text-[#0F1D35] placeholder-[#C5BFB7] outline-none
                         focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/15
                         transition-all"
            />
          </div>

          {/* Amount + Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-widest
                                 text-[#9AA5B4] mb-2">
                Amount (GH₵)
              </label>
              <input
                name="amount"
                type="number"
                value={form.amount}
                onChange={handleChange}
                placeholder="0.00"
                className="w-full border border-[#E8E3DB] rounded-xl px-4 py-3 text-sm
                           text-[#0F1D35] placeholder-[#C5BFB7] outline-none
                           focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/15
                           transition-all"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest
                                 text-[#9AA5B4] mb-2">
                Date
              </label>
              <input
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
                className="w-full border border-[#E8E3DB] rounded-xl px-4 py-3 text-sm
                           text-[#0F1D35] outline-none
                           focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/15
                           transition-all"
              />
            </div>
          </div>

          {/* Category — only show for expenses */}
          {type === 'expense' && (
            <div>
              <label className="block text-xs uppercase tracking-widest
                                 text-[#9AA5B4] mb-2">
                Category
              </label>
              <div className="flex flex-wrap gap-2">
                {EXPENSE_CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setForm(p => ({ ...p, category: cat }))}
                    className={`px-4 py-2 rounded-full text-sm border transition-all
                                ${form.category === cat
                                  ? 'bg-[#FF6B6B] border-[#FF6B6B] text-white'
                                  : 'bg-white border-[#E8E3DB] text-[#6B7A8D] hover:border-[#FF6B6B]/50'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-[#FF6B6B] text-sm">{error}</p>}
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-[#E8E3DB] rounded-xl text-sm
                       text-[#6B7A8D] hover:bg-[#F7F6F2] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className={`flex-1 py-3 text-white rounded-xl text-sm font-medium
                        transition-colors active:scale-[0.98]
                        ${type === 'income'
                          ? 'bg-[#22C55E] hover:bg-[#16a34a]'
                          : 'bg-[#FF6B6B] hover:bg-[#ff5252]'}`}
          >
            Add {type}
          </button>
        </div>
      </div>
    </div>
  )
}