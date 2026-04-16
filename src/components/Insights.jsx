import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'

// ─── Constants ────────────────────────────────────────────────────────────────

const MOOD_SCORE = { happy: 5, calm: 4, neutral: 3, anxious: 2, sad: 1 }
const MOOD_LABEL = { 5: 'Happy', 4: 'Calm', 3: 'Neutral', 2: 'Anxious', 1: 'Sad' }

const SYMPTOM_LABELS = {
  cramps: 'Cramps', bloating: 'Bloating', headache: 'Headache',
  fatigue: 'Fatigue', mood_swings: 'Mood Swings', acne: 'Acne',
  breast_tenderness: 'Breast Tenderness', back_pain: 'Back Pain',
}

const BAR_COLORS = [
  '#f472b6', '#a78bfa', '#fb923c', '#34d399',
  '#60a5fa', '#f87171', '#fbbf24', '#818cf8',
]

// Mood variation patterns for simulation (±1 bounded 1–5)
const MOOD_VARIATIONS = [0, -1, 1, 0, -1, 0, 1]
// Symptom simulation drops one randomly per entry
const SYMPTOM_DROPS = [[], [0], [1], [], [0, 1], [], [1]]

// ─── Data helpers ─────────────────────────────────────────────────────────────

function loadStoredEntry() {
  try {
    const raw = localStorage.getItem('sheSync_cycleData')
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)) }

/**
 * Given one real entry, produce 7 simulated history entries.
 * Each entry has: { label, mood, symptoms }
 */
function buildHistory(entry) {
  const baseMood = MOOD_SCORE[entry.mood] ?? 3
  const baseSymptoms = entry.symptoms ?? []

  return MOOD_VARIATIONS.map((delta, i) => ({
    label: `Entry ${i + 1}`,
    mood: clamp(baseMood + delta, 1, 5),
    symptoms: baseSymptoms.filter((_, si) => !SYMPTOM_DROPS[i].includes(si % 2)),
  }))
}

