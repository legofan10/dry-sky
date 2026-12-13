import { WATERSHED_API } from '../config.ts';
import { round } from '../core/geo.ts';
import { readJson, writeJson } from '../storage/local.ts';
import type { LngLat, Watershed } from '../types.ts';

/** Thrown when the service says there is no watershed here (for example, the sea). */
export class NoWatershedError extends Error {}
/** Thrown when the service cannot be reached or answers with something unusable. */
export class ServiceError extends Error {}

/**
 * Turn the service's GeoJSON answer into our Watershed shape.
 * Kept separate from the network call so it can be tested with recorded answers.
 */
export function parseWatershed(json: unknown): Watershed {
  const feature = (json as { features?: unknown[] })?.features?.[0] as
    | { geometry?: { type?: string; coordinates?: unknown }; properties?: Record<string, unknown> }
    | undefined;
  const geometry = feature?.geometry;
  if (!geometry || !geometry.coordinates) throw new ServiceError('The watershed answer had no outline.');

  let rings: LngLat[][];
  if (geometry.type === 'Polygon') {
    rings = [(geometry.coordinates as LngLat[][])[0]];
  } else if (geometry.type === 'MultiPolygon') {
    rings = (geometry.coordinates as LngLat[][][]).map((polygon) => polygon[0]);
  } else {
    throw new ServiceError(`Unexpected outline type: ${String(geometry.type)}`);
  }
  rings = rings.filter((ring) => Array.isArray(ring) && ring.length >= 4);
  if (rings.length === 0) throw new ServiceError('The watershed outline was empty.');

  const props = feature?.properties ?? {};
  // The service sends the area as text with thousands separators, e.g. "1,260".
  const areaKm2 = Number(String(props.area_km2 ?? '').replace(/,/g, ''));
  const outlet: LngLat = [Number(props.outlet_lng), Number(props.outlet_lat)];
  return {
    rings,
    areaKm2: Number.isFinite(areaKm2) ? areaKm2 : 0,
    outlet: Number.isFinite(outlet[0]) && Number.isFinite(outlet[1]) ? outlet : rings[0][0],
  };
}

const CACHE_INDEX = 'drysky.ws.index';
const CACHE_LIMIT = 12;
const cacheKey = (pin: LngLat) => `drysky.ws.${round(pin[1], 4)},${round(pin[0], 4)}`;

/** Ask the Global Watersheds API for the land that drains to this pin. Outlines never change, so they are cached. */
export async function fetchWatershed(pin: LngLat, signal?: AbortSignal): Promise<Watershed> {
  const key = cacheKey(pin);
  const cached = readJson<Watershed>(key);
  if (cached?.rings?.length) return cached;

  const url = `${WATERSHED_API}?lat=${round(pin[1], 5)}&lng=${round(pin[0], 5)}&precision=high`;
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ServiceError('The watershed service is not answering.');
  }
  if (response.status === 404 || response.status === 400) {
    throw new NoWatershedError('No watershed was found for this point.');
  }
  if (!response.ok) throw new ServiceError(`The watershed service answered with an error (${response.status}).`);

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new ServiceError('The watershed service sent an answer we could not read.');
  }
  const watershed = parseWatershed(json);

  // Remember it, and forget the oldest when the list gets long.
  const index = readJson<string[]>(CACHE_INDEX) ?? [];
  const next = [key, ...index.filter((k) => k !== key)];
  for (const old of next.slice(CACHE_LIMIT)) writeJson(old, null);
  writeJson(CACHE_INDEX, next.slice(0, CACHE_LIMIT));
  writeJson(key, watershed);
  return watershed;
}
