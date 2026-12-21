import { useState, useCallback } from 'react';
import NavBar from './components/NavBar.jsx';
import Dashboard from './views/Dashboard.jsx';
import AddFood from './views/AddFood.jsx';
import Settings from './views/Settings.jsx';
import { getSettings, addLogEntry, getTodayDate } from './utils/storage.js';
import { createId } from './utils/id.js';

export default function App() {
  const [view, setView] = useState('today');
  const [settings, setSettings] = useState(getSettings);
  // Meal section the user tapped "+ Add" in; null means pick by time of day.
  const [addMeal, setAddMeal] = useState(null);

  const handleLog = useCallback((food, grams, macros, meal) => {
    const entry = {
      id: createId(),
      food,
      grams,
      meal,
      ...macros,
    };
    addLogEntry(getTodayDate(), entry);
    setView('today');
  }, []);

  const handleAddFood = useCallback((meal) => {
    setAddMeal(meal);
    setView('add');
  }, []);

  const handleNav = useCallback((nextView) => {
    setAddMeal(null);
    setView(nextView);
  }, []);

  const handleSettingsUpdate = useCallback((updated) => {
    setSettings(updated);
  }, []);

  return (
    <div className="app">
      <main className="main-content">
        {view === 'today' && (
          <Dashboard settings={settings} onAddFood={handleAddFood} />
        )}
        {view === 'add' && (
          <AddFood settings={settings} meal={addMeal} onLog={handleLog} />
        )}
        {view === 'settings' && (
          <Settings settings={settings} onUpdate={handleSettingsUpdate} />
        )}
      </main>
      <NavBar view={view} setView={handleNav} />
    </div>
  );
}
