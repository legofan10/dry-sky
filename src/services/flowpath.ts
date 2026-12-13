import { FLOWPATH_API, ROUTE_TOLERANCE_KM } from '../config.ts';
import { chainSegments, routeTo, type Route } from '../core/route.ts';
import { round } from '../core/geo.ts';
import type { LngLat } from '../types.ts';
import { ServiceError } from './watershed.ts';

/** The river pieces in a flow path answer. */
export function parseFlowpath(json: unknown): LngLat[][] {
  const features = ((json as { features?: { geometry?: { type?: string; coordinates?: unknown } }[] })?.features ?? []);
  const out: LngLat[][] = [];
  for (const f of features) {
    if (f.geometry?.type === 'LineString') out.push(f.geometry.coordinates as LngLat[]);
    else if (f.geometry?.type === 'MultiLineString') out.push(...(f.geometry.coordinates as LngLat[][]));
  }
  return out;
}

const cache = new Map<string, Route | null>();

/**
 * The route water takes from `from` (a point upstream) down to `to` (the pin's stream point),
 * traced on the same terrain data as the outline. null when the service knows no route.
 */
export async function fetchRoute(from: LngLat, to: LngLat, signal?: AbortSignal): Promise<Route | null> {
  const key = `${round(from[1], 4)},${round(from[0], 4)}>${round(to[1], 4)},${round(to[0], 4)}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  let response: Response;
  try {
    response = await fetch(`${FLOWPATH_API}?lat=${round(from[1], 5)}&lng=${round(from[0], 5)}&precision=high`, { signal });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ServiceError('The terrain service is not answering.');
  }
  if (response.status === 404 || response.status === 400) {
    cache.set(key, null);
    return null;
  }
  if (!response.ok) throw new ServiceError(`The terrain service answered with an error (${response.status}).`);
  const route = routeTo(chainSegments(parseFlowpath(await response.json()), from), from, to, ROUTE_TOLERANCE_KM);
  cache.set(key, route);
  return route;
}
