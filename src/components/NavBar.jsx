export default function NavBar({ view, setView }) {
  const tabs = [
    { id: 'today', label: 'Today', icon: '📊' },
    { id: 'add', label: 'Add Food', icon: '➕' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <nav className="nav-bar">
      {tabs.map(tab => (
        <button
          key={tab.id}
          className={`nav-tab ${view === tab.id ? 'active' : ''}`}
          onClick={() => setView(tab.id)}
        >
          <span className="nav-icon">{tab.icon}</span>
          <span className="nav-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
