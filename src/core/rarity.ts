/**
 * "How unusual is this?" in honest terms: where does today's rain rank among
 * the days we have on record for the same basin? This is a rank, not a
 * probability, and it says nothing about flood depth.
 */

export interface DayRain {
  /** Start of the local calendar day, seconds since 1970 (UTC). */
  t: number;
  /** Mean rain over the chosen points on that day, in mm. */
  mm: number;
}

export interface Rank {
  /** Days on record. */
  total: number;
  /** Days with clearly less rain than the value. */
  below: number;
  /** Days with clearly more rain than the value. */
  above: number;
  /** Days on record with under 1 mm. */
  dry: number;
  /** The wettest day on record. */
  wettest: DayRain | null;
  first: number | null;
  last: number | null;
}

/**
 * Up to `n` positions spread evenly through a list of `length` items.
 * The sample points are laid out row by row, so every k-th one covers the basin.
 */
export function spreadIndexes(length: number, n: number): number[] {
  if (length <= n) return Array.from({ length }, (_, i) => i);
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(Math.floor(((i + 0.5) * length) / n));
  return out;
}

/** Mean over the points for each day. A day is dropped if any point has no value. */
export function dailyMeans(days: number[], perPoint: (number | null)[][]): DayRain[] {
  const out: DayRain[] = [];
  if (perPoint.length === 0) return out;
  for (let d = 0; d < days.length; d++) {
    let total = 0;
    let ok = true;
    for (const point of perPoint) {
      const v = point[d];
      if (v == null) { ok = false; break; }
      total += v;
    }
    if (ok) out.push({ t: days[d], mm: total / perPoint.length });
  }
  return out;
}

/** Differences smaller than this are treated as a tie: the data is not that exact. */
const TIE_MM = 0.05;

export function rankAgainst(history: DayRain[], valueMm: number): Rank {
  let below = 0, above = 0, dry = 0;
  let wettest: DayRain | null = null;
  for (const day of history) {
    if (day.mm < valueMm - TIE_MM) below++;
    else if (day.mm > valueMm + TIE_MM) above++;
    if (day.mm < 1) dry++;
    if (!wettest || day.mm > wettest.mm) wettest = day;
  }
  return {
    total: history.length,
    below,
    above,
    dry,
    wettest,
    first: history.length ? history[0].t : null,
    last: history.length ? history[history.length - 1].t : null,
  };
}

/** One plain sentence for a rank. `tense` is 'past' for fallen rain, 'future' for forecast rain. */
export function rankText(rank: Rank, valueMm: number, tense: 'past' | 'future'): string {
  const n = rank.total.toLocaleString('en-US');
  if (rank.total === 0) return 'There is no archive to compare with here.';
  if (valueMm < 1) {
    const dry = rank.dry.toLocaleString('en-US');
    return tense === 'future'
      ? `Nothing unusual: almost no rain is forecast. ${dry} of the ${n} days on record were that dry.`
      : `Nothing unusual: almost no rain fell. ${dry} of the ${n} days on record were that dry.`;
  }
  if (rank.above === 0) {
    return tense === 'future'
      ? `More rain is forecast than fell on any of the ${n} days on record.`
      : `More rain than on any of the ${n} days on record.`;
  }
  const wetter = rank.above === 1 ? 'Only 1 day was wetter' : `${rank.above.toLocaleString('en-US')} days were wetter`;
  return tense === 'future'
    ? `More rain is forecast than fell on ${rank.below.toLocaleString('en-US')} of the ${n} days on record. ${wetter}.`
    : `More rain than on ${rank.below.toLocaleString('en-US')} of the ${n} days on record. ${wetter}.`;
}

/** "29 Oct 2024" from a day's timestamp and the place's offset from UTC. */
export function dayLabel(t: number, utcOffsetSeconds: number): string {
  const d = new Date((t + utcOffsetSeconds + 12 * 3600) * 1000);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
