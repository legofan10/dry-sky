import { useCallback, useEffect, useRef, useState } from 'react';
import { WATCH_EVERY_MS, WATCH_MAX } from '../config.ts';
import { ageText, rainText, type UnitSystem } from '../core/units.ts';
import { watchOrder, watchText } from '../core/watch.ts';
import { checkPlace, type WatchResult } from '../services/watchCheck.ts';
import type { SavedPlace } from '../storage/local.ts';

interface Props {
  places: SavedPlace[];
  units: UnitSystem;
  onOpen: (place: SavedPlace) => void;
}

type Row = { place: SavedPlace; result?: WatchResult; error?: string };
const keyOf = (p: SavedPlace) => `${p.at[0]},${p.at[1]}`;

/**
 * The watch list: every saved place is re-checked when the app opens and every
 * half hour while it stays open. It cannot check while the app is closed.
 */
export function WatchList({ places, units, onOpen }: Props) {
  const watched = places.slice(0, WATCH_MAX);
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [checking, setChecking] = useState(false);
  const [lastRun, setLastRun] = useState(0);
  const abort = useRef<AbortController | null>(null);
  const placesKey = watched.map(keyOf).join('|');

  const run = useCallback(async () => {
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    setChecking(true);
    // One place at a time, to be gentle on the free data services.
    for (const place of watched) {
      if (ctl.signal.aborted) return;
      try {
        const result = await checkPlace(place, ctl.signal);
        if (ctl.signal.aborted) return;
        setRows((r) => ({ ...r, [keyOf(place)]: { place, result } }));
      } catch (err) {
        if (ctl.signal.aborted || (err as Error).name === 'AbortError') return;
        setRows((r) => ({ ...r, [keyOf(place)]: { place, error: 'Could not check this place just now.' } }));
      }
    }
    setLastRun(Date.now());
    setChecking(false);
    // `watched` is rebuilt on every draw; placesKey says when it really changed.
  }, [placesKey]);

  useEffect(() => {
    if (watched.length === 0) return;
    run();
    const timer = setInterval(() => document.visibilityState === 'visible' && run(), WATCH_EVERY_MS);
    return () => {
      clearInterval(timer);
      abort.current?.abort();
    };
  }, [run]);

  // Coming back to the app after a while: check again straight away.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && lastRun && Date.now() - lastRun > WATCH_EVERY_MS) run();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [run, lastRun]);

  if (watched.length === 0) return null;

  const list = watched.map((place) => rows[keyOf(place)] ?? { place });
  const done = list.filter((r) => r.result);
  const ordered = [
    ...done.sort((a, b) =>
      watchOrder(
        { headline: a.result!.headline, warnings: a.result!.floodAlerts.length },
        { headline: b.result!.headline, warnings: b.result!.floodAlerts.length },
      ),
    ),
    ...list.filter((r) => !r.result),
  ];

  return (
    <div className="stack" data-testid="watchlist">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2 className="label">Your watch list</h2>
        <button className="link label" onClick={run} disabled={checking}>{checking ? 'Checking…' : 'Check now'}</button>
      </div>
      <ul className="facts">
        {ordered.map(({ place, result, error }) => {
          const s = result?.headline.summary;
          const flagged = !!result && (result.floodAlerts.length > 0 || result.headline.kind === 'hotspot' || result.headline.kind === 'upstream');
          return (
            <li key={keyOf(place)}>
              <button className={flagged ? 'fact watch flagged' : 'fact watch'} onClick={() => onOpen(place)}>
                <strong>{place.name}</strong>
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
        {lastRun ? `Checked ${ageText(Date.now() - lastRun)}. ` : ''}Dry Sky checks these places when you open it and every half hour while it stays open. It cannot
        alert you while it is closed.{places.length > WATCH_MAX ? ` Only the first ${WATCH_MAX} places are checked.` : ''}
      </p>
    </div>
  );
}
