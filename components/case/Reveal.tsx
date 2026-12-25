'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/* Adds `is-in` once the block scrolls into view, so charts can grow from zero. The resting CSS
   state is the finished chart, so with no JavaScript or with reduced motion nothing is hidden. */
export default function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className} ${seen ? 'is-in' : ''}`}>{children}</div>;
}
