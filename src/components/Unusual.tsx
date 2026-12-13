import { useEffect, useRef, useState } from 'react';
import { HISTORY_POINTS } from '../config.ts';
import { dayLabel, rankAgainst, rankText, spreadIndexes } from '../core/rarity.ts';
import { rainText, type UnitSystem } from '../core/units.ts';
import { fetchHistory, type History } from '../services/history.ts';
import type { RainSeries } from '../types.ts';

interface Props {
  series: RainSeries;
  nowIdx: number;
  units: UnitSystem;
}

/** Mean, over the chosen points, of the rain in hours [from, to). */
function windowMean(series: RainSeries, indexes: number[], from: number, to: number): number {
  let total = 0;
  for (const i of indexes) {
    const mm = series.points[i].mm;
    for (let h = Math.max(0, from); h < Math.min(mm.length, to); h++) total += mm[h] ?? 0;
  }
  return indexes.length ? total / indexes.length : 0;
}

/**
 * "How unusual is this?" Compares the basin's rain with about two years of the same
 * weather model's archive for the same basin. It runs only when asked, because the
 * archive request is large.
 */
export function Unusual({ series, nowIdx, units }: Props) {
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [history, setHistory] = useState<History | null>(null);
  const [error, setError] = useState('');
  const abort = useRef<AbortController | null>(null);

  // A new pin or fresh data: start over.
  useEffect(() => {
    setState('idle');
    setHistory(null);
    return () => abort.current?.abort();
  }, [series]);

  const indexes = spreadIndexes(series.points.length, HISTORY_POINTS);

  const compare = async () => {
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    setState('loading');
    try {
      const h = await fetchHistory(indexes.map((i) => series.points[i].at), series.model, ctl.signal);
      if (ctl.signal.aborted) return;
      setHistory(h);
      setState('ready');
    } catch (err) {
      if (ctl.signal.aborted || (err as Error).name === 'AbortError') return;
      setError((err as Error).message);
      setState('error');
    }
  };

  const rows = history
    ? ([
        { label: 'Last 24 hours', tense: 'past' as const, mm: windowMean(series, indexes, nowIdx - 23, nowIdx + 1) },
        { label: 'Next 24 hours (forecast)', tense: 'future' as const, mm: windowMean(series, indexes, nowIdx + 1, nowIdx + 25) },
      ]).map((r) => ({ ...r, rank: rankAgainst(history.days, r.mm) }))
    : [];
  const first = rows[0]?.rank;

  return (
    <div className="stack" data-testid="unusual">
      <h2 className="label">How unusual is this?</h2>
      {state === 'idle' && (
        <>
          <p>Compare the rain over this basin with the same basin's last two years.</p>
          <button className="btn" onClick={compare}>Compare with the last two years</button>
          <p className="caption">Reads about two years of archived data. The first time can take up to a minute.</p>
        </>
      )}
      {state === 'loading' && <p aria-live="polite">Reading two years of archived rain for this basin. This can take up to a minute…</p>}
      {state === 'error' && (
        <>
          <p role="alert">{error}</p>
          <button className="btn" onClick={compare}>Try again</button>
        </>
      )}
      {state === 'ready' && history && first && (
        <>
          {rows.map((r) => (
            <p key={r.label}>
              <strong>{r.label}: {rainText(r.mm, units)}.</strong> {rankText(r.rank, r.mm, r.tense)}
            </p>
          ))}
          {first.wettest && (
            <p>
              The wettest day on record here was {dayLabel(first.wettest.t, history.utcOffsetSeconds)}, with {rainText(first.wettest.mm, units)}.
            </p>
          )}
          <p className="caption">
            This is a rank, not a chance of flooding. "On record" means {first.total.toLocaleString('en-US')} calendar days of archived {series.model.label} model
            output{first.first != null && first.last != null ? `, ${dayLabel(first.first, history.utcOffsetSeconds)} to ${dayLabel(first.last, history.utcOffsetSeconds)}` : ''},
            averaged over {indexes.length} points in this basin. Two years is too short to say how rare a storm is in the long run, and a rolling 24 hours can
            hold slightly more than a calendar day.
          </p>
        </>
      )}
    </div>
  );
}
