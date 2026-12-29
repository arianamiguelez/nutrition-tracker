// Calories per gram, used to size each macro's share of the ring.
const MACROS = [
  { key: 'protein', label: 'protein', kcalPerGram: 4, color: 'var(--protein)' },
  { key: 'carbs', label: 'carbs', kcalPerGram: 4, color: 'var(--carbs)' },
  { key: 'fat', label: 'fat', kcalPerGram: 9, color: 'var(--fat)' },
];

export default function CalorieRing({ totals, goal }) {
  const filled = Math.min((totals.calories / goal) * 100, 100);
  const macroKcal = MACROS.reduce((sum, m) => sum + totals[m.key] * m.kcalPerGram, 0);

  // Labels round, so macro calories rarely add up to the logged total exactly.
  // Splitting the filled part by share keeps its length true to the total.
  let segments = MACROS
    .map(m => ({ ...m, share: macroKcal > 0 ? (totals[m.key] * m.kcalPerGram) / macroKcal : 0 }))
    .filter(m => m.share > 0);
  // Foods entered with calories only have no macros to split by.
  if (segments.length === 0) {
    segments = [{ key: 'calories', share: 1, color: 'var(--primary)' }];
  }

  const split = segments.filter(m => m.label).map(m => `${Math.round(m.share * 100)}% ${m.label}`).join(', ');
  let start = 0;

  return (
    <svg
      className="cal-ring"
      viewBox="0 0 120 120"
      role="img"
      aria-label={`${totals.calories} of ${goal} calories${split && `: ${split}`}`}
    >
      <circle cx="60" cy="60" r="46" fill="none" stroke="var(--track)" strokeWidth="17" />
      {filled > 0 && segments.map(m => {
        const length = m.share * filled;
        const offset = start;
        start += length;
        return (
          <circle
            key={m.key}
            data-macro={m.key}
            cx="60" cy="60" r="46" fill="none"
            style={{ stroke: m.color }}
            strokeWidth="17"
            pathLength="100"
            strokeDasharray={`${length} 100`}
            strokeDashoffset={-offset}
            transform="rotate(-90 60 60)"
          />
        );
      })}
      {/* Thin lines that split the ring into three record-groove stripes. */}
      <circle cx="60" cy="60" r="49" fill="none" stroke="var(--card)" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="43.4" fill="none" stroke="var(--card)" strokeWidth="1.6" />
    </svg>
  );
}
