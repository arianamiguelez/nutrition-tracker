import MealCard from './MealCard.jsx';
import { topMacro } from '../utils/meals.js';

const MAX_PEEKING = 3;

// A folder in a two-column grid. Its open panel is ordered after both folders
// in the row, so opening one never shifts its neighbor.
export default function MealFolder({ group, index, isOpen, onToggle, onAdd, onEdit, onDelete }) {
  const row = Math.floor(index / 2) * 10;
  const count = group.entries.length;
  const macro = topMacro(group.entries);
  const calories = group.entries.reduce((sum, e) => sum + e.calories, 0);

  return (
    <section className="meal-group" data-macro={macro} aria-label={group.label}>
      <div className={`folder ${isOpen ? 'open' : ''}`} style={{ order: row + (index % 2) }}>
        <button className="meal-group-toggle" onClick={onToggle} aria-expanded={isOpen}>
          <span className="folder-back" aria-hidden="true" />
          {!isOpen && Array.from({ length: Math.min(count, MAX_PEEKING) }, (_, i) => (
            <span key={i} className={`folder-paper p${i + 1}`} aria-hidden="true" />
          ))}
          <span className="folder-front">
            <svg className="folder-rings" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="24" /><circle cx="60" cy="60" r="37" /><circle cx="60" cy="60" r="50" />
            </svg>
            <span className="section-title">{group.label}</span>
            <span className="meal-group-summary">
              {count === 0 ? 'Empty' : `${count} ${count === 1 ? 'food' : 'foods'} · ${calories} kcal`}
            </span>
            {macro && <span className="folder-macro">Top macro: {macro}</span>}
          </span>
        </button>
        {onAdd && (
          <button className="folder-add" onClick={onAdd} aria-label={`Add to ${group.label}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          </button>
        )}
      </div>

      {isOpen && (
        <div className="folder-panel" style={{ order: row + 5 + (index % 2) }}>
          <p className="folder-panel-title">{group.label}</p>
          {count === 0 && <p className="meal-group-empty">No food logged here yet</p>}
          <div className="food-grid">
            {group.entries.map(entry => (
              <MealCard key={entry.id} entry={entry} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
