import { GAUGES_API, GAUGE_MAX, GAUGE_NEAR_KM, GAUGE_STALE_MS } from '../config.ts';
import { bbox, distanceKm, pointInRings, round } from '../core/geo.ts';
import type { LngLat, Watershed } from '../types.ts';
import { inUsBounds } from './alerts.ts';
import { ServiceError } from './watershed.ts';

/** A river gauge of the US National Water Prediction Service, with its latest measured level. */
export interface Gauge {
  id: string;
  name: string;
  at: LngLat;
  /** Height of the water on the gauge's own scale, in feet. Not the depth of the river. */
  stageFt: number;
  /** When that was measured, ms since 1970. */
  observedAt: number;
  /** The service's own flood category for that level. */
  category: string;
  /** True when the gauge sits inside the watershed, so its water flows toward the pin. */
  upstream: boolean;
  distanceKm: number;
  /** Official flood levels for this gauge, in feet. null where the service defines none. */
  stages?: FloodStages;
  /** Change in level over the last hour and the last three hours, in feet. null if unknown. */
  change1hFt?: number | null;
  change3hFt?: number | null;
}

export interface FloodStages { action: number | null; minor: number | null; moderate: number | null; major: number | null }

interface RawGauge {
  lid?: string; name?: string; latitude?: number; longitude?: number;
  status?: { observed?: { primary?: number; primaryUnit?: string; floodCategory?: string; validTime?: string } };
}

/**
 * From the list of gauges in a box, keep those with a fresh reading that are either
 * inside the watershed (upstream of the pin) or close to the pin. Nearest first.
 */
export function chooseGauges(json: unknown, pin: LngLat, rings: LngLat[][], now: number, max = GAUGE_MAX): Gauge[] {
  const raw = ((json as { gauges?: RawGauge[] })?.gauges ?? []) as RawGauge[];
  const out: Gauge[] = [];
  for (const g of raw) {
    const obs = g.status?.observed;
    if (!g.lid || g.latitude == null || g.longitude == null || !obs) continue;
    const observedAt = Date.parse(obs.validTime ?? '');
    if (obs.primary == null || obs.primary <= -900 || obs.primaryUnit !== 'ft') continue;
    if (!Number.isFinite(observedAt) || now - observedAt > GAUGE_STALE_MS) continue;
    const at: LngLat = [g.longitude, g.latitude];
    const upstream = pointInRings(at, rings);
    const km = distanceKm(pin, at);
    if (!upstream && km > GAUGE_NEAR_KM) continue;
    out.push({ id: g.lid, name: g.name ?? g.lid, at, stageFt: obs.primary, observedAt, category: obs.floodCategory ?? 'not_defined', upstream, distanceKm: km });
  }
  return out.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, max);
}

/** Official flood levels from a gauge's detail page. The service writes -9999 for "none". */
export function parseFloodStages(json: unknown): FloodStages {
  const c = (json as { flood?: { categories?: Record<string, { stage?: number }> } })?.flood?.categories ?? {};
  const stage = (k: string) => (c[k]?.stage != null && c[k].stage > -900 ? c[k].stage : null);
  return { action: stage('action'), minor: stage('minor'), moderate: stage('moderate'), major: stage('major') };
}

/**
 * How much the level changed over the last `hours`, from the gauge's recent readings.
 * Uses the reading closest to that long before the latest one, if one exists within 40 minutes of it.
 */
export function stageChange(json: unknown, hours: number): number | null {
  const data = ((json as { data?: { validTime?: string; primary?: number }[] })?.data ?? [])
    .map((d) => ({ t: Date.parse(d.validTime ?? ''), v: d.primary }))
    .filter((d): d is { t: number; v: number } => Number.isFinite(d.t) && d.v != null && d.v > -900)
    .sort((a, b) => a.t - b.t);
  if (data.length < 2) return null;
  const latest = data[data.length - 1];
  const target = latest.t - hours * 3600 * 1000;
  let best: { t: number; v: number } | null = null;
  for (const d of data) if (!best || Math.abs(d.t - target) < Math.abs(best.t - target)) best = d;
  if (!best || best === latest || Math.abs(best.t - target) > 40 * 60 * 1000) return null;
  return round(latest.v - best.v, 2);
}

/** What the service's category words mean, in plain words. */
export function categoryText(category: string): string {
  switch (category) {
    case 'major': return 'MAJOR flooding at this gauge';
    case 'moderate': return 'Moderate flooding at this gauge';
    case 'minor': return 'Minor flooding at this gauge';
    case 'action': return 'Near flood level ("action stage")';
    case 'no_flooding': return 'Below flood level';
    default: return 'No official flood level set for this gauge';
  }
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ServiceError('The US river gauge service is not answering.');
  }
  if (!response.ok) throw new ServiceError(`The US river gauge service answered with an error (${response.status}).`);
  return response.json();
}

export interface GaugeResult { covered: boolean; gauges: Gauge[]; checkedAt: number }

/**
 * Measured river levels upstream of the pin and near it. United States only.
 * One request for the list, then two small ones per gauge shown (flood levels and recent readings).
 */
export async function fetchGauges(pin: LngLat, watershed: Watershed, signal?: AbortSignal): Promise<GaugeResult> {
  if (!inUsBounds(pin)) return { covered: false, gauges: [], checkedAt: Date.now() };
  let [minLng, minLat, maxLng, maxLat] = bbox(watershed.rings);
  const pad = 0.1;
  minLng = Math.min(minLng, pin[0]) - pad; maxLng = Math.max(maxLng, pin[0]) + pad;
  minLat = Math.min(minLat, pin[1]) - pad; maxLat = Math.max(maxLat, pin[1]) + pad;
  // A very large basin would return thousands of gauges. Look only around the pin then.
  if (maxLng - minLng > 4 || maxLat - minLat > 4) {
    minLng = pin[0] - 1; maxLng = pin[0] + 1; minLat = pin[1] - 1; maxLat = pin[1] + 1;
  }
  const list = await getJson(
    `${GAUGES_API}?bbox.xmin=${round(minLng, 3)}&bbox.ymin=${round(minLat, 3)}&bbox.xmax=${round(maxLng, 3)}&bbox.ymax=${round(maxLat, 3)}&srid=EPSG_4326`,
    signal,
  );
  const gauges = chooseGauges(list, pin, watershed.rings, Date.now());
  await Promise.all(
    gauges.map(async (g) => {
      const [detail, readings] = await Promise.allSettled([
        getJson(`${GAUGES_API}/${encodeURIComponent(g.id)}`, signal),
        getJson(`${GAUGES_API}/${encodeURIComponent(g.id)}/stageflow/observed`, signal),
      ]);
      if (detail.status === 'fulfilled') g.stages = parseFloodStages(detail.value);
      if (readings.status === 'fulfilled') {
        g.change1hFt = stageChange(readings.value, 1);
        g.change3hFt = stageChange(readings.value, 3);
      }
    }),
  );
  return { covered: true, gauges, checkedAt: Date.now() };
}
