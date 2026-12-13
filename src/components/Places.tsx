import { useState } from 'react';
import type { Watch } from '../app/useWatch.ts';
import { placeKey } from '../app/useWatch.ts';
import { WATCH_MAX } from '../config.ts';
import { ageText, rainText, type UnitSystem } from '../core/units.ts';
import { watchOrder, watchText } from '../core/watch.ts';
import { alertPermission, askForAlerts } from '../services/notify.ts';
import type { SavedPlace } from '../storage/local.ts';
import { LevelChip } from './LevelChip.tsx';

interface Props {
  watch: Watch;
  units: UnitSystem;
  onOpen: (place: SavedPlace) => void;
}

/**
 * The person's places, like the list in a weather app: where they are, plus the
 * places they chose to watch, each with its step, its sentence and its three numbers.
 */
export function Places({ watch, units, onOpen }: Props) {
  const [permission, setPermission] = useState(alertPermission);
  if (watch.rows.length === 0) return null;

  const done = watch.rows.filter((r) => r.result);
  const ordered = [
    ...done.sort((a, b) =>
      watchOrder(
        { headline: a.result!.headline, warnings: a.result!.floodAlerts.length, level: a.result!.level },
        { headline: b.result!.headline, warnings: b.result!.floodAlerts.length, level: b.result!.level },
      ),
    ),
    ...watch.rows.filter((r) => !r.result),
  ];

  return (
    <div className="stack" data-testid="watchlist">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2 className="label">Your places</h2>
        <button className="link label" onClick={watch.run} disabled={watch.checking}>{watch.checking ? 'Checking…' : 'Check now'}</button>
      </div>
      <ul className="facts">
        {ordered.map(({ place, result, error }) => {
          const s = result?.headline.summary;
          return (
            <li key={placeKey(place)}>
              <button className={result && result.level > 1 ? 'fact watch flagged' : 'fact watch'} onClick={() => onOpen(place)}>
                <span className="row" style={{ justifyContent: 'space-between' }}>
                  <strong>{place.name}</strong>
                  {result && <LevelChip level={result.level} />}
                </span>
                {result && result.floodAlerts.length > 0 && <span>Official: {result.floodAlerts[0].event} in effect</span>}
                {result && <span>{watchText(result.headline)}</span>}
                {s && result.headline.kind !== 'nodata' && (
                  <span className="caption">
                    At the pin {rainText(s.pinMm, units)}, basin average {rainText(s.basinAvgMm, units)}, wettest point {rainText(s.wettestMm, units)}
                  </span>
                )}
                {!result && <span className="caption">{error ?? 'Checking…'}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="caption">
        {watch.lastRun ? `Checked ${ageText(Date.now() - watch.lastRun)}. ` : ''}Dry Sky checks these places when you open it and every half hour while it stays open. It cannot
        alert you while it is closed.{watch.more ? ` Only the first ${WATCH_MAX} places are checked.` : ''}
      </p>
      {permission === 'default' && (
        <button className="btn wide" onClick={async () => setPermission(await askForAlerts())}>Turn on alerts on this device</button>
      )}
      {permission === 'granted' && <p className="caption">Alerts are on for this device. They appear when a place moves up a step, while Dry Sky is open in front or in the background.</p>}
      {permission === 'denied' && <p className="caption">Alerts are blocked for this site in your browser settings. Changes still show here and in a band at the top.</p>}
    </div>
  );
}
