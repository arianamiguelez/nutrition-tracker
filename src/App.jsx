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

  const handleLog = useCallback((food, grams, macros) => {
    const entry = {
      id: createId(),
      food,
      grams,
      ...macros,
    };
    addLogEntry(getTodayDate(), entry);
    setView('today');
  }, []);

  const handleAddFood = useCallback(() => {
    setView('add');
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
          <AddFood settings={settings} onLog={handleLog} />
        )}
        {view === 'settings' && (
          <Settings settings={settings} onUpdate={handleSettingsUpdate} />
        )}
      </main>
      <NavBar view={view} setView={setView} />
    </div>
  );
}
