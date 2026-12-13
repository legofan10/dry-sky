import type { LngLat, RainSeries, Summary } from '../types.ts';
import { direction, distanceKm } from './geo.ts';

const sum = (values: (number | null)[], from: number, to: number): number => {
  let total = 0;
  for (let i = Math.max(0, from); i < Math.min(values.length, to); i++) total += values[i] ?? 0;
  return total;
};

/**
 * Index of the hour that contains `nowSeconds`.
 * Each value covers the hour BEFORE its timestamp (Open-Meteo convention),
 * so hours with a timestamp <= now are in the past.
 */
export function nowIndex(time: number[], nowSeconds: number): number {
  let idx = -1;
  for (let i = 0; i < time.length; i++) if (time[i] <= nowSeconds) idx = i;
  return idx;
}

/**
 * The three numbers for the hours [from, to) of a series:
 * rain at the pin, average over the sample points, and the wettest sample point.
 */
export function summarise(series: RainSeries, pin: LngLat, from: number, to: number): Summary {
  const pointTotals = series.points.map((p) => sum(p.mm, from, to));
  const basinAvgMm = pointTotals.length ? pointTotals.reduce((a, b) => a + b, 0) / pointTotals.length : 0;
  let wettestIdx = -1;
  for (let i = 0; i < pointTotals.length; i++) {
    if (wettestIdx < 0 || pointTotals[i] > pointTotals[wettestIdx]) wettestIdx = i;
  }
  const wettestAt = wettestIdx >= 0 && pointTotals[wettestIdx] > 0 ? series.points[wettestIdx].at : null;
  return {
    hours: Math.max(0, Math.min(series.time.length, to) - Math.max(0, from)),
    pinMm: sum(series.pin, from, to),
    basinAvgMm,
    wettestMm: wettestIdx >= 0 ? pointTotals[wettestIdx] : 0,
    wettestAt,
    wettestDistanceKm: wettestAt ? distanceKm(pin, wettestAt) : null,
    wettestDirection: wettestAt ? direction(pin, wettestAt) : null,
    pointTotals,
  };
}

/** Basin-average rain for every hour of the series. */
export function hourlyBasinAverage(series: RainSeries): number[] {
  return series.time.map((_, h) => {
    let total = 0, count = 0;
    for (const p of series.points) {
      const v = p.mm[h];
      if (v != null) { total += v; count++; }
    }
    return count ? total / count : 0;
  });
}

/** True when the series has no usable numbers at all. */
export function isEmpty(series: RainSeries): boolean {
  return series.points.every((p) => p.mm.every((v) => v == null)) && series.pin.every((v) => v == null);
}

/**
 * Volume of rain that fell on the watershed, in million cubic metres.
 * 1 mm over 1 km² is 1,000 m³. This is rain, not river flow: much of it soaks in.
 */
export function rainVolumeMillionM3(basinAvgMm: number, areaKm2: number): number {
  return (basinAvgMm * areaKm2 * 1000) / 1_000_000;
}
