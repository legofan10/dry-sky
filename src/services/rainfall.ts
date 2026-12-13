import { BEST_MATCH, FINE_MODELS, FORECAST_API, FORECAST_HOURS, PAST_HOURS, RAIN_CACHE_MS } from '../config.ts';
import { round } from '../core/geo.ts';
import type { LngLat, ModelInfo, RainSeries } from '../types.ts';
import { ServiceError } from './watershed.ts';

type Hourly = Record<string, (number | null)[]> & { time: number[] };
interface Location { hourly: Hourly; utc_offset_seconds?: number }

/**
 * From a probe answer that asked for several models at the pin, pick the finest
 * model that actually has numbers there. Models that do not cover the place are
 * simply missing from the answer.
 */
export function chooseModel(probe: unknown): ModelInfo {
  const hourly = (probe as Location)?.hourly ?? ({} as Hourly);
  for (const model of FINE_MODELS) {
    const values = hourly[`precipitation_${model.id}`];
    if (values && values.length > 0 && values.every((v) => v != null)) return model;
  }
  return BEST_MATCH;
}

/** Turn a multi-location answer (pin first, then sample points) into a RainSeries. */
export function parseRain(json: unknown, points: LngLat[], model: ModelInfo, fetchedAt: number): RainSeries {
  const locations = (Array.isArray(json) ? json : [json]) as Location[];
  if (locations.length !== points.length + 1 || !locations[0]?.hourly?.time) {
    throw new ServiceError('The weather service sent an answer we could not read.');
  }
  const values = (loc: Location) => loc.hourly.precipitation ?? loc.hourly[`precipitation_${model.id}`] ?? [];
  return {
    time: locations[0].hourly.time,
    utcOffsetSeconds: locations[0].utc_offset_seconds ?? 0,
    pin: values(locations[0]),
    points: points.map((at, i) => ({ at, mm: values(locations[i + 1]) })),
    model,
    fetchedAt,
  };
}

/** Share of values that are missing, from 0 to 1. */
export function missingShare(series: RainSeries): number {
  let missing = 0, total = 0;
  for (const p of [{ mm: series.pin }, ...series.points]) {
    for (const v of p.mm) { total++; if (v == null) missing++; }
  }
  return total ? missing / total : 1;
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ServiceError('The weather service is not answering.');
  }
  if (response.status === 429) throw new ServiceError('The weather service is busy. Try again in a minute.');
  if (!response.ok) throw new ServiceError(`The weather service answered with an error (${response.status}).`);
  return response.json();
}

const coords = (pts: LngLat[], i: 0 | 1) => pts.map((p) => round(p[i], 4)).join(',');
const window = `hourly=precipitation&past_hours=${PAST_HOURS}&forecast_hours=${FORECAST_HOURS}&timeformat=unixtime&timezone=auto`;

const cache = new Map<string, RainSeries>();

/**
 * Hourly rain for the pin and every sample point, from the finest model that covers the pin.
 * Two requests: a small probe to find the model, then one request for all the points.
 */
export async function fetchRain(pin: LngLat, points: LngLat[], signal?: AbortSignal): Promise<RainSeries> {
  const key = `${round(pin[1], 4)},${round(pin[0], 4)}:${points.length}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.fetchedAt < RAIN_CACHE_MS) return hit;

  const models = [...FINE_MODELS.map((m) => m.id), BEST_MATCH.id].join(',');
  const probeUrl = `${FORECAST_API}?latitude=${round(pin[1], 4)}&longitude=${round(pin[0], 4)}&hourly=precipitation&past_hours=6&forecast_hours=${FORECAST_HOURS}&timeformat=unixtime&models=${models}`;
  let model = BEST_MATCH;
  try {
    model = chooseModel(await getJson(probeUrl, signal));
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    // If the probe fails we still try the main request with the default model.
  }

  const all = [pin, ...points];
  const request = async (m: ModelInfo) => {
    const modelParam = m.id === BEST_MATCH.id ? '' : `&models=${m.id}`;
    const url = `${FORECAST_API}?latitude=${coords(all, 1)}&longitude=${coords(all, 0)}&${window}${modelParam}`;
    return parseRain(await getJson(url, signal), points, m, Date.now());
  };

  let series = await request(model);
  // A regional model can run out at the edge of its area. If much is missing, use the default model instead.
  if (model.id !== BEST_MATCH.id && missingShare(series) > 0.1) series = await request(BEST_MATCH);
  cache.set(key, series);
  return series;
}
