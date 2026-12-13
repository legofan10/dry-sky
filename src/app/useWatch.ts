import { useCallback, useEffect, useRef, useState } from 'react';
import { WATCH_EVERY_MS, WATCH_MAX } from '../config.ts';
import { LEVEL_NAME } from '../core/level.ts';
import { watchText } from '../core/watch.ts';
import { showAlert } from '../services/notify.ts';
import { checkPlace, type WatchResult } from '../services/watchCheck.ts';
import { loadAlerted, storeAlerted, type SavedPlace } from '../storage/local.ts';

export interface WatchRow {
  place: SavedPlace;
  result?: WatchResult;
  error?: string;
}

export const placeKey = (p: SavedPlace) => `${p.at[0]},${p.at[1]}`;

/**
 * Keeps an eye on the person's places for as long as the app is open, whatever
 * screen is showing: once shortly after opening, then every half hour, and again
 * when the person comes back to the app after a while.
 *
 * When a place moves up to step 2 or 3 it is returned in `news` (shown as a band
 * across the top) and, if the person allowed alerts on this device, sent as a
 * notification. Nothing here can run while the app is closed.
 */
export function useWatch(places: SavedPlace[]) {
  const watched = places.slice(0, WATCH_MAX);
  const [rows, setRows] = useState<Record<string, WatchRow>>({});
  const [checking, setChecking] = useState(false);
  const [lastRun, setLastRun] = useState(0);
  const [news, setNews] = useState<WatchRow[]>([]);
  const abort = useRef<AbortController | null>(null);
  const key = watched.map(placeKey).join('|');

  const run = useCallback(async () => {
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    setChecking(true);
    const fresh: WatchRow[] = [];
    // One place at a time, to be gentle on the free data services.
    for (const place of watched) {
      if (ctl.signal.aborted) return;
      let row: WatchRow;
      try {
        row = { place, result: await checkPlace(place, ctl.signal) };
      } catch (err) {
        if (ctl.signal.aborted || (err as Error).name === 'AbortError') return;
        row = { place, error: 'Could not check this place just now.' };
      }
      if (ctl.signal.aborted) return;
      fresh.push(row);
      setRows((r) => ({ ...r, [placeKey(place)]: row }));
    }

    // Tell the person only when a place has moved UP a step since we last told them.
    const told = loadAlerted();
    const next: Record<string, number> = {};
    const risen: WatchRow[] = [];
    for (const row of fresh) {
      if (!row.result) continue;
      const k = placeKey(row.place);
      next[k] = row.result.level;
      if (row.result.level >= 2 && row.result.level > (told[k] ?? 1)) risen.push(row);
    }
    storeAlerted(next);
    if (risen.length) {
      setNews(risen);
      for (const row of risen) {
        void showAlert(`${row.place.name}: ${LEVEL_NAME[row.result!.level]}`, `${watchText(row.result!.headline)}. Open Dry Sky to see the rain upstream.`, placeKey(row.place));
      }
    }
    setLastRun(Date.now());
    setChecking(false);
    // `watched` is rebuilt on every draw; `key` says when the list really changed.
  }, [key]);

  useEffect(() => {
    if (watched.length === 0) return;
    // A short wait, so the screen the person is looking at gets its own data first.
    const first = setTimeout(run, 4000);
    const timer = setInterval(() => document.visibilityState === 'visible' && run(), WATCH_EVERY_MS);
    return () => {
      clearTimeout(first);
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

  return {
    rows: watched.map((place) => rows[placeKey(place)] ?? { place }),
    checking,
    lastRun,
    run,
    news,
    clearNews: () => setNews([]),
    /** True when the list is longer than we check. */
    more: places.length > WATCH_MAX,
  };
}

export type Watch = ReturnType<typeof useWatch>;
