import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dailyMeans, dayLabel, rankAgainst, rankText, spreadIndexes } from '../../src/core/rarity.ts';
import { changeText, stageText } from '../../src/core/units.ts';
import { attention, pickHeadline, watchOrder, watchText } from '../../src/core/watch.ts';
import { inUsBounds, mergeAlerts, parseAlerts } from '../../src/services/alerts.ts';
import { categoryText, chooseGauges, parseFloodStages, stageChange } from '../../src/services/gauges.ts';
import { LEVEL_NAME, levelAdvice, levelOf, officialLevel } from '../../src/core/level.ts';
import { summarise } from '../../src/core/basin.ts';
import { sentenceKind } from '../../src/core/wording.ts';
import { chainSegments, routeTo } from '../../src/core/route.ts';
import { distanceKm } from '../../src/core/geo.ts';
import { parseFlowpath } from '../../src/services/flowpath.ts';
import { parseDaily } from '../../src/services/history.ts';
import { parseWatershed } from '../../src/services/watershed.ts';
import type { LngLat, Replay, Summary } from '../../src/types.ts';

const fixture = (name: string) => JSON.parse(readFileSync(new URL(`../fixtures/${name}`, import.meta.url), 'utf8'));

describe('how unusual is this', () => {
  it('spreads a few indexes evenly through a list', () => {
    expect(spreadIndexes(3, 6)).toEqual([0, 1, 2]);
    expect(spreadIndexes(60, 6)).toEqual([5, 15, 25, 35, 45, 55]);
    expect(spreadIndexes(67, 1)).toEqual([33]);
  });

  it('averages the points for each day and drops days with a gap', () => {
    const days = dailyMeans([10, 20, 30], [[1, 2, null], [3, 4, 5]]);
    expect(days).toEqual([{ t: 10, mm: 2 }, { t: 20, mm: 3 }]);
  });

  it('reads the recorded archive answer: 29 Oct 2024 is the wettest of 61 days', () => {
    const h = parseDaily(fixture('history-daily-3-points.json'), 3, 'meteofrance_arome_france', 0);
    expect(h.days).toHaveLength(61);
    const rank = rankAgainst(h.days, 0);
    expect(dayLabel(rank.wettest!.t, h.utcOffsetSeconds)).toBe('29 Oct 2024');
    expect(rank.wettest!.mm).toBeCloseTo(85.47, 1);
    expect(dayLabel(rank.first!, h.utcOffsetSeconds)).toBe('1 Oct 2024');
    expect(dayLabel(rank.last!, h.utcOffsetSeconds)).toBe('30 Nov 2024');
  });

  it('refuses an answer with the wrong number of points', () => {
    expect(() => parseDaily(fixture('history-daily-3-points.json'), 6, 'meteofrance_arome_france', 0)).toThrow();
  });

  it('ranks a value against the record and says so plainly', () => {
    const h = parseDaily(fixture('history-daily-3-points.json'), 3, 'meteofrance_arome_france', 0);
    const top = rankAgainst(h.days, 100);
    expect(top.above).toBe(0);
    expect(top.below).toBe(61);
    expect(rankText(top, 100, 'past')).toBe('More rain than on any of the 61 days on record.');
    const second = rankAgainst(h.days, 50);
    expect(second.above).toBe(1);
    expect(rankText(second, 50, 'future')).toBe('More rain is forecast than fell on 60 of the 61 days on record. Only 1 day was wetter.');
    const dry = rankAgainst(h.days, 0.2);
    expect(dry.dry).toBe(h.days.filter((d) => d.mm < 1).length);
    expect(rankText(dry, 0.2, 'past')).toBe(`Nothing unusual: almost no rain fell. ${dry.dry} of the 61 days on record were that dry.`);
    expect(rankText(rankAgainst([], 5), 5, 'past')).toMatch(/no archive/);
  });

  it('never uses the words chance, probability or safe', () => {
    const h = parseDaily(fixture('history-daily-3-points.json'), 3, 'meteofrance_arome_france', 0);
    for (const v of [0, 3, 20, 90]) {
      for (const tense of ['past', 'future'] as const) {
        expect(rankText(rankAgainst(h.days, v), v, tense)).not.toMatch(/chance|probab|safe|risk/i);
      }
    }
  });
});

