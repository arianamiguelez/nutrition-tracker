import { GENDERS, ACTIVITY_LEVELS, parseProfile, estimateTarget } from '../utils/profile.js';

function formatDuration(days) {
  if (days < 14) return `${days} ${days === 1 ? 'day' : 'days'}`;
  if (days < 84) return `${Math.round(days / 7)} weeks`;
  return `${Math.round(days / 30.4)} months`;
}

function formatMonth(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

const formatKg = kg => (kg < 0.1 ? 'Under 0.1 kg' : `${kg.toFixed(1)} kg`);

function Estimate({ result, calories }) {
  const kcal = n => `${n.toLocaleString('en-US')} kcal`;
  const change = result.direction < 0 ? 'lower' : 'higher';
  const verb = result.direction < 0 ? 'lost' : 'gained';
  const burnLine = `You burn about ${kcal(result.burn ?? 0)} a day and your goal is ${kcal(calories)}.`;
  const [title, text] = {
    missing: ['Time to target', 'Answer all the questions above to see how long it could take.'],
    minor: ['Time to target', 'This estimate only works for adults. A doctor can help you choose a healthy goal.'],
    reached: ["You're at your target!", 'Nothing left to count down.'],
    lowTarget: ['No estimate for this target', 'This target is below the healthy weight range for your height. Please talk to a doctor before aiming for it.'],
    lowCalories: ['No estimate for this goal', `Your calorie goal is under ${kcal(result.minimum ?? 0)} a day, which is too low without a doctor's advice.`],
    wrongWay: ["This goal won't get you there", `${burnLine} You would need a ${change} calorie goal to reach your target.`],
    levelsOff: ["This goal won't quite get you there", `${burnLine} Your weight would level off around ${result.levelWeight} kg. You would need a ${change} calorie goal to reach your target.`],
    slow: ['More than 3 years', `${burnLine} They are very close, so progress would be slow.`],
    ok: [`About ${formatDuration(result.days)}`, `Around ${formatMonth(result.days ?? 0)}, if you eat your calorie goal every day. ${burnLine}`],
  }[result.status];

  return (
    <div className="estimate">
      <span className="estimate-title">{title}</span>
      {/* A pace longer than the whole journey would overshoot the target. */}
      {result.status === 'ok' && result.days >= 7 && (
        <div className="estimate-pace">
          <span><strong>{formatKg(result.firstWeek)}</strong> {verb} a week</span>
          {result.days >= 30 && <span><strong>{formatKg(result.firstMonth)}</strong> {verb} a month</span>}
        </div>
      )}
      <span className="settings-desc">{text}</span>
      {result.status === 'ok' && <span className="settings-desc">{result.days >= 7 && 'The weekly and monthly pace is for the beginning; it slows down as you get closer. '}This is a rough guide, not medical advice. Real progress varies.</span>}
    </div>
  );
}

export default function ProfileCard({ form, onChange, latestWeight }) {
  const calories = parseInt(form.calorieGoal) || 0;
  const { profile, errors } = parseProfile(form);
  const result = errors.length ? { status: 'missing' } : estimateTarget(profile, calories, latestWeight);

  const numberField = (key, label, inputMode, placeholder) => (
    <div>
      <label className="field-label" htmlFor={key}>{label}</label>
      <input
        id={key}
        className="field-input"
        type="text"
        inputMode={inputMode}
        autoComplete="off"
        placeholder={placeholder}
        value={form[key]}
        onChange={e => onChange(key, e.target.value)}
      />
    </div>
  );

  const choiceField = (key, label, options) => (
    <div>
      <label className="field-label" htmlFor={key}>{label}</label>
      <select id={key} className="field-input" value={form[key]} onChange={e => onChange(key, e.target.value)}>
        <option value="">Choose…</option>
        {options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </div>
  );

  return (
    <div className="settings-section card">
      <h3 className="settings-section-title">About You</h3>
      <div className="paired-fields">
        {numberField('startWeight', 'Starting weight (kg)', 'decimal', '65.5')}
        {numberField('targetWeight', 'Target weight (kg)', 'decimal', '60')}
        {numberField('age', 'Age', 'numeric', '35')}
        {numberField('height', 'Height (cm)', 'numeric', '165')}
      </div>
      {choiceField('gender', 'Gender', GENDERS)}
      {choiceField('activity', 'Activity level', ACTIVITY_LEVELS)}
      <Estimate result={result} calories={calories} />
    </div>
  );
}
