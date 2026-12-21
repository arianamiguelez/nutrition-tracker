export const MEALS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snacks', label: 'Snacks' },
];

// Best guess for a new entry; the user can change it before logging.
export function mealForTime(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'breakfast';
  if (hour >= 12 && hour < 17) return 'lunch';
  if (hour >= 19) return 'dinner';
  return 'snacks';
}

// Entries logged before meals existed have no meal, so they get their own group.
export function groupByMeal(entries) {
  const groups = MEALS.map(meal => ({
    ...meal,
    entries: entries.filter(e => e.meal === meal.id),
  }));
  const unsorted = entries.filter(e => !MEALS.some(meal => meal.id === e.meal));
  if (unsorted.length > 0) {
    groups.push({ id: 'unsorted', label: 'Not sorted', entries: unsorted });
  }
  return groups;
}
