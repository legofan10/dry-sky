import { describe, expect, it } from 'vitest';
import { bbox, direction, distanceKm, pointInRing, sampleGrid } from '../../src/core/geo.ts';
import { hourlyBasinAverage, isEmpty, nowIndex, rainVolumeMillionM3, summarise } from '../../src/core/basin.ts';
import { sentence, sentenceKind } from '../../src/core/wording.ts';
import { ageText, areaText, clock, defaultUnits, distanceText, rain } from '../../src/core/units.ts';
import type { LngLat, RainSeries, Summary } from '../../src/types.ts';

const square: LngLat[] = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]];

describe('geo', () => {
  it('knows inside from outside', () => {
    expect(pointInRing([0.5, 0.5], square)).toBe(true);
    expect(pointInRing([1.5, 0.5], square)).toBe(false);
    expect(pointInRing([-0.1, 0.5], square)).toBe(false);
  });
  it('measures distance: one degree of latitude is about 111 km', () => {
    expect(distanceKm([0, 0], [0, 1])).toBeCloseTo(111.2, 0);
  });
  it('names directions', () => {
    expect(direction([0, 0], [0, 1])).toBe('north');
    expect(direction([0, 0], [1, 0])).toBe('east');
    expect(direction([0, 0], [-1, -1])).toBe('south-west');
  });
  it('finds the bounding box', () => {
    expect(bbox([square])).toEqual([0, 0, 1, 1]);
  });
  it('samples roughly the target number of points, all inside', () => {
    const area = 111 * 111;
    const pts = sampleGrid([square], area, 70, 1.5);
    expect(pts.length).toBeGreaterThan(50);
    expect(pts.length).toBeLessThan(100);
    expect(pts.every((p) => pointInRing(p, square))).toBe(true);
  });
  it('never returns zero samples, even for a tiny outline', () => {
    const tiny: LngLat[] = [[0, 0], [0.001, 0], [0.001, 0.001], [0, 0.001], [0, 0]];
    expect(sampleGrid([tiny], 0.01, 70, 1.5).length).toBe(1);
  });
});

const series: RainSeries = {
  time: [3600, 7200, 10800, 14400],
  utcOffsetSeconds: 0,
  pin: [1, 0, null, 2],
  points: [
    { at: [0, 0.1], mm: [10, 10, 10, 0] },
    { at: [0, 0.2], mm: [0, 2, 4, 0] },
  ],
  model: { id: 'test', label: 'Test', gridKm: 3 },
  fetchedAt: 0,
};

describe('basin', () => {
  it('finds the current hour', () => {
    expect(nowIndex(series.time, 7300)).toBe(1);
    expect(nowIndex(series.time, 100)).toBe(-1);
    expect(nowIndex(series.time, 99999)).toBe(3);
  });
  it('computes the three numbers for a window', () => {
    const s = summarise(series, [0, 0], 0, 3);
    expect(s.pinMm).toBe(1);
    expect(s.basinAvgMm).toBe(18);
    expect(s.wettestMm).toBe(30);
    expect(s.wettestAt).toEqual([0, 0.1]);
    expect(s.wettestDistanceKm).toBeCloseTo(11.1, 0);
    expect(s.wettestDirection).toBe('north');
    expect(s.hours).toBe(3);
  });
  it('treats missing values as zero in totals and clamps the window', () => {
    expect(summarise(series, [0, 0], -5, 99).pinMm).toBe(3);
  });
  it('reports no wettest spot when no rain fell', () => {
    const s = summarise(series, [0, 0], 3, 4);
    expect(s.wettestMm).toBe(0);
    expect(s.wettestAt).toBeNull();
  });
  it('averages each hour across the points', () => {
    expect(hourlyBasinAverage(series)).toEqual([5, 6, 7, 0]);
  });
  it('detects an empty series', () => {
    expect(isEmpty(series)).toBe(false);
    expect(isEmpty({ ...series, pin: [null], points: [{ at: [0, 0], mm: [null] }] })).toBe(true);
  });
  it('converts rain depth and area to volume', () => {
    expect(rainVolumeMillionM3(100, 400)).toBe(40);
  });
});

const sum = (pinMm: number, basinAvgMm: number, wettestMm: number): Summary => ({
  hours: 6, pinMm, basinAvgMm, wettestMm, wettestAt: null, wettestDistanceKm: null, wettestDirection: null, pointTotals: [],
});

describe('wording', () => {
  it('says little when little fell anywhere', () => {
    expect(sentenceKind(sum(0, 1, 4))).toBe('little');
  });
  it('says upstream when the basin is much wetter than the pin (Valencia pattern)', () => {
    expect(sentenceKind(sum(19.7, 85.2, 255.6))).toBe('upstream');
  });
  it('says hotspot when one area dwarfs the average (Texas pattern)', () => {
    expect(sentenceKind(sum(26.3, 14.8, 166.5))).toBe('hotspot');
  });
  it('says similar otherwise', () => {
    expect(sentenceKind(sum(20, 22, 30))).toBe('similar');
  });
  it('never uses the word safe', () => {
    for (const kind of ['little', 'upstream', 'hotspot', 'similar', 'nodata'] as const) {
      for (const tense of ['past', 'future'] as const) {
        expect(sentence(kind, tense, '10 km').toLowerCase()).not.toContain('safe');
      }
    }
  });
});

describe('units', () => {
  it('formats rain in mm and inches', () => {
    expect(rain(85.2, 'metric')).toEqual({ value: '85', unit: 'mm' });
    expect(rain(2.34, 'metric')).toEqual({ value: '2.3', unit: 'mm' });
    expect(rain(25.4, 'imperial')).toEqual({ value: '1.0', unit: 'in' });
  });
  it('formats distance and area', () => {
    expect(distanceText(35.1, 'metric')).toBe('35 km');
    expect(distanceText(16.09344, 'imperial')).toBe('10 mi');
    expect(areaText(1260, 'metric')).toBe('1,260 km²');
  });
  it('picks inches only for regions that use them', () => {
    expect(defaultUnits('en-US')).toBe('imperial');
    expect(defaultUnits('es-ES')).toBe('metric');
    expect(defaultUnits('en')).toBe('metric');
  });
  it('shows local clock time and data age', () => {
    expect(clock(0, 3600)).toBe('01:00');
    expect(ageText(5 * 60000)).toBe('5 min ago');
    expect(ageText(10000)).toBe('just now');
  });
});