describe('official alerts (US National Weather Service)', () => {
  it('knows roughly where the service applies', () => {
    expect(inUsBounds([-99.16, 30.05])).toBe(true); // Kerrville, Texas
    expect(inUsBounds([-149.9, 61.2])).toBe(true); // Anchorage
    expect(inUsBounds([-0.415, 39.43])).toBe(false); // Paiporta, Spain
    expect(inUsBounds([77.2, 28.6])).toBe(false); // Delhi
  });

  it('reads a recorded Flood Warning', () => {
    const alerts = parseAlerts(fixture('nws-alerts-point.json'), 'pin');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({ event: 'Flood Warning', flood: true, where: 'pin', sender: 'NWS Melbourne FL', area: 'Lake, FL; Volusia, FL', severity: 'Severe' });
    expect(alerts[0].until).toBe(Date.parse('2026-12-13T12:00:00-05:00'));
  });

  it('reads the out-of-area answer as no alerts', () => {
    expect(parseAlerts(fixture('nws-alerts-outside.json'), 'pin')).toEqual([]);
  });

  it('does not list the same alert twice and puts flood alerts first', () => {
    const flood = parseAlerts(fixture('nws-alerts-point.json'), 'upstream');
    const other = [{ ...flood[0], id: 'x', event: 'Wind Advisory', flood: false, where: 'pin' as const }];
    const merged = mergeAlerts([other, flood, parseAlerts(fixture('nws-alerts-point.json'), 'pin')]);
    expect(merged.map((a) => a.event)).toEqual(['Flood Warning', 'Wind Advisory']);
    expect(merged[0].where).toBe('upstream');
  });
});

describe('river gauges (US National Water Prediction Service)', () => {
  const now = Date.parse('2026-12-13T01:00:00Z');
  const kerrville: LngLat = [-99.1635, 30.0525];
  // A simple box that holds the upper Guadalupe gauges west of Kerrville but not Centerpoint.
  const box: LngLat[][] = [[[-99.5, 29.95], [-99.15, 29.95], [-99.15, 30.2], [-99.5, 30.2], [-99.5, 29.95]]];

  it('keeps gauges inside the outline or near the pin, nearest first', () => {
    const gauges = chooseGauges(fixture('nwps-gauges-bbox.json'), kerrville, box, now, 10);
    expect(gauges.map((g) => g.id)).toEqual(['KRRT2', 'GRHT2', 'GCTT2', 'JCIT2', 'HNTT2', 'HNFT2']);
    expect(gauges.find((g) => g.id === 'HNFT2')).toMatchObject({ upstream: true, stageFt: 1.72, category: 'not_defined' });
    expect(gauges.find((g) => g.id === 'GCTT2')!.upstream).toBe(false); // 6 km downstream: near, but not upstream
    expect(chooseGauges(fixture('nwps-gauges-bbox.json'), kerrville, box, now, 3)).toHaveLength(3);
  });

  it('drops readings that are too old', () => {
    const later = now + 7 * 3600 * 1000;
    expect(chooseGauges(fixture('nwps-gauges-bbox.json'), kerrville, box, later)).toEqual([]);
  });

  it('reads official flood levels and treats -9999 as none', () => {
    expect(parseFloodStages(fixture('nwps-gauge-KRRT2.json'))).toEqual({ action: 7, minor: 9, moderate: 12, major: 20 });
    expect(parseFloodStages(fixture('nwps-gauge-HNFT2.json'))).toEqual({ action: null, minor: null, moderate: null, major: null });
  });

  it('works out the change in level from recorded readings', () => {
    const readings = fixture('nwps-stageflow-HNFT2.json');
    expect(stageChange(readings, 1)).toBe(0);
    expect(stageChange(readings, 3)).toBe(0);
    expect(stageChange(readings, 12)).toBeNull(); // the recording does not go back that far
    expect(stageChange({ data: [] }, 1)).toBeNull();
  });

  it('words levels and changes plainly', () => {
    expect(stageText(9, 'imperial')).toBe('9.0 ft');
    expect(stageText(9, 'metric')).toBe('2.74 m');
    expect(changeText(0.01, 'imperial')).toBe('steady');
    expect(changeText(2.1, 'imperial')).toBe('up 2.1 ft');
    expect(changeText(-1, 'metric')).toBe('down 0.30 m');
    expect(changeText(null, 'metric')).toBeNull();
    expect(categoryText('major')).toMatch(/MAJOR/);
    expect(categoryText('no_flooding')).toBe('Below flood level');
  });
});

