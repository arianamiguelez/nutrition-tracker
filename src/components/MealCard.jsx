export default function MealCard({ entry, onEdit, onDelete }) {
  return (
    <div className="meal-card">
      <div className="meal-card-main">
        <div className="meal-card-info">
          <div className="meal-card-title">
            <span className="meal-card-name">{entry.food.name}</span>
            <button className="meal-icon-btn" onClick={() => onEdit(entry)} aria-label={`Edit ${entry.food.name}`} title="Edit">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19 4 20z" />
                <path d="M14.5 6l3.5 3.5" />
              </svg>
            </button>
            <button className="meal-icon-btn delete" onClick={() => onDelete(entry)} aria-label={`Delete ${entry.food.name}`} title="Delete">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          {entry.food.brand && (
            <span className="meal-card-brand">{entry.food.brand}</span>
          )}
          <span className="meal-card-grams">{entry.grams}g</span>
        </div>
        <div className="meal-card-cals">
          <span className="meal-cal-number">{entry.calories}</span>
          <span className="meal-cal-label">kcal</span>
        </div>
      </div>
      <div className="meal-card-macros">
        <span className="macro-chip protein">P {entry.protein}g</span>
        <span className="macro-chip carbs">C {entry.carbs}g</span>
        <span className="macro-chip fat">F {entry.fat}g</span>
        {entry.fiber > 0 && <span className="macro-chip fiber">Fi {entry.fiber}g</span>}
      </div>
    </div>
  );
}
