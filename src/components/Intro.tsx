interface Props {
  onLocation: () => void;
  onExample: () => void;
  onClose: () => void;
}

/** A small picture of the idea: rain on the hills, a river, and you downstream under a clear sky. */
function Picture() {
  return (
    <svg className="intro-picture" viewBox="0 0 320 150" role="img" aria-label="Rain falls on hills far away. A river carries it down to a pin under a clear sky.">
      <path d="M0 118 L60 58 L104 96 L150 40 L206 108 L320 128 L320 150 L0 150 Z" fill="var(--paper)" stroke="var(--line)" strokeWidth="1.5" />
      <path d="M150 44 C150 70 176 84 200 104 C226 122 262 124 292 128" fill="none" stroke="var(--water)" strokeWidth="4" strokeLinecap="round" />
      <path d="M62 62 C76 84 122 96 176 88" fill="none" stroke="var(--water)" strokeWidth="2.5" strokeLinecap="round" />
      <g fill="var(--muted)">
        <ellipse cx="108" cy="20" rx="34" ry="12" />
        <ellipse cx="136" cy="14" rx="26" ry="11" />
      </g>
      <g stroke="var(--water)" strokeWidth="2.5" strokeLinecap="round">
        <path d="M86 36 l-5 12 M102 36 l-5 12 M118 36 l-5 12 M134 36 l-5 12 M150 32 l-4 10" />
      </g>
      <circle cx="262" cy="26" r="13" fill="none" stroke="var(--you)" strokeWidth="2.5" />
      <g stroke="var(--you)" strokeWidth="2.5" strokeLinecap="round">
        <path d="M262 4 v5 M262 43 v5 M240 26 h5 M279 26 h5 M246 10 l4 4 M274 38 l4 4 M278 10 l-4 4 M250 38 l-4 4" />
      </g>
      <circle cx="292" cy="128" r="8" fill="var(--you)" stroke="var(--surface)" strokeWidth="3" />
      <text x="292" y="108" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="600">you</text>
    </svg>
  );
}

/** Shown the first time the app opens, and again from the menu. */
export function Intro({ onLocation, onExample, onClose }: Props) {
  return (
    <div className="overlay" role="dialog" aria-label="What Dry Sky does" data-testid="intro">
      <article className="page intro">
        <h1>A flood can arrive under a dry sky.</h1>
        <Picture />
        <p>
          Rain that falls on hills far away runs downhill, and some of it runs to you. A weather app only tells you about the rain on your own head.
          <strong> Dry Sky looks at the rain on all the land that drains to you.</strong>
        </p>
        <ol className="steps">
          <li>
            <strong>It draws your watershed.</strong> That is all the land whose rain runs downhill to where you are. Think of a bathtub: you are standing at the drain.
          </li>
          <li>
            <strong>It shows three numbers.</strong> Rain on you, the average over your watershed, and the wettest spot upstream.
          </li>
          <li>
            <strong>It tells you how seriously to take it,</strong> in three steps, and keeps checking your places while it is open.
          </li>
        </ol>
        <div className="stack">
          <button className="btn primary wide" onClick={onLocation}>Use my location</button>
          <button className="btn wide" onClick={onExample}>Show me a real flood: Valencia, 2024</button>
          <button className="btn wide" onClick={onClose}>Choose a place myself</button>
        </div>
        <p className="caption" style={{ marginTop: 16 }}>
          Dry Sky shows rain, not floods, and it never tells you a place is safe. Your location stays on your device: only its coordinates are sent to the map
          data services, the same as any pin. No account, no tracking.
        </p>
      </article>
    </div>
  );
}
