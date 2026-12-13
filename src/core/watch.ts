import type { SentenceKind, Summary } from '../types.ts';
import { sentenceKind } from './wording.ts';

/** The watch list looks at two windows for each place. */
export type WatchWindow = 'past6' | 'next24';

export interface Headline {
  window: WatchWindow;
  kind: SentenceKind;
  summary: Summary;
}

/** How much a sentence deserves a look. This orders the list; it is not a risk score. */
export function attention(kind: SentenceKind): number {
  return { hotspot: 3, upstream: 2, similar: 1, little: 0, nodata: 0 }[kind];
}

/** Of the last 6 hours and the next 24, pick the one that most deserves a look. */
export function pickHeadline(past6: Summary, next24: Summary): Headline {
  const a: Headline = { window: 'past6', kind: sentenceKind(past6), summary: past6 };
  const b: Headline = { window: 'next24', kind: sentenceKind(next24), summary: next24 };
  const diff = attention(a.kind) - attention(b.kind);
  if (diff !== 0) return diff > 0 ? a : b;
  return a.summary.wettestMm > b.summary.wettestMm ? a : b;
}

/** Order for the list: highest step first, then official warnings, then by sentence, then by the wettest point. */
export function watchOrder(a: { headline: Headline; warnings: number; level?: number }, b: { headline: Headline; warnings: number; level?: number }): number {
  if ((a.level ?? 1) !== (b.level ?? 1)) return (b.level ?? 1) - (a.level ?? 1);
  if ((a.warnings > 0) !== (b.warnings > 0)) return a.warnings > 0 ? -1 : 1;
  const diff = attention(b.headline.kind) - attention(a.headline.kind);
  if (diff !== 0) return diff;
  return b.headline.summary.wettestMm - a.headline.summary.wettestMm;
}

/** A short line for one row of the watch list. */
export function watchText(h: Headline): string {
  const when = h.window === 'past6' ? 'last 6 h' : 'next 24 h';
  switch (h.kind) {
    case 'hotspot':
      return h.window === 'past6' ? `Heavy, concentrated storm upstream, ${when}` : `Heavy, concentrated storm forecast upstream, ${when}`;
    case 'upstream':
      return h.window === 'past6' ? `Most of the rain is upstream, ${when}` : `Most of the forecast rain is upstream, ${when}`;
    case 'similar':
      return h.window === 'past6' ? `Rain here and upstream is similar, ${when}` : `Forecast rain here and upstream is similar, ${when}`;
    case 'nodata':
      return 'No rain data right now';
    case 'little':
      return 'Little rain upstream, last 6 h and next 24 h';
  }
}
