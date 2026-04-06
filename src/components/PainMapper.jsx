import { useState, useEffect } from 'react'

const PAIN_STORAGE_KEY = 'sheSync_painAreas'

const PAIN_OPTIONS = [
  {
    id: 'head',
    label: 'Head',
    icon: '🧠',
    description: 'Headache, migraines, temples',
    color: 'from-violet-100 to-purple-50',
    border: 'border-violet-200',
    activeColor: 'from-violet-300 to-purple-200',
    activeBorder: 'border-violet-400',
    activeText: 'text-violet-700',
  },
  {
    id: 'abdomen',
    label: 'Abdomen',
    icon: '🫁',
    description: 'Cramps, bloating, lower belly',
    color: 'from-pink-100 to-rose-50',
    border: 'border-pink-200',
    activeColor: 'from-pink-300 to-rose-200',
    activeBorder: 'border-pink-400',
    activeText: 'text-pink-700',
  },
  {
    id: 'back',
    label: 'Back',
    icon: '🦴',
    description: 'Lower back, spine tension',
    color: 'from-amber-100 to-orange-50',
    border: 'border-amber-200',
    activeColor: 'from-amber-300 to-orange-200',
    activeBorder: 'border-amber-400',
    activeText: 'text-amber-700',
  },
]

const PAIN_REMEDIES = {
  head: [
    { icon: '💧', tip: 'Stay well hydrated throughout the day' },
    { icon: '📵', tip: 'Reduce screen time and take regular breaks' },
    { icon: '🌑', tip: 'Rest in a quiet, dark room' },
    { icon: '😮‍💨', tip: 'Try deep breathing or temple massage' },
  ],
  abdomen: [
    { icon: '🌡️', tip: 'Use heat therapy on your lower abdomen' },
    { icon: '☕', tip: 'Drink warm fluids like herbal tea' },
    { icon: '🧘', tip: 'Try light stretching or child\'s pose' },
    { icon: '🚶‍♀️', tip: 'Light walking can ease cramping' },
  ],
  back: [
    { icon: '🪑', tip: 'Maintain good posture while sitting' },
    { icon: '🤸', tip: 'Try gentle stretching or cat-cow poses' },
    { icon: '🔥', tip: 'Apply a warm compress to the affected area' },
    { icon: '🛁', tip: 'A warm bath helps relax back muscles' },
  ],
}

function getRemedies(selectedAreas) {
  const seen = new Set()
  const results = []
  for (const area of selectedAreas) {
    for (const remedy of PAIN_REMEDIES[area] ?? []) {
      if (!seen.has(remedy.tip)) {
        seen.add(remedy.tip)
        results.push(remedy)
      }
    }
  }
  return results
}

export default function PainMapper() {
  const [selected, setSelected] = useState([])

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PAIN_STORAGE_KEY)
      if (raw) setSelected(JSON.parse(raw))
    } catch {
      setSelected([])
    }
  }, [])

  const toggle = (id) => {
    setSelected((prev) => {
      const next = prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
      try { localStorage.setItem(PAIN_STORAGE_KEY, JSON.stringify(next)) } catch {}
      return next
    })
  }

  const remedies = getRemedies(selected)

  return (
    <div>
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-lg font-semibold text-slate-600">Pain Area Tracker</h2>
        {selected.length > 0 && (
          <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-600">
            {selected.length} area{selected.length > 1 ? 's' : ''} selected
          </span>
        )}
      </div>

      {/* Pain Area Selector */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {PAIN_OPTIONS.map(({ id, label, icon, description, color, border, activeColor, activeBorder, activeText }) => {
          const isActive = selected.includes(id)
          return (
            <button
              key={id}
              type="button"
              onClick={() => toggle(id)}
              className={`relative flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all duration-200 text-center group ${
                isActive
                  ? `bg-gradient-to-br ${activeColor} ${activeBorder} shadow-md scale-[1.03]`
                  : `bg-gradient-to-br ${color} ${border} hover:shadow-md hover:scale-[1.02]`
              }`}
            >
              {/* Selected checkmark */}
              {isActive && (
                <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <svg className="w-3 h-3 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
              <span className="text-3xl">{icon}</span>
              <span className={`font-semibold text-sm ${isActive ? activeText : 'text-slate-700'}`}>{label}</span>
              <span className="text-xs text-slate-400 leading-tight">{description}</span>
            </button>
          )
        })}
      </div>

      {/* Remedies */}
      {selected.length > 0 ? (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Remedies for: {selected.map((id) => PAIN_OPTIONS.find((o) => o.id === id)?.label).join(', ')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {remedies.map(({ icon, tip }) => (
              <div
                key={tip}
                className="flex items-center gap-3 bg-white/80 backdrop-blur-sm border border-rose-100 rounded-2xl px-4 py-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <span className="text-xl shrink-0">{icon}</span>
                <p className="text-sm text-slate-600 font-medium leading-snug">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-5 flex items-center gap-4">
          <span className="text-3xl">🩺</span>
          <div>
            <p className="font-semibold text-slate-600 text-sm">No pain areas selected</p>
            <p className="text-xs text-slate-400 mt-0.5">Select one or more areas above to see targeted remedies.</p>
          </div>
        </div>
      )}
    </div>
  )
}
