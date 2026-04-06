import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const STORAGE_KEY = 'sheSync_cycleData'

const symptomOptions = [
  { id: 'cramps', label: 'Cramps', icon: '😣' },
  { id: 'bloating', label: 'Bloating', icon: '🤰' },
  { id: 'headache', label: 'Headache', icon: '🤕' },
  { id: 'fatigue', label: 'Fatigue', icon: '😴' },
  { id: 'mood_swings', label: 'Mood Swings', icon: '🌊' },
  { id: 'acne', label: 'Acne', icon: '😖' },
  { id: 'breast_tenderness', label: 'Breast Tenderness', icon: '💢' },
  { id: 'back_pain', label: 'Back Pain', icon: '🔙' },
]

const moodOptions = [
  { id: 'happy', label: 'Happy', icon: '😊' },
  { id: 'anxious', label: 'Anxious', icon: '😰' },
  { id: 'irritable', label: 'Irritable', icon: '😤' },
  { id: 'sad', label: 'Sad', icon: '😢' },
  { id: 'calm', label: 'Calm', icon: '😌' },
  { id: 'energetic', label: 'Energetic', icon: '⚡' },
]

const flowOptions = ['None', 'Spotting', 'Light', 'Medium', 'Heavy']

export default function CycleForm() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    lastPeriodDate: new Date().toISOString().split('T')[0],
    cycleLength: 28,
    periodDuration: 5,
    flow: '',
    symptoms: [],
    mood: '',
    notes: '',
  })

  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null) // { type: 'success'|'error', msg: string }

  const showToast = (type, msg) => {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 3000)
  }

  const toggleSymptom = (id) => {
    setForm((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(id)
        ? prev.symptoms.filter((s) => s !== id)
        : [...prev.symptoms, id],
    }))
  }

  const validate = () => {
    const newErrors = {}
    if (!form.lastPeriodDate) newErrors.lastPeriodDate = 'Last period date is required.'
    if (!form.cycleLength || form.cycleLength < 21 || form.cycleLength > 45)
      newErrors.cycleLength = 'Enter a valid cycle length (21–45 days).'
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      showToast('error', 'Please fix the errors before saving.')
      return
    }
    setErrors({})
    setSaving(true)

    const dataToSave = {
      lastPeriodDate: form.lastPeriodDate,
      cycleLength: Number(form.cycleLength),
      periodDuration: Number(form.periodDuration),
      flow: form.flow,
      symptoms: form.symptoms,
      mood: form.mood,
      notes: form.notes,
      savedAt: new Date().toISOString(),
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave))
      showToast('success', 'Cycle data saved! ✨')
      setTimeout(() => navigate('/'), 1200)
    } catch {
      showToast('error', 'Failed to save data. Please try again.')
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-lg text-sm font-semibold transition-all duration-300 ${
            toast.type === 'success'
              ? 'bg-gradient-to-r from-pink-400 to-violet-400 text-white'
              : 'bg-red-100 text-red-600 border border-red-200'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-700">Log Your Cycle 🌸</h1>
        <p className="text-slate-500 mt-1 text-sm">Track your symptoms, mood, and flow for smarter predictions.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>

        {/* Last Period Date */}
        <div className="bg-white/80 backdrop-blur-sm border border-pink-100 rounded-2xl p-5 shadow-sm">
          <label className="block text-sm font-semibold text-slate-600 mb-2">
            📅 First Day of Last Period <span className="text-pink-400">*</span>
          </label>
          <input
            type="date"
            value={form.lastPeriodDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => {
              setForm({ ...form, lastPeriodDate: e.target.value })
              setErrors((prev) => ({ ...prev, lastPeriodDate: undefined }))
            }}
            className={`w-full border rounded-xl px-4 py-2.5 text-slate-600 focus:outline-none focus:ring-2 bg-pink-50/50 transition ${
              errors.lastPeriodDate
                ? 'border-red-300 focus:ring-red-200'
                : 'border-pink-200 focus:ring-pink-300'
            }`}
          />
          {errors.lastPeriodDate && (
            <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.lastPeriodDate}</p>
          )}
        </div>

        {/* Cycle Length & Period Duration */}
        <div className="bg-white/80 backdrop-blur-sm border border-violet-100 rounded-2xl p-5 shadow-sm">
          <label className="block text-sm font-semibold text-slate-600 mb-3">📊 Cycle Info</label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">
                Cycle Length (days) <span className="text-pink-400">*</span>
              </label>
              <input
                type="number"
                min="21"
                max="45"
                value={form.cycleLength}
                onChange={(e) => {
                  setForm({ ...form, cycleLength: e.target.value })
                  setErrors((prev) => ({ ...prev, cycleLength: undefined }))
                }}
                className={`w-full border rounded-xl px-4 py-2.5 text-slate-600 focus:outline-none focus:ring-2 bg-violet-50/50 transition ${
                  errors.cycleLength
                    ? 'border-red-300 focus:ring-red-200'
                    : 'border-violet-200 focus:ring-violet-300'
                }`}
              />
              {errors.cycleLength && (
                <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.cycleLength}</p>
              )}
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Period Duration (days)</label>
              <input
                type="number"
                min="2"
                max="10"
                value={form.periodDuration}
                onChange={(e) => setForm({ ...form, periodDuration: e.target.value })}
                className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-300 bg-violet-50/50 transition"
              />
            </div>
          </div>
        </div>

        {/* Flow Intensity */}
        <div className="bg-white/80 backdrop-blur-sm border border-pink-100 rounded-2xl p-5 shadow-sm">
          <label className="block text-sm font-semibold text-slate-600 mb-3">🩸 Flow Intensity</label>
          <div className="flex flex-wrap gap-2">
            {flowOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setForm({ ...form, flow: option })}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-150 ${
                  form.flow === option
                    ? 'bg-gradient-to-r from-pink-400 to-rose-400 text-white border-pink-400 shadow-md scale-105'
                    : 'border-pink-200 text-slate-500 hover:border-pink-400 hover:text-pink-500 bg-white'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Symptoms */}
        <div className="bg-white/80 backdrop-blur-sm border border-rose-100 rounded-2xl p-5 shadow-sm">
          <label className="block text-sm font-semibold text-slate-600 mb-3">💊 Symptoms</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {symptomOptions.map(({ id, label, icon }) => {
              const active = form.symptoms.includes(id)
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleSymptom(id)}
                  className={`flex flex-col items-center gap-1 py-3 px-2 rounded-xl border text-xs font-medium transition-all duration-150 ${
                    active
                      ? 'bg-gradient-to-br from-pink-100 to-rose-100 border-pink-300 text-pink-600 shadow-sm scale-105'
                      : 'border-slate-100 text-slate-500 hover:border-pink-200 hover:bg-pink-50 bg-white'
                  }`}
                >
                  <span className="text-lg">{icon}</span>
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Mood */}
        <div className="bg-white/80 backdrop-blur-sm border border-violet-100 rounded-2xl p-5 shadow-sm">
          <label className="block text-sm font-semibold text-slate-600 mb-3">🌈 Mood Today</label>
          <div className="flex flex-wrap gap-2">
            {moodOptions.map(({ id, label, icon }) => {
              const active = form.mood === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setForm({ ...form, mood: id })}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all duration-150 ${
                    active
                      ? 'bg-gradient-to-r from-violet-400 to-purple-400 text-white border-violet-400 shadow-md scale-105'
                      : 'border-violet-200 text-slate-500 hover:border-violet-400 hover:text-violet-500 bg-white'
                  }`}
                >
                  <span>{icon}</span> {label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Notes */}
        <div className="bg-white/80 backdrop-blur-sm border border-pink-100 rounded-2xl p-5 shadow-sm">
          <label className="block text-sm font-semibold text-slate-600 mb-2">📝 Notes (Optional)</label>
          <textarea
            rows={3}
            placeholder="Any notes about how you're feeling today..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full border border-pink-200 rounded-xl px-4 py-2.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-pink-300 bg-pink-50/50 resize-none transition"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            disabled={saving}
            className="flex-1 py-3 rounded-full border border-slate-200 text-slate-500 font-medium hover:bg-slate-50 transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-3 rounded-full bg-gradient-to-r from-pink-400 to-violet-400 text-white font-semibold shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed disabled:scale-100"
          >
            {saving ? 'Saving…' : 'Save Entry ✨'}
          </button>
        </div>
      </form>
    </div>
  )
}
