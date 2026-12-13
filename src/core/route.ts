import type { LngLat } from '../types.ts';
import { distanceKm } from './geo.ts';

/**
 * The route water takes downhill, as one line.
 * The service sends the river as separate pieces in no promised order, so we
 * join them end to end, starting with the piece nearest to `from`.
 */
export function chainSegments(segments: LngLat[][], from: LngLat): LngLat[] {
  const left = segments.filter((s) => s.length > 0).map((s) => s.slice());
  const line: LngLat[] = [];
  let tip = from;
  while (left.length) {
    let best = 0, reversed = false, bestKm = Infinity;
    left.forEach((s, i) => {
      const head = distanceKm(tip, s[0]);
      const tail = distanceKm(tip, s[s.length - 1]);
      if (head < bestKm) { bestKm = head; best = i; reversed = false; }
      if (tail < bestKm) { bestKm = tail; best = i; reversed = true; }
    });
    const piece = left.splice(best, 1)[0];
    if (reversed) piece.reverse();
    line.push(...piece);
    tip = line[line.length - 1];
  }
  return line;
}

export interface Route {
  /** From the starting point down to the pin. */
  line: LngLat[];
  /** Length along the channel, in km. */
  km: number;
}

/**
 * Keep the part of a downhill line from `from` to where it passes closest to `to`.
 * null when the line never comes within `toleranceKm` of `to`: then it is not the route to that point.
 */
export function routeTo(line: LngLat[], from: LngLat, to: LngLat, toleranceKm: number): Route | null {
  if (line.length === 0) return null;
  let nearest = 0, nearestKm = Infinity;
  line.forEach((p, i) => {
    const d = distanceKm(p, to);
    if (d < nearestKm) { nearestKm = d; nearest = i; }
  });
  if (nearestKm > toleranceKm) return null;
  const cut = [from, ...line.slice(0, nearest + 1)];
  let km = 0;
  for (let i = 1; i < cut.length; i++) km += distanceKm(cut[i - 1], cut[i]);
  return { line: cut, km };
}
