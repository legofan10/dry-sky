import type { LngLat } from '../types.ts';

const EARTH_RADIUS_KM = 6371;
const KM_PER_DEG_LAT = 111.32;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Is the point inside the ring? Classic ray-casting test. */
export function pointInRing(pt: LngLat, ring: LngLat[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const crosses = yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

export function pointInRings(pt: LngLat, rings: LngLat[][]): boolean {
  return rings.some((ring) => pointInRing(pt, ring));
}

/** [west, south, east, north] */
export function bbox(rings: LngLat[][]): [number, number, number, number] {
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const ring of rings) {
    for (const [x, y] of ring) {
      if (x < w) w = x;
      if (x > e) e = x;
      if (y < s) s = y;
      if (y > n) n = y;
    }
  }
  return [w, s, e, n];
}

/** Straight-line distance over the Earth's surface, in km. */
export function distanceKm(a: LngLat, b: LngLat): number {
  const dLat = rad(b[1] - a[1]);
  const dLng = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];

/** Compass direction from a to b, in words. */
export function direction(a: LngLat, b: LngLat): string {
  const y = Math.sin(rad(b[0] - a[0])) * Math.cos(rad(b[1]));
  const x =
    Math.cos(rad(a[1])) * Math.sin(rad(b[1])) -
    Math.sin(rad(a[1])) * Math.cos(rad(b[1])) * Math.cos(rad(b[0] - a[0]));
  const bearing = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return COMPASS[Math.round(bearing / 45) % 8];
}

/**
 * Lay an even grid of points inside the outline.
 * Spacing is chosen so that roughly `target` points fit, but never closer
 * than `minSpacingKm`. Always returns at least one point.
 */
export function sampleGrid(rings: LngLat[][], areaKm2: number, target: number, minSpacingKm: number): LngLat[] {
  const [w, s, e, n] = bbox(rings);
  const midLat = (s + n) / 2;
  const kmPerDegLng = KM_PER_DEG_LAT * Math.max(0.01, Math.cos(rad(midLat)));
  const spacingKm = Math.max(minSpacingKm, Math.sqrt(Math.max(areaKm2, 0.01) / target));
  const stepLat = spacingKm / KM_PER_DEG_LAT;
  const stepLng = spacingKm / kmPerDegLng;
  const pts: LngLat[] = [];
  for (let y = s + stepLat / 2; y < n; y += stepLat) {
    for (let x = w + stepLng / 2; x < e; x += stepLng) {
      const p: LngLat = [round(x, 4), round(y, 4)];
      if (pointInRings(p, rings)) pts.push(p);
    }
  }
  if (pts.length === 0) pts.push(centroid(rings));
  // A very long, thin outline can overshoot the target. Thin it out evenly.
  const cap = target * 2;
  if (pts.length > cap) {
    const keepEvery = pts.length / cap;
    return Array.from({ length: cap }, (_, i) => pts[Math.floor(i * keepEvery)]);
  }
  return pts;
}

/** Average of the outline's corners. Good enough as a fallback sample point. */
export function centroid(rings: LngLat[][]): LngLat {
  let x = 0, y = 0, count = 0;
  for (const ring of rings) for (const p of ring) { x += p[0]; y += p[1]; count++; }
  return [round(x / count, 4), round(y / count, 4)];
}

export function round(value: number, places: number): number {
  const f = 10 ** places;
  return Math.round(value * f) / f;
}
