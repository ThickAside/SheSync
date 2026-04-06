import { useState } from 'react'
import { clearAllData } from '../utils/privacy'

export default function PrivacyCard({ userId }) {
  const [confirming, setConfirming] = useState(false)

  const handleClear = () => {
    if (!confirming) {
      setConfirming(true)
      return
    }
    clearAllData()
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white/70 backdrop-blur-sm p-6 shadow-sm">

      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shadow-sm text-xl">
          🔒
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-700">Your Privacy Matters</h2>
          <p className="text-xs text-slate-400 mt-0.5">SheSync is 100% local and private</p>
        </div>
      </div>

      {/* Privacy Points */}
      <ul className="space-y-2.5 mb-6">
        {[
          { icon: '💾', text: 'Your data is stored locally on your device only' },
          { icon: '🙈', text: 'No personal information is collected or required' },
          { icon: '🚫', text: 'No data is shared with any server or third party' },
          { icon: '👤', text: 'You are identified anonymously — no name or email needed' },
        ].map(({ icon, text }) => (
          <li key={text} className="flex items-start gap-3">
            <span className="text-base shrink-0 mt-0.5">{icon}</span>
            <span className="text-sm text-slate-500 leading-relaxed">{text}</span>
          </li>
        ))}
      </ul>

      {/* User ID display */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Your Anonymous ID</p>
          <p className="text-xs text-slate-500 font-mono break-all">{userId || '—'}</p>
        </div>
        <span className="shrink-0 px-2 py-1 rounded-lg bg-emerald-100 text-emerald-600 text-[11px] font-bold">
          LOCAL
        </span>
      </div>

      {/* Clear Data */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <p className="text-xs text-slate-400 max-w-xs">
          Clearing your data will permanently remove all stored cycle, symptom, and pain area data from this device.
        </p>
        <button
          type="button"
          onClick={handleClear}
          className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
            confirming
              ? 'bg-red-500 text-white shadow-md hover:bg-red-600 scale-105'
              : 'border border-red-200 text-red-400 hover:border-red-400 hover:text-red-500 hover:bg-red-50'
          }`}
        >
          {confirming ? '⚠️ Tap again to confirm' : '🗑️ Clear My Data'}
        </button>
      </div>
    </div>
  )
}
