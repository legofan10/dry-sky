import type { LngLat } from '../types.ts';
import type { UnitSystem } from '../core/units.ts';

/**
 * Everything the app remembers lives in the phone's own storage.
 * Storage can be full or switched off (private browsing), so every call is guarded.
 */
export function readJson<T>(key: string): T | null {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Passing null removes the key. */
export function writeJson(key: string, value: unknown): void {
  try {
    if (value === null) globalThis.localStorage?.removeItem(key);
    else globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // Nothing useful to do: the app works without storage.
  }
}

export interface SavedPlace {
  name: string;
  at: LngLat;
}

const SAVED = 'drysky.saved';
const UNITS = 'drysky.units';

export const loadSaved = (): SavedPlace[] => readJson<SavedPlace[]>(SAVED) ?? [];
export const storeSaved = (places: SavedPlace[]): void => writeJson(SAVED, places);
export const loadUnits = (): UnitSystem | null => readJson<UnitSystem>(UNITS);
export const storeUnits = (units: UnitSystem): void => writeJson(UNITS, units);

/** Remove everything Dry Sky has stored on this device. */
export function clearAll(): void {
  try {
    const store = globalThis.localStorage;
    if (!store) return;
    const keys: string[] = [];
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (k && k.startsWith('drysky.')) keys.push(k);
    }
    keys.forEach((k) => store.removeItem(k));
  } catch {
    // ignore
  }
}
