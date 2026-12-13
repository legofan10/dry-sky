import { LEVEL } from '../config.ts';
import type { SentenceKind, Summary } from '../types.ts';

/**
 * "How seriously should I take this?" in three steps.
 * 1 = nothing stands out, 2 = worth watching, 3 = take this seriously.
 *
 * It is a label chosen by fixed, published rules, not a forecast of a flood and
 * not a chance of one. It never says a place is safe: step 1 only means that
 * nothing stands out in the data we have.
 */
export type Level = 1 | 2 | 3;

/** What official flood alerts add: 0 none, 2 a watch or advisory, 3 a warning or emergency. */
export type OfficialLevel = 0 | 2 | 3;

/** Reads the names of official flood alerts in effect. Only flood alerts count. */
export function officialLevel(floodEvents: string[]): OfficialLevel {
  let level: OfficialLevel = 0;
  for (const event of floodEvents) {
    if (/warning|emergency/i.test(event)) return 3;
    level = 2;
  }
  return level;
}

/**
 * The rules, in order:
 * 3 if an official flood warning is in effect, or the wettest point has at least LEVEL.seriousMm;
 * 2 if an official flood watch or advisory is in effect, or the wettest point has at least
 *   LEVEL.heavyMm, or the sentence says the rain is upstream of the pin;
 * 1 otherwise.
 */
export function levelOf(summary: Summary, kind: SentenceKind, official: OfficialLevel = 0): Level {
  if (official === 3 || summary.wettestMm >= LEVEL.seriousMm) return 3;
  if (official === 2 || summary.wettestMm >= LEVEL.heavyMm || kind === 'upstream' || kind === 'hotspot') return 2;
  return 1;
}

export const LEVEL_NAME: Record<Level, string> = {
  1: 'Nothing stands out',
  2: 'Worth watching',
  3: 'Take this seriously',
};

/** One or two plain sentences on what the step means and what to do. */
export function levelAdvice(level: Level, official: OfficialLevel, tense: 'past' | 'future'): string {
  if (level === 3) {
    const why =
      official === 3
        ? 'An official flood warning is in effect.'
        : tense === 'future'
          ? 'Rain this heavy is forecast upstream. Amounts like this came before the deadly floods in Valencia in 2024 and Texas in 2025.'
          : 'Rain this heavy came before the deadly floods in Valencia in 2024 and Texas in 2025.';
    return `${why} Follow official warnings now. Near a river, ravine or low road, be ready to move to higher ground, and do not wait until you can see water.`;
  }
  if (level === 2) {
    return official === 2
      ? 'An official flood watch or advisory is in effect. Read it, and stay out of stream beds and low crossings.'
      : 'Rain is building on the land above you. Check official warnings, and stay out of stream beds and low crossings.';
  }
  return 'No heavy rain shows over the land above you. This is not an all-clear: the data can miss a storm, and floods have other causes.';
}
