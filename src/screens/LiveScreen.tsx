import { useEffect, useMemo, useState } from 'react';
import type { Watch } from '../app/useWatch.ts';
import { LevelChip, LevelDetail } from '../components/LevelChip.tsx';
import { MapView, RAIN_STEPS, rainRamp } from '../components/MapView.tsx';
import { Official } from '../components/Official.tsx';
import { Places } from '../components/Places.tsx';
import { RainBars } from '../components/RainBars.tsx';
import { RouteNote } from '../components/RouteNote.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { StatTrio } from '../components/StatTrio.tsx';
import { Unusual } from '../components/Unusual.tsx';
import { useRoute } from '../components/useRoute.ts';
import { HUGE_BASIN_KM2, MIN_SPACING_KM, TARGET_SAMPLES, TINY_BASIN_KM2, WORDING } from '../config.ts';
import { hourlyBasinAverage, isEmpty, nowIndex, rainVolumeMillionM3, summarise } from '../core/basin.ts';
import { distanceKm, sampleGrid } from '../core/geo.ts';
import { levelOf, officialLevel } from '../core/level.ts';
import { ageText, areaText, distanceText, rainText, type UnitSystem } from '../core/units.ts';
import { NOT_SAFETY, sentence, sentenceKind } from '../core/wording.ts';
import { fetchRain } from '../services/rainfall.ts';
import { fetchWatershed, NoWatershedError } from '../services/watershed.ts';
import type { LngLat, RainSeries, Watershed } from '../types.ts';

type Status = 'idle' | 'outline' | 'rain' | 'ready' | 'error';
type WindowKey = 'past6' | 'past24' | 'next24';

const WINDOWS: { key: WindowKey; label: string }[] = [
  { key: 'past6', label: 'Last 6 h' },
  { key: 'past24', label: 'Last 24 h' },
  { key: 'next24', label: 'Next 24 h' },
];

interface Props {
  pin: LngLat | null;
  units: UnitSystem;
  dark: boolean;
  isSaved: boolean;
  /** The person's places and what the last check of each found. */
  watch: Watch;
  /** True when the person has asked Dry Sky to use the device's location. */
  usingLocation: boolean;
  onLocate: () => void;
  onSearch: () => void;
  onHome: () => void;
  onPin: (at: LngLat, name?: string) => void;
  onToggleSave: () => void;
  onReplay: (id: string) => void;
  onHow: () => void;
}

