'use client';
import { useEffect, useRef, useState } from 'react';

/* Small looping diagrams for the project cards. Each one explains the system in a few seconds.
   Motion is CSS only and runs while the card is on screen; the resting state is a complete picture,
   so reduced motion shows a finished diagram instead of an empty one. */

const EVENTS = new Set([7, 22, 31, 50, 66, 79, 93, 110, 118]);

function Intrusion() {
  const dots = [];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 18; i++) {
    const n = j * 18 + i;
    const x = 26 + i * 17, y = 26 + j * 19;
    dots.push(EVENTS.has(n)
      ? <g key={n}><circle className="cd-ping" cx={x} cy={y} r="5" style={{ animationDelay: `${(n % 9) * 0.55}s` }} /><circle cx={x} cy={y} r="2.6" className="cd-hot" style={{ animationDelay: `${(n % 9) * 0.55}s` }} /></g>
      : <circle key={n} cx={x} cy={y} r="2" className="cd-dot" />);
  }
  return (
    <svg viewBox="0 0 480 168" role="img" aria-label="Many branch panels sending alerts to one dashboard">
      {dots}
      <path className="cd-flow" d="M322 40 C344 40 350 70 366 76 M322 84 H366 M322 128 C344 128 350 98 366 92" />
      <rect x="366" y="56" width="84" height="56" rx="8" className="cd-box" />
      {[0, 1, 2, 3].map((i) => <rect key={i} className="cd-rise" x={380 + i * 16} y={96 - [14, 26, 18, 32][i]} width="9" height={[14, 26, 18, 32][i]} rx="2" style={{ animationDelay: `${i * 0.25}s` }} />)}
      <text x="26" y="160" className="cd-mono">BRANCH PANELS</text>
      <text x="366" y="130" className="cd-mono">HUB DASHBOARD</text>
    </svg>
  );
}

function Lock() {
  return (
    <svg viewBox="0 0 480 168" role="img" aria-label="Two phones both approve, then the lock opens">
      <rect x="40" y="22" width="34" height="60" rx="7" className="cd-box" />
      <rect x="40" y="92" width="34" height="60" rx="7" className="cd-box" />
      <circle cx="57" cy="52" r="7" className="cd-ok cd-ok1" />
      <circle cx="57" cy="122" r="7" className="cd-ok cd-ok2" />
      <path className="cd-flow cd-ble1" d="M76 52 C150 52 190 112 278 112" />
      <path className="cd-flow cd-ble2" d="M76 122 C150 122 190 112 278 112" />
      <path className="cd-shackle" d="M300 84 V68 a18 18 0 0 1 36 0 V84" />
      <rect x="278" y="84" width="80" height="60" rx="10" className="cd-box cd-body" />
      <circle cx="318" cy="108" r="6" className="cd-key" /><rect x="316" y="110" width="4" height="12" rx="2" className="cd-key" />
      <circle cx="404" cy="70" r="5" className="cd-pip cd-pip1" /><circle cx="404" cy="92" r="5" className="cd-pip cd-pip2" />
      <text x="418" y="73" className="cd-mono">A1</text><text x="418" y="95" className="cd-mono">A2</text>
    </svg>
  );
}

function Assistants() {
  return (
    <svg viewBox="0 0 480 168" role="img" aria-label="Files feed an agent that answers a question">
      {[22, 66, 110].map((y, k) => (
        <g key={y}>
          <rect x="36" y={y} width="70" height="34" rx="6" className="cd-box" />
          <rect x="46" y={y + 9} width="34" height="4" rx="2" className="cd-line" />
          <rect x="46" y={y + 19} width="48" height="4" rx="2" className="cd-line" />
          <path className="cd-flow" style={{ animationDelay: `${k * 0.3}s` }} d={`M108 ${y + 17} C150 ${y + 17} 160 84 200 84`} />
        </g>
      ))}
      <rect x="200" y="54" width="84" height="60" rx="10" className="cd-box" />
      <circle cx="226" cy="84" r="4" className="cd-hot cd-blink" /><circle cx="242" cy="84" r="4" className="cd-hot cd-blink" style={{ animationDelay: '.3s' }} /><circle cx="258" cy="84" r="4" className="cd-hot cd-blink" style={{ animationDelay: '.6s' }} />
      <path className="cd-flow" d="M286 84 H326" />
      <rect x="326" y="26" width="124" height="116" rx="10" className="cd-box" />
      <rect x="340" y="40" width="64" height="8" rx="4" className="cd-ask cd-grow" />
      {[0, 1, 2].map((i) => <rect key={i} x="340" y={64 + i * 18} width={[96, 82, 58][i]} height="7" rx="3.5" className="cd-line cd-grow" style={{ animationDelay: `${1 + i * 0.5}s` }} />)}
      <rect x="400" y="118" width="6" height="12" rx="1" className="cd-hot cd-blink" />
    </svg>
  );
}

function Cricket() {
  const H = [34, 58, 26, 74, 48, 88, 40, 64];
  return (
    <svg viewBox="0 0 480 168" role="img" aria-label="A question becomes a query, then a chart">
      {[[90, 1], [140, 0], [110, 0], [70, 1], [120, 0]].map(([w, kw], i) => (
        <g key={i}>
          {kw ? <rect x="36" y={34 + i * 22} width="26" height="8" rx="4" className="cd-ask cd-grow" style={{ animationDelay: `${i * 0.35}s` }} /> : null}
          <rect x={kw ? 68 : 36} y={34 + i * 22} width={w} height="8" rx="4" className="cd-line cd-grow" style={{ animationDelay: `${i * 0.35 + 0.15}s` }} />
        </g>
      ))}
      <line x1="250" y1="140" x2="452" y2="140" className="cd-axis" />
      {H.map((h, i) => <rect key={i} className="cd-rise cd-bar" x={258 + i * 24} y={140 - h} width="14" height={h} rx="2" style={{ animationDelay: `${i * 0.18}s` }} />)}
      <path className="cd-draw" pathLength="1" d="M265 106 L289 82 L313 114 L337 66 L361 92 L385 52 L409 100 L433 76" />
      <circle cx="433" cy="76" r="4" className="cd-hot cd-blink" />
      <text x="250" y="158" className="cd-mono">DELIVERIES</text>
    </svg>
  );
}

const MAP: Record<string, () => React.JSX.Element> = {
  'branch-intrusion-platform': Intrusion,
  'dual-authorization-smart-lock': Lock,
  'operations-ai-assistants': Assistants,
  'ipl-cricket-analyst': Cricket
};

export default function CardDiagram({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Pic = MAP[slug];
  return <div ref={ref} className={`cd cd-${slug}${live ? ' live' : ''}`} aria-hidden={false}>{Pic ? <Pic /> : null}</div>;
}
