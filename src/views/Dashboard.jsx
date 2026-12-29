import { useState, useEffect } from 'react';
import { Daisy } from '../components/Decor.jsx';
import CalorieRing from '../components/CalorieRing.jsx';
import MacroBar from '../components/MacroBar.jsx';
import MealFolder from '../components/MealFolder.jsx';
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
    <div className="view today">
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
        <button className="date-btn" onClick={() => shiftDate(-1)} aria-label="Previous day">‹</button>
        <span className="date-label">{formatDate(date)}</span>
        <button
          className="date-btn"
          onClick={() => shiftDate(1)}
          disabled={date >= getTodayDate()}
          aria-label="Next day"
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
            <span className={`cal-stat-num ${calOver ? 'over' : 'left'}`}>
              {calOver ? `+${Math.abs(remaining)}` : remaining}
            </span>
            <span className="cal-stat-label">{calOver ? 'Over' : 'Left'}</span>
          </div>
        </div>
      </div>

      {/* Macro bars */}
      <div className="macro-card card">
        <MacroBar label="Protein" value={parseFloat(totals.protein.toFixed(1))} goal={settings.proteinGoal} color="var(--protein)" />
        <MacroBar label="Carbs" value={parseFloat(totals.carbs.toFixed(1))} goal={settings.carbsGoal} color="var(--carbs)" />
        <MacroBar label="Fat" value={parseFloat(totals.fat.toFixed(1))} goal={settings.fatGoal} color="var(--fat)" />
        <MacroBar label="Fiber" value={parseFloat(totals.fiber.toFixed(1))} goal={settings.fiberGoal} color="var(--fiber)" />
      </div>

      {/* Meal log */}
      {mealGroups.length === 0 && (
        <div className="empty-state">
          <p>No meals logged this day</p>
        </div>
      )}
      <div className="folder-grid">
        {mealGroups.map((group, index) => (
          <MealFolder
            key={group.id}
            group={group}
            index={index}
            isOpen={openMeals.includes(group.id)}
            onToggle={() => toggleMeal(group.id)}
            onAdd={isToday && group.id !== 'unsorted' ? () => onAddFood(group.id) : null}
            onEdit={setEditingEntry}
            onDelete={handleDelete}
          />
        ))}
      </div>
      <Daisy />
    </div>
  );
}
