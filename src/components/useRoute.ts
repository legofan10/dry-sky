import { useEffect, useState } from 'react';
import type { Route } from '../core/route.ts';
import { fetchRoute } from '../services/flowpath.ts';
import type { LngLat } from '../types.ts';

/**
 * The route from the wettest spot down to the pin. Waits a moment before asking,
 * so dragging a slider does not send a request for every step.
 * Returns null while loading, when there is nothing to trace, or when the service cannot help.
 */
export function useRoute(from: LngLat | null, to: LngLat | null): Route | null {
  const [route, setRoute] = useState<Route | null>(null);
  const fromKey = from ? `${from[0]},${from[1]}` : '';
  const toKey = to ? `${to[0]},${to[1]}` : '';
  useEffect(() => {
    setRoute(null);
    if (!from || !to) return;
    const abort = new AbortController();
    const timer = setTimeout(() => {
      fetchRoute(from, to, abort.signal)
        .then((r) => !abort.signal.aborted && setRoute(r))
        .catch(() => undefined); // The route is an extra. Without it the numbers still stand.
    }, 600);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
    // The keys stand for the two points.
  }, [fromKey, toKey]);
  return route;
}