/** Count symptom frequencies across all history entries */
function countSymptoms(history) {
  const counts = {}
  for (const entry of history) {
    for (const s of entry.symptoms) {
      counts[s] = (counts[s] ?? 0) + 1
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({ name: SYMPTOM_LABELS[key] ?? key, count }))
}

/** Generate 2–3 plain-English insight sentences */
function generateInsights(history, symFreq) {
  const insights = []

  // Mood trend
  const scores = history.map(e => e.mood)
  const avg = scores.reduce((s, v) => s + v, 0) / scores.length
  const label = avg >= 4 ? 'positive' : avg >= 3 ? 'mixed' : 'lower'
  insights.push(`Your mood has been trending ${label} across recent entries (avg: ${avg.toFixed(1)}/5).`)

  // Most common symptoms
  if (symFreq.length >= 2) {
    const top = symFreq.slice(0, 2).map(s => s.name.toLowerCase())
    insights.push(`You frequently experience ${top[0]} and ${top[1]} — consider tracking triggers.`)
  } else if (symFreq.length === 1) {
    insights.push(`Your most reported symptom is ${symFreq[0].name.toLowerCase()}.`)
  }

  // Dip detection
  const minScore = Math.min(...scores)
  const minIdx = scores.indexOf(minScore)
  if (minScore <= 2) {
    insights.push(`Your mood dipped lowest around Entry ${minIdx + 1} — this may align with a specific cycle phase.`)
  }

  return insights
}

/**
 * Detect recurring patterns from mood + symptom history.
 * Returns array of { icon, title, detail, priority, confidence, basis } objects.
 */
function detectPatterns(history, symFreq, entry) {
  const patterns = []
  const scores = history.map(e => e.mood)

  // Mood dip detection
  const lowMoodCount = scores.filter(s => s <= 2).length
  if (lowMoodCount >= 2) {
    patterns.push({
      icon: '📉', title: 'Mood dips detected',
      detail: `Low mood appeared ${lowMoodCount} times across recent entries. This may align with hormonal shifts.`,
      priority: 'high', confidence: 'high',
      basis: 'Based on your mood history across recent entries',
    })
  }

  // Stable high mood
  const highMoodCount = scores.filter(s => s >= 4).length
  if (highMoodCount >= 5 && lowMoodCount === 0) {
    patterns.push({
      icon: '🌟', title: 'Consistently positive mood',
      detail: 'Your mood has been high across most entries — great sign of emotional balance.',
      priority: 'low', confidence: 'high',
      basis: 'Based on your mood history across recent entries',
    })
  }

  // Mood fluctuation (high variance)
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length
  const variance = scores.reduce((a, b) => a + (b - avg) ** 2, 0) / scores.length
  if (variance > 1.5) {
    patterns.push({
      icon: '〰️', title: 'Mood fluctuation pattern',
      detail: 'Your mood varies significantly between entries — hormonal changes may be a key factor.',
      priority: 'medium', confidence: 'emerging',
      basis: 'Derived from mood score variance across entries',
    })
  }

  // Recurring symptom
  if (symFreq.length > 0 && symFreq[0].count >= 4) {
    patterns.push({
      icon: '🔁', title: `Recurring symptom: ${symFreq[0].name}`,
      detail: `${symFreq[0].name} appeared in ${symFreq[0].count} of 7 simulated entries. Worth tracking timing relative to your cycle.`,
      priority: 'high', confidence: 'high',
      basis: 'Derived from symptom frequency and phase trends',
    })
  }

  // Multiple symptoms co-occurring
  if (symFreq.length >= 3) {
    patterns.push({
      icon: '🔗', title: 'Multiple symptom cluster',
      detail: `You're experiencing ${symFreq.length} distinct symptoms. Clusters often peak mid-luteal phase.`,
      priority: 'medium', confidence: 'emerging',
      basis: 'Based on your recent cycle patterns',
    })
  }

  // Fatigue + mood swing combo
  const symKeys = (entry.symptoms ?? []).map(s => s.toLowerCase())
  if (symKeys.includes('fatigue') && (symKeys.includes('mood_swings') || symKeys.includes('anxious'))) {
    patterns.push({
      icon: '⚡', title: 'Energy-mood link detected',
      detail: 'Fatigue and mood changes often occur together — sleep quality may be a key lever.',
      priority: 'medium', confidence: 'emerging',
      basis: 'Based on your recent cycle patterns',
    })
  }

  return patterns.slice(0, 4)
}

/**
 * Generate phase-aware forward-looking predictions.
 * Each item: { icon, text, timeFrame, priority, confidence, basis }
 */
function generatePredictions(entry, symFreq) {
  const preds = []
  const hasFatigue = (entry.symptoms ?? []).includes('fatigue')
  const hasCramps = (entry.symptoms ?? []).includes('cramps')
  const mood = entry.mood ?? 'neutral'

  let phase = null
  let daysIntoCycle = 0
  try {
    const last = new Date(entry.lastPeriodDate + 'T00:00:00')
    daysIntoCycle = Math.floor((Date.now() - last.getTime()) / 86400000) + 1
    const cl = Number(entry.cycleLength) || 28
    if (daysIntoCycle >= 1 && daysIntoCycle <= 5) phase = 'menstrual'
    else if (daysIntoCycle <= 13) phase = 'follicular'
    else if (daysIntoCycle <= 16) phase = 'ovulation'
    else phase = 'luteal'
  } catch { /* no-op */ }

  // Days remaining in phase (approximate)
  const daysInPhase =
    phase === 'menstrual' ? Math.max(0, 5 - daysIntoCycle) :
    phase === 'follicular' ? Math.max(0, 13 - daysIntoCycle) :
    phase === 'ovulation' ? Math.max(0, 16 - daysIntoCycle) :
    phase === 'luteal' ? Math.max(0, (Number(entry.cycleLength) || 28) - daysIntoCycle) : 0

  const soonFrame = daysInPhase <= 1 ? 'today' : daysInPhase <= 3 ? 'in 1–2 days' : 'this week'

  if (phase === 'luteal') {
    preds.push({
      icon: '🌅',
      text: `You may experience lower energy and mood shifts — expect this ${soonFrame} as your period approaches.`,
      timeFrame: soonFrame, priority: 'high', confidence: 'high',
      basis: 'Based on your current luteal phase position',
    })
    preds.push({
      icon: '🧘',
      text: `PMS symptoms like bloating or emotional sensitivity are common ${soonFrame}.`,
      timeFrame: soonFrame, priority: 'medium', confidence: 'high',
      basis: 'Derived from symptom frequency and phase trends',
    })
  } else if (phase === 'follicular') {
    preds.push({
      icon: '⚡',
      text: `Rising estrogen means increasing energy and mental clarity — especially ${soonFrame}.`,
      timeFrame: soonFrame, priority: 'low', confidence: 'high',
      basis: 'Based on your current follicular phase position',
    })
    preds.push({
      icon: '💡',
      text: 'Great time to start new projects — your focus and drive are naturally higher this week.',
      timeFrame: 'this week', priority: 'low', confidence: 'emerging',
      basis: 'Based on your recent cycle patterns',
    })
  } else if (phase === 'ovulation') {
    preds.push({
      icon: '🌟',
      text: `Peak energy and confidence expected ${soonFrame} — ideal for social and high-stakes activities.`,
      timeFrame: soonFrame, priority: 'low', confidence: 'high',
      basis: 'Based on your current ovulation phase position',
    })
    preds.push({
      icon: '🤝',
      text: 'Communication and collaboration feel easier during ovulation — schedule those key conversations today.',
      timeFrame: 'today', priority: 'low', confidence: 'emerging',
      basis: 'Based on your recent cycle patterns',
    })
  } else if (phase === 'menstrual') {
    preds.push({
      icon: '🛌',
      text: 'Energy is lower today — your body is doing important renewal work right now.',
      timeFrame: 'today', priority: 'high', confidence: 'high',
      basis: 'Based on your current menstrual phase position',
    })
    preds.push({
      icon: '🍵',
      text: 'Warm compresses and herbal teas can ease discomfort over the next 1–2 days.',
      timeFrame: 'in 1–2 days', priority: 'medium', confidence: 'high',
      basis: 'Derived from symptom frequency and phase trends',
    })
  }

  if (hasFatigue) {
    preds.push({
      icon: '😴',
      text: 'Fatigue may persist through this week — prioritise sleep and avoid overcommitting.',
      timeFrame: 'this week', priority: 'medium', confidence: 'high',
      basis: 'Based on your logged fatigue symptom',
    })
  }
  if (hasCramps && phase !== 'menstrual') {
    preds.push({
      icon: '🌡️',
      text: 'Cramp patterns suggest discomfort may increase in the next 2–3 days near your next period.',
      timeFrame: 'in 2–3 days', priority: 'medium', confidence: 'emerging',
      basis: 'Derived from symptom frequency and phase trends',
    })
  }
  if (['anxious', 'sad'].includes(mood)) {
    preds.push({
      icon: '💖',
      text: 'Emotional sensitivity may continue today — schedule lighter social obligations.',
      timeFrame: 'today', priority: 'medium', confidence: 'emerging',
      basis: 'Based on your recent cycle patterns',
    })
  }

  if (preds.length === 0) {
    preds.push({
      icon: '📅',
      text: 'Track more cycles to receive time-specific predictions tailored to your rhythm.',
      timeFrame: 'upcoming phase', priority: 'low', confidence: 'emerging',
      basis: 'Based on your recent cycle patterns',
    })
  }

  return preds.slice(0, 4)
}

/**
 * Map patterns + predictions to concrete suggested actions.
 */
function generateActions(entry, symFreq, phase) {
  const actions = []
  const symptoms = entry.symptoms ?? []

  // Phase-based base actions
  if (phase === 'luteal') {
    actions.push({ icon: '✅', text: 'Plan lighter tasks and avoid scheduling important deadlines.' })
    actions.push({ icon: '🥦', text: 'Increase magnesium and B6 intake (dark chocolate, leafy greens, nuts).' })
  } else if (phase === 'follicular') {
    actions.push({ icon: '🚀', text: 'Schedule your most ambitious goals and creative work now.' })
    actions.push({ icon: '🏃', text: 'Great phase for higher-intensity exercise — your body recovers faster.' })
  } else if (phase === 'ovulation') {
    actions.push({ icon: '📣', text: 'Schedule presentations, important meetings, or social events today.' })
    actions.push({ icon: '🎯', text: 'Tackle your most ambitious goals — energy and confidence peak now.' })
  } else if (phase === 'menstrual') {
    actions.push({ icon: '🛁', text: 'Prioritise rest, warmth, and gentle movement like stretching.' })
    actions.push({ icon: '📓', text: 'Use this time for journaling, reflection, and restorative activities.' })
  }

  // Symptom-specific actions
  if (symptoms.includes('fatigue')) {
    actions.push({ icon: '💧', text: 'Focus on hydration and iron-rich foods to combat fatigue.' })
  }
  if (symptoms.includes('cramps')) {
    actions.push({ icon: '🌡️', text: "Apply heat therapy and try gentle yoga or child's pose for cramp relief." })
  }
  if (symptoms.includes('bloating')) {
    actions.push({ icon: '🥗', text: 'Reduce salt and processed foods; drink warm herbal tea after meals.' })
  }
  if (symptoms.includes('headache')) {
    actions.push({ icon: '💆', text: 'Stay hydrated and reduce screen time — take short breaks every 30 min.' })
  }
  if (symptoms.includes('mood_swings')) {
    actions.push({ icon: '🧘', text: 'Mindfulness or a short walk can help regulate mood swings.' })
  }

  // Top recurring symptom
  if (symFreq.length > 0) {
    const top = symFreq[0].name.toLowerCase()
    if (!['fatigue','cramps','bloating','headache','mood swings'].some(s => top.includes(s))) {
      actions.push({ icon: '📌', text: `Log ${top} daily to identify which cycle phase triggers it most.` })
    }
  }

  // Fallback
  if (actions.length === 0) {
    actions.push({ icon: '📋', text: 'Log your next cycle entry to receive personalised action recommendations.' })
  }

  return actions.slice(0, 4)
}

/**
 * Pick the single most important insight to surface as the ✨ Key Insight.
 * Priority: high-priority patterns first, then high-priority predictions.
 */
function generateTopInsight(patterns, predictions, entry) {
  // Prefer high-priority patterns
  const highPattern = patterns.find(p => p.priority === 'high')
  if (highPattern) {
    return {
      icon: highPattern.icon,
      headline: highPattern.title,
      detail: highPattern.detail,
      timeFrame: null,
      basis: highPattern.basis,
      confidence: highPattern.confidence,
    }
  }
  // Then high-priority predictions
  const highPred = predictions.find(p => p.priority === 'high')
  if (highPred) {
    return {
      icon: highPred.icon,
      headline: highPred.text,
      detail: null,
      timeFrame: highPred.timeFrame,
      basis: highPred.basis,
      confidence: highPred.confidence,
    }
  }
  // Fallback: first medium prediction
  const med = predictions.find(p => p.priority === 'medium') ?? predictions[0]
  if (med) {
    return {
      icon: med.icon,
      headline: med.text,
      detail: null,
      timeFrame: med.timeFrame,
      basis: med.basis,
      confidence: med.confidence,
    }
  }
  return null
}

// ─── Custom tooltip components ─────────────────────────────────────────────────

function MoodTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const score = payload[0].value
  return (
    <div className="bg-white border border-pink-100 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-slate-600">{label}</p>
      <p className="text-pink-500 font-bold mt-0.5">{MOOD_LABEL[score] ?? score} ({score}/5)</p>
    </div>
  )
}

function BarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-violet-100 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-slate-600">{label}</p>
      <p className="text-violet-500 font-bold mt-0.5">{payload[0].value} log{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function Insights() {
  const { history, symFreq, insights, patterns, predictions, actions, topInsight, hasData } = useMemo(() => {
    const entry = loadStoredEntry()
    if (!entry) return { history: [], symFreq: [], insights: [], patterns: [], predictions: [], actions: [], hasData: false }

    const history = buildHistory(entry)
    const symFreq = countSymptoms(history)
    const insights = generateInsights(history, symFreq)
    const patterns = detectPatterns(history, symFreq, entry)

    // Derive phase string for predictions + actions
    let phase = null
    try {
      const last = new Date(entry.lastPeriodDate + 'T00:00:00')
      const cycleDay = Math.floor((Date.now() - last.getTime()) / 86400000) + 1
      const cl = Number(entry.cycleLength) || 28
      if (cycleDay >= 1 && cycleDay <= 5) phase = 'menstrual'
      else if (cycleDay <= 13) phase = 'follicular'
      else if (cycleDay <= 16) phase = 'ovulation'
      else phase = 'luteal'
    } catch { /* no-op */ }

    const predictions = generatePredictions(entry, symFreq)
    const actions = generateActions(entry, symFreq, phase)
    const topInsight = generateTopInsight(patterns, predictions, entry)
    return { history, symFreq, insights, patterns, predictions, actions, topInsight, hasData: true }
  }, [])

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 space-y-8">

      {/* Breadcrumb */}
      <div>
        <Link to="/" className="text-slate-400 hover:text-pink-500 transition-colors text-sm font-medium">
          ← Dashboard
        </Link>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-400 via-rose-300 to-pink-500 p-8 text-white shadow-xl">
        <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative z-10">
          <div className="text-4xl mb-3">💡</div>
          <h1 className="text-3xl font-bold mb-1">Symptom Insights</h1>
          <p className="text-pink-100 text-sm max-w-md">
            {hasData
              ? 'Charts and summaries based on your logged cycle data.'
              : 'Log your first cycle entry to unlock personalized insights.'}
          </p>
        </div>
      </div>

      {/* No-data state */}
      {!hasData && (
        <div className="rounded-2xl border-2 border-dashed border-pink-200 bg-pink-50/50 p-10 flex flex-col items-center text-center gap-4">
          <div className="text-5xl">🌸</div>
          <div>
            <h3 className="font-semibold text-slate-700 text-lg">No data yet</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">
              Start logging your cycle to see mood trends, symptom patterns, and personalized insights here.
            </p>
          </div>
          <Link
            to="/input"
            className="bg-gradient-to-r from-pink-400 to-violet-400 text-white font-semibold px-7 py-3 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
          >
            Log Your First Cycle →
          </Link>
        </div>
      )}

      {hasData && (
        <>
          {/* ── ✨ Key Insight ──────────────────────────────────────── */}
          {topInsight && (
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-50 via-pink-50 to-violet-50 border-2 border-pink-200 p-6 shadow-md">
              {/* Decorative glow */}
              <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full bg-pink-300/20 blur-2xl" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">✨</span>
                  <h2 className="text-sm font-bold text-pink-600 uppercase tracking-widest">Key Insight for You</h2>
                  <span className="ml-auto px-2.5 py-0.5 rounded-full text-[11px] font-bold
                    bg-pink-100 text-pink-600 border border-pink-200">
                    {topInsight.confidence === 'high' ? '🟢 High confidence' : '🟡 Emerging trend'}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-3xl shrink-0">{topInsight.icon}</span>
                  <div>
                    <p className="text-base font-semibold text-slate-800 leading-snug">{topInsight.headline}</p>
                    {topInsight.detail && <p className="text-sm text-slate-500 mt-1 leading-relaxed">{topInsight.detail}</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {topInsight.timeFrame && (
                        <span className="px-2 py-0.5 rounded-full bg-violet-100 text-violet-600 text-[11px] font-semibold">
                          🕐 {topInsight.timeFrame}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400 italic">{topInsight.basis}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Mood Trend Chart ─────────────────────────────────────── */}
          <div className="bg-white/80 backdrop-blur-sm border border-pink-100 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">😊</span>
              <h2 className="text-base font-semibold text-slate-700">Mood Trend</h2>
            </div>
            <p className="text-xs text-slate-400 mb-5 ml-7">
              Mood scores across recent entries (1 = Sad · 5 = Happy)
            </p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={history} margin={{ top: 4, right: 16, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tickFormatter={v => MOOD_LABEL[v] ?? v}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                />
                <Tooltip content={<MoodTooltip />} />
                <Line
                  type="monotone"
                  dataKey="mood"
                  stroke="#f472b6"
                  strokeWidth={2.5}
                  dot={{ fill: '#f472b6', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#ec4899' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* ── Symptom Frequency Chart ───────────────────────────────── */}
          {symFreq.length > 0 ? (
            <div className="bg-white/80 backdrop-blur-sm border border-violet-100 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">📊</span>
                <h2 className="text-base font-semibold text-slate-700">Symptom Frequency</h2>
              </div>
              <p className="text-xs text-slate-400 mb-5 ml-7">
                How often each symptom appeared across logged entries
              </p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={symFreq} margin={{ top: 4, right: 16, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ede9fe" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    width={24}
                  />
                  <Tooltip content={<BarTooltip />} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {symFreq.map((_, i) => (
                      <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="bg-white/80 border border-violet-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
              <span className="text-3xl">🧩</span>
              <div>
                <p className="font-semibold text-slate-600 text-sm">No symptoms logged</p>
                <p className="text-xs text-slate-400 mt-0.5">Log symptoms when entering your cycle data to see frequency charts.</p>
              </div>
            </div>
          )}

          {/* ── Insights Summary ──────────────────────────────────────── */}
          <div className="bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">🔮</span>
              <h2 className="text-base font-semibold text-slate-700">Your Insights Summary</h2>
            </div>
            <ul className="space-y-3">
              {insights.map((text, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-violet-200 text-violet-700 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-slate-400 mt-4 border-t border-violet-100 pt-3">
              ⚠️ Insights are based on simulated trend data derived from your single logged entry. Log more cycles for accurate patterns.
            </p>
          </div>

          {/* ── Symptom Tags ─────────────────────────────────────────── */}
          {symFreq.length > 0 && (
            <div className="bg-white/80 border border-pink-100 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">🏷️</span>
                <h2 className="text-base font-semibold text-slate-700">Most Reported Symptoms</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {symFreq.map(({ name, count }, i) => (
                  <span
                    key={name}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold border"
                    style={{
                      backgroundColor: BAR_COLORS[i % BAR_COLORS.length] + '22',
                      borderColor: BAR_COLORS[i % BAR_COLORS.length] + '55',
                      color: BAR_COLORS[i % BAR_COLORS.length],
                    }}
                  >
                    {name} · {count}×
                  </span>
                ))}
              </div>
            </div>
          )}
          {/* ── Patterns Detected ──────────────────────────────────── */}
          {patterns.length > 0 && (
            <div className="bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-100 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">🧠</span>
                <h2 className="text-base font-semibold text-slate-700">Patterns Detected</h2>
                <span className="ml-auto px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 text-[11px] font-bold">
                  {patterns.length} found
                </span>
              </div>
              <div className="space-y-3">
                {patterns.map(({ icon, title, detail, priority, confidence, basis }, i) => (
                  <div key={i} className="flex items-start gap-3 bg-white/70 rounded-2xl p-4 shadow-sm">
                    <span className="text-xl shrink-0 mt-0.5">{icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center flex-wrap gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-slate-700">{title}</p>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          priority === 'high' ? 'bg-rose-100 text-rose-600' :
                          priority === 'medium' ? 'bg-amber-100 text-amber-600' :
                          'bg-emerald-100 text-emerald-600'
                        }`}>
                          {priority === 'high' ? '⚠️ High' : priority === 'medium' ? '🔸 Medium' : '🌿 Low'}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] ml-auto">
                          {confidence === 'high' ? '🟢 Recurring pattern' : '🟡 Emerging trend'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">{detail}</p>
                      <p className="text-[11px] text-slate-400 mt-1 italic">{basis}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Upcoming Predictions ───────────────────────────────── */}
          <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-100 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">🔮</span>
              <h2 className="text-base font-semibold text-slate-700">Upcoming Predictions</h2>
            </div>
            <ul className="space-y-3">
              {predictions.map(({ icon, text, timeFrame, priority, confidence, basis }, i) => (
                <li key={i} className="flex items-start gap-3 bg-white/60 rounded-2xl p-3">
                  <span className="w-8 h-8 rounded-xl bg-violet-100 flex items-center justify-center text-base shrink-0">{icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 font-medium leading-snug">{text}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {timeFrame && (
                        <span className="px-2 py-0.5 rounded-full bg-violet-100 text-violet-600 text-[10px] font-semibold">
                          🕐 {timeFrame}
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        priority === 'high' ? 'bg-rose-100 text-rose-600' :
                        priority === 'medium' ? 'bg-amber-100 text-amber-600' :
                        'bg-emerald-100 text-emerald-600'
                      }`}>
                        {priority === 'high' ? '⚠️ High' : priority === 'medium' ? '🔸 Medium' : '🌿 Low'}
                      </span>
                      <span className="text-[10px] text-slate-400 italic ml-auto">
                        {confidence === 'high' ? '🟢 High confidence' : '🟡 Based on recent entries'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 italic">{basis}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Suggested Actions ──────────────────────────────────── */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">🎯</span>
              <h2 className="text-base font-semibold text-slate-700">Suggested Actions</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {actions.map(({ icon, text }, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-white/70 rounded-2xl px-4 py-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <span className="text-xl shrink-0">{icon}</span>
                  <p className="text-sm text-slate-600 font-medium leading-snug">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* CTA */}
      <Link
        to="/input"
        className="inline-block bg-gradient-to-r from-pink-400 to-rose-400 text-white font-semibold px-6 py-3 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
      >
        + Update Cycle Data
      </Link>
    </div>
  )
}
