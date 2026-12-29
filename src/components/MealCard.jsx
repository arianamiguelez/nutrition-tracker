import { EditButton, DeleteButton } from './IconButtons.jsx';

export default function MealCard({ entry, onEdit, onDelete }) {
  return (
    <div className="meal-card">
      <div className="meal-card-top">
        <span className="meal-card-cals">
          <span className="meal-cal-number">{entry.calories}</span>
          <span className="meal-cal-label">kcal</span>
        </span>
        <EditButton label={`Edit ${entry.food.name}`} onClick={() => onEdit(entry)} />
        <DeleteButton label={`Delete ${entry.food.name}`} onClick={() => onDelete(entry)} />
      </div>
      <span className="meal-card-name">{entry.food.name}</span>
      {entry.food.brand && <span className="meal-card-brand">{entry.food.brand}</span>}
      <span className="meal-card-grams">{entry.grams}g</span>
      <div className="meal-card-macros">
        <span className="macro-chip protein">P {entry.protein}g</span>
        <span className="macro-chip carbs">C {entry.carbs}g</span>
        <span className="macro-chip fat">F {entry.fat}g</span>
        {entry.fiber > 0 && <span className="macro-chip fiber">Fi {entry.fiber}g</span>}
      </div>
    </div>
  );
}
