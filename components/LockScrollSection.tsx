'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { usePreferences } from './ThemeProvider';

/* Loads Three.js and the model only when the visitor is about to reach the section,
   so the case-study page stays light until then. The placeholder reserves the same
   height, so nothing jumps when the real scene mounts. */
const LockScroll = dynamic(() => import('./LockScroll'), { ssr: false });

export default function LockScrollSection() {
  const { reduced } = usePreferences();
  const ref = useRef<HTMLDivElement>(null);
  const [mount, setMount] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setMount(true); io.disconnect(); }
    }, { rootMargin: '900px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="lock-scroll-slot">
      {mount ? <LockScroll /> : <div className={`lock-scroll lock-placeholder${reduced ? ' lock-static' : ''}`} aria-hidden="true" />}
    </div>
  );
}
