import { useState, useRef } from 'react';
import { searchFoods } from '../utils/foodApi.js';
import { readNutritionLabel, imageFileToBase64 } from '../utils/visionApi.js';
import { createId } from '../utils/id.js';
import { mealForTime } from '../utils/meals.js';
import AddFoodSheet from '../components/AddFoodSheet.jsx';

const MODES = { HOME: 'home', SEARCH: 'search', SCAN: 'scan' };

const EMPTY_MANUAL_FOOD = {
  name: '', caloriesPer100g: '', proteinPer100g: '', carbsPer100g: '', fatPer100g: '', fiberPer100g: ''
};

export default function AddFood({ settings, meal, onLog }) {
  const [mode, setMode] = useState(MODES.HOME);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);

  // Scan state
  const [scanImage, setScanImage] = useState(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [manualMode, setManualMode] = useState(false);
  const [manualFood, setManualFood] = useState(EMPTY_MANUAL_FOOD);
  const fileInputRef = useRef(null);

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchError('');
    setResults([]);
    try {
      const foods = await searchFoods(query.trim());
      setResults(foods);
      if (foods.length === 0) setSearchError('No results found. Try different keywords.');
    } catch (err) {
      setSearchError(err.message);
    } finally {
      setSearching(false);
    }
  }

  async function handleImageCapture(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setScanImage(url);
    setScanResult(null);
    setScanError('');
    setManualMode(false);

    if (!settings.apiKey) {
      setManualMode(true);
      return;
    }

    // Don't let values from a previous scan carry over to a new label.
    setManualFood(EMPTY_MANUAL_FOOD);
    setScanLoading(true);
    try {
      const { base64, mimeType } = await imageFileToBase64(file);
      const food = await readNutritionLabel(base64, mimeType, settings.apiKey);
      setScanResult(food);
    } catch (err) {
      setScanError(err.message || 'Could not read label. Enter values manually.');
      setManualMode(true);
    } finally {
      setScanLoading(false);
    }
  }

  function handleManualChange(field, value) {
    setManualFood(prev => ({ ...prev, [field]: value }));
  }

  function handleEditScan() {
    setManualFood({
      name: scanResult.name,
      caloriesPer100g: String(scanResult.caloriesPer100g),
      proteinPer100g: String(scanResult.proteinPer100g),
      carbsPer100g: String(scanResult.carbsPer100g),
      fatPer100g: String(scanResult.fatPer100g),
      fiberPer100g: String(scanResult.fiberPer100g),
    });
    setManualMode(true);
  }

  function handleManualConfirm() {
    const food = {
      id: createId(),
      name: manualFood.name || 'Manual Entry',
      brand: null,
      caloriesPer100g: parseFloat(manualFood.caloriesPer100g) || 0,
      proteinPer100g: parseFloat(manualFood.proteinPer100g) || 0,
      carbsPer100g: parseFloat(manualFood.carbsPer100g) || 0,
      fatPer100g: parseFloat(manualFood.fatPer100g) || 0,
      fiberPer100g: parseFloat(manualFood.fiberPer100g) || 0,
      source: 'manual',
    };
    setSelectedFood(food);
  }

  function reset() {
    setMode(MODES.HOME);
    setQuery('');
    setResults([]);
    setSearchError('');
    setScanImage(null);
    setScanResult(null);
    setScanError('');
    setManualMode(false);
    setManualFood(EMPTY_MANUAL_FOOD);
  }

  function handleLogged(food, grams, macros, chosenMeal) {
    onLog(food, grams, macros, chosenMeal);
    setSelectedFood(null);
    reset();
  }

  return (
    <div className="view">
      {selectedFood && (
        <AddFoodSheet
          food={selectedFood}
          initialMeal={meal || mealForTime()}
          onLog={handleLogged}
          onClose={() => setSelectedFood(null)}
        />
      )}

      {mode === MODES.HOME && (
        <>
          <h2 className="view-title">Add Food</h2>
          <div className="add-options">
            <button className="add-option-card" onClick={() => setMode(MODES.SEARCH)}>
              <svg className="line-icon add-option-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
              <span className="add-option-label">Search Food</span>
              <span className="add-option-sub">Find by name in database</span>
            </button>
            <button className="add-option-card" onClick={() => setMode(MODES.SCAN)}>
              <svg className="line-icon add-option-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z" /><circle cx="12" cy="13" r="3.6" /></svg>
              <span className="add-option-label">Scan Label</span>
              <span className="add-option-sub">
                {settings.apiKey ? 'AI reads the nutrition facts' : 'Take photo, enter values'}
              </span>
            </button>
          </div>
        </>
      )}

      {mode === MODES.SEARCH && (
        <>
          <div className="view-header">
            <button className="back-btn" onClick={reset}>← Back</button>
            <h2 className="view-title">Search Food</h2>
          </div>
          <form onSubmit={handleSearch} className="search-form">
            <input
              className="search-input"
              type="search"
              placeholder="e.g. chicken breast, oat milk..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoFocus
            />
            <button className="btn-primary search-btn" type="submit" disabled={searching}>
              {searching ? 'Searching…' : 'Search'}
            </button>
          </form>

          {searchError && <p className="error-msg">{searchError}</p>}

          <div className="results-list">
            {results.map(food => (
              <button
                key={food.id}
                className="result-card"
                onClick={() => setSelectedFood(food)}
              >
                <div className="result-main">
                  <span className="result-name">{food.name}</span>
                  {food.brand && <span className="result-brand">{food.brand}</span>}
                </div>
                <div className="result-macros">
                  <span className="result-cal">{food.caloriesPer100g} kcal</span>
                  <span className="result-per">per 100g</span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {mode === MODES.SCAN && (
        <>
          <div className="view-header">
            <button className="back-btn" onClick={reset}>← Back</button>
            <h2 className="view-title">Scan Label</h2>
          </div>

          {!settings.apiKey && (
            <div className="info-banner">
              <span>No API key set — take a photo to reference, then enter values manually. Add a key in Settings for auto-reading.</span>
            </div>
          )}

          {!scanImage && (
            <div className="scan-area">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleImageCapture}
              />
              <button
                className="camera-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <svg className="line-icon camera-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z" /><circle cx="12" cy="13" r="3.6" /></svg>
                <span>Take Photo of Label</span>
              </button>
            </div>
          )}

          {scanImage && (
            <div className="scan-preview">
              <img src={scanImage} alt="Nutrition label" className="label-preview" />
              <button
                className="btn-ghost retake-btn"
                onClick={() => {
                  setScanImage(null);
                  setScanResult(null);
                  setScanError('');
                  setManualMode(false);
                  fileInputRef.current.value = '';
                }}
              >
                Retake Photo
              </button>
            </div>
          )}

          {scanLoading && (
            <div className="scan-loading">
              <div className="spinner" />
              <p>Reading nutrition label…</p>
            </div>
          )}

          {scanError && (
            <p className="error-msg">{scanError}</p>
          )}

          {scanResult && !manualMode && (
            <div className="scan-result card">
              <h3 className="scan-result-title">Label Read Successfully ✓</h3>
              <div className="scan-result-grid">
                <div className="scan-stat">
                  <span className="scan-stat-val">{scanResult.caloriesPer100g}</span>
                  <span className="scan-stat-label">kcal/100g</span>
                </div>
                <div className="scan-stat protein">
                  <span className="scan-stat-val">{scanResult.proteinPer100g}g</span>
                  <span className="scan-stat-label">Protein</span>
                </div>
                <div className="scan-stat carbs">
                  <span className="scan-stat-val">{scanResult.carbsPer100g}g</span>
                  <span className="scan-stat-label">Carbs</span>
                </div>
                <div className="scan-stat fat">
                  <span className="scan-stat-val">{scanResult.fatPer100g}g</span>
                  <span className="scan-stat-label">Fat</span>
                </div>
              </div>
              <button className="btn-primary" onClick={() => setSelectedFood(scanResult)}>
                Use This — Enter Grams
              </button>
              <button className="btn-ghost" onClick={handleEditScan}>
                Edit Values
              </button>
            </div>
          )}

          {manualMode && (
            <div className="manual-form card">
              <h3 className="manual-title">
                {settings.apiKey ? 'Edit Values' : 'Enter Values from Label'}
              </h3>
              <p className="manual-hint">Enter values per 100g (or calculate: value ÷ serving grams × 100)</p>
              <label className="field-label">Product Name (optional)</label>
              <input className="field-input" placeholder="e.g. Greek Yogurt" value={manualFood.name} onChange={e => handleManualChange('name', e.target.value)} />
              <label className="field-label">Calories per 100g *</label>
              <input className="field-input" type="number" inputMode="decimal" placeholder="e.g. 250" value={manualFood.caloriesPer100g} onChange={e => handleManualChange('caloriesPer100g', e.target.value)} />
              <label className="field-label">Protein (g per 100g)</label>
              <input className="field-input" type="number" inputMode="decimal" placeholder="e.g. 20" value={manualFood.proteinPer100g} onChange={e => handleManualChange('proteinPer100g', e.target.value)} />
              <label className="field-label">Carbs (g per 100g)</label>
              <input className="field-input" type="number" inputMode="decimal" placeholder="e.g. 30" value={manualFood.carbsPer100g} onChange={e => handleManualChange('carbsPer100g', e.target.value)} />
              <label className="field-label">Fat (g per 100g)</label>
              <input className="field-input" type="number" inputMode="decimal" placeholder="e.g. 5" value={manualFood.fatPer100g} onChange={e => handleManualChange('fatPer100g', e.target.value)} />
              <label className="field-label">Fiber (g per 100g)</label>
              <input className="field-input" type="number" inputMode="decimal" placeholder="e.g. 3" value={manualFood.fiberPer100g} onChange={e => handleManualChange('fiberPer100g', e.target.value)} />
              <button
                className="btn-primary"
                onClick={handleManualConfirm}
                disabled={!manualFood.caloriesPer100g}
              >
                Next — Enter Grams
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