describe('watch list', () => {
  const summary = (pinMm: number, basinAvgMm: number, wettestMm: number): Summary => ({
    hours: 6, pinMm, basinAvgMm, wettestMm, wettestAt: null, wettestDistanceKm: null, wettestDirection: null, pointTotals: [],
  });

  it('orders the sentences by how much they deserve a look', () => {
    expect(attention('hotspot')).toBeGreaterThan(attention('upstream'));
    expect(attention('upstream')).toBeGreaterThan(attention('similar'));
    expect(attention('similar')).toBeGreaterThan(attention('little'));
  });

  it('picks the window that most deserves a look', () => {
    const quiet = summary(0, 0.5, 2);
    const upstream = summary(19.7, 85.2, 255.6); // the Paiporta replay numbers at 17:00
    expect(pickHeadline(quiet, upstream)).toMatchObject({ window: 'next24', kind: 'upstream' });
    expect(pickHeadline(upstream, quiet)).toMatchObject({ window: 'past6', kind: 'upstream' });
    expect(pickHeadline(quiet, quiet).kind).toBe('little');
  });

  it('lists official flood alerts first, then upstream rain', () => {
    const quiet = pickHeadline(summary(0, 0, 0), summary(0, 0, 0));
    const wet = pickHeadline(summary(19.7, 85.2, 255.6), summary(0, 0, 0));
    const rows = [
      { name: 'quiet', headline: quiet, warnings: 0 },
      { name: 'wet', headline: wet, warnings: 0 },
      { name: 'warned', headline: quiet, warnings: 1 },
    ].sort(watchOrder);
    expect(rows.map((r) => r.name)).toEqual(['warned', 'wet', 'quiet']);
  });

  it('never says a watched place is safe', () => {
    const quiet = pickHeadline(summary(0, 0, 0), summary(0, 0, 0));
    expect(watchText(quiet)).toBe('Little rain upstream, last 6 h and next 24 h');
    expect(watchText(quiet)).not.toMatch(/safe|no risk|all clear/i);
  });
});

describe("the water's route to the pin (recorded from the real terrain service)", () => {
  const chiva: LngLat = [-0.72, 39.47];
  const paiporta: LngLat = [-0.415, 39.43];
  const segments = parseFlowpath(fixture('flowpath-chiva.json'));

  it('joins the river pieces into one line from the starting point to the sea', () => {
    expect(segments.length).toBe(8);
    const line = chainSegments(segments, chiva);
    expect(distanceKm(line[0], chiva)).toBeLessThan(1);
    expect(line[line.length - 1][0]).toBeCloseTo(-0.2758, 3); // the lagoon by the coast
    // No jumps: every step is a neighbouring cell of the 90 m terrain grid.
    for (let i = 1; i < line.length; i++) expect(distanceKm(line[i - 1], line[i])).toBeLessThan(0.3);
  });

  it('gives the same line whatever order the pieces arrive in', () => {
    const shuffled = [segments[3], segments[7], segments[0], segments[5], segments[1], segments[6], segments[2], segments[4]].map((s) => s.slice().reverse());
    expect(chainSegments(shuffled, chiva)).toEqual(chainSegments(segments, chiva));
  });

  it('measures about 36 km of channel from near Chiva to Paiporta, against 27 km in a straight line', () => {
    const route = routeTo(chainSegments(segments, chiva), chiva, paiporta, 1.5)!;
    expect(route.km).toBeGreaterThan(35.5);
    expect(route.km).toBeLessThan(37);
    expect(distanceKm(chiva, paiporta)).toBeCloseTo(26.6, 0);
    expect(distanceKm(route.line[route.line.length - 1], paiporta)).toBeLessThan(0.5);
    expect(route.line[0]).toEqual(chiva);
  });

  it('refuses a point the line never passes', () => {
    const madrid: LngLat = [-3.7, 40.4];
    expect(routeTo(chainSegments(segments, chiva), chiva, madrid, 1.5)).toBeNull();
    expect(routeTo([], chiva, paiporta, 1.5)).toBeNull();
    expect(parseFlowpath({ message: 'Sorry, no nearby river segment found.' })).toEqual([]);
  });
});

