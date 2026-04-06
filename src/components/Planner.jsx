import { Link } from 'react-router-dom'

const highlights = [
  { icon: '🌕', label: 'Phase Mapping', desc: 'Identify your Menstrual, Follicular, Ovulatory & Luteal phases automatically.' },
  { icon: '✅', label: 'Task Scheduler', desc: 'Plan demanding work during high-energy phases, rest during low-energy days.' },
  { icon: '📅', label: 'Weekly View', desc: 'See a color-coded calendar aligned with your predicted cycle.' },
]

export default function Planner() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">

      {/* Back Breadcrumb */}
      <div className="flex items-center gap-3 mb-2">
        <Link to="/" className="text-slate-400 hover:text-violet-500 transition-colors text-sm font-medium">
          ← Dashboard
        </Link>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-400 via-purple-400 to-indigo-400 p-8 text-white shadow-xl">
        <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative z-10">
          <div className="text-4xl mb-3">🗓️</div>
          <h1 className="text-3xl font-bold mb-1">Productivity Planner</h1>
          <p className="text-violet-100 text-sm max-w-md">
            Work smarter by aligning your schedule with your natural energy rhythms throughout the month.
          </p>
        </div>
      </div>

      {/* Feature Preview Cards */}
      <div>
        <h2 className="text-base font-semibold text-slate-600 mb-4">What's Coming</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {highlights.map(({ icon, label, desc }) => (
            <div
              key={label}
              className="bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 rounded-2xl p-5 shadow-sm"
            >
              <div className="text-2xl mb-2">{icon}</div>
              <h3 className="font-semibold text-slate-700 text-sm mb-1">{label}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Placeholder Notice */}
      <div className="rounded-2xl border border-violet-100 bg-white/70 backdrop-blur-sm p-6 flex items-center gap-4 shadow-sm">
        <div className="text-3xl">🚧</div>
        <div>
          <h3 className="font-semibold text-slate-700">Feature coming next</h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Productivity Planner is under development. Log your cycle data now to power future planning.
          </p>
        </div>
      </div>

      <Link
        to="/input"
        className="inline-block bg-gradient-to-r from-violet-400 to-purple-500 text-white font-semibold px-6 py-3 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
      >
        + Log Cycle Data
      </Link>
    </div>
  )
}
