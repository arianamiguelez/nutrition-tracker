import { useState, useRef } from 'react';
import { saveSettings, DEFAULT_SETTINGS } from '../utils/storage.js';
import { saveBackupFile, parseBackup, restoreLog, restoreWeights } from '../utils/backup.js';
import { getWeights, toWeightList } from '../utils/weight.js';

export default function Settings({ settings, onUpdate, onOpenWeight }) {
  const [form, setForm] = useState({ ...settings });
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [backupMessage, setBackupMessage] = useState(null);
  const restoreInputRef = useRef(null);
  const latestWeight = toWeightList(getWeights()).at(-1);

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

  async function handleBackup() {
    setBackupMessage(null);
    try {
      if (await saveBackupFile()) setBackupMessage({ text: 'Backup file created.' });
    } catch {
      setBackupMessage({ error: true, text: 'Could not create the backup. Please try again.' });
    }
  }

  async function handleRestore(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { log, goals, weights } = parseBackup(await file.text());
      const added = restoreLog(log);
      const addedWeights = restoreWeights(weights);
      const updated = { ...settings, ...goals };
      saveSettings(updated);
      onUpdate(updated);
      setForm(prev => ({ ...prev, ...goals }));
      setBackupMessage({ text: `Backup restored: ${added} ${added === 1 ? 'food' : 'foods'}${addedWeights ? ` and ${addedWeights} ${addedWeights === 1 ? 'weight' : 'weights'}` : ''} added.` });
    } catch (err) {
      setBackupMessage({ error: true, text: err.message });
    }
  }

  function handleClearAll() {
    if (window.confirm('Delete ALL logged meals? This cannot be undone. Your weight history is kept.')) {
      localStorage.removeItem('nt_log');
      alert('All meal data cleared.');
    }
  }

  return (
    <div className="view">
      <h2 className="view-title">Settings</h2>

      {/* Weight */}
      <button className="card weight-link" onClick={onOpenWeight}>
        <svg className="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v16h16M8 14l3.5-4 3.5 2.5L20 7" /></svg>
        <span className="weight-link-text">
          <span className="settings-section-title">Weight Tracker</span>
          <span className="settings-desc">{latestWeight ? `Latest: ${latestWeight.kg.toFixed(1)} kg` : 'Follow your weight over time'}</span>
        </span>
        <span className="weight-link-arrow" aria-hidden="true">›</span>
      </button>

      {/* API Key */}
      <div className="settings-section card">
        <h3 className="settings-section-title">Claude Vision API</h3>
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
            {showKey ? 'Hide' : 'Show'}
          </button>
        </div>
        {form.apiKey
          ? <p className="key-status ok">✓ API key set — auto label reading enabled</p>
          : <p className="key-status none">No key — manual entry mode</p>
        }
      </div>

      {/* Daily Goals */}
      <div className="settings-section card">
        <h3 className="settings-section-title">Daily Goals</h3>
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

      {/* Backup */}
      <div className="settings-section card backup-card">
        <h3 className="settings-section-title">Backup</h3>
        <p className="settings-desc">
          Your foods and weights are saved on this device only. Save a backup file now and then so you
          don't lose them, or to move them to another device. Restoring adds what's
          missing and your saved goals; it never removes anything.
        </p>
        <button className="btn-primary" onClick={handleBackup}>Save a Backup</button>
        <button className="btn-ghost" onClick={() => restoreInputRef.current.click()}>Restore a Backup</button>
        <input
          ref={restoreInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          aria-label="Backup file"
          onChange={handleRestore}
        />
        {backupMessage && (
          <p className={backupMessage.error ? 'error-msg' : 'key-status ok'} role="status">{backupMessage.text}</p>
        )}
      </div>

      {/* Danger zone */}
      <div className="settings-section card danger-card">
        <h3 className="settings-section-title">Data</h3>
        <button className="btn-danger" onClick={handleClearAll}>
          Clear All Meal Data
        </button>
      </div>
    </div>
  );
}
