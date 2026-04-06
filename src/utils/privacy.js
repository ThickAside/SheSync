/**
 * Privacy utility — manages anonymous user identity and data clearing.
 * All data is stored locally; no personal information is collected.
 */

const USER_ID_KEY = 'sheSync_userId'

/** All localStorage keys owned by SheSync */
export const SHESYNC_KEYS = [
  'sheSync_userId',
  'sheSync_cycleData',
  'sheSync_painAreas',
]

/**
 * Generates a simple UUID v4-like string using crypto.randomUUID
 * with a fallback for older environments.
 */
function generateUserId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  // Fallback: manual UUID v4
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

/**
 * Gets the existing userId from localStorage, or creates and stores a new one.
 * @returns {string} UUID string
 */
export function getOrCreateUserId() {
  try {
    const existing = localStorage.getItem(USER_ID_KEY)
    if (existing) return existing
    const newId = generateUserId()
    localStorage.setItem(USER_ID_KEY, newId)
    return newId
  } catch {
    return 'anonymous'
  }
}

/**
 * Clears all SheSync data from localStorage and reloads the page.
 */
export function clearAllData() {
  try {
    SHESYNC_KEYS.forEach((key) => localStorage.removeItem(key))
  } catch {}
  window.location.reload()
}
