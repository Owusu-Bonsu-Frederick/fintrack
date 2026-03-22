import { useState } from 'react'
const GOAL_COLORS = [
  { color:'#FF6B6B', bg:'#FFF0F0' },
  { color:'#3B82F6', bg:'#EFF6FF' },
  { color:'#22C55E', bg:'#F0FDF4' },
  { color:'#FBBF24', bg:'#FFFBEB' },
  { color:'#A78BFA', bg:'#F5F3FF' },
]

export default function AddGoalModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name:'', target:'', saved:'0' })
  const [colorIdx, setColorIdx] = useState(0)

  function submit(e) {
    e.preventDefault()
    if (!form.name || !form.target) return
    onAdd({
      name:   form.name,
      target: parseFloat(form.target),
      saved:  parseFloat(form.saved) || 0,
      color:  GOAL_COLORS[colorIdx].color,
      bg:     GOAL_COLORS[colorIdx].bg,
      icon:   'target'
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
         onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl"
           onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 style={{ fontFamily:"'Playfair Display',serif" }}
              className="text-lg font-semibold text-[#0F1D35]">New savings goal</h3>
          <button onClick={onClose}
                  className="text-[#9AA5B4] hover:text-[#0F1D35] bg-none border-none
                             cursor-pointer text-xl">×</button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-[11px] uppercase tracking-widest text-[#9AA5B4] block mb-1.5">
              Goal name
            </label>
            <input value={form.name} onChange={e => setForm({...form,name:e.target.value})}
                   placeholder="e.g. New laptop"
                   className="w-full border border-[#E8E3DB] rounded-lg px-3 py-2.5
                              text-sm outline-none focus:border-[#FF6B6B]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] uppercase tracking-widest text-[#9AA5B4] block mb-1.5">
                Target (GH₵)
              </label>
              <input type="number" value={form.target}
                     onChange={e => setForm({...form,target:e.target.value})}
                     placeholder="5000"
                     className="w-full border border-[#E8E3DB] rounded-lg px-3 py-2.5
                                text-sm outline-none focus:border-[#FF6B6B]" />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-widest text-[#9AA5B4] block mb-1.5">
                Already saved (GH₵)
              </label>
              <input type="number" value={form.saved}
                     onChange={e => setForm({...form,saved:e.target.value})}
                     placeholder="0"
                     className="w-full border border-[#E8E3DB] rounded-lg px-3 py-2.5
                                text-sm outline-none focus:border-[#FF6B6B]" />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-widest text-[#9AA5B4] block mb-1.5">
              Colour
            </label>
            <div className="flex gap-2">
              {GOAL_COLORS.map((c, i) => (
                <button key={i} type="button"
                        onClick={() => setColorIdx(i)}
                        className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer
                                    ${colorIdx === i ? 'border-[#0F1D35] scale-110' : 'border-transparent'}`}
                        style={{ background: c.color }} />
              ))}
            </div>
          </div>

          <button type="submit"
                  className="w-full bg-[#FF6B6B] text-white py-3 rounded-xl
                             font-medium border-none cursor-pointer hover:bg-[#ff5252]
                             transition-colors text-sm"
                  style={{ fontFamily:"'DM Sans',sans-serif" }}>
            Create goal
          </button>
        </form>
      </div>
    </div>
  )
}