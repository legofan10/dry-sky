import { ALERTS_API } from '../config.ts';
import { round } from '../core/geo.ts';
import type { LngLat } from '../types.ts';
import { ServiceError } from './watershed.ts';

/** An official warning, watch or advisory from the US National Weather Service. */
export interface Alert {
  id: string;
  event: string;
  headline: string;
  severity: string;
  area: string;
  sender: string;
  /** When it ends or expires, ms since 1970. null if the service gave no time. */
  until: number | null;
  /** True when the alert is about flooding. */
  flood: boolean;
  where: 'pin' | 'upstream';
}

/**
 * A rough box around the United States and its territories. Outside it we do not
 * ask at all, so no coordinates are sent to a service that cannot help.
 */
export function inUsBounds(at: LngLat): boolean {
  const [lng, lat] = at;
  if (lat >= 17.5 && lat <= 72 && lng >= -180 && lng <= -64) return true; // mainland, Alaska, Hawaii, Puerto Rico
  if (lat >= 13 && lat <= 21 && lng >= 144 && lng <= 147) return true; // Guam and the Northern Marianas
  if (lat >= -15 && lat <= -10 && lng >= -172 && lng <= -168) return true; // American Samoa
  return false;
}

interface Feature {
  properties?: {
    id?: string; event?: string; headline?: string | null; severity?: string; areaDesc?: string;
    senderName?: string; ends?: string | null; expires?: string | null; status?: string;
  };
}

const FLOOD = /flood|hydrologic|dam |levee|storm surge|tsunami/i;

/** Read the alerts in one answer. Test messages are left out. */
export function parseAlerts(json: unknown, where: Alert['where']): Alert[] {
  const features = ((json as { features?: Feature[] })?.features ?? []) as Feature[];
  const out: Alert[] = [];
  for (const f of features) {
    const p = f.properties;
    if (!p?.id || !p.event || (p.status && p.status !== 'Actual')) continue;
    const end = Date.parse(p.ends ?? p.expires ?? '');
    out.push({
      id: p.id,
      event: p.event,
      headline: p.headline ?? p.event,
      severity: p.severity ?? 'Unknown',
      area: p.areaDesc ?? '',
      sender: p.senderName ?? 'US National Weather Service',
      until: Number.isFinite(end) ? end : null,
      flood: FLOOD.test(p.event),
      where,
    });
  }
  return out;
}

/** Flood alerts first, then alerts at the pin before upstream ones. No alert appears twice. */
export function mergeAlerts(lists: Alert[][]): Alert[] {
  const seen = new Set<string>();
  const all: Alert[] = [];
  for (const list of lists) {
    for (const a of list) {
      if (seen.has(a.id)) continue;
      seen.add(a.id);
      all.push(a);
    }
  }
  return all.sort((a, b) => Number(b.flood) - Number(a.flood) || Number(b.where === 'pin') - Number(a.where === 'pin'));
}

export interface AlertResult {
  /** False when the place is outside the area the service covers. */
  covered: boolean;
  alerts: Alert[];
  checkedAt: number;
}

async function alertsAt(at: LngLat, where: Alert['where'], signal?: AbortSignal): Promise<Alert[] | null> {
  let response: Response;
  try {
    response = await fetch(`${ALERTS_API}?point=${round(at[1], 4)},${round(at[0], 4)}`, { signal, headers: { Accept: 'application/geo+json' } });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ServiceError('The US National Weather Service is not answering.');
  }
  if (response.status === 400 || response.status === 404) return null; // outside the service area
  if (!response.ok) throw new ServiceError(`The US National Weather Service answered with an error (${response.status}).`);
  return parseAlerts(await response.json(), where);
}

/**
 * Official alerts in effect at the pin and at a few points upstream of it.
 * United States only. Elsewhere the answer says "not covered" without asking.
 */
export async function fetchAlerts(pin: LngLat, upstream: LngLat[], signal?: AbortSignal): Promise<AlertResult> {
  if (!inUsBounds(pin)) return { covered: false, alerts: [], checkedAt: Date.now() };
  const atPin = await alertsAt(pin, 'pin', signal);
  if (atPin === null) return { covered: false, alerts: [], checkedAt: Date.now() };
  const lists: Alert[][] = [atPin];
  for (const at of upstream) {
    const more = await alertsAt(at, 'upstream', signal).catch((err) => {
      if ((err as Error).name === 'AbortError') throw err;
      return null;
    });
    if (more) lists.push(more);
  }
  return { covered: true, alerts: mergeAlerts(lists), checkedAt: Date.now() };
}
