import { useState, useRef } from 'react';
import WeightChart from '../components/WeightChart.jsx';
import { EditButton, DeleteButton } from '../components/IconButtons.jsx';
import { getWeights, saveWeights, toWeightList, parseWeight } from '../utils/weight.js';
import { getTodayDate, formatDate } from '../utils/storage.js';

// Weights can go back years, so dates outside this year also show the year.
function formatDay(date) {
  const year = date.slice(0, 4);
  return year === getTodayDate().slice(0, 4) ? formatDate(date) : `${formatDate(date)}, ${year}`;
}

// For the middle of a sentence: "since yesterday", but still "since May 1".
function formatDayInline(date) {
  return formatDay(date).replace(/^(Today|Yesterday)$/, word => word.toLowerCase());
}

function formatChange(change) {
  if (change === 0) return 'No change';
  return `${change > 0 ? '+' : '–'}${Math.abs(change).toFixed(1)} kg`;
}

export default function Weight({ settings }) {
  const [weights, setWeights] = useState(getWeights);
  const [date, setDate] = useState(getTodayDate);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const entries = toWeightList(weights);
  const first = entries[0];
  const latest = entries.at(-1);
  // Progress counts from the starting weight in Settings, or else the first entry.
  const baseline = settings.startWeight
    ? { kg: settings.startWeight, label: 'since you started' }
    : entries.length > 1 && { kg: first.kg, label: `since ${formatDayInline(first.date)}` };

  function update(next) {
    saveWeights(next);
    setWeights(next);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const kg = parseWeight(value);
    if (kg === null) return setError('Enter your weight in kg, for example 65.5.');
    if (!date || date > getTodayDate()) return setError('Choose today or an earlier date.');
    update({ ...weights, [date]: kg });
    setValue('');
    setDate(getTodayDate());
    setError('');
  }

  function handleEdit(entry) {
    setDate(entry.date);
    setValue(String(entry.kg));
    setError('');
    inputRef.current.focus();
  }

  function handleDelete(entry) {
    if (!window.confirm(`Delete ${entry.kg.toFixed(1)} kg from ${formatDayInline(entry.date)}?`)) return;
    const { [entry.date]: _removed, ...rest } = weights;
    update(rest);
  }

  return (
    <div className="view">
      <h2 className="view-title">Weight</h2>

      {latest ? (
        <div className="card">
          <div className="weight-stats">
            <div className="cal-stat">
              <span className="cal-stat-num left">{latest.kg.toFixed(1)}</span>
              <span className="cal-stat-label">kg, latest</span>
            </div>
            {baseline && (
              <div className="cal-stat">
                <span className="cal-stat-num">{formatChange(Math.round((latest.kg - baseline.kg) * 10) / 10)}</span>
                <span className="cal-stat-label">{baseline.label}</span>
              </div>
            )}
          </div>
          <WeightChart entries={entries} target={settings.targetWeight || null} formatDay={formatDay} />
          {entries.length === 1 && <p className="settings-desc">Add another day to start your line.</p>}
        </div>
      ) : (
        <div className="card">
          <p className="settings-desc">Add your first weight below and your graph will start here.</p>
        </div>
      )}

      <form className="settings-section card" onSubmit={handleSubmit} noValidate>
        <h3 className="settings-section-title">Add Weight</h3>
        <div className="paired-fields">
          <div>
            <label className="field-label" htmlFor="weight-kg">Weight (kg)</label>
            <input
              id="weight-kg"
              ref={inputRef}
              className="field-input"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="65.5"
              value={value}
              onChange={e => setValue(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="weight-date">Date</label>
            <input
              id="weight-date"
              className="field-input"
              type="date"
              max={getTodayDate()}
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>
        </div>
        {error && <p className="error-msg" role="alert">{error}</p>}
        {weights[date] !== undefined && (
          <p className="settings-desc">This replaces {weights[date].toFixed(1)} kg from {formatDayInline(date)}.</p>
        )}
        <button className="btn-primary" type="submit">Save Weight</button>
      </form>

      {entries.length > 0 && (
        <div className="card">
          <h3 className="settings-section-title">History</h3>
          <ul className="weight-history">
            {[...entries].reverse().map(entry => (
              <li key={entry.date}>
                <span className="weight-history-date">{formatDay(entry.date)}</span>
                <strong>{entry.kg.toFixed(1)} kg</strong>
                <EditButton label={`Edit weight for ${formatDay(entry.date)}`} onClick={() => handleEdit(entry)} />
                <DeleteButton label={`Delete weight for ${formatDay(entry.date)}`} onClick={() => handleDelete(entry)} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
