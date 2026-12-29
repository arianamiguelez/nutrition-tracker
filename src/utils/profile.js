import { parseWeight } from './weight.js';

export const GENDERS = [
  { id: 'female', label: 'Woman' },
  { id: 'male', label: 'Man' },
  { id: 'unspecified', label: 'Prefer not to say' },
];

export const ACTIVITY_LEVELS = [
  { id: 'sitting', label: 'Mostly sitting', factor: 1.2 },
  { id: 'light', label: 'Light: exercise 1–3 days a week', factor: 1.375 },
  { id: 'moderate', label: 'Moderate: exercise 3–5 days a week', factor: 1.55 },
  { id: 'high', label: 'Very active: hard exercise 6–7 days', factor: 1.725 },
];

const wholeNumber = (min, max) => text => {
  const n = /^\d+$/.test(text.trim()) ? Number(text) : NaN;
  return n >= min && n <= max ? n : null;
};
const oneOf = list => text => (list.some(item => item.id === text) ? text : null);

const FIELDS = {
  startWeight: { parse: parseWeight, error: 'Check your starting weight, for example 65.5.' },
  targetWeight: { parse: parseWeight, error: 'Check your target weight, for example 60.' },
  age: { parse: wholeNumber(10, 110), error: 'Check your age, in whole years.' },
  height: { parse: wholeNumber(100, 250), error: 'Check your height in cm, for example 165.' },
  gender: { parse: oneOf(GENDERS), error: 'Choose a gender option.' },
  activity: { parse: oneOf(ACTIVITY_LEVELS), error: 'Choose an activity level.' },
};

export const PROFILE_KEYS = Object.keys(FIELDS);

// Every question is optional: blank answers are saved as ''.
export function parseProfile(answers) {
  const profile = {};
  const errors = [];
  for (const [key, { parse, error }] of Object.entries(FIELDS)) {
    const text = String(answers?.[key] ?? '');
    const value = text.trim() === '' ? '' : parse(text);
    if (value === null) errors.push(error);
    profile[key] = value ?? '';
  }
  return { profile, errors };
}

const KCAL_PER_KG = 7700;
const MAX_DAYS = 3 * 365;

// Daily burn uses Mifflin-St Jeor: (10 × kg + 6.25 × cm − 5 × age + s) × activity.
// Burn falls with weight, so weight curves towards the point where burn equals
// calories eaten (levelWeight) instead of changing in a straight line.
export function estimateTarget(profile, calories, latestWeight) {
  const { startWeight, targetWeight, age, height, gender, activity } = profile;
  const current = latestWeight ?? startWeight;
  if (!current || !targetWeight || !age || !height || !gender || !activity || !calories) return { status: 'missing' };
  if (age < 18) return { status: 'minor' };

  const direction = Math.sign(targetWeight - (startWeight || current));
  if ((targetWeight - current) * direction <= 0) return { status: 'reached' };

  if (direction < 0) {
    if (targetWeight / (height / 100) ** 2 < 18.5) return { status: 'lowTarget' };
    const minimum = gender === 'male' ? 1500 : 1200;
    if (calories < minimum) return { status: 'lowCalories', minimum };
  }

  const { factor } = ACTIVITY_LEVELS.find(level => level.id === activity);
  const genderTerm = { male: 5, female: -161, unspecified: -78 }[gender];
  const fixed = 6.25 * height - 5 * age + genderTerm;
  const burn = Math.round(((10 * current + fixed) * factor) / 10) * 10;
  const levelWeight = (calories / factor - fixed) / 10;

  if ((levelWeight - current) * direction <= 0) return { status: 'wrongWay', burn, direction };
  if ((levelWeight - targetWeight) * direction <= 0) return { status: 'levelsOff', burn, direction, levelWeight: Math.round(levelWeight) };

  const slowdown = KCAL_PER_KG / (10 * factor); // days
  const changeAfter = d => Math.abs(current - levelWeight) * (1 - Math.exp(-d / slowdown));
  const days = Math.ceil(slowdown * Math.log((current - levelWeight) / (targetWeight - levelWeight)));
  if (days > MAX_DAYS) return { status: 'slow', burn, direction };
  return { status: 'ok', burn, direction, days, firstWeek: changeAfter(7), firstMonth: changeAfter(30) };
}
