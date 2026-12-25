'use client';
import { useEffect, useRef, useState } from 'react';

/* A wordless loop of the unlock sequence: icons and pulses only. It deliberately carries no labels,
   so it shows the rhythm of the flow without spelling out the steps. The resting state (reduced
   motion, or before it scrolls into view) is the finished picture, with the lock open. */

type Pt = { x: number; y: number; r: number };
const N: Record<'a' | 'adm' | 'b' | 'lock' | 's', Pt> = {
  a: { x: 80, y: 60, r: 38 },
  adm: { x: 80, y: 220, r: 38 },
  b: { x: 520, y: 60, r: 38 },
  lock: { x: 520, y: 220, r: 38 },
  s: { x: 300, y: 140, r: 46 },
};

function seg(from: Pt, to: Pt) {
  const dx = to.x - from.x, dy = to.y - from.y, L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, g = 6;
  const f = (n: number) => n.toFixed(1);
  return `M${f(from.x + ux * (from.r + g))} ${f(from.y + uy * (from.r + g))} L${f(to.x - ux * (to.r + g))} ${f(to.y - uy * (to.r + g))}`;
}

/* [from, to, start second]. The loop is 11.5 s; each pulse takes about 0.9 s. */
const PULSES: [keyof typeof N, keyof typeof N, number][] = [
  ['a', 's', 0.6], ['s', 'adm', 1.8], ['adm', 's', 3.3], ['s', 'b', 4.5], ['b', 's', 6.0], ['s', 'lock', 7.2],
];
const TRACKS: [keyof typeof N, keyof typeof N][] = [['a', 's'], ['adm', 's'], ['b', 's'], ['lock', 's']];
const NODE_DELAY = { a: 0, adm: 2.7, b: 5.4 };

export default function UnlockMotion() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      setActive(document.visibilityState === 'visible' && r.bottom > 0 && r.top < innerHeight);
    };
    const io = new IntersectionObserver(update, { threshold: 0.25 });
    io.observe(el);
    document.addEventListener('visibilitychange', update);
    update();
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);

  const g = (k: keyof typeof N) => `translate(${N[k].x} ${N[k].y})`;

  return (
    <div ref={ref} className={`diagram-wrap unlock-wrap ${active ? 'in-view' : ''} ${paused ? 'paused' : ''}`}>
      <div className="diagram-title unlock-bar">
        <button className="pause-button" onClick={() => setPaused(!paused)} aria-pressed={paused}>
          {paused ? 'Play diagram motion' : 'Pause diagram motion'}
        </button>
      </div>
      <svg className="unlock" viewBox="0 0 600 280" role="img" aria-label="Animated illustration of the unlock sequence">
        {TRACKS.map(([a, b]) => <path key={a + b} className="ul-track" d={seg(N[a], N[b])} />)}
        {PULSES.map(([a, b, t]) => (
          <path key={a + b + t} className="ul-run" d={seg(N[a], N[b])} pathLength={100} style={{ animationDelay: `${t}s` }} />
        ))}

        {(['a', 'adm', 'b'] as const).map((k) => (
          <g key={k} transform={g(k)}>
            <circle className="ul-node" r={N[k].r} style={{ animationDelay: `${NODE_DELAY[k]}s` }} />
            {k === 'adm' ? (
              <g className="ul-ic"><rect x="-15" y="-12" width="30" height="20" rx="3" /><path d="M-6 14H6M0 8v6M-8 -4h12M-8 1h6" /></g>
            ) : (
              <g className="ul-ic"><rect x="-9" y="-15" width="18" height="30" rx="4" /><path d="M-3 10h6" /></g>
            )}
          </g>
        ))}

        <g transform={g('s')}>
          <circle className="ul-node ul-hub" r={N.s.r} />
          <g className="ul-ic"><rect x="-16" y="-17" width="32" height="13" rx="3" /><rect x="-16" y="3" width="32" height="13" rx="3" /><circle cx="-9" cy="-10.5" r="1.4" /><circle cx="-9" cy="9.5" r="1.4" /></g>
        </g>

        <g transform={g('lock')}>
          <circle className="ul-node ul-lockring" r={N.lock.r} />
          <g className="ul-ic">
            <path className="ul-shackle" d="M-8 -2V-9a8 8 0 0 1 16 0V-2" />
            <rect className="ul-body" x="-13" y="-2" width="26" height="18" rx="4" />
            <circle cx="0" cy="7" r="1.6" />
          </g>
        </g>
      </svg>
    </div>
  );
}
