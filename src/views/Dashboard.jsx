import { useState, useEffect } from 'react';
import CalorieRing from '../components/CalorieRing.jsx';
import MacroBar from '../components/MacroBar.jsx';
import MealCard from '../components/MealCard.jsx';
import AddFoodSheet from '../components/AddFoodSheet.jsx';
import { getLog, updateLogEntry, removeLogEntry, getTodayDate, toLocalDateString, formatDate } from '../utils/storage.js';
import { groupByMeal } from '../utils/meals.js';

export default function Dashboard({ settings, initialOpenMeal, onAddFood }) {
  const [date, setDate] = useState(getTodayDate());
  const [entries, setEntries] = useState([]);
  const [editingEntry, setEditingEntry] = useState(null);
  const [openMeals, setOpenMeals] = useState(initialOpenMeal ? [initialOpenMeal] : []);

  useEffect(() => {
    setEntries(getLog(date));
  }, [date]);

  function refresh() {
    setEntries(getLog(date));
  }

  function handleSaveEdit(food, grams, macros, meal) {
    updateLogEntry(date, editingEntry.id, { grams, meal, ...macros });
    setEditingEntry(null);
    if (meal && meal !== editingEntry.meal) {
      setOpenMeals(prev => (prev.includes(meal) ? prev : [...prev, meal]));
    }
    refresh();
  }

  function toggleMeal(id) {
    setOpenMeals(prev => (prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]));
  }

  function handleDelete(entry) {
    if (!window.confirm(`Delete ${entry.food.name} (${entry.grams}g)?`)) return;
    removeLogEntry(date, entry.id);
    refresh();
  }

  function shiftDate(delta) {
    const d = new Date(date + 'T12:00:00');
    d.setDate(d.getDate() + delta);
    const newDate = toLocalDateString(d);
    if (newDate <= getTodayDate()) setDate(newDate);
  }

  const totals = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      carbs: acc.carbs + e.carbs,
      fat: acc.fat + e.fat,
      fiber: acc.fiber + (e.fiber || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );

  const isToday = date === getTodayDate();
  // Past days can't be added to, so their empty meals are left out.
  const mealGroups = groupByMeal(entries).filter(group => isToday || group.entries.length > 0);

  const calOver = totals.calories > settings.calorieGoal;
  const remaining = settings.calorieGoal - totals.calories;

  return (
    <div className="view">
      {editingEntry && (
        <AddFoodSheet
          food={editingEntry.food}
          initialGrams={editingEntry.grams}
          initialMeal={editingEntry.meal}
          submitLabel="Save Changes"
          onLog={handleSaveEdit}
          onClose={() => setEditingEntry(null)}
        />
      )}

      {/* Date nav */}
      <div className="date-nav">
        <button className="date-btn" onClick={() => shiftDate(-1)}>‹</button>
        <span className="date-label">{formatDate(date)}</span>
        <button
          className="date-btn"
          onClick={() => shiftDate(1)}
          disabled={date >= getTodayDate()}
        >›</button>
      </div>

      {/* Calorie ring */}
      <div className="cal-card card">
        <div className="cal-ring-wrap">
          <CalorieRing totals={totals} goal={settings.calorieGoal} />
          <div className="cal-ring-text">
            <span className="cal-consumed">{totals.calories}</span>
            <span className="cal-unit">kcal</span>
          </div>
        </div>
        <div className="cal-info">
          <div className="cal-stat">
            <span className="cal-stat-num">{settings.calorieGoal}</span>
            <span className="cal-stat-label">Goal</span>
          </div>
          <div className="cal-stat">
            <span className="cal-stat-num" style={{ color: calOver ? '#ef4444' : '#16a34a' }}>
              {calOver ? `+${Math.abs(remaining)}` : remaining}
            </span>
            <span className="cal-stat-label">{calOver ? 'Over' : 'Left'}</span>
          </div>
        </div>
      </div>

      {/* Macro bars */}
      <div className="macro-card card">
        <MacroBar label="Protein" value={parseFloat(totals.protein.toFixed(1))} goal={settings.proteinGoal} color="#dc2626" />
        <MacroBar label="Carbs" value={parseFloat(totals.carbs.toFixed(1))} goal={settings.carbsGoal} color="#ea580c" />
        <MacroBar label="Fat" value={parseFloat(totals.fat.toFixed(1))} goal={settings.fatGoal} color="#9333ea" />
        <MacroBar label="Fiber" value={parseFloat(totals.fiber.toFixed(1))} goal={settings.fiberGoal} color="#0891b2" />
      </div>

      {/* Meal log */}
      {mealGroups.length === 0 && (
        <div className="empty-state">
          <p>No meals logged this day</p>
        </div>
      )}
      {mealGroups.map(group => {
        const isOpen = openMeals.includes(group.id);
        const count = group.entries.length;
        const calories = group.entries.reduce((sum, e) => sum + e.calories, 0);
        return (
          <section key={group.id} className="meal-group" aria-label={group.label}>
            <div className="meal-group-header">
              <button
                className="meal-group-toggle"
                onClick={() => toggleMeal(group.id)}
                aria-expanded={isOpen}
              >
                <svg className="meal-group-chevron" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
                <span className="meal-group-text">
                  <span className="section-title">{group.label}</span>
                  <span className="meal-group-summary">
                    {count === 0 ? 'Empty' : `${count} ${count === 1 ? 'food' : 'foods'} · ${calories} kcal`}
                  </span>
                </span>
              </button>
              {isToday && group.id !== 'unsorted' && (
                <button
                  className="btn-add-inline"
                  onClick={() => onAddFood(group.id)}
                  aria-label={`Add to ${group.label}`}
                >
                  + Add
                </button>
              )}
            </div>
            {isOpen && (
              <div className="meal-list">
                {count === 0 && <p className="meal-group-empty">No food logged here yet</p>}
                {group.entries.map(entry => (
                  <MealCard key={entry.id} entry={entry} onEdit={setEditingEntry} onDelete={handleDelete} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
