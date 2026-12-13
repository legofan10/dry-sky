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
/** Small yes/no and choice settings. */
export type Theme = 'auto' | 'light' | 'dark';
export const loadTheme = (): Theme => readJson<Theme>('drysky.theme') ?? 'auto';
export const storeTheme = (theme: Theme): void => writeJson('drysky.theme', theme);
export const loadSeenIntro = (): boolean => readJson<boolean>('drysky.intro') === true;
export const storeSeenIntro = (): void => writeJson('drysky.intro', true);
/** Whether the person asked Dry Sky to use the device's location each time it opens. The location itself is never stored. */
export const loadUseLocation = (): boolean => readJson<boolean>('drysky.locate') === true;
export const storeUseLocation = (on: boolean): void => writeJson('drysky.locate', on ? true : null);
/** The step each place was at when we last told the person, so the same news is not repeated. */
export const loadAlerted = (): Record<string, number> => readJson<Record<string, number>>('drysky.alerted') ?? {};
export const storeAlerted = (levels: Record<string, number>): void => writeJson('drysky.alerted', levels);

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
