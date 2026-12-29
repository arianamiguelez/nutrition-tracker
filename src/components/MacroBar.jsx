export default function MacroBar({ label, value, goal, color, unit = 'g' }) {
  const pct = Math.min((value / goal) * 100, 100);
  const over = value > goal;

  return (
    <div className="macro-bar-wrap">
      <div className="macro-bar-header">
        <span className="macro-bar-label">{label}</span>
        <span className={`macro-bar-value ${over ? 'over' : ''}`}>
          <strong>{value}{unit}</strong>
          <span className="macro-bar-goal"> / {goal}{unit}</span>
        </span>
      </div>
      <div className="macro-bar-track">
        <div
          className="macro-bar-fill"
          style={{
            width: `${pct}%`,
            background: over ? 'var(--danger)' : color,
          }}
        />
      </div>
    </div>
  );
}
