import { WAVE_PACE_KMH, WAVE_PACE_MPH } from '../config.ts';
import type { Route } from '../core/route.ts';
import { distanceText, type UnitSystem } from '../core/units.ts';

interface Props {
  /** True when enough rain shows upstream for a route to be worth tracing. */
  raining: boolean;
  route: Route | null;
  units: UnitSystem;
  onHow?: () => void;
}

/**
 * "Is that water heading for you?" The outline already answers yes for every point inside it.
 * This adds the route and its length. It gives no arrival time: our estimate failed its test.
 */
export function RouteNote({ raining, route, units, onHow }: Props) {
  const pace = units === 'imperial' ? `${WAVE_PACE_MPH[0]} to ${WAVE_PACE_MPH[1]} miles` : `${WAVE_PACE_KMH[0]} to ${WAVE_PACE_KMH[1]} km`;
  return (
    <div className="stack" data-testid="route">
      <h2 className="label">Is that water heading for you?</h2>
      <p>
        Yes. All the land inside the outline drains to your pin, so rain that runs off anywhere in it flows past you. How much soaks into the ground first
        cannot be told from rain alone.
      </p>
      {raining && route && (
        <p>
          From the wettest spot, the water has about <strong>{distanceText(route.km, units)} of channel</strong> to run before it reaches you. The dashed line
          on the map is its route.
        </p>
      )}
      {!raining && <p className="caption">When rain shows upstream, the map draws the route its water takes to you.</p>}
      {raining && (
        <p className="caption">
          No arrival time is shown: we tested one against the Valencia and Texas floods and it was wrong by hours. For scale, the 2025 Texas flood wave moved {pace}{' '}
          every hour between river gauges. Rain that falls nearer to you arrives sooner, so distance
          is not time to spare.{' '}
          {onHow && <button className="link" onClick={onHow}>How we tested</button>}
        </p>
      )}
    </div>
  );
}
