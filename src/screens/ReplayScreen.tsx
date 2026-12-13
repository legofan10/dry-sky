import { useEffect, useMemo, useState } from 'react';
import { LevelChip, LevelDetail } from '../components/LevelChip.tsx';
import { MapView } from '../components/MapView.tsx';
import { RainBars } from '../components/RainBars.tsx';
import { RouteNote } from '../components/RouteNote.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { StatTrio } from '../components/StatTrio.tsx';
import { useRoute } from '../components/useRoute.ts';
import { WORDING } from '../config.ts';
import { hourlyBasinAverage, summarise } from '../core/basin.ts';
import { levelOf } from '../core/level.ts';
import { areaText, clock, distanceText, type UnitSystem } from '../core/units.ts';
import { NOT_SAFETY, sentence, sentenceKind } from '../core/wording.ts';
import { REPLAYS } from '../data/replays/index.ts';
import type { Replay } from '../types.ts';

interface Props {
  id: string;
  units: UnitSystem;
  dark: boolean;
  onOpen: (id: string) => void;
  onLive: () => void;
}

/** "1 h 55 min" */
function span(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
}

/** "29 Oct", from local seconds. */
function dayText(localSeconds: number): string {
  return new Date(localSeconds * 1000).toLocaleString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export function ReplayScreen({ id, units, dark, onOpen, onLive }: Props) {
  const [replay, setReplay] = useState<Replay | null>(null);
  const [failed, setFailed] = useState(false);
  const [idx, setIdx] = useState(0);
  const [sinceStart, setSinceStart] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let live = true;
    setReplay(null);
    setFailed(false);
    const entry = REPLAYS.find((r) => r.id === id);
    if (!entry) {
      setFailed(true);
      return;
    }
    entry
      .load()
      .then((r) => {
        if (!live) return;
        setReplay(r);
        setIdx(r.startIndex);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [id]);

  const view = useMemo(() => {
    if (!replay) return null;
    const { series, pin } = replay;
    const summary = summarise(series, pin, sinceStart ? 0 : idx - 5, idx + 1);
    const far = summary.wettestDistanceKm != null ? distanceText(summary.wettestDistanceKm, units) : null;
    return {
      summary,
      level: levelOf(summary, sentenceKind(summary)),
      text: sentence(sentenceKind(summary), 'past', far),
      basin: hourlyBasinAverage(series),
      dots: series.points.map((p, i) => ({ at: p.at, mm: summary.pointTotals[i] })),
      now: series.time[idx],
    };
  }, [replay, idx, sinceStart, units]);

  // The route from the wettest spot to the town, when there is rain to trace and a connection to ask with.
  const raining = !!view && view.summary.wettestMm >= WORDING.littleMm;
  const route = useRoute(raining ? view.summary.wettestAt : null, replay?.watershed.outlet ?? null);

  if (failed) {
    return (
      <Sheet open onToggle={() => undefined}>
        <div className="stack" role="alert">
          <p className="sentence">This replay could not be loaded.</p>
          <button className="btn" onClick={onLive}>Back to the map</button>
        </div>
      </Sheet>
    );
  }

  const offset = replay?.series.utcOffsetSeconds ?? 0;
  const startLabel = replay ? clock(replay.series.time[0] - 3600, offset) : '';
  const startDay = replay ? dayText(replay.series.time[0] - 3600 + offset) : '';
  const others = REPLAYS.filter((r) => r.id !== id);

  return (
    <>
      <MapView
        pin={replay?.pin ?? null}
        watershed={replay?.watershed ?? null}
        dots={view?.dots ?? []}
        wettestAt={view?.summary.wettestAt ?? null}
        route={route?.line}
        dark={dark}
      />
      <Sheet open={open} onToggle={setOpen}>
        {!replay || !view ? (
          <p className="sentence">Loading the replay…</p>
        ) : (
          <div className="stack">
            <div>
              <p className="caption">Replay · {replay.title} · {replay.dateLabel}</p>
              <LevelChip level={view.level} />
              <p className="sentence" data-testid="sentence" style={{ marginTop: 8 }}>{view.text}</p>
            </div>
            <StatTrio summary={view.summary} units={units} pinLabel={`at ${replay.pinName}`} />
            <div>
              <label className="label" htmlFor="replay-time">
                Time at {replay.pinName}: <strong data-testid="replay-clock">{clock(view.now, offset)}</strong>
                <span className="muted"> on {dayText(view.now + offset)}</span>
              </label>
              <input
                id="replay-time"
                className="slider"
                type="range"
                min={5}
                max={replay.series.time.length - 1}
                step={1}
                value={idx}
                onChange={(e) => setIdx(Number(e.target.value))}
              />
              <div className="row">
                <div className="tabs" role="tablist" aria-label="Time window">
                  <button role="tab" className="tab" aria-selected={sinceStart} onClick={() => setSinceStart(true)}>Whole event</button>
                  <button role="tab" className="tab" aria-selected={!sinceStart} onClick={() => setSinceStart(false)}>Last 6 h</button>
                </div>
                <span className="caption">{areaText(replay.watershed.areaKm2, units)} basin</span>
              </div>
              <p className="caption" style={{ marginTop: 8 }}>
                {sinceStart ? `Rain from ${startLabel} on ${startDay} up to the time shown.` : 'Rain in the 6 hours up to the time shown.'} Drag the slider to move through the event.
              </p>
            </div>

            <div className="more stack-lg">
              <LevelDetail level={view.level} official={0} tense="past" />

              <div className="stack">
                <h2 className="label">What happened, and when</h2>
                <ol className="timeline">
                  {replay.markers.map((m) => {
                    const ahead = m.t - view.now;
                    return (
                      <li key={m.t} className={ahead > 0 ? 'future' : undefined}>
                        <time>{clock(m.t, offset)}</time>
                        <span>
                          {m.label}
                          {ahead > 0 && <span className="in">{span(ahead)} after the time shown above</span>}
                          <span className="caption"> Source: {m.source}.</span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="stack">
                <h2 className="label">Rain by hour (model data)</h2>
                <RainBars time={replay.series.time} utcOffsetSeconds={offset} basin={view.basin} pin={replay.series.pin} nowIdx={idx} units={units} />
                <div className="legend">
                  <span><i style={{ background: 'var(--water)' }} />Basin average</span>
                  <span><i style={{ background: 'var(--you)' }} />At {replay.pinName}</span>
                  <span>Paler bars are after the time shown</span>
                </div>
              </div>

              <RouteNote raining={raining} route={route} units={units} />

              <div className="stack">
                <h2 className="label">What was actually measured</h2>
                {replay.measured.map((fact) => (
                  <p key={fact.url + fact.text}>
                    {fact.text} <a href={fact.url} target="_blank" rel="noreferrer">{fact.source}</a>
                  </p>
                ))}
              </div>

              <div className="banner">{replay.dataNote}</div>
              <div className="banner">{NOT_SAFETY}</div>

              <div className="stack">
                <button className="btn primary wide" onClick={onLive}>Try your own pin</button>
                {others.map((r) => (
                  <button key={r.id} className="btn wide left" onClick={() => onOpen(r.id)}>
                    <span>Replay: {r.pinName}, {r.title} · {r.dateLabel}</span>
                    <span aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </>
  );
}
