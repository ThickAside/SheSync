import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { calculateCyclePredictions } from '../utils/cycleCalculations'
import { getRecommendations } from '../utils/symptomRecommendations'
import PainMapper from './PainMapper'
import PrivacyCard from './PrivacyCard'
import { getOrCreateUserId, clearAllData } from '../utils/privacy'

const STORAGE_KEY = 'sheSync_cycleData'

const PHASE_PLANNER = {
  Menstrual: [
    { icon: '🛌', task: 'Focus on rest and recovery' },
    { icon: '📓', task: 'Do light journaling or reflection' },
    { icon: '🍵', task: 'Drink warm tea and stay cozy' },
    { icon: '🙏', task: 'Avoid heavy workload — be kind to yourself' },
    { icon: '🎵', task: 'Listen to calming music or meditate' },
  ],
  Follicular: [
    { icon: '🚀', task: 'Start new projects with fresh energy' },
    { icon: '🗒️', task: 'Plan and organize upcoming tasks' },
    { icon: '📚', task: 'Learn new skills or explore a new topic' },
    { icon: '💪', task: 'Build healthy habits and routines' },
    { icon: '🎨', task: 'Express yourself creatively' },
  ],
  Ovulation: [
    { icon: '📊', task: 'Schedule meetings or presentations' },
    { icon: '🤝', task: 'Collaborate with others on shared goals' },
    { icon: '⚡', task: 'Do social or high-energy tasks' },
    { icon: '🎯', task: 'Tackle your most ambitious goals' },
    { icon: '🌟', task: 'Lead discussions or give feedback' },
  ],
  Luteal: [
    { icon: '🔍', task: 'Focus on deep, concentrated work' },
    { icon: '✅', task: 'Complete and wrap up pending tasks' },
    { icon: '📵', task: 'Avoid distractions and unnecessary meetings' },
    { icon: '🧘', task: 'Gentle movement like walking or stretching' },
    { icon: '📝', task: 'Review progress and set next-cycle intentions' },
  ],
}

const NAV_CARDS = [
  {
    title: 'Symptom Insights',
    description: 'Log your symptoms daily to unlock personalized health insights tailored to your cycle.',
    icon: '💡',
    color: 'from-pink-50 to-rose-50',
    border: 'border-pink-100',
    to: '/insights',
  },
  {
    title: 'Productivity Planner',
    description: 'Align your tasks with your cycle phases — plan high-energy work during your follicular phase.',
    icon: '🗓️',
    color: 'from-violet-50 to-purple-50',
    border: 'border-violet-100',
    to: '/planner',
  },
  {
    title: 'Wellness Tips',
    description: 'Discover nutrition, movement, and mindfulness tips curated for each phase of your cycle.',
    icon: '🌿',
    color: 'from-emerald-50 to-teal-50',
    border: 'border-emerald-100',
    to: '/wellness',
  },
]

function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const symptomLabels = {
  cramps: 'Cramps',
  bloating: 'Bloating',
  headache: 'Headache',
  fatigue: 'Fatigue',
  mood_swings: 'Mood Swings',
  acne: 'Acne',
  breast_tenderness: 'Breast Tenderness',
  back_pain: 'Back Pain',
}

