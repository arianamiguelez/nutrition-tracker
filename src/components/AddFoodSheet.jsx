import { useState, useEffect } from 'react';
import { calcMacros } from '../utils/storage.js';
import { MEALS } from '../utils/meals.js';

export default function AddFoodSheet({ food, initialGrams = 100, initialMeal, submitLabel = 'Log Meal', onLog, onClose }) {
  const [grams, setGrams] = useState(String(initialGrams));
  const [meal, setMeal] = useState(initialMeal);
  const [macros, setMacros] = useState(calcMacros(food, initialGrams));

  useEffect(() => {
    const g = parseFloat(grams) || 0;
    setMacros(calcMacros(food, g));
  }, [grams, food]);

  function handleLog() {
    const g = parseFloat(grams);
    if (!g || g <= 0) return;
    onLog(food, g, macros, meal);
  }

  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-handle" />
        <div className="sheet-header">
          <div>
            <h3 className="sheet-title">{food.name}</h3>
            {food.brand && <p className="sheet-brand">{food.brand}</p>}
          </div>
          <button className="sheet-close" onClick={onClose}>✕</button>
        </div>

        <div className="sheet-per100">
          <span>Per 100g:</span>
          <span>{food.caloriesPer100g} kcal</span>
          <span className="protein">P {food.proteinPer100g}g</span>
          <span className="carbs">C {food.carbsPer100g}g</span>
          <span className="fat">F {food.fatPer100g}g</span>
          {food.fiberPer100g > 0 && <span className="fiber">Fi {food.fiberPer100g}g</span>}
        </div>

        <div className="meal-picker" role="group" aria-label="Meal">
          {MEALS.map(m => (
            <button
              key={m.id}
              type="button"
              className={`meal-option ${meal === m.id ? 'active' : ''}`}
              aria-pressed={meal === m.id}
              onClick={() => setMeal(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="sheet-gram-row">
          <label className="gram-label">How many grams did you eat?</label>
          <div className="gram-input-wrap">
            <input
              type="number"
              inputMode="decimal"
              className="gram-input"
              value={grams}
              onChange={e => setGrams(e.target.value)}
              min="1"
              max="5000"
            />
            <span className="gram-unit">g</span>
          </div>
        </div>

        <div className="sheet-preview">
          <div className="preview-cal">
            <span className="preview-cal-num">{macros.calories}</span>
            <span className="preview-cal-label">calories</span>
          </div>
          <div className="preview-macros">
            <div className="preview-macro protein">
              <span className="pm-val">{macros.protein}g</span>
              <span className="pm-label">Protein</span>
            </div>
            <div className="preview-macro carbs">
              <span className="pm-val">{macros.carbs}g</span>
              <span className="pm-label">Carbs</span>
            </div>
            <div className="preview-macro fat">
              <span className="pm-val">{macros.fat}g</span>
              <span className="pm-label">Fat</span>
            </div>
            {macros.fiber > 0 && (
              <div className="preview-macro fiber">
                <span className="pm-val">{macros.fiber}g</span>
                <span className="pm-label">Fiber</span>
              </div>
            )}
          </div>
        </div>

        <button
          className="btn-primary log-btn"
          onClick={handleLog}
          disabled={!parseFloat(grams) || parseFloat(grams) <= 0}
        >
          {submitLabel}
        </button>
      </div>
    </>
  );
}
