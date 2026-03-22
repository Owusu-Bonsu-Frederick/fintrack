import { useState } from 'react'
import { useFinance } from '../context/FinanceContext'

export default function WelcomeModal() {
  const { setUserName } = useFinance()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function handleSubmit() {
    if (!name.trim()) { setError('Please enter your name to continue'); return }
    setUserName(name.trim())
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">

        <div className="bg-[#0F1D35] px-8 pt-10 pb-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#FF6B6B]/15 border border-[#FF6B6B]/25
                          flex items-center justify-center mx-auto mb-5">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
                 stroke="#FF6B6B" strokeWidth="1.5" strokeLinecap="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#F7F6F2] mb-2">
            Welcome to FinTrack
          </h1>
          <p className="text-[#7A94B8] text-sm leading-relaxed">
            Your personal finance dashboard. Track spending, set budgets and reach your savings goals.
          </p>
        </div>

        <div className="px-8 py-7">
          <label className="block text-xs uppercase tracking-widest text-[#9AA5B4] mb-2">
            What should we call you?
          </label>
          <input
            type="text"
            value={name}
            onChange={e => { setName(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            placeholder="Enter your first name"
            autoFocus
            className="w-full border border-[#E8E3DB] rounded-xl px-4 py-3 text-base
                       text-[#0F1D35] placeholder-[#C5BFB7] outline-none
                       focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/15
                       transition-all"
          />
          {error && <p className="text-[#FF6B6B] text-xs mt-2">{error}</p>}

          <button
            onClick={handleSubmit}
            className="w-full mt-5 bg-[#FF6B6B] hover:bg-[#ff5252] text-white font-medium
                       py-3 rounded-xl text-sm transition-colors active:scale-[0.98]"
          >
            Get started →
          </button>
        </div>
      </div>
    </div>
  )
}