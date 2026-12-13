/**
 * Two checks behind the decision NOT to show an arrival time (docs/DECISIONS.md D15).
 *
 *   NODE_USE_ENV_PROXY=1 node scripts/arrival-check.ts
 *
 * 1. How fast did the July 2025 Guadalupe flood wave move between river gauges?
 *    Channel distances are traced with the same code the app uses; the times are the
 *    US National Weather Service's crest and flood-stage times for each gauge.
 * 2. Would a simple arrival estimate have been right in our three replays?
 *    For every sample point, shift its hourly model rain by (channel distance / speed)
 *    and see when half of the rain that had fallen so far would be "due" at the pin.
 *    Channel distance here is straight-line distance times 1.4, the middle of what we
 *    measured on five traced routes (1.18 to 1.48).
 *
 * Writes docs/arrival-check.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { FLOWPATH_API } from '../src/config.ts';
import { distanceKm, round } from '../src/core/geo.ts';
import { chainSegments, routeTo } from '../src/core/route.ts';
import { parseFlowpath } from '../src/services/flowpath.ts';
import type { LngLat, Replay } from '../src/types.ts';

const hours = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 3_600_000;

// Gauge positions from the NOAA gauge list; times from the NWS Austin/San Antonio monthly
// hydrology report for July 2025 (form E-5), local time (UTC-5).
const GAUGES: Record<string, { at: LngLat; floodStage: string; crest: string }> = {
  Hunt: { at: [-99.3217, 30.0699], floodStage: '2025-07-04T03:00-05:00', crest: '2025-07-04T05:10-05:00' },
  Kerrville: { at: [-99.1631, 30.0531], floodStage: '2025-07-04T05:45-05:00', crest: '2025-07-04T06:45-05:00' },
  Comfort: { at: [-98.8927, 29.9694], floodStage: '2025-07-04T09:20-05:00', crest: '2025-07-04T11:00-05:00' },
};

async function channelKm(from: LngLat, to: LngLat): Promise<number> {
  const response = await fetch(`${FLOWPATH_API}?lat=${from[1]}&lng=${from[0]}&precision=high`);
  if (!response.ok) throw new Error(`flow path service answered ${response.status}`);
  const route = routeTo(chainSegments(parseFlowpath(await response.json()), from), from, to, 1.5);
  if (!route) throw new Error('the traced route does not pass the downstream gauge');
  return route.km;
}

const wave = [];
for (const [up, down] of [['Hunt', 'Kerrville'], ['Kerrville', 'Comfort'], ['Hunt', 'Comfort']]) {
  const km = await channelKm(GAUGES[up].at, GAUGES[down].at);
  const straight = distanceKm(GAUGES[up].at, GAUGES[down].at);
  const onsetH = hours(GAUGES[up].floodStage, GAUGES[down].floodStage);
  const crestH = hours(GAUGES[up].crest, GAUGES[down].crest);
  wave.push({
    reach: `${up} to ${down}`,
    channelKm: round(km, 1),
    straightKm: round(straight, 1),
    floodStageHours: round(onsetH, 2),
    floodStageKmPerHour: round(km / onsetH, 1),
    crestHours: round(crestH, 2),
    crestKmPerHour: round(km / crestH, 1),
  });
}
console.table(wave);

const WINDING = 1.4;
const SPEEDS_M_S = [3.5, 2.5, 1.5];
const REPLAYS: { id: string; offsetHours: number; whatHappened: string }[] = [
  { id: 'valencia-2024', offsetHours: 1, whatHappened: 'water in the streets of Paiporta at 18:55' },
  { id: 'texas-2025-kerrville', offsetHours: -5, whatHappened: 'river at Kerrville reached flood stage at 05:45 and crested at 06:45' },
  { id: 'texas-2025-comfort', offsetHours: -5, whatHappened: 'river at Comfort reached flood stage at 09:20 and crested at 11:00' },
];
const clock = (t: number, offsetHours: number) => {
  const d = new Date((t + offsetHours * 3600) * 1000);
  return `${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
};

const arrival = [];
for (const { id, offsetHours, whatHappened } of REPLAYS) {
  const replay = JSON.parse(readFileSync(new URL(`../src/data/replays/${id}.json`, import.meta.url), 'utf8')) as Replay;
  const { series, pin, startIndex } = replay;
  const row: Record<string, string> = { replay: id, lookingAt: clock(series.time[startIndex], offsetHours) };
  for (const speed of SPEEDS_M_S) {
    const due: [number, number][] = [];
    let total = 0;
    for (const p of series.points) {
      const delay = (distanceKm(pin, p.at) * WINDING * 1000) / speed;
      for (let h = 0; h <= startIndex; h++) {
        const mm = p.mm[h] ?? 0;
        if (mm > 0) { due.push([series.time[h] - 1800 + delay, mm]); total += mm; }
      }
    }
    due.sort((a, b) => a[0] - b[0]);
    let sum = 0, half = NaN;
    for (const [t, mm] of due) { sum += mm; if (sum >= total / 2) { half = t; break; } }
    row[`halfDueAt_${speed}m_s`] = clock(half, offsetHours);
  }
  row.whatHappened = whatHappened;
  arrival.push(row);
}
console.table(arrival);

writeFileSync(
  new URL('../docs/arrival-check.json', import.meta.url),
  JSON.stringify({ generatedAt: new Date().toISOString(), windingFactor: WINDING, floodWaveBetweenGauges: wave, arrivalEstimateAtReplayStart: arrival }, null, 2) + '\n',
);
