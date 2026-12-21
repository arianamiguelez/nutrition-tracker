import { useState } from 'react';
import { saveSettings, DEFAULT_SETTINGS } from '../utils/storage.js';

export default function Settings({ settings, onUpdate }) {
  const [form, setForm] = useState({ ...settings });
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  function handleSave() {
    const updated = {
      ...form,
      calorieGoal: parseInt(form.calorieGoal) || DEFAULT_SETTINGS.calorieGoal,
      proteinGoal: parseInt(form.proteinGoal) || DEFAULT_SETTINGS.proteinGoal,
      carbsGoal: parseInt(form.carbsGoal) || DEFAULT_SETTINGS.carbsGoal,
      fatGoal: parseInt(form.fatGoal) || DEFAULT_SETTINGS.fatGoal,
      fiberGoal: parseInt(form.fiberGoal) || DEFAULT_SETTINGS.fiberGoal,
    };
    saveSettings(updated);
    onUpdate(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleClearAll() {
    if (window.confirm('Delete ALL logged data? This cannot be undone.')) {
      localStorage.removeItem('nt_log');
      alert('All meal data cleared.');
    }
  }

  return (
    <div className="view">
      <h2 className="view-title">Settings</h2>

      {/* API Key */}
      <div className="settings-section card">
        <h3 className="settings-section-title">🤖 Claude Vision API</h3>
        <p className="settings-desc">
          Add your Anthropic API key to let the app automatically read nutrition labels from photos.
          Get one at <strong>platform.anthropic.com</strong>.
        </p>
        <label className="field-label">API Key</label>
        <div className="key-input-wrap">
          <input
            className="field-input"
            type={showKey ? 'text' : 'password'}
            placeholder="sk-ant-api03-..."
            value={form.apiKey}
            onChange={e => handleChange('apiKey', e.target.value)}
            autoComplete="off"
            spellCheck="false"
          />
          <button
            className="key-toggle"
            onClick={() => setShowKey(v => !v)}
            type="button"
          >
            {showKey ? '🙈' : '👁️'}
          </button>
        </div>
        {form.apiKey
          ? <p className="key-status ok">✓ API key set — auto label reading enabled</p>
          : <p className="key-status none">No key — manual entry mode</p>
        }
      </div>

      {/* Daily Goals */}
      <div className="settings-section card">
        <h3 className="settings-section-title">🎯 Daily Goals</h3>
        <label className="field-label">Calorie Goal (kcal)</label>
        <input className="field-input" type="number" inputMode="numeric" value={form.calorieGoal} onChange={e => handleChange('calorieGoal', e.target.value)} />
        <label className="field-label">Protein Goal (g)</label>
        <input className="field-input" type="number" inputMode="numeric" value={form.proteinGoal} onChange={e => handleChange('proteinGoal', e.target.value)} />
        <label className="field-label">Carbs Goal (g)</label>
        <input className="field-input" type="number" inputMode="numeric" value={form.carbsGoal} onChange={e => handleChange('carbsGoal', e.target.value)} />
        <label className="field-label">Fat Goal (g)</label>
        <input className="field-input" type="number" inputMode="numeric" value={form.fatGoal} onChange={e => handleChange('fatGoal', e.target.value)} />
        <label className="field-label">Fiber Goal (g)</label>
        <input className="field-input" type="number" inputMode="numeric" value={form.fiberGoal} onChange={e => handleChange('fiberGoal', e.target.value)} />
      </div>

      <button className="btn-primary save-btn" onClick={handleSave}>
        {saved ? '✓ Saved!' : 'Save Settings'}
      </button>

      {/* Danger zone */}
      <div className="settings-section card danger-card">
        <h3 className="settings-section-title">⚠️ Data</h3>
        <button className="btn-danger" onClick={handleClearAll}>
          Clear All Meal Data
        </button>
      </div>
    </div>
  );
}
