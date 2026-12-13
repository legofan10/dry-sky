import { WORDING } from '../config.ts';
import type { SentenceKind, Summary } from '../types.ts';

/**
 * Pick which sentence to show from the three numbers.
 * These are plain comparisons with published trigger values, not a risk score.
 * Order matters: the hotspot case is checked before the general upstream case.
 */
export function sentenceKind(s: Summary): SentenceKind {
  if (s.wettestMm < WORDING.littleMm) return 'little';
  if (s.wettestMm >= WORDING.hotspotMinMm && s.wettestMm >= WORDING.hotspotRatio * Math.max(s.basinAvgMm, 0.1)) {
    return 'hotspot';
  }
  if (s.basinAvgMm >= WORDING.upstreamMinAvgMm && s.basinAvgMm >= WORDING.upstreamRatio * s.pinMm) {
    return 'upstream';
  }
  return 'similar';
}

/** tense: 'past' for rain that has fallen, 'future' for forecast rain. */
export function sentence(kind: SentenceKind, tense: 'past' | 'future', distanceText: string | null): string {
  const future = tense === 'future';
  switch (kind) {
    case 'nodata':
      return 'No rain data is available for this place right now.';
    case 'little':
      return future
        ? 'Little rain is forecast for the land above you.'
        : 'Little rain shows in the data for the land above you.';
    case 'hotspot':
      return future
        ? `A heavy, concentrated storm is forecast${distanceText ? ` ${distanceText} upstream` : ' upstream'}. The basin average hides it.`
        : `A heavy, concentrated storm fell${distanceText ? ` ${distanceText} upstream` : ' upstream'}. The basin average hides it.`;
    case 'upstream':
      return future
        ? 'Most of the forecast rain is upstream of you, not on you.'
        : 'Most of the rain fell upstream of you, not on you.';
    case 'similar':
      return future ? 'Forecast rain here and upstream is similar.' : 'Rain here and upstream is similar.';
  }
}

export const NOT_SAFETY = 'This is not a safety statement. Rain is not the same as flooding. Follow official warnings.';
