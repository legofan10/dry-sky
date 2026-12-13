import { distanceText, rain, type UnitSystem } from '../core/units.ts';
import type { Summary } from '../types.ts';

interface Props {
  summary: Summary | null;
  units: UnitSystem;
  pinLabel?: string;
}

/** The three numbers: amber for you, blue for upstream. Shows grey blocks while loading. */
export function StatTrio({ summary, units, pinLabel = 'at your pin' }: Props) {
  const cell = (kind: 'you' | 'water', mm: number | null, label: string, sub?: string) => {
    const r = mm == null ? null : rain(mm, units);
    return (
      <div className={`stat ${kind}`}>
        <div className={r ? 'stat-value' : 'stat-value skeleton'}>
          {r ? r.value : '00'}
          <span className="stat-unit">{r ? r.unit : ''}</span>
        </div>
        <div className="stat-label">{label}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    );
  };
  const far =
    summary?.wettestDistanceKm != null && summary.wettestDirection
      ? `${distanceText(summary.wettestDistanceKm, units)} ${summary.wettestDirection}`
      : undefined;
  return (
    <div className="trio" data-testid="trio">
      {cell('you', summary ? summary.pinMm : null, pinLabel)}
      {cell('water', summary ? summary.basinAvgMm : null, 'basin average')}
      {cell('water', summary ? summary.wettestMm : null, 'wettest upstream', far)}
    </div>
  );
}
