import { useEffect, useState } from 'react';
import { spreadIndexes } from '../core/rarity.ts';
import { distanceKm, round } from '../core/geo.ts';
import { ageText, changeText, distanceText, stageText, type UnitSystem } from '../core/units.ts';
import { fetchAlerts, inUsBounds, type AlertResult } from '../services/alerts.ts';
import { categoryText, fetchGauges, type Gauge, type GaugeResult } from '../services/gauges.ts';
import type { LngLat, RainSeries, Watershed } from '../types.ts';

interface Props {
  pin: LngLat;
  watershed: Watershed;
  series: RainSeries;
  units: UnitSystem;
  /** Tells the screen which official flood alerts are in effect, so the step label can use them. */
  onFloodAlerts?: (events: string[]) => void;
}

type Loaded<T> = { state: 'loading' } | { state: 'ready'; data: T } | { state: 'error'; message: string };

/** Two points upstream to ask about: the sample point farthest from the pin and one from the middle. */
function upstreamPoints(pin: LngLat, series: RainSeries): LngLat[] {
  const pts = series.points.map((p) => p.at);
  if (pts.length === 0) return [];
  let far = pts[0];
  for (const p of pts) if (distanceKm(pin, p) > distanceKm(pin, far)) far = p;
  const mid = pts[spreadIndexes(pts.length, 1)[0]];
  return mid === far ? [far] : [far, mid];
}

const until = (ms: number) => new Date(ms).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });

function GaugeRow({ g, units }: { g: Gauge; units: UnitSystem }) {
  const flood = g.stages?.minor ?? null;
  const c1 = changeText(g.change1hFt, units);
  const c3 = changeText(g.change3hFt, units);
  const trend =
    c1 && c3 ? (c1 === 'steady' && c3 === 'steady' ? 'Steady over the last 3 hours' : `${c1[0].toUpperCase()}${c1.slice(1)} in the last hour, ${c3} in 3 hours`) : null;
  return (
    <li className="fact">
      <strong>{g.name}</strong>
      <span>
        {stageText(g.stageFt, units)} on the gauge. {categoryText(g.category)}
        {flood != null ? ` (flooding starts at ${stageText(flood, units)})` : ''}.
      </span>
      {trend && <span>{trend}.</span>}
      <span className="caption">
        {g.distanceKm < 0.5 ? 'At your pin' : `${distanceText(g.distanceKm, units)} away, ${g.upstream ? 'upstream of your pin' : 'near your pin but not upstream'}`}. Measured {ageText(Date.now() - g.observedAt)}.
      </span>
    </li>
  );
}

/**
 * Official information for the pin and the land above it: warnings in effect and
 * measured river levels. Real measurements and real warnings, United States only.
 */
export function Official({ pin, watershed, series, units, onFloodAlerts }: Props) {
  const us = inUsBounds(pin);
  const [alerts, setAlerts] = useState<Loaded<AlertResult>>({ state: 'loading' });
  const [gauges, setGauges] = useState<Loaded<GaugeResult>>({ state: 'loading' });

  useEffect(() => {
    if (!us) return;
    const abort = new AbortController();
    setAlerts({ state: 'loading' });
    setGauges({ state: 'loading' });
    const fail = (set: (v: { state: 'error'; message: string }) => void) => (err: Error) => {
      if (!abort.signal.aborted && err.name !== 'AbortError') set({ state: 'error', message: err.message });
    };
    fetchAlerts(pin, upstreamPoints(pin, series), abort.signal)
      .then((data) => {
        if (abort.signal.aborted) return;
        setAlerts({ state: 'ready', data });
        onFloodAlerts?.(data.alerts.filter((a) => a.flood).map((a) => a.event));
      })
      .catch(fail(setAlerts));
    fetchGauges(pin, watershed, abort.signal)
      .then((data) => !abort.signal.aborted && setGauges({ state: 'ready', data }))
      .catch(fail(setGauges));
    return () => abort.abort();
    // The series changes when the pin changes, and that is when we ask again.
  }, [pin, watershed, series, us]);

  if (!us) {
    return (
      <div className="stack" data-testid="official">
        <h2 className="label">Official warnings and river gauges</h2>
        <p>
          Dry Sky reads official warnings and river gauges for the United States only so far. Here, check your national weather service. The World
          Meteorological Organization lists them at{' '}
          <a href="https://severeweather.wmo.int/" target="_blank" rel="noreferrer">severeweather.wmo.int</a>.
        </p>
      </div>
    );
  }

  const covered = alerts.state !== 'ready' || alerts.data.covered;
  return (
    <div className="stack-lg" data-testid="official">
      <div className="stack">
        <h2 className="label">Official warnings</h2>
        {alerts.state === 'loading' && <p className="caption">Asking the US National Weather Service…</p>}
        {alerts.state === 'error' && <p>{alerts.message} Check weather.gov directly.</p>}
        {alerts.state === 'ready' && !alerts.data.covered && <p>This point is outside the area the US National Weather Service covers.</p>}
        {alerts.state === 'ready' && alerts.data.covered && alerts.data.alerts.length === 0 && (
          <p>None in effect at your pin or at the upstream points checked. Warnings can be issued at any time.</p>
        )}
        {alerts.state === 'ready' && alerts.data.alerts.length > 0 && (
          <ul className="facts">
            {alerts.data.alerts.slice(0, 5).map((a) => (
              <li key={a.id} className={a.flood ? 'fact flagged' : 'fact'}>
                <strong>{a.event}</strong>
                <span>
                  In effect {a.where === 'pin' ? 'at your pin' : 'upstream of your pin'}
                  {a.until ? `, until ${until(a.until)} (your device's time)` : ''}.
                </span>
                <span className="caption">{a.sender}{a.area ? `. ${a.area}` : ''}</span>
              </li>
            ))}
          </ul>
        )}
        {covered && (
          <p className="source">
            Source: US National Weather Service.{' '}
            <a href={`https://forecast.weather.gov/MapClick.php?lat=${round(pin[1], 4)}&lon=${round(pin[0], 4)}`} target="_blank" rel="noreferrer">
              Full text at weather.gov
            </a>
          </p>
        )}
      </div>

      <div className="stack">
        <h2 className="label">Measured river levels</h2>
        {gauges.state === 'loading' && <p className="caption">Looking for river gauges upstream…</p>}
        {gauges.state === 'error' && <p>{gauges.message}</p>}
        {gauges.state === 'ready' && gauges.data.gauges.length === 0 && (
          <p>No gauge with a fresh reading inside this basin or within 10 km of the pin. Most small streams have no gauge.</p>
        )}
        {gauges.state === 'ready' && gauges.data.gauges.length > 0 && (
          <>
            <ul className="facts">
              {gauges.data.gauges.map((g) => <GaugeRow key={g.id} g={g} units={units} />)}
            </ul>
            <p className="source">
              Measured by gauges, not modelled. The level is the height on each gauge's own scale, not the depth of water where you stand. Source: US National
              Water Prediction Service (NOAA) and USGS.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
