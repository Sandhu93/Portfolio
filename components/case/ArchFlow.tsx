'use client';
import { useEffect, useRef, useState } from 'react';

/* A responsive system diagram built from HTML and CSS rather than a fixed SVG, so it reflows from
   three columns to one on a phone. The resting state is complete; motion only adds travelling dots
   along the links while the diagram is on screen, and the pause button stops them. */

export type ArchNode = { b: string; s: string; kind?: 'core' | 'out' };
export type ArchColumn = { head: string; nodes: ArchNode[]; note?: string };
export type ArchLink = { label: string; sub?: string };

function Link({ label, down }: { label: string; down?: string }) {
  return (
    <div className="arch-link" aria-hidden="true">
      <span className="arch-link-label">{label}</span>
      <i className="arch-pipe"><b className="arch-dot" /></i>
      {down && <span className="arch-link-sub">{down}</span>}
    </div>
  );
}

export default function ArchFlow({ title = 'System at a glance', label, columns, links, foot }: { title?: string; label: string; columns: ArchColumn[]; links: ArchLink[]; foot?: string }) {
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
    const io = new IntersectionObserver(update, { threshold: 0.2 });
    io.observe(el);
    document.addEventListener('visibilitychange', update);
    update();
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);

  return (
    <div ref={ref} className={`diagram-wrap arch-wrap ${active ? 'in-view' : ''} ${paused ? 'paused' : ''}`}>
      <div className="diagram-title">
        <span>{title}</span>
        <button className="pause-button" onClick={() => setPaused(!paused)} aria-pressed={paused}>
          {paused ? 'Play diagram motion' : 'Pause diagram motion'}
        </button>
      </div>

      <div className="arch" role="group" aria-label={label}>
        {columns.map((c, i) => (
          <ColumnView key={c.head} col={c} i={i} link={links[i]} />
        ))}
      </div>

      {foot && <p className="arch-foot">{foot}</p>}
    </div>
  );
}

function ColumnView({ col, i, link }: { col: ArchColumn; i: number; link?: ArchLink }) {
  return (
    <>
      <section className="arch-col" aria-labelledby={`arch-h${i}`}>
        <h3 id={`arch-h${i}`} className="arch-head"><span>{String(i + 1).padStart(2, '0')}</span> {col.head}</h3>
        <ol className="arch-list">
          {col.nodes.map((n) => (
            <li key={n.b} className={`arch-node ${n.kind ? `arch-${n.kind}` : ''}`}><b>{n.b}</b><small>{n.s}</small></li>
          ))}
        </ol>
        {col.note && <p className="arch-local"><i aria-hidden="true" />{col.note}</p>}
      </section>
      {link && <Link label={link.label} down={link.sub} />}
    </>
  );
}