export function LiveScreen({ pin, units, dark, isSaved, watch, usingLocation, onLocate, onSearch, onHome, onPin, onToggleSave, onReplay, onHow }: Props) {
  const [status, setStatus] = useState<Status>('idle');
  const [watershed, setWatershed] = useState<Watershed | null>(null);
  const [series, setSeries] = useState<RainSeries | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [win, setWin] = useState<WindowKey>('past6');
  const [open, setOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const [floodAlerts, setFloodAlerts] = useState<string[]>([]);

  // A new pin: find the outline, then the rain over it.
  useEffect(() => {
    if (!pin) {
      setStatus('idle');
      setWatershed(null);
      setSeries(null);
      return;
    }
    const abort = new AbortController();
    setStatus('outline');
    setWatershed(null);
    setSeries(null);
    setShared(false);
    setFloodAlerts([]);
    (async () => {
      try {
        const ws = await fetchWatershed(pin, abort.signal);
        if (abort.signal.aborted) return;
        setWatershed(ws);
        setStatus('rain');
        const points = sampleGrid(ws.rings, ws.areaKm2, TARGET_SAMPLES, MIN_SPACING_KM);
        const rain = await fetchRain(pin, points, abort.signal);
        if (abort.signal.aborted) return;
        setSeries(rain);
        setStatus('ready');
      } catch (err) {
        if (abort.signal.aborted || (err as Error).name === 'AbortError') return;
        setError(
          err instanceof NoWatershedError
            ? 'No watershed here. The point may be in the sea or too close to the coast. Try a point on land.'
            : `${(err as Error).message} Replays still work without a connection.`,
        );
        setStatus('error');
      }
    })();
    return () => abort.abort();
  }, [pin, attempt]);

  const view = useMemo(() => {
    if (!series || !pin) return null;
    const idx = nowIndex(series.time, Date.now() / 1000);
    const range: Record<WindowKey, [number, number]> = {
      past6: [idx - 5, idx + 1],
      past24: [idx - 23, idx + 1],
      next24: [idx + 1, idx + 25],
    };
    const summary = summarise(series, pin, range[win][0], range[win][1]);
    const kind = isEmpty(series) ? 'nodata' : sentenceKind(summary);
    const far = summary.wettestDistanceKm != null ? distanceText(summary.wettestDistanceKm, units) : null;
    const official = officialLevel(floodAlerts);
    return {
      idx,
      summary,
      official,
      level: levelOf(summary, kind, official),
      text: sentence(kind, win === 'next24' ? 'future' : 'past', far),
      basin: hourlyBasinAverage(series),
      dots: series.points.map((p, i) => ({ at: p.at, mm: summary.pointTotals[i] })),
    };
  }, [series, pin, win, units, floodAlerts]);

  // The route from the wettest spot down to the pin, traced only when there is rain to follow.
  const raining = !!view && view.summary.wettestMm >= WORDING.littleMm;
  const route = useRoute(raining ? view.summary.wettestAt : null, watershed?.outlet ?? null);

  const share = async () => {
    if (!pin) return;
    const url = `${location.origin}${location.pathname}#/pin/${pin[1].toFixed(4)},${pin[0].toFixed(4)}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Dry Sky', url });
      else await navigator.clipboard.writeText(url);
      setShared(true);
    } catch {
      // The person closed the share sheet. Nothing to do.
    }
  };

  const snapKm = pin && watershed ? distanceKm(pin, watershed.outlet) : 0;
  const coarse = series && (series.model.gridKm == null || series.model.gridKm > 5);

  return (
    <>
      <MapView
        pin={pin}
        watershed={watershed}
        dots={view?.dots ?? []}
        wettestAt={view?.summary.wettestAt ?? null}
        route={route?.line}
        dark={dark}
        onPick={onPin}
      />
      <Sheet open={open} onToggle={setOpen}>
        {status === 'idle' && (
          <div className="stack">
            <p className="sentence">Drop a pin where you are, or where you will be.</p>
            {watch.rows.length > 0 ? (
              <Places watch={watch} units={units} onOpen={(p) => onPin(p.at, p.name)} />
            ) : (
              <p className="muted">
                Dry Sky outlines the land that drains to that point and shows the rain falling on it. A flood can arrive under a dry sky.
              </p>
            )}
            <div className="row">
              {!usingLocation && <button className="btn" onClick={onLocate}>Use my location</button>}
              <button className="btn" onClick={onSearch}>Add a place</button>
            </div>
            <button className="btn primary wide left" onClick={() => onReplay('valencia-2024')}>
              <span>See what happened in Valencia, 29 Oct 2024</span>
              <span aria-hidden="true">›</span>
            </button>
            <p className="caption">Tap anywhere on the map to start, or search for a place. Dry Sky shows rain, not floods, and never tells you a place is safe.</p>
          </div>
        )}

        {(status === 'outline' || status === 'rain') && (
          <div className="stack" aria-live="polite">
            <p className="sentence">
              {status === 'outline'
                ? 'Finding the land that drains here…'
                : `Reading the rain over ${watershed ? areaText(watershed.areaKm2, units) : 'the basin'}…`}
            </p>
            <StatTrio summary={null} units={units} />
          </div>
        )}

        {status === 'error' && (
          <div className="stack" role="alert">
            <p className="sentence">{error}</p>
            <div className="row">
              <button className="btn" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
              <button className="btn" onClick={() => onReplay('valencia-2024')}>Open the Valencia replay</button>
            </div>
          </div>
        )}

        {status === 'ready' && view && series && watershed && (
          <div className="stack">
            <div>
              <LevelChip level={view.level} />
              <p className="sentence" data-testid="sentence" style={{ marginTop: 8 }}>{view.text}</p>
            </div>
            <StatTrio summary={view.summary} units={units} />
            <div className="row">
              <div className="tabs" role="tablist" aria-label="Time window">
                {WINDOWS.map((w) => (
                  <button key={w.key} role="tab" className="tab" aria-selected={win === w.key} onClick={() => setWin(w.key)}>
                    {w.label}
                  </button>
                ))}
              </div>
              <span className="caption">{areaText(watershed.areaKm2, units)} basin</span>
            </div>

            <div className="more stack-lg">
              <LevelDetail level={view.level} official={view.official} tense={win === 'next24' ? 'future' : 'past'} onHow={onHow} />

              <div className="stack">
                <h2 className="label">Rain by hour</h2>
                <RainBars time={series.time} utcOffsetSeconds={series.utcOffsetSeconds} basin={view.basin} pin={series.pin} nowIdx={view.idx} units={units} />
                <div className="legend">
                  <span><i style={{ background: 'var(--water)' }} />Basin average</span>
                  <span><i style={{ background: 'var(--you)' }} />At your pin</span>
                  <span>Paler bars are forecast</span>
                </div>
              </div>

              <div className="stack">
                <h2 className="label">In plain numbers</h2>
                <p>
                  {win === 'next24' ? 'Forecast for the next 24 hours' : `In the ${win === 'past6' ? 'last 6' : 'last 24'} hours`}: about{' '}
                  {rainVolumeMillionM3(view.summary.basinAvgMm, watershed.areaKm2).toFixed(1)} million m³ of rain over the {areaText(watershed.areaKm2, units)} that drain to this
                  point. Much of that soaks into the ground or is held back, so it is not the amount that reaches you.
                </p>
                {view.summary.wettestAt && view.summary.wettestDistanceKm != null && (
                  <p>
                    The wettest sample point had {rainText(view.summary.wettestMm, units)}, {distanceText(view.summary.wettestDistanceKm, units)}{' '}
                    {view.summary.wettestDirection} of your pin (ringed on the map).
                  </p>
                )}
                <div className="swatches" aria-label="Map dot colours">
                  {RAIN_STEPS.map((step, i) => (
                    <span key={step} className="row" style={{ gap: 0 }}>
                      <i style={{ background: rainRamp(dark)[i] }} />
                      <span>{rainText(step, units)}+</span>
                    </span>
                  ))}
                </div>
              </div>

              <RouteNote raining={raining} route={route} units={units} onHow={onHow} />

              <Unusual series={series} nowIdx={view.idx} units={units} />
              {pin && <Official pin={pin} watershed={watershed} series={series} units={units} onFloodAlerts={setFloodAlerts} />}

              <div className="banner">{NOT_SAFETY}</div>
              {coarse && (
                <div className="banner">
                  Rain data here comes from a coarse weather model. Storms smaller than its grid can be missed or put in the wrong place, so upstream detail may be invisible.
                </div>
              )}
              {watershed.areaKm2 < TINY_BASIN_KM2 && (
                <div className="banner">This point drains a very small area. The outline may be wrong. Try moving the pin onto the stream or valley floor.</div>
              )}
              {watershed.areaKm2 > HUGE_BASIN_KM2 && (
                <div className="banner">This is a very large river basin. Water from its far end takes days to arrive, and the outline is drawn at low precision.</div>
              )}
              {snapKm > 0.5 && (
                <p className="caption">The outline starts {distanceText(snapKm, units)} from your pin, at the nearest stream the terrain data knows.</p>
              )}

              <div className="row">
                <button className="btn" onClick={onToggleSave}>{isSaved ? 'Stop watching this place' : 'Watch this place'}</button>
                <button className="btn" onClick={share}>{shared ? 'Link ready' : 'Share'}</button>
                <button className="btn" onClick={onHome}>All my places</button>
              </div>

              <p className="source">
                Rain: {series.model.label}
                {series.model.gridKm ? `, about ${series.model.gridKm} km grid` : ', grid size varies and is often 9 to 25 km'}, via Open-Meteo, fetched{' '}
                {ageText(Date.now() - series.fetchedAt)}. Model output, not measurements. Outline: Global Watersheds (MERIT-Hydro terrain), sampled at{' '}
                {series.points.length} points. <button className="link" onClick={onHow}>How this works</button>
              </p>
            </div>
          </div>
        )}
      </Sheet>
    </>
  );
}
