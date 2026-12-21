export default function MealCard({ entry, onEdit, onDelete }) {
  return (
    <div className="meal-card">
      <div className="meal-card-main">
        <div className="meal-card-info">
          <span className="meal-card-name">{entry.food.name}</span>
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
      <div className="meal-card-actions">
        <button className="meal-action-btn" onClick={() => onEdit(entry)} aria-label={`Edit ${entry.food.name}`}>
          Edit
        </button>
        <button className="meal-action-btn delete" onClick={() => onDelete(entry)} aria-label={`Delete ${entry.food.name}`}>
          Delete
        </button>
      </div>
    </div>
  );
}
