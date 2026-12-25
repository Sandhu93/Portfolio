'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

/* Copper foil tape, routed between [data-pin] markers in the notebook.
   A route is a list of [x, y] points. Each value is a number (px in the sheet), or a
   pin id, W, W/2, H, VL or VR (viewport edges), with an optional +/- offset.
   Corners are cut at 45 degrees, like tape or PCB traces. Purely decorative. */
export type Pt = [string | number, string | number];
export type End = 'pad' | 'via' | 'none';
export type Route = { pts: Pt[]; ends?: [End, End]; joints?: number[] };

type XY = { x: number; y: number };
type Geo = { w: number; h: number; paths: string[]; pads: XY[]; vias: XY[]; joints: XY[] };

const CUT = 18;
const DESKTOP = '(min-width: 1000px)';

function path(points: XY[]): string {
  const p = points.filter((q, i) => i === 0 || Math.hypot(q.x - points[i - 1].x, q.y - points[i - 1].y) > 0.5);
  if (p.length < 2) return '';
  const f = (q: XY) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
  let d = `M${f(p[0])}`;
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i - 1], b = p[i], c = p[i + 1];
    const l1 = Math.hypot(b.x - a.x, b.y - a.y), l2 = Math.hypot(c.x - b.x, c.y - b.y);
    const r = Math.min(CUT, l1 / 2, l2 / 2);
    d += `L${f({ x: b.x - ((b.x - a.x) / l1) * r, y: b.y - ((b.y - a.y) / l1) * r })}`;
    d += `L${f({ x: b.x + ((c.x - b.x) / l2) * r, y: b.y + ((c.y - b.y) / l2) * r })}`;
  }
  return d + `L${f(p[p.length - 1])}`;
}

export default function CopperTraces({ desktop, mobile }: { desktop: Route[]; mobile: Route[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);

  const measure = useCallback(() => {
    const sheet = ref.current?.parentElement;
    if (!sheet) return;
    const box = sheet.getBoundingClientRect();
    const pins: Record<string, XY> = {};
    sheet.querySelectorAll<HTMLElement>('[data-pin]').forEach((el) => {
      if (!el.getClientRects().length) return;
      const r = el.getBoundingClientRect();
      pins[el.dataset.pin as string] = { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
    });
    const w = box.width, h = box.height;
    const fixed: Record<string, number> = { W: w, 'W/2': w / 2, H: h, VL: -box.left, VR: document.documentElement.clientWidth - box.left };
    const value = (spec: string | number, axis: 'x' | 'y') => {
      if (typeof spec === 'number') return spec;
      const m = /^(W\/2|[A-Za-z]\w*)([+-]\d+)?$/.exec(spec);
      if (!m) return NaN;
      const base = fixed[m[1]] ?? pins[m[1]]?.[axis] ?? NaN;
      return base + Number(m[2] ?? 0);
    };
    const next: Geo = { w, h, paths: [], pads: [], vias: [], joints: [] };
    for (const route of window.matchMedia(DESKTOP).matches ? desktop : mobile) {
      const pts = route.pts.map(([x, y]) => ({ x: value(x, 'x'), y: value(y, 'y') }));
      if (pts.some((q) => Number.isNaN(q.x) || Number.isNaN(q.y))) continue;
      next.paths.push(path(pts));
      route.ends?.forEach((end, i) => {
        if (end !== 'none') (end === 'pad' ? next.pads : next.vias).push(pts[i === 0 ? 0 : pts.length - 1]);
      });
      route.joints?.forEach((i) => next.joints.push(pts[i]));
    }
    setGeo(next);
  }, [desktop, mobile]);

  useEffect(() => {
    const sheet = ref.current?.parentElement;
    if (!sheet) return;
    let raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; measure(); }); };
    const ro = new ResizeObserver(schedule);
    ro.observe(sheet);
    sheet.addEventListener('load', schedule, true); // late images move the pins
    window.addEventListener('resize', schedule);
    document.fonts?.ready.then(schedule);
    schedule();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); sheet.removeEventListener('load', schedule, true); window.removeEventListener('resize', schedule); };
  }, [measure]);

  const blob = 'M-10 -2C-10 -8 -2 -10 3 -8C10 -8 12 -1 9 4C7 10 -2 8 -6 8C-11 6 -12 2 -10 -2Z';
  return (
    <svg ref={ref} className="nb-traces" aria-hidden="true" focusable="false" width={geo?.w ?? 0} height={geo?.h ?? 0}>
      <defs>
        {/* crinkled foil: flat facets in lighter and darker copper */}
        <pattern id="nb-foil" width="58" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(17)">
          <rect className="foil-base" width="58" height="46" />
          <path className="foil-light" d="M0 4L17 0L27 11L9 17Z" />
          <path className="foil-dark" d="M27 11L46 3L58 17L40 24Z" />
          <path className="foil-shine" d="M9 17L27 11L31 23L18 27Z" />
          <path className="foil-light" d="M31 23L50 26L44 39L27 34Z" />
          <path className="foil-dark" d="M0 24L18 27L12 41L0 37Z" />
          <path className="foil-shine" d="M44 39L58 33L58 46L48 46Z" />
          <path className="foil-light" d="M12 41L27 34L36 46L18 46Z" />
        </pattern>
      </defs>
      {geo && (<>
        {geo.paths.map((d, i) => <path key={`e${i}`} d={d} className="cu-edge" />)}
        {geo.paths.map((d, i) => <path key={`b${i}`} d={d} className="cu-body" stroke="url(#nb-foil)" />)}
        {geo.paths.map((d, i) => <path key={`g${i}`} d={d} className="cu-glint" />)}
        {geo.pads.map((p, i) => (<g key={`p${i}`} transform={`translate(${p.x} ${p.y})`}><rect className="cu-pad" x="-11" y="-11" width="22" height="22" rx="2" /><path className="solder" d={blob} transform="scale(.72)" /><circle className="solder-shine" cx="-2" cy="-2.4" r="2" /></g>))}
        {geo.vias.map((p, i) => (<g key={`v${i}`} transform={`translate(${p.x} ${p.y})`}><circle className="cu-pad" r="11" /><circle className="cu-hole" r="4" /></g>))}
        {geo.joints.map((p, i) => (<g key={`j${i}`} transform={`translate(${p.x} ${p.y}) rotate(${(i * 67) % 180})`}><path className="solder" d={blob} /><ellipse className="solder-shine" cx="-2.6" cy="-2.6" rx="3" ry="2" /></g>))}
      </>)}
    </svg>
  );
}
