import { useState } from 'react';
import { clock, rainText, type UnitSystem } from '../core/units.ts';

interface Props {
  time: number[];
  utcOffsetSeconds: number;
  /** Basin-average mm per hour. */
  basin: number[];
  /** Pin mm per hour. */
  pin: (number | null)[];
  /** Index of the current hour. Bars after it are forecast (or "not yet happened" in a replay). */
  nowIdx: number;
  units: UnitSystem;
}

const W = 340, H = 132, TOP = 8, BOTTOM = 22;

/** Hourly rain: blue bars for the basin average, an amber line for the pin. Plain SVG, no chart library. */
export function RainBars({ time, utcOffsetSeconds, basin, pin, nowIdx, units }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const n = time.length;
  if (n === 0) return null;
  const max = Math.max(2, ...basin, ...pin.map((v) => v ?? 0));
  const slot = W / n;
  const y = (mm: number) => TOP + (H - TOP - BOTTOM) * (1 - mm / max);
  const base = H - BOTTOM;
  const line = pin.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i * slot + slot / 2).toFixed(1)},${y(v ?? 0).toFixed(1)}`).join(' ');
  const nowX = (nowIdx + 1) * slot;
  const shown = picked ?? nowIdx;
  const pick = (clientX: number, target: SVGSVGElement) => {
    const box = target.getBoundingClientRect();
    const i = Math.floor(((clientX - box.left) / box.width) * n);
    setPicked(Math.max(0, Math.min(n - 1, i)));
  };

  return (
    <div>
      <svg
        className="bars"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Rain by hour. Bars show the basin average, the line shows rain at the pin."
        onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
        onPointerMove={(e) => e.buttons > 0 && pick(e.clientX, e.currentTarget)}
      >
        {picked != null && <rect className="picked" x={picked * slot} y={TOP} width={slot} height={base - TOP} />}
        {basin.map((mm, i) => (
          <rect
            key={i}
            className={i > nowIdx ? 'bar future' : 'bar'}
            x={i * slot + 0.75}
            y={y(mm)}
            width={Math.max(1, slot - 1.5)}
            height={Math.max(0, base - y(mm))}
            rx={1}
          />
        ))}
        <path className="pin-line" d={line} />
        <line className="axis" x1={0} x2={W} y1={base} y2={base} />
        {nowIdx >= 0 && nowIdx < n - 1 && <line className="now" x1={nowX} x2={nowX} y1={TOP} y2={base} />}
        <text x={0} y={H - 5}>{clock(time[0] - 3600, utcOffsetSeconds)}</text>
        {nowIdx > 3 && nowIdx < n - 4 && (
          <text x={nowX} y={H - 5} textAnchor="middle">{clock(time[nowIdx], utcOffsetSeconds)}</text>
        )}
        <text x={W} y={H - 5} textAnchor="end">{clock(time[n - 1], utcOffsetSeconds)}</text>
      </svg>
      <p className="caption" aria-live="polite">
        {shown >= 0 && shown < n
          ? `Hour to ${clock(time[shown], utcOffsetSeconds)}: basin average ${rainText(basin[shown], units)}, at the pin ${rainText(pin[shown] ?? 0, units)}`
          : 'Tap a bar for the exact values.'}
      </p>
    </div>
  );
}
