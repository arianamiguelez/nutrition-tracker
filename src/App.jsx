import { useState, useCallback } from 'react';
import { Arch } from './components/Decor.jsx';
import NavBar from './components/NavBar.jsx';
import Dashboard from './views/Dashboard.jsx';
import AddFood from './views/AddFood.jsx';
import Settings from './views/Settings.jsx';
import Weight from './views/Weight.jsx';
import { getSettings, addLogEntry, getTodayDate } from './utils/storage.js';
import { createId } from './utils/id.js';

export default function App() {
  const [view, setView] = useState('today');
  const [settings, setSettings] = useState(getSettings);
  // Meal section the user tapped "+ Add" in; null means pick by time of day.
  const [addMeal, setAddMeal] = useState(null);
  // Meal that was just logged to, so Today can open it and show the new food.
  const [loggedMeal, setLoggedMeal] = useState(null);

  const handleLog = useCallback((food, grams, macros, meal) => {
    const entry = {
      id: createId(),
      food,
      grams,
      meal,
      ...macros,
    };
    addLogEntry(getTodayDate(), entry);
    setLoggedMeal(meal);
    setView('today');
  }, []);

  const handleAddFood = useCallback((meal) => {
    setAddMeal(meal);
    setView('add');
  }, []);

  const handleNav = useCallback((nextView) => {
    setAddMeal(null);
    setLoggedMeal(null);
    setView(nextView);
  }, []);

  const handleSettingsUpdate = useCallback((updated) => {
    setSettings(updated);
  }, []);

  return (
    <div className="app">
      <main className="main-content" key={view /* each screen starts at the top */}>
        {/* Other screens have a left-aligned title where the left arch would be. */}
        {view === 'today' && <Arch side="left" />}
        <Arch side="right" />
        {view === 'today' && (
          <Dashboard settings={settings} initialOpenMeal={loggedMeal} onAddFood={handleAddFood} />
        )}
        {view === 'add' && (
          <AddFood settings={settings} meal={addMeal} onLog={handleLog} />
        )}
        {view === 'settings' && (
          <Settings settings={settings} onUpdate={handleSettingsUpdate} onOpenWeight={() => handleNav('weight')} />
        )}
        {view === 'weight' && <Weight onBack={() => handleNav('settings')} />}
      </main>
      <NavBar view={view === 'weight' ? 'settings' : view} setView={handleNav} />
    </div>
  );
}
