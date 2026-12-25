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

function Building() {
  return (
    <svg viewBox="0 0 480 168" role="img" aria-label="Room sensors feed a gateway that queues records, then a server and a dashboard">
      {[28, 98].map((y) => (
        <g key={y}>
          <rect x="30" y={y} width="48" height="42" rx="7" className="cd-box" />
          <circle cx="54" cy={y + 21} r="6" className="cd-dot" />
          <path className="cd-flow" d={`M80 ${y + 21} C112 ${y + 21} 116 84 144 84`} />
        </g>
      ))}
      <rect x="144" y="40" width="92" height="88" rx="10" className="cd-box" />
      {[0, 1, 2].map((i) => <rect key={i} className="cd-line cd-grow" x="158" y={56 + i * 20} width={[64, 48, 56][i]} height="8" rx="4" style={{ animationDelay: `${i * 0.5}s` }} />)}
      <circle cx="222" cy="52" r="3.5" className="cd-hot cd-blink" />
      <path className="cd-flow" d="M238 84 H288" />
      <rect x="288" y="52" width="66" height="64" rx="9" className="cd-box" />
      <rect x="300" y="66" width="42" height="6" rx="3" className="cd-line" />
      <rect x="300" y="80" width="42" height="6" rx="3" className="cd-line" />
      <rect x="300" y="94" width="42" height="6" rx="3" className="cd-line" />
      <path className="cd-flow" d="M356 84 H392" />
      <rect x="392" y="40" width="64" height="88" rx="9" className="cd-box" />
      {[0, 1, 2, 3].map((i) => <rect key={i} className="cd-rise" x={403 + i * 12} y={110 - [16, 30, 22, 38][i]} width="8" height={[16, 30, 22, 38][i]} rx="2" style={{ animationDelay: `${i * 0.25}s` }} />)}
      <text x="30" y="160" className="cd-mono">SENSORS</text>
      <text x="144" y="150" className="cd-mono">GATEWAY QUEUE</text>
      <text x="392" y="150" className="cd-mono">DASHBOARD</text>
    </svg>
  );
}

function Stimulation() {
  return (
    <svg viewBox="0 0 480 168" role="img" aria-label="A joint angle reaches a goal, safety checks run on the command, and stimulation pulses are sent">
      <path className="cd-axis" d="M40 126 H124" />
      <path className="cd-axis" d="M40 126 L112 58" />
      <path className="cd-draw" pathLength="1" d="M72 126 A32 32 0 0 0 63 104" />
      <circle cx="112" cy="58" r="5" className="cd-hot cd-blink" />
      <path className="cd-flow" d="M132 84 H176" />
      <rect x="176" y="40" width="120" height="88" rx="10" className="cd-box" />
      {[0, 1, 2].map((i) => <rect key={i} className="cd-line cd-grow" x="192" y={58 + i * 20} width={[84, 56, 70][i]} height="8" rx="4" style={{ animationDelay: `${i * 0.5}s` }} />)}
      <path className="cd-flow" d="M298 84 H336" />
      <rect x="336" y="40" width="120" height="88" rx="10" className="cd-box" />
      <path className="cd-axis" d="M348 84 H444" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect className="cd-rise" x={354 + i * 18} y={84 - [14, 24, 32, 24, 14][i]} width="8" height={[14, 24, 32, 24, 14][i]} rx="2" style={{ animationDelay: `${i * 0.2}s` }} />
          <rect className="cd-bar" x={354 + i * 18} y="84" width="8" height={[14, 24, 32, 24, 14][i]} rx="2" />
        </g>
      ))}
      <text x="40" y="150" className="cd-mono">JOINT ANGLE</text>
      <text x="176" y="150" className="cd-mono">SAFETY CHECKS</text>
      <text x="336" y="150" className="cd-mono">STIMULATION</text>
    </svg>
  );
}

function Panel() {
  return (
    <svg viewBox="0 0 480 168" role="img" aria-label="Zone inputs feed a panel that sounds local outputs and reports over two links">
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={40} cy={30 + i * 20} r="3" className={i === 2 ? 'cd-hot' : 'cd-dot'} />)}
      <path className="cd-flow" d="M50 50 H150 M50 90 H150 M50 130 H150" />
      <rect x="150" y="38" width="130" height="92" rx="8" className="cd-box" />
      <circle cx="176" cy="64" r="5" className="cd-hot" /><circle className="cd-ping" cx="176" cy="64" r="5" />
      <text x="190" y="68" className="cd-mono">SIREN · RELAY</text>
      <text x="164" y="112" className="cd-mono">ESP32 PANEL</text>
      <path className="cd-flow" d="M280 70 H350 M280 100 H350" />
      <rect x="350" y="52" width="86" height="64" rx="8" className="cd-box" />
      <text x="362" y="88" className="cd-mono">CLOUD</text>
      <text x="40" y="160" className="cd-mono">ZONE INPUTS</text>
      <text x="290" y="62" className="cd-mono">ETH</text><text x="290" y="118" className="cd-mono">WI-FI</text>
    </svg>
  );
}

function Keypad() {
  const keys = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) keys.push(<rect key={`${r}${c}`} x={60 + c * 22} y={52 + r * 22} width="16" height="16" rx="3" className={r === 1 && c === 2 ? 'cd-hot' : 'cd-box'} />);
  return (
    <svg viewBox="0 0 480 168" role="img" aria-label="A keypad sends a command over a wired link and waits for the panel to confirm">
      <rect x="44" y="24" width="106" height="24" rx="4" className="cd-box" />
      <text x="54" y="40" className="cd-mono">16 × 2</text>
      <rect x="44" y="46" width="106" height="100" rx="8" className="cd-box" />
      {keys}
      <path className="cd-flow" d="M150 84 H318" />
      <path className="cd-flow" d="M318 104 H150" style={{ animationDirection: 'reverse' }} />
      <text x="196" y="76" className="cd-mono">COMMAND</text>
      <text x="196" y="124" className="cd-mono">ACK</text>
      <rect x="318" y="54" width="120" height="76" rx="8" className="cd-box" />
      <text x="338" y="96" className="cd-mono">PANEL</text>
    </svg>
  );
}

const MAP: Record<string, () => React.JSX.Element> = {
  'branch-intrusion-platform': Intrusion,
  'intrusion-panel': Panel,
  'intrusion-keypad': Keypad,
  'dual-authorization-smart-lock': Lock,
  'operations-ai-assistants': Assistants,
  'ipl-cricket-analyst': Cricket,
  'building-operations-monitoring': Building,
  'muscle-stimulator-therapy-app': Stimulation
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
