import { BEST_MATCH, HISTORY_API, HISTORY_CACHE_MS, HISTORY_DAYS } from '../config.ts';
import { dailyMeans, type DayRain } from '../core/rarity.ts';
import { round } from '../core/geo.ts';
import { readJson, writeJson } from '../storage/local.ts';
import type { LngLat, ModelInfo } from '../types.ts';
import { ServiceError } from './watershed.ts';

export interface History {
  days: DayRain[];
  utcOffsetSeconds: number;
  modelId: string;
  points: number;
  fetchedAt: number;
}

interface Location {
  utc_offset_seconds?: number;
  daily?: Record<string, (number | null)[]> & { time: number[] };
}

/** Turn the archive's answer (one entry per point) into one mean value per day. */
export function parseDaily(json: unknown, nPoints: number, modelId: string, fetchedAt: number): History {
  const locations = (Array.isArray(json) ? json : [json]) as Location[];
  if (locations.length !== nPoints || !locations[0]?.daily?.time) {
    throw new ServiceError('The weather archive sent an answer we could not read.');
  }
  const perPoint = locations.map((loc) => loc.daily?.precipitation_sum ?? loc.daily?.[`precipitation_sum_${modelId}`] ?? []);
  return {
    days: dailyMeans(locations[0].daily.time, perPoint),
    utcOffsetSeconds: locations[0].utc_offset_seconds ?? 0,
    modelId,
    points: nPoints,
    fetchedAt,
  };
}

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const CACHE = 'drysky.history';
const MAX_CACHED = 4;
type Cached = History & { key: string };

/**
 * About two years of daily rain at a few points in the basin, from the archive of the
 * same weather model the live numbers use. One request, which can be slow the first
 * time, so the answer is kept on the device for a week.
 */
export async function fetchHistory(points: LngLat[], model: ModelInfo, signal?: AbortSignal): Promise<History> {
  const key = `${model.id}:${points.map((p) => `${round(p[1], 3)},${round(p[0], 3)}`).join(';')}`;
  const cached = readJson<Cached[]>(CACHE) ?? [];
  const hit = cached.find((c) => c.key === key);
  if (hit && Date.now() - hit.fetchedAt < HISTORY_CACHE_MS) return hit;

  const end = Date.now() - 24 * 3600 * 1000;
  const start = end - (HISTORY_DAYS - 1) * 24 * 3600 * 1000;
  const modelParam = model.id === BEST_MATCH.id ? '' : `&models=${model.id}`;
  const url =
    `${HISTORY_API}?latitude=${points.map((p) => round(p[1], 4)).join(',')}&longitude=${points.map((p) => round(p[0], 4)).join(',')}` +
    `&start_date=${isoDay(start)}&end_date=${isoDay(end)}&daily=precipitation_sum&timezone=auto&timeformat=unixtime${modelParam}`;

  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ServiceError('The weather archive is not answering.');
  }
  if (response.status === 429) throw new ServiceError('The weather archive is busy. Try again in a minute.');
  if (!response.ok) throw new ServiceError(`The weather archive answered with an error (${response.status}).`);
  const history = parseDaily(await response.json(), points.length, model.id, Date.now());
  if (history.days.length < 30) throw new ServiceError('The archive for this weather model is too short here to compare with.');

  const rounded: Cached = { ...history, key, days: history.days.map((d) => ({ t: d.t, mm: round(d.mm, 2) })) };
  writeJson(CACHE, [rounded, ...cached.filter((c) => c.key !== key)].slice(0, MAX_CACHED));
  return rounded;
}
