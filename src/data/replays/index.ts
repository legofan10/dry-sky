import type { Replay } from '../../types.ts';

/**
 * The replay events bundled with the app. The data files are built from real
 * archives by scripts/build-replays.ts and are loaded only when opened.
 */
export interface ReplayEntry {
  id: string;
  title: string;
  dateLabel: string;
  pinName: string;
  load: () => Promise<Replay>;
}

const as = (m: { default: unknown }) => m.default as Replay;

export const REPLAYS: ReplayEntry[] = [
  { id: 'valencia-2024', title: 'Valencia, Spain', dateLabel: '29 Oct 2024', pinName: 'Paiporta', load: () => import('./valencia-2024.json').then(as) },
  { id: 'texas-2025-kerrville', title: 'Guadalupe River, Texas', dateLabel: '4 Jul 2025', pinName: 'Kerrville', load: () => import('./texas-2025-kerrville.json').then(as) },
  { id: 'texas-2025-comfort', title: 'Guadalupe River, Texas', dateLabel: '4 Jul 2025', pinName: 'Comfort', load: () => import('./texas-2025-comfort.json').then(as) },
];
