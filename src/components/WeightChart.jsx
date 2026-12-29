import { useState } from 'react';

const W = 320;
const H = 190;
const PLOT = { left: 36, right: 308, top: 12, bottom: 160 };
const STEPS = [0.5, 1, 2, 5, 10, 20, 50, 100];
const MAX_DOTS = 31;

const toTime = date => new Date(date + 'T12:00:00').getTime();

// Round gridline values that surround the data, about 3 to 5 of them.
function getTicks(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = STEPS.find(s => (max - min) / s <= 3) ?? STEPS.at(-1);
  let low = Math.floor(min / step) * step;
  let high = Math.ceil(max / step) * step;
  if (high - low < step * 2) {
    if (min - low < step / 2) low -= step;
    if (high - low < step * 2) high += step;
  }
  return Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step);
}

export default function WeightChart({ entries, target, formatDay }) {
  const [pickedDate, setPickedDate] = useState(null);

  const ticks = getTicks([...entries.map(e => e.kg), ...(target ? [target] : [])]);
  const low = ticks[0];
  const high = ticks.at(-1);
  const start = toTime(entries[0].date);
  const span = toTime(entries.at(-1).date) - start;

  const y = kg => PLOT.bottom - ((kg - low) / (high - low)) * (PLOT.bottom - PLOT.top);
  const points = entries.map(e => ({
    ...e,
    x: span ? PLOT.left + 8 + ((toTime(e.date) - start) / span) * (PLOT.right - PLOT.left - 8) : (PLOT.left + PLOT.right) / 2,
    y: y(e.kg),
  }));

  const pickedIndex = points.findIndex(p => p.date === pickedDate);
  const index = pickedIndex === -1 ? points.length - 1 : pickedIndex;
  const active = points[index];
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  function pickNearest(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * W;
    const nearest = points.reduce((best, p) => (Math.abs(p.x - x) < Math.abs(best.x - x) ? p : best));
    setPickedDate(nearest.date);
  }

  function handleKeyDown(e) {
    const next = { ArrowLeft: index - 1, ArrowDown: index - 1, ArrowRight: index + 1, ArrowUp: index + 1, Home: 0, End: points.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setPickedDate(points[Math.min(Math.max(next, 0), points.length - 1)].date);
  }

  return (
    <div className="weight-chart">
      <p className="weight-readout">
        <strong>{active.kg.toFixed(1)} kg</strong> {formatDay(active.date)}
      </p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="slider"
        tabIndex={0}
        aria-label="Weight over time"
        aria-valuemin={0}
        aria-valuemax={points.length - 1}
        aria-valuenow={index}
        aria-valuetext={`${active.kg.toFixed(1)} kilograms, ${formatDay(active.date)}`}
        onPointerDown={pickNearest}
        onPointerMove={pickNearest}
        onKeyDown={handleKeyDown}
      >
        {ticks.map(tick => (
          <g key={tick}>
            <line className="weight-grid" x1={PLOT.left} x2={PLOT.right} y1={y(tick)} y2={y(tick)} />
            <text className="weight-axis" x={PLOT.left - 6} y={y(tick) + 4} textAnchor="end">{tick}</text>
          </g>
        ))}
        {target && (
          <>
            <line className="weight-target" x1={PLOT.left} x2={PLOT.right} y1={y(target)} y2={y(target)} />
            <text className="weight-axis" x={PLOT.left + 4} y={y(target) + (y(target) > PLOT.top + 20 ? -5 : 15)}>Target {target} kg</text>
          </>
        )}
        {span > 0 && (
          <>
            <path className="weight-area" d={`${line} L${points.at(-1).x} ${PLOT.bottom} L${points[0].x} ${PLOT.bottom} Z`} />
            <path className="weight-line" d={line} />
          </>
        )}
        {points.length > 1 && <line className="weight-cursor" x1={active.x} x2={active.x} y1={PLOT.top} y2={PLOT.bottom} />}
        {points.length <= MAX_DOTS && points.map(p => <circle key={p.date} className="weight-dot" cx={p.x} cy={p.y} r="4" />)}
        <circle className="weight-dot active" cx={active.x} cy={active.y} r="6" />
        {span > 0 ? (
          <>
            <text className="weight-axis" x={PLOT.left} y={H - 8}>{formatDay(entries[0].date)}</text>
            <text className="weight-axis" x={PLOT.right} y={H - 8} textAnchor="end">{formatDay(entries.at(-1).date)}</text>
          </>
        ) : (
          <text className="weight-axis" x={active.x} y={H - 8} textAnchor="middle">{formatDay(active.date)}</text>
        )}
      </svg>
    </div>
  );
}
