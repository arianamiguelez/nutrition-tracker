const TABS = [
  { id: 'today', label: 'Today', icon: <path d="M4 20V10M12 20V4M20 20v-7" /> },
  { id: 'add', label: 'Add Food', icon: <path d="M12 5v14M5 12h14" /> },
  {
    id: 'weight',
    label: 'Weight',
    icon: <><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M7.5 10.5a6 6 0 0 1 9 0L14 13h-4z" /></>,
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <><path d="M4 7h2.4M11.6 7H20M4 17h8.4M17.6 17H20" /><circle cx="9" cy="7" r="2.6" /><circle cx="15" cy="17" r="2.6" /></>,
  },
];

export default function NavBar({ view, setView }) {
  return (
    <nav className="nav-bar">
      {TABS.map(tab => (
        <button
          key={tab.id}
          className={`nav-tab ${view === tab.id ? 'active' : ''}`}
          onClick={() => setView(tab.id)}
          aria-current={view === tab.id ? 'page' : undefined}
        >
          <svg className="line-icon" viewBox="0 0 24 24" aria-hidden="true">{tab.icon}</svg>
          <span className="nav-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
