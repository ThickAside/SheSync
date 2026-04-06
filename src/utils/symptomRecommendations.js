/**
 * Rule-based symptom recommendation engine.
 * All lookups are case-insensitive via lowercase normalization.
 */

const SYMPTOM_MAP = {
  cramps: [
    { icon: '🌡️', tip: 'Apply heat therapy to relieve cramps' },
    { icon: '💧', tip: 'Stay well hydrated throughout the day' },
    { icon: '🚶‍♀️', tip: 'Try light movement or gentle yoga' },
    { icon: '🫖', tip: 'Drink chamomile or ginger tea' },
  ],
  bloating: [
    { icon: '🧂', tip: 'Avoid salty and processed foods' },
    { icon: '☕', tip: 'Drink warm fluids like herbal tea' },
    { icon: '🚶‍♀️', tip: 'Light walking aids digestion' },
    { icon: '🥦', tip: 'Eat smaller, more frequent meals' },
  ],
  headache: [
    { icon: '💧', tip: 'Stay well hydrated throughout the day' },
    { icon: '📵', tip: 'Reduce screen time and take breaks' },
    { icon: '🌑', tip: 'Rest in a quiet, dark room' },
    { icon: '😮‍💨', tip: 'Practice deep breathing exercises' },
  ],
  fatigue: [
    { icon: '🥩', tip: 'Eat iron-rich foods (spinach, lentils, red meat)' },
    { icon: '😴', tip: 'Prioritize 7–9 hours of quality sleep' },
    { icon: '💧', tip: 'Stay well hydrated throughout the day' },
    { icon: '🍌', tip: 'Snack on energy-boosting foods (banana, nuts)' },
  ],
  mood_swings: [
    { icon: '😴', tip: 'Prioritize 7–9 hours of quality sleep' },
    { icon: '🧘', tip: 'Practice meditation or mindfulness daily' },
    { icon: '🌿', tip: 'Reduce stress with gentle activities' },
    { icon: '🎶', tip: 'Listen to calming music or spend time outdoors' },
  ],
  acne: [
    { icon: '🚿', tip: 'Cleanse your skin gently twice a day' },
    { icon: '💧', tip: 'Stay well hydrated throughout the day' },
    { icon: '🥗', tip: 'Reduce high-glycaemic and dairy-heavy foods' },
    { icon: '🛌', tip: 'Change pillowcases frequently' },
  ],
  breast_tenderness: [
    { icon: '🩱', tip: 'Wear a well-fitted, supportive bra' },
    { icon: '🧂', tip: 'Reduce salt and caffeine intake' },
    { icon: '❄️', tip: 'Apply a cold or warm compress for relief' },
    { icon: '🌿', tip: 'Evening primrose oil may help (consult a doctor)' },
  ],
  back_pain: [
    { icon: '🔥', tip: 'Apply heat therapy to the lower back' },
    { icon: '🧘', tip: 'Try gentle stretching or child\'s pose' },
    { icon: '🪑', tip: 'Maintain good posture while sitting' },
    { icon: '🛁', tip: 'Take a warm bath to relax muscles' },
  ],
}

/**
 * Generate deduplicated recommendations for a list of symptom IDs.
 *
 * @param {string[]} symptoms - Array of symptom IDs (e.g. ["cramps", "fatigue"])
 * @returns {{ icon: string, tip: string }[]} Unique, merged recommendation objects
 */
export function getRecommendations(symptoms) {
  if (!symptoms || symptoms.length === 0) return []

  const seen = new Set()
  const results = []

  for (const symptom of symptoms) {
    const key = symptom.toLowerCase().replace(/[\s-]/g, '_')
    const tips = SYMPTOM_MAP[key] ?? []
    for (const rec of tips) {
      if (!seen.has(rec.tip)) {
        seen.add(rec.tip)
        results.push(rec)
      }
    }
  }

  return results
}
