const STRIPES = ['#83616f', '#a65b45', '#bd7f58', '#d0a662', '#8b9069'];

// Rainbow arch for a top corner of the screen; purely decorative.
export function Arch({ side }) {
  return (
    <svg className={`arch ${side}`} viewBox="0 0 94 94" aria-hidden="true">
      {STRIPES.map((color, i) => (
        <circle key={color} cx={side === 'left' ? 0 : 94} cy="0" r={88 - i * 12} fill="none" stroke={color} strokeWidth="12.5" />
      ))}
    </svg>
  );
}

export function Daisy() {
  return (
    <svg className="daisy" viewBox="0 0 64 64" aria-hidden="true">
      <g transform="translate(32 32) rotate(10)">
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cy="-18" rx="7.8" ry="12.8" fill="#bd7f58" transform={`rotate(${i * 45})`} />
        ))}
        <circle r="9" fill="#5a4334" />
      </g>
    </svg>
  );
}
