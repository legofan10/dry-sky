export type UnitSystem = 'metric' | 'imperial';

const MM_PER_INCH = 25.4;
const KM_PER_MILE = 1.609344;

/** Rain depth as a number string and its unit, e.g. { value: "89", unit: "mm" }. */
export function rain(mm: number, units: UnitSystem): { value: string; unit: string } {
  if (units === 'imperial') {
    const inches = mm / MM_PER_INCH;
    return { value: inches >= 10 ? inches.toFixed(0) : inches.toFixed(1), unit: 'in' };
  }
  return { value: mm >= 10 ? mm.toFixed(0) : mm.toFixed(1), unit: 'mm' };
}

export function rainText(mm: number, units: UnitSystem): string {
  const r = rain(mm, units);
  return `${r.value} ${r.unit}`;
}

export function distanceText(km: number, units: UnitSystem): string {
  if (units === 'imperial') {
    const miles = km / KM_PER_MILE;
    return `${miles >= 10 ? miles.toFixed(0) : miles.toFixed(1)} mi`;
  }
  return `${km >= 10 ? km.toFixed(0) : km.toFixed(1)} km`;
}

export function areaText(km2: number, units: UnitSystem): string {
  const fmt = (v: number) => (v >= 100 ? Math.round(v).toLocaleString('en-US') : v.toFixed(1));
  if (units === 'imperial') return `${fmt(km2 / (KM_PER_MILE * KM_PER_MILE))} sq mi`;
  return `${fmt(km2)} km²`;
}

/** Guess a sensible default from the browser's region. Only the US, Liberia and Myanmar use inches. */
export function defaultUnits(locale: string): UnitSystem {
  return /-(US|LR|MM)\b/i.test(locale) ? 'imperial' : 'metric';
}

/** Clock time at the pin, e.g. "17:00", from UTC seconds and the pin's offset. */
export function clock(utcSeconds: number, utcOffsetSeconds: number): string {
  const d = new Date((utcSeconds + utcOffsetSeconds) * 1000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

/** "5 min", "2 h" */
export function ageText(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  return `${Math.round(minutes / 60)} h ago`;
}

const M_PER_FOOT = 0.3048;

/** A river gauge level. Gauges in the US report feet; we show metres when the person chose metric. */
export function stageText(feet: number, units: UnitSystem): string {
  return units === 'imperial' ? `${feet.toFixed(1)} ft` : `${(feet * M_PER_FOOT).toFixed(2)} m`;
}

/** "up 2.1 ft", "down 0.3 ft" or "steady" for a change in gauge level. null when unknown. */
export function changeText(feet: number | null | undefined, units: UnitSystem): string | null {
  if (feet == null) return null;
  if (Math.abs(feet) < 0.05) return 'steady';
  return `${feet > 0 ? 'up' : 'down'} ${stageText(Math.abs(feet), units)}`;
}
