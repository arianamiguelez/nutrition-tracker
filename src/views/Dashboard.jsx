import { useState, useEffect } from 'react';
import MacroBar from '../components/MacroBar.jsx';
import MealCard from '../components/MealCard.jsx';
import AddFoodSheet from '../components/AddFoodSheet.jsx';
import { getLog, updateLogEntry, removeLogEntry, getTodayDate, toLocalDateString, formatDate } from '../utils/storage.js';
import { groupByMeal } from '../utils/meals.js';

export default function Dashboard({ settings, onAddFood }) {
  const [date, setDate] = useState(getTodayDate());
  const [entries, setEntries] = useState([]);
  const [editingEntry, setEditingEntry] = useState(null);

  useEffect(() => {
    setEntries(getLog(date));
  }, [date]);

  function refresh() {
    setEntries(getLog(date));
  }

  function handleSaveEdit(food, grams, macros, meal) {
    updateLogEntry(date, editingEntry.id, { grams, meal, ...macros });
    setEditingEntry(null);
    refresh();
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

  const calPct = Math.min((totals.calories / settings.calorieGoal) * 100, 100);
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
          <svg className="cal-ring" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" strokeWidth="12" />
            <circle
              cx="60" cy="60" r="50" fill="none"
              stroke={calOver ? '#ef4444' : '#16a34a'}
              strokeWidth="12"
              strokeDasharray={`${(calPct / 100) * 314} 314`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
          </svg>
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
      {mealGroups.map(group => (
        <section key={group.id} className="meal-group" aria-label={group.label}>
          <div className="meal-log-header">
            <h2 className="section-title">{group.label}</h2>
            {group.entries.length > 0 && (
              <span className="meal-group-cals">
                {group.entries.reduce((sum, e) => sum + e.calories, 0)} kcal
              </span>
            )}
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
          {group.entries.length > 0 && (
            <div className="meal-list">
              {group.entries.map(entry => (
                <MealCard key={entry.id} entry={entry} onEdit={setEditingEntry} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
