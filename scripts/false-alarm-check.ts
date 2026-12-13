/**
 * How often do the Valencia numbers appear on ordinary days?
 *
 * Run with:  npm run false-alarms
 *
 * For the Paiporta pin and the same sample points the replay uses, this downloads
 * every hour of archived AROME France model rainfall from 1 Feb 2024 (the first
 * full month in the archive) to 30 Nov 2025, and for each day computes the same
 * three numbers the app shows at 17:00 local time: rain since the start of the day
 * at the pin, averaged over the basin, and at the wettest sample point.
 * It then counts how many days each sentence would have appeared, and where
 * 29 Oct 2024 ranks. Downloads are cached in .cache/false-alarms/.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { summarise } from '../src/core/basin.ts';
import { levelOf } from '../src/core/level.ts';
import { sentenceKind } from '../src/core/wording.ts';
import type { LngLat, RainSeries, Replay } from '../src/types.ts';

const API = 'https://historical-forecast-api.open-meteo.com/v1/forecast';
const MODEL = 'meteofrance_arome_france';
const CACHE = new URL('../.cache/false-alarms/', import.meta.url);
const RANGES = [
  ['2024-02-01', '2024-03-31'], ['2024-04-01', '2024-05-31'], ['2024-06-01', '2024-07-31'], ['2024-08-01', '2024-09-30'],
  ['2024-10-01', '2024-11-30'], ['2024-12-01', '2025-01-31'], ['2025-02-01', '2025-03-31'], ['2025-04-01', '2025-05-31'],
  ['2025-06-01', '2025-07-31'], ['2025-08-01', '2025-09-30'], ['2025-10-01', '2025-11-30'],
];
const AT_HOUR = 17;

const replay = JSON.parse(readFileSync(new URL('../src/data/replays/valencia-2024.json', import.meta.url), 'utf8')) as Replay;
const points: LngLat[] = replay.series.points.map((p) => p.at);
const all = [replay.pin, ...points];
mkdirSync(CACHE, { recursive: true });

async function chunk(start: string, end: string): Promise<{ hourly: { time: number[]; precipitation: (number | null)[] } }[]> {
  const file = new URL(`${start}_${end}.json`, CACHE);
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const url = `${API}?latitude=${all.map((p) => p[1]).join(',')}&longitude=${all.map((p) => p[0]).join(',')}&start_date=${start}&end_date=${end}&hourly=precipitation&timeformat=unixtime&timezone=GMT&models=${MODEL}`;
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(String(response.status));
      const text = await response.text();
      writeFileSync(file, text);
      return JSON.parse(text);
    } catch (err) {
      if (attempt >= 4) throw err;
      await new Promise((r) => setTimeout(r, 5000 * attempt));
    }
  }
}

// Stitch the chunks into one long series.
const series: RainSeries = { time: [], utcOffsetSeconds: 0, pin: [], points: points.map((at) => ({ at, mm: [] })), model: replay.series.model, fetchedAt: 0 };
for (const [start, end] of RANGES) {
  const data = await chunk(start, end);
  series.time.push(...data[0].hourly.time);
  series.pin.push(...data[0].hourly.precipitation);
  data.slice(1).forEach((loc, i) => series.points[i].mm.push(...loc.hourly.precipitation));
}

// Local clock in Paiporta for each timestamp, with daylight saving handled by the runtime.
const clock = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' });
const local = series.time.map((t) => {
  const parts = Object.fromEntries(clock.formatToParts(new Date(t * 1000)).map((p) => [p.type, p.value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
});

interface Day { day: string; pin: number; avg: number; max: number; kind: string; level: number; missing: boolean }
const days: Day[] = [];
for (let i = 0; i < series.time.length; i++) {
  if (local[i].hour !== 0) continue;
  const end = i + AT_HOUR; // the value stamped 17:00
  if (end >= series.time.length || local[end].hour !== AT_HOUR || local[end].day !== local[i].day) continue; // skips the two clock-change days
  const missing = series.pin.slice(i, end + 1).some((v) => v == null) || series.points.some((p) => p.mm.slice(i, end + 1).some((v) => v == null));
  const s = summarise(series, replay.pin, i, end + 1);
  days.push({ day: local[i].day, pin: s.pinMm, avg: s.basinAvgMm, max: s.wettestMm, kind: sentenceKind(s), level: levelOf(s, sentenceKind(s)), missing });
}

const good = days.filter((d) => !d.missing);
const count = (test: (d: Day) => boolean) => good.filter(test).length;
const event = good.find((d) => d.day === '2024-10-29');
const byAvg = [...good].sort((a, b) => b.avg - a.avg);
const result = {
  model: MODEL,
  from: days[0]?.day,
  to: days[days.length - 1]?.day,
  daysWithData: good.length,
  daysSkippedForMissingData: days.length - good.length,
  atLocalHour: AT_HOUR,
  sentences: {
    little: count((d) => d.kind === 'little'),
    similar: count((d) => d.kind === 'similar'),
    upstream: count((d) => d.kind === 'upstream'),
    hotspot: count((d) => d.kind === 'hotspot'),
  },
  levels: { nothingStandsOut: count((d) => d.level === 1), worthWatching: count((d) => d.level === 2), takeThisSeriously: count((d) => d.level === 3) },
  daysAtTakeThisSeriously: good.filter((d) => d.level === 3).map((d) => ({ day: d.day, pin: +d.pin.toFixed(1), avg: +d.avg.toFixed(1), max: +d.max.toFixed(1), kind: d.kind })),
  daysWithBasinAverageAtLeast: { mm20: count((d) => d.avg >= 20), mm30: count((d) => d.avg >= 30), mm50: count((d) => d.avg >= 50), mm85: count((d) => d.avg >= 85) },
  daysWithWettestPointAtLeast: { mm50: count((d) => d.max >= 50), mm100: count((d) => d.max >= 100), mm200: count((d) => d.max >= 200) },
  eventDay: event && { day: event.day, pin: +event.pin.toFixed(1), avg: +event.avg.toFixed(1), max: +event.max.toFixed(1), kind: event.kind, rankByBasinAverage: byAvg.findIndex((d) => d.day === event.day) + 1 },
  daysWithUpstreamOrHotspotSentence: good.filter((d) => d.kind === 'upstream' || d.kind === 'hotspot').map((d) => ({ day: d.day, pin: +d.pin.toFixed(1), avg: +d.avg.toFixed(1), max: +d.max.toFixed(1), kind: d.kind })),
  topTenByBasinAverage: byAvg.slice(0, 10).map((d) => ({ day: d.day, pin: +d.pin.toFixed(1), avg: +d.avg.toFixed(1), max: +d.max.toFixed(1), kind: d.kind })),
};
writeFileSync(new URL('../docs/false-alarm-check.json', import.meta.url), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
