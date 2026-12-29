import { getAllLogs, saveAllLogs, getSettings, getTodayDate } from './storage.js';
import { parseProfile, PROFILE_KEYS } from './profile.js';
import { getWeights, saveWeights, isValidWeight } from './weight.js';

const GOALS = ['calorieGoal', 'proteinGoal', 'carbsGoal', 'fatGoal', 'fiberGoal'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const NUMBERS = ['grams', 'calories', 'protein', 'carbs', 'fat'];

// The API key is left out on purpose: backup files get copied around.
export function createBackup() {
  const settings = getSettings();
  return {
    app: 'nutrition-tracker',
    version: 1,
    savedOn: getTodayDate(),
    goals: Object.fromEntries(GOALS.map(goal => [goal, settings[goal]])),
    profile: Object.fromEntries(PROFILE_KEYS.map(key => [key, settings[key]])),
    log: getAllLogs(),
    weights: getWeights(),
  };
}

// Phones get the share sheet (Files, iCloud, email...); computers get a download.
// Returns false if the user closed the share sheet without saving.
export async function saveBackupFile() {
  const name = `nutrition-backup-${getTodayDate()}.json`;
  const file = new File([JSON.stringify(createBackup(), null, 2)], name, { type: 'application/json' });

  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (err) {
      if (err.name === 'AbortError') return false;
      // Sharing isn't possible here, so fall through to a download.
    }
  }

  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return true;
}

function isEntry(e) {
  return typeof e?.id === 'string' && typeof e.food?.name === 'string' && NUMBERS.every(key => Number.isFinite(e[key]));
}

export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  const days = data?.app === 'nutrition-tracker' && data.log && typeof data.log === 'object' ? Object.entries(data.log) : null;
  // Backups made before the weight tracker have no weights.
  const weights = data?.weights ?? {};
  const weightsOk = typeof weights === 'object' && Object.entries(weights).every(([date, kg]) => DATE.test(date) && isValidWeight(kg));
  if (!weightsOk || !days || !days.every(([date, entries]) => DATE.test(date) && Array.isArray(entries) && entries.every(isEntry))) {
    throw new Error("This isn't a backup from this app, or the file is damaged. Nothing was changed.");
  }
  const goals = Object.fromEntries(GOALS.filter(goal => data.goals?.[goal] > 0).map(goal => [goal, data.goals[goal]]));
  // Only real answers, so a blank one never erases what's already on this device.
  const profile = Object.fromEntries(Object.entries(parseProfile(data.profile).profile).filter(([, answer]) => answer !== ''));
  return { log: data.log, goals, profile, weights };
}

// Adds foods that aren't here yet. Existing foods are never changed or removed.
export function restoreLog(backupLog) {
  const all = getAllLogs();
  const known = new Set(Object.values(all).flat().map(e => e.id));
  let added = 0;
  for (const [date, entries] of Object.entries(backupLog)) {
    const missing = entries.filter(e => !known.has(e.id));
    if (missing.length > 0) all[date] = [...(all[date] || []), ...missing];
    added += missing.length;
  }
  saveAllLogs(all);
  return added;
}

// Same rule for weights: a day that already has one keeps it.
export function restoreWeights(backupWeights) {
  const current = getWeights();
  const added = Object.keys(backupWeights).filter(date => !(date in current)).length;
  saveWeights({ ...backupWeights, ...current });
  return added;
}
