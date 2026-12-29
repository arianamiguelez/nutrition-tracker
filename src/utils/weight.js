const WEIGHT_KEY = 'nt_weights';
const MIN_KG = 20;
const MAX_KG = 400;

export function isValidWeight(kg) {
  return Number.isFinite(kg) && kg >= MIN_KG && kg <= MAX_KG;
}

// Accepts "72.4" and "72,4"; returns kg rounded to 0.1, or null if it isn't a sensible weight.
export function parseWeight(text) {
  const clean = text.trim().replace(',', '.');
  if (!/^\d+(\.\d*)?$/.test(clean)) return null;
  const kg = Math.round(Number(clean) * 10) / 10;
  return isValidWeight(kg) ? kg : null;
}

// Stored as { 'YYYY-MM-DD': kg }, so each day has at most one weight.
export function getWeights() {
  try {
    return JSON.parse(localStorage.getItem(WEIGHT_KEY)) || {};
  } catch {
    return {};
  }
}

export function saveWeights(weights) {
  localStorage.setItem(WEIGHT_KEY, JSON.stringify(weights));
}

// Oldest first.
export function toWeightList(weights) {
  return Object.entries(weights)
    .map(([date, kg]) => ({ date, kg }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