describe('how serious is this: the three steps', () => {
  const summary = (pinMm: number, basinAvgMm: number, wettestMm: number): Summary => ({
    hours: 6, pinMm, basinAvgMm, wettestMm, wettestAt: null, wettestDistanceKm: null, wettestDirection: null, pointTotals: [],
  });
  const replay = (id: string) => JSON.parse(readFileSync(new URL(`../../src/data/replays/${id}.json`, import.meta.url), 'utf8')) as Replay;
  const firstHourAt = (r: Replay, step: number) => {
    for (let i = 5; i < r.series.time.length; i++) {
      const s = summarise(r.series, r.pin, 0, i + 1);
      if (levelOf(s, sentenceKind(s)) >= step) return new Date((r.series.time[i] + r.series.utcOffsetSeconds) * 1000).toISOString().slice(8, 16);
    }
    return null;
  };

  it('follows the published rules', () => {
    expect(levelOf(summary(0, 0, 2), 'little')).toBe(1);
    expect(levelOf(summary(30, 30, 40), 'similar')).toBe(1);
    expect(levelOf(summary(2.7, 12.3, 29.2), 'upstream')).toBe(2); // 14 Aug 2024 in the 664-day check
    expect(levelOf(summary(60, 60, 85), 'similar')).toBe(2);
    expect(levelOf(summary(126.3, 86.6, 128.4), 'similar')).toBe(3); // 11 Oct 2025
    expect(levelOf(summary(19.7, 85.2, 255.6), 'upstream')).toBe(3); // 29 Oct 2024
  });

  it('lets official flood alerts raise the step, and only flood alerts', () => {
    expect(officialLevel([])).toBe(0);
    expect(officialLevel(['Flood Watch'])).toBe(2);
    expect(officialLevel(['Flood Advisory', 'Flash Flood Warning'])).toBe(3);
    expect(officialLevel(['Flash Flood Emergency'])).toBe(3);
    expect(levelOf(summary(0, 0, 0), 'little', 3)).toBe(3);
    expect(levelOf(summary(0, 0, 0), 'little', 2)).toBe(2);
    const fromRecording = parseAlerts(fixture('nws-alerts-point.json'), 'pin').filter((a) => a.flood).map((a) => a.event);
    expect(officialLevel(fromRecording)).toBe(3); // the recorded Flood Warning
  });

  it('reaches step 3 in the Valencia replay from 12:00, hours before the water and the phone alert', () => {
    const r = replay('valencia-2024');
    expect(firstHourAt(r, 2)).toBe('29T07:00');
    expect(firstHourAt(r, 3)).toBe('29T12:00');
  });

  it('reaches step 3 in both Texas replays from 01:00', () => {
    expect(firstHourAt(replay('texas-2025-kerrville'), 3)).toBe('04T01:00');
    expect(firstHourAt(replay('texas-2025-comfort'), 3)).toBe('04T01:00');
  });

  it('never calls a place safe, and step 1 says it is not an all-clear', () => {
    for (const level of [1, 2, 3] as const) {
      for (const official of [0, 2, 3] as const) {
        for (const tense of ['past', 'future'] as const) {
          expect(`${LEVEL_NAME[level]} ${levelAdvice(level, official, tense)}`).not.toMatch(/\bsafe\b|no danger|no risk|will flood|will not flood/i);
        }
      }
    }
    expect(levelAdvice(1, 0, 'past')).toMatch(/not an all-clear/);
  });
});

// Keeps the fixture import honest: the real Paiporta outline still parses.
describe('fixtures', () => {
  it('the recorded outline is still readable', () => {
    expect(parseWatershed(fixture('watershed-paiporta.json')).areaKm2).toBeGreaterThan(400);
  });
});
