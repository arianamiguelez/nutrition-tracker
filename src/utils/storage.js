const LOG_KEY = 'nt_log';
const SETTINGS_KEY = 'nt_settings';

export const DEFAULT_SETTINGS = {
  apiKey: '',
  calorieGoal: 2000,
  proteinGoal: 150,
  carbsGoal: 250,
  fatGoal: 65,
  fiberGoal: 25,
  // "About You" answers; '' means not answered yet.
  startWeight: '',
  targetWeight: '',
  age: '',
  height: '',
  gender: '',
  activity: '',
};

export function getSettings() {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function getAllLogs() {
  return JSON.parse(localStorage.getItem(LOG_KEY) || '{}');
}

export function saveAllLogs(all) {
  localStorage.setItem(LOG_KEY, JSON.stringify(all));
}

export function getLog(date) {
  try {
    const all = JSON.parse(localStorage.getItem(LOG_KEY) || '{}');
    return all[date] || [];
  } catch {
    return [];
  }
}

export function addLogEntry(date, entry) {
  const all = JSON.parse(localStorage.getItem(LOG_KEY) || '{}');
  if (!all[date]) all[date] = [];
  all[date].push(entry);
  localStorage.setItem(LOG_KEY, JSON.stringify(all));
}

export function updateLogEntry(date, entryId, changes) {
  const all = JSON.parse(localStorage.getItem(LOG_KEY) || '{}');
  if (all[date]) {
    all[date] = all[date].map(e => (e.id === entryId ? { ...e, ...changes } : e));
    localStorage.setItem(LOG_KEY, JSON.stringify(all));
  }
}

export function removeLogEntry(date, entryId) {
  const all = JSON.parse(localStorage.getItem(LOG_KEY) || '{}');
  if (all[date]) {
    all[date] = all[date].filter(e => e.id !== entryId);
    localStorage.setItem(LOG_KEY, JSON.stringify(all));
  }
}

// YYYY-MM-DD in the device's own timezone (toISOString would give the UTC day).
export function toLocalDateString(d) {
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

export function getTodayDate() {
  return toLocalDateString(new Date());
}

export function formatDate(dateStr) {
  const today = getTodayDate();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === today) return 'Today';
  if (dateStr === toLocalDateString(yesterday)) return 'Yesterday';
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function calcMacros(food, grams) {
  const factor = grams / 100;
  return {
    calories: Math.round(food.caloriesPer100g * factor),
    protein: Math.round(food.proteinPer100g * factor * 10) / 10,
    carbs: Math.round(food.carbsPer100g * factor * 10) / 10,
    fat: Math.round(food.fatPer100g * factor * 10) / 10,
    fiber: Math.round((food.fiberPer100g || 0) * factor * 10) / 10,
  };
}
