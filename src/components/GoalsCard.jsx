import { KCAL_PER_GRAM } from '../utils/macros.js';

const CLOSE_ENOUGH = 50; // kcal

const formatKcal = n => `${n.toLocaleString('en-US')} kcal`;

const MACRO_GOALS = [
  { key: 'proteinGoal', macro: 'protein', label: 'Protein Goal (g)' },
  { key: 'carbsGoal', macro: 'carbs', label: 'Carbs Goal (g)' },
  { key: 'fatGoal', macro: 'fat', label: 'Fat Goal (g)' },
];

export default function GoalsCard({ form, onChange }) {
  // parseInt matches how the goals are saved. Blank or zero gives no calories to show.
  const kcalFor = ({ key, macro }) => (parseInt(form[key]) || 0) * KCAL_PER_GRAM[macro];
  const macroKcal = MACRO_GOALS.map(kcalFor);
  const total = macroKcal.reduce((sum, kcal) => sum + kcal, 0);
  const calories = parseInt(form.calorieGoal) || 0;
  const difference = total - calories;
  const isComplete = calories > 0 && macroKcal.every(kcal => kcal > 0);

  let verdict = 'That matches your calorie goal.';
  if (Math.abs(difference) > CLOSE_ENOUGH) {
    verdict = difference > 0
      ? `That's ${formatKcal(difference)} more than your calorie goal, so you can't meet them all. Lower a macro or raise your calorie goal.`
      : `That leaves ${formatKcal(-difference)} of your calorie goal not planned.`;
  }

  const goalField = (key, label, macro, kcal) => (
    <div key={key} className="goal-field">
      <div className="goal-label-row">
        <label className="field-label" htmlFor={key}>{label}</label>
        {kcal > 0 && <span className="goal-kcal"><span className={`goal-dot ${macro}`} />{formatKcal(kcal)}</span>}
      </div>
      <input id={key} className="field-input" type="number" inputMode="numeric" value={form[key]} onChange={e => onChange(key, e.target.value)} />
    </div>
  );

  return (
    <div className="settings-section card">
      <h3 className="settings-section-title">Daily Goals</h3>
      {goalField('calorieGoal', 'Calorie Goal (kcal)')}
      {MACRO_GOALS.map((goal, i) => goalField(goal.key, goal.label, goal.macro, macroKcal[i]))}
      {goalField('fiberGoal', 'Fiber Goal (g)')}
      {isComplete && (
        <div className="estimate goal-total">
          <span className="estimate-title">{formatKcal(total)}</span>
          <span className="settings-desc">from your protein, carbs and fat. {verdict}</span>
        </div>
      )}
    </div>
  );
}
