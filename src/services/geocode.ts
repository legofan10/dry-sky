import { GEOCODING_API } from '../config.ts';
import type { LngLat } from '../types.ts';

export interface Place {
  name: string;
  detail: string;
  at: LngLat;
}

/** Turn the geocoding answer into a short list of places. */
export function parsePlaces(json: unknown): Place[] {
  const results = (json as { results?: Record<string, unknown>[] })?.results ?? [];
  return results
    .filter((r) => Number.isFinite(r.latitude) && Number.isFinite(r.longitude))
    .map((r) => ({
      name: String(r.name ?? ''),
      detail: [r.admin1, r.country].filter(Boolean).join(', '),
      at: [Number(r.longitude), Number(r.latitude)] as LngLat,
    }));
}

/** Look up a place name. Returns an empty list on any failure, because search is a convenience. */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  try {
    const response = await fetch(`${GEOCODING_API}?name=${encodeURIComponent(q)}&count=6&language=en`, { signal });
    if (!response.ok) return [];
    return parsePlaces(await response.json());
  } catch {
    return [];
  }
}
