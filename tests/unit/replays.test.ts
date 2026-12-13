import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { summarise } from '../../src/core/basin.ts';
import { sentenceKind } from '../../src/core/wording.ts';
import { pointInRings } from '../../src/core/geo.ts';
import type { Replay } from '../../src/types.ts';

const load = (id: string) => JSON.parse(readFileSync(new URL(`../../src/data/replays/${id}.json`, import.meta.url), 'utf8')) as Replay;

/**
 * These numbers are what the app shows and what the README quotes.
 * If the replay files are rebuilt and the archive has changed, this test fails
 * and the README must be updated to match.
 */
describe('bundled replays', () => {
  it('Valencia at 17:00: little at the pin, much more upstream', () => {
    const r = load('valencia-2024');
    const s = summarise(r.series, r.pin, 0, r.startIndex + 1);
    expect(r.watershed.areaKm2).toBe(413);
    expect(s.pinMm).toBeCloseTo(19.7, 1);
    expect(s.basinAvgMm).toBeCloseTo(85.2, 1);
    expect(s.wettestMm).toBeCloseTo(255.6, 1);
    expect(sentenceKind(s)).toBe('upstream');
  });
  it('Kerrville at 02:00: the average hides a hotspot', () => {
    const r = load('texas-2025-kerrville');
    const s = summarise(r.series, r.pin, 0, r.startIndex + 1);
    expect(r.watershed.areaKm2).toBe(1260);
    expect(s.pinMm).toBeCloseTo(26.3, 1);
    expect(s.basinAvgMm).toBeCloseTo(14.8, 1);
    expect(s.wettestMm).toBeCloseTo(166.5, 1);
    expect(sentenceKind(s)).toBe('hotspot');
  });
  it('Comfort at 02:00', () => {
    const r = load('texas-2025-comfort');
    const s = summarise(r.series, r.pin, 0, r.startIndex + 1);
    expect(r.watershed.areaKm2).toBe(2170);
    expect(s.basinAvgMm).toBeCloseTo(16.1, 1);
    expect(s.wettestMm).toBeCloseTo(150.4, 1);
  });
  it('every replay is complete and its sample points lie inside its outline', () => {
    for (const id of ['valencia-2024', 'texas-2025-kerrville', 'texas-2025-comfort']) {
      const r = load(id);
      expect(r.series.points.length).toBeGreaterThan(30);
      expect(r.series.points.every((p) => pointInRings(p.at, r.watershed.rings))).toBe(true);
      expect(r.series.points.every((p) => p.mm.length === r.series.time.length)).toBe(true);
      expect(r.markers.every((m) => m.t >= r.series.time[0] && m.t <= r.series.time[r.series.time.length - 1])).toBe(true);
      expect(r.measured.length).toBeGreaterThan(0);
    }
  });
});
