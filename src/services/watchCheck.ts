import { MIN_SPACING_KM, TARGET_SAMPLES } from '../config.ts';
import { isEmpty, nowIndex, summarise } from '../core/basin.ts';
import { sampleGrid } from '../core/geo.ts';
import { levelOf, officialLevel, type Level, type OfficialLevel } from '../core/level.ts';
import { pickHeadline, type Headline } from '../core/watch.ts';
import type { SavedPlace } from '../storage/local.ts';
import { fetchAlerts, type Alert } from './alerts.ts';
import { fetchRain } from './rainfall.ts';
import { fetchWatershed } from './watershed.ts';

export interface WatchResult {
  headline: Headline;
  /** The three-step label for that window, official flood alerts included. */
  level: Level;
  official: OfficialLevel;
  /** Official flood alerts in effect at the pin (United States only). */
  floodAlerts: Alert[];
  checkedAt: number;
}

/**
 * The same check the main screen does for a pin, for one watched place:
 * outline, rain over it, the three numbers for the last 6 hours and the next 24.
 * Uses the same caches, so the numbers match what the place shows when opened.
 */
export async function checkPlace(place: SavedPlace, signal?: AbortSignal): Promise<WatchResult> {
  const ws = await fetchWatershed(place.at, signal);
  const points = sampleGrid(ws.rings, ws.areaKm2, TARGET_SAMPLES, MIN_SPACING_KM);
  const series = await fetchRain(place.at, points, signal);
  const idx = nowIndex(series.time, Date.now() / 1000);
  const headline = pickHeadline(summarise(series, place.at, idx - 5, idx + 1), summarise(series, place.at, idx + 1, idx + 25));
  if (isEmpty(series)) headline.kind = 'nodata';
  let floodAlerts: Alert[] = [];
  try {
    floodAlerts = (await fetchAlerts(place.at, [], signal)).alerts.filter((a) => a.flood);
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    // The rain check still stands without the official alerts.
  }
  const official = officialLevel(floodAlerts.map((a) => a.event));
  return { headline, level: levelOf(headline.summary, headline.kind, official), official, floodAlerts, checkedAt: Date.now() };
}