export default function Dashboard() {
  const [cycleData, setCycleData] = useState(null)
  const [predictions, setPredictions] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [userId, setUserId] = useState('')

  useEffect(() => {
    setUserId(getOrCreateUserId())
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        setCycleData(parsed)
        setPredictions(calculateCyclePredictions(parsed))
        setRecommendations(getRecommendations(parsed.symptoms ?? []))
      }
    } catch {
      setCycleData(null)
      setPredictions(null)
      setRecommendations([])
    }
  }, [])

  const stats = [
    {
      label: 'Last Period',
      value: cycleData ? formatDate(cycleData.lastPeriodDate) : '—',
      icon: '📅',
      color: 'from-pink-100 to-pink-50',
      border: 'border-pink-200',
    },
    {
      label: 'Cycle Length',
      value: cycleData ? `${cycleData.cycleLength} days` : '—',
      icon: '📊',
      color: 'from-violet-100 to-violet-50',
      border: 'border-violet-200',
    },
    {
      label: 'Period Duration',
      value: cycleData ? `${cycleData.periodDuration} days` : '—',
      icon: '🩸',
      color: 'from-rose-100 to-pink-50',
      border: 'border-rose-200',
    },
    {
      label: 'Flow',
      value: cycleData?.flow || '—',
      icon: '🌙',
      color: 'from-purple-100 to-violet-50',
      border: 'border-purple-200',
    },
  ]

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-400 via-rose-300 to-violet-400 p-8 text-white shadow-xl">
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-white/10 blur-xl" />
        <div className="relative z-10">
          <p className="text-pink-100 text-sm font-medium mb-1 uppercase tracking-wider">Welcome to</p>
          <h1 className="text-4xl font-bold mb-2">SheSync 🌸</h1>
          <p className="text-pink-100 text-base max-w-md">
            Your personal menstrual health companion. Track, predict, and thrive with data-driven insights.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/input"
              className="inline-block bg-white text-pink-500 font-semibold px-6 py-2.5 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
            >
              {cycleData ? '✏️ Update Cycle' : '+ Log Today\'s Cycle'}
            </Link>
            {cycleData && (
              <button
                type="button"
                onClick={clearAllData}
                className="text-sm text-white/70 hover:text-white border border-white/30 hover:border-white/60 px-4 py-2 rounded-full transition-all duration-200"
              >
                🗑️ Reset Data
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cycle Predictions — only shown when predictions are available */}
      {predictions && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold text-slate-600">Cycle Predictions</h2>
            <span className={`px-3 py-0.5 rounded-full text-xs font-bold ${predictions.phaseBadge}`}>
              {predictions.phaseEmoji} {predictions.phase} Phase
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Cycle Day */}
            <div className={`bg-gradient-to-br ${predictions.phaseColor} border ${predictions.phaseBorder} rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow`}>
              <div className="text-2xl mb-2">📆</div>
              <p className="text-3xl font-bold text-slate-700">Day {predictions.cycleDay}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">Current Cycle Day</p>
            </div>

            {/* Current Phase */}
            <div className={`bg-gradient-to-br ${predictions.phaseColor} border ${predictions.phaseBorder} rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow`}>
              <div className="text-2xl mb-2">{predictions.phaseEmoji}</div>
              <p className={`text-xl font-bold ${predictions.phaseText}`}>{predictions.phase}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">Current Phase</p>
            </div>

            {/* Next Period */}
            <div className="bg-gradient-to-br from-violet-100 to-violet-50 border border-violet-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="text-2xl mb-2">🔮</div>
              <p className="text-base font-bold text-slate-700 leading-tight">{predictions.nextPeriodDate}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Next Period
                {predictions.daysUntilNextPeriod >= 0
                  ? ` · in ${predictions.daysUntilNextPeriod}d`
                  : ' · overdue'}
              </p>
            </div>

            {/* Fertile Window */}
            <div className={`rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow border ${
              predictions.isFertileNow
                ? 'bg-gradient-to-br from-amber-100 to-yellow-50 border-amber-200'
                : 'bg-gradient-to-br from-pink-50 to-rose-50 border-pink-100'
            }`}>
              <div className="text-2xl mb-2">🌸</div>
              <p className="text-sm font-bold text-slate-700 leading-snug">{predictions.fertileWindow}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Fertile Window
                {predictions.isFertileNow && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-200 text-amber-700 text-[10px] font-bold">
                    NOW
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Phase description */}
          <div className={`mt-4 rounded-2xl border ${predictions.phaseBorder} bg-white/60 backdrop-blur-sm p-4 flex items-start gap-3 shadow-sm`}>
            <span className="text-2xl mt-0.5">{predictions.phaseEmoji}</span>
            <div>
              <p className={`text-sm font-semibold ${predictions.phaseText}`}>{predictions.phase} Phase</p>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                {predictions.phase === 'Menstrual' &&
                  'Your period is active. Rest, stay hydrated, and be gentle with yourself.'}
                {predictions.phase === 'Follicular' &&
                  'Energy is rising! Great time for new projects, workouts, and social activities.'}
                {predictions.phase === 'Ovulation' &&
                  'Peak energy and confidence. Ideal for important meetings, creativity, and connection.'}
                {predictions.phase === 'Luteal' &&
                  'Wind-down phase. Focus on lighter tasks, self-care, and prepare for your next cycle.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cycle Overview Stats */}
      <div>
        <h2 className="text-lg font-semibold text-slate-600 mb-4">Your Cycle Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon, color, border }) => (
            <div
              key={label}
              className={`bg-gradient-to-br ${color} border ${border} rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow`}
            >
              <div className="text-2xl mb-2">{icon}</div>
              <p className="text-lg font-bold text-slate-700 leading-tight">{value}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Symptoms */}
      {cycleData && cycleData.symptoms?.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-600 mb-4">Logged Symptoms</h2>
          <div className="bg-white/70 backdrop-blur-sm border border-pink-100 rounded-2xl p-5 shadow-sm flex flex-wrap gap-2">
            {cycleData.symptoms.map((s) => (
              <span
                key={s}
                className="px-3 py-1.5 rounded-full bg-gradient-to-r from-pink-100 to-rose-100 border border-pink-200 text-pink-600 text-xs font-semibold"
              >
                {symptomLabels[s] || s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Personalized Recommendations */}
      {cycleData && (
        <div>
          <h2 className="text-lg font-semibold text-slate-600 mb-4">Personalized Recommendations</h2>
          {recommendations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recommendations.map(({ icon, tip }) => (
                <div
                  key={tip}
                  className="flex items-start gap-3 bg-white/80 backdrop-blur-sm border border-pink-100 rounded-2xl p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <span className="text-2xl shrink-0 mt-0.5">{icon}</span>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">{tip}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 p-6 flex items-center gap-4">
              <span className="text-3xl">💊</span>
              <div>
                <p className="font-semibold text-slate-600 text-sm">No symptoms logged yet</p>
                <p className="text-xs text-slate-400 mt-0.5">Log your symptoms to unlock personalized health tips.</p>
              </div>
              <Link
                to="/input"
                className="ml-auto shrink-0 text-xs font-semibold text-violet-500 hover:text-violet-700 transition-colors"
              >
                Log now →
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Cycle-Synced Planner */}
      {predictions && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold text-slate-600">Cycle-Synced Planner</h2>
            <span className={`px-3 py-0.5 rounded-full text-xs font-bold ${predictions.phaseBadge}`}>
              {predictions.phaseEmoji} {predictions.phase}
            </span>
          </div>

          <div className={`bg-gradient-to-br ${predictions.phaseColor} border ${predictions.phaseBorder} rounded-3xl p-6 shadow-sm`}>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
              Suggested for your {predictions.phase} phase
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(PHASE_PLANNER[predictions.phase] ?? []).map(({ icon, task }) => (
                <div
                  key={task}
                  className="flex items-center gap-3 bg-white/70 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <span className="text-xl shrink-0">{icon}</span>
                  <p className="text-sm text-slate-600 font-medium leading-snug">{task}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mood & Notes */}
      {cycleData && (cycleData.mood || cycleData.notes) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cycleData.mood && (
            <div className="bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Mood</p>
              <p className="text-slate-700 font-semibold capitalize text-lg">{cycleData.mood}</p>
            </div>
          )}
          {cycleData.notes && (
            <div className="bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-100 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Notes</p>
              <p className="text-slate-600 text-sm leading-relaxed">{cycleData.notes}</p>
            </div>
          )}
        </div>
      )}

      {/* Pain Area Tracker */}
      <div className="bg-white/70 backdrop-blur-sm border border-slate-100 rounded-3xl p-6 shadow-sm">
        <PainMapper />
      </div>

      {/* Empty State */}
      {!cycleData && (
        <div className="rounded-2xl border-2 border-dashed border-pink-200 bg-pink-50/50 p-10 flex flex-col items-center text-center gap-4">
          <div className="text-5xl">🌸</div>
          <div>
            <h3 className="font-semibold text-slate-700 text-lg">No cycle data yet</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">
              Start tracking your cycle to unlock predictions, insights, and personalized health tips.
            </p>
          </div>
          <Link
            to="/input"
            className="bg-gradient-to-r from-pink-400 to-violet-400 text-white font-semibold px-7 py-3 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
          >
            Start tracking your cycle →
          </Link>
        </div>
      )}

      {/* Recommendations */}
      <div>
        <h2 className="text-lg font-semibold text-slate-600 mb-4">Recommendations &amp; Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {NAV_CARDS.map(({ title, description, icon, color, border, to }) => (
            <Link
              key={title}
              to={to}
              className={`block bg-gradient-to-br ${color} border ${border} rounded-2xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] transition-all duration-200 cursor-pointer group`}
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-200">{icon}</div>
              <h3 className="font-semibold text-slate-700 mb-1">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
              <span className="inline-block mt-3 text-xs font-semibold text-slate-400 group-hover:text-pink-500 transition-colors duration-200">
                Explore →
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="rounded-2xl border border-pink-100 bg-white/70 backdrop-blur-sm p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div>
          <h3 className="font-semibold text-slate-700 text-base">
            {cycleData ? 'Keep your data up to date!' : 'Ready to start tracking?'}
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            {cycleData
              ? 'Update your cycle entry to keep predictions accurate.'
              : 'Fill in your cycle details to unlock predictions and insights.'}
          </p>
        </div>
        <Link
          to="/input"
          className="shrink-0 bg-gradient-to-r from-pink-400 to-violet-400 text-white font-semibold px-7 py-3 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
        >
          {cycleData ? 'Update Entry →' : 'Get Started →'}
        </Link>
      </div>

      {/* Privacy Card */}
      <PrivacyCard userId={userId} />

    </div>
  )
}
