import dayjs from 'dayjs'

/**
 * Calculates all cycle predictions from stored user data.
 *
 * @param {Object} data - Parsed sheSync_cycleData from localStorage
 * @param {string} data.lastPeriodDate - ISO date string "YYYY-MM-DD"
 * @param {number} data.cycleLength - Average cycle length in days
 * @param {number} data.periodDuration - Period duration in days
 * @returns {Object|null} predictions, or null if input is invalid
 */
export function calculateCyclePredictions(data) {
  if (!data || !data.lastPeriodDate || !data.cycleLength) return null

  const today = dayjs().startOf('day')
  const lastPeriod = dayjs(data.lastPeriodDate).startOf('day')
  const cycleLength = Number(data.cycleLength)
  const periodDuration = Number(data.periodDuration) || 5

  // Guard: date must be valid and not in the future
  if (!lastPeriod.isValid() || lastPeriod.isAfter(today)) return null

  // 1. Current cycle day (1-indexed)
  const cycleDay = today.diff(lastPeriod, 'day') + 1

  // 2. Next period date
  const nextPeriodDate = lastPeriod.add(cycleLength, 'day')

  // 3. Days until next period
  const daysUntilNextPeriod = nextPeriodDate.diff(today, 'day')

  // 4. Fertile window (days 10–14 from last period start)
  const fertileStart = lastPeriod.add(9, 'day')  // day 10
  const fertileEnd = lastPeriod.add(13, 'day')    // day 14

  // 5. Determine current phase based on cycle day
  let phase = 'Luteal'
  let phaseEmoji = '🌖'
  let phaseColor = 'from-purple-100 to-violet-50'
  let phaseBorder = 'border-purple-200'
  let phaseText = 'text-purple-600'
  let phaseBadge = 'bg-purple-100 text-purple-600'

  if (cycleDay >= 1 && cycleDay <= periodDuration) {
    phase = 'Menstrual'
    phaseEmoji = '🩸'
    phaseColor = 'from-red-100 to-rose-50'
    phaseBorder = 'border-red-200'
    phaseText = 'text-rose-600'
    phaseBadge = 'bg-rose-100 text-rose-600'
  } else if (cycleDay > periodDuration && cycleDay <= 13) {
    phase = 'Follicular'
    phaseEmoji = '🌱'
    phaseColor = 'from-pink-100 to-pink-50'
    phaseBorder = 'border-pink-200'
    phaseText = 'text-pink-600'
    phaseBadge = 'bg-pink-100 text-pink-600'
  } else if (cycleDay >= 14 && cycleDay <= 16) {
    phase = 'Ovulation'
    phaseEmoji = '✨'
    phaseColor = 'from-amber-100 to-yellow-50'
    phaseBorder = 'border-amber-200'
    phaseText = 'text-amber-600'
    phaseBadge = 'bg-amber-100 text-amber-600'
  }

  return {
    cycleDay,
    phase,
    phaseEmoji,
    phaseColor,
    phaseBorder,
    phaseText,
    phaseBadge,
    nextPeriodDate: formatDate(nextPeriodDate),
    daysUntilNextPeriod,
    fertileWindow: `${formatDate(fertileStart)} – ${formatDate(fertileEnd)}`,
    isFertileNow: today.isSame(fertileStart) || today.isSame(fertileEnd) ||
                  (today.isAfter(fertileStart) && today.isBefore(fertileEnd.add(1, 'day'))),
  }
}

/** Format a dayjs object → "Apr 6, 2026" */
function formatDate(dayjsObj) {
  return dayjsObj.format('MMM D, YYYY')
}
