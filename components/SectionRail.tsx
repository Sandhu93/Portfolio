'use client';
import { useEffect, useRef } from 'react';

/* A thin trace down the left edge, like a track on a board: it fills as you scroll and lights one via per section.
   Hidden on narrow screens. Uses difference blending so it reads on both the paper page and the dark 3D stages. */
const STOPS = [
  { id: 'intro', label: 'Intro' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'contact', label: 'Contact' }
];

export default function SectionRail() {
  const railRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const tops = STOPS.map((s) => {
        const el = document.getElementById(s.id);
        return el ? el.getBoundingClientRect().top + window.scrollY : Infinity;
      });
      const y = window.scrollY + window.innerHeight * 0.45;
      let on = 0;
      tops.forEach((t, i) => { if (y >= t) on = i; });
      let fill = 0;
      if (on >= STOPS.length - 1) fill = 1;
      else {
        const span = tops[on + 1] - tops[on];
        const t = span > 0 && isFinite(span) ? Math.min(1, Math.max(0, (y - tops[on]) / span)) : 0;
        fill = (on + t) / (STOPS.length - 1);
      }
      rail.style.setProperty('--fill', fill.toFixed(4));
      itemRefs.current.forEach((li, i) => li?.classList.toggle('on', i <= on));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const late = window.setTimeout(update, 1200); // lazy sections change the page height
    return () => { if (raf) cancelAnimationFrame(raf); window.clearTimeout(late); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);

  return (
    <nav ref={railRef} className="rail" aria-label="Page sections">
      <i className="rail-fill" aria-hidden="true" />
      <ul>
        {STOPS.map((s, i) => (
          <li key={s.id} ref={(el) => { itemRefs.current[i] = el; }} style={{ top: `${(i / (STOPS.length - 1)) * 100}%` }}>
            <a href={`#${s.id}`}><span className="rail-dot" aria-hidden="true" /><span className="rail-label">{String(i + 1).padStart(2, '0')} · {s.label}</span></a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
