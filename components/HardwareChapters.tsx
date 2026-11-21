'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { usePreferences } from './ThemeProvider';

/* Three cinematic hardware chapters, each a closed enclosure that opens up as you scroll and fits back together.
   1. ESP32 bi-colour LED board: the real KiCad export (layered GLB), enclosure and DevKit are stand-ins.
   2. OTPLock and 3. CMS controller: concept enclosures built in code with generic stand-in internals.
      No real board geometry is shipped for these two; the blurred stills are only the no-WebGL fallback. */
const BoardScroll = dynamic(() => import('./BoardScroll'), { ssr: false });
const ProcScroll = dynamic(() => import('./ProcScroll'), { ssr: false });

function LazySlot({ children, reduced }: { children: React.ReactNode; reduced: boolean }) {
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
    <div ref={ref} className="lock-scroll-slot hw-slot">
      {mount ? children : <div className={`lock-scroll lock-placeholder${reduced ? ' lock-static' : ''}`} aria-hidden="true" />}
    </div>
  );
}

export default function HardwareChapters() {
  const { reduced } = usePreferences();
  return (
    <section id="hardware" className="hw-chapters" aria-labelledby="hw-title">
      <div className="container hw-head">
        <p className="eyebrow">Hardware</p>
        <h2 id="hw-title">From board to connected system.</h2>
        <p>Scroll through the boards behind the work. Each one starts closed, opens up, then fits back together.</p>
      </div>
      <LazySlot reduced={reduced}><BoardScroll /></LazySlot>
      <LazySlot reduced={reduced}><ProcScroll scene="otp" /></LazySlot>
      <LazySlot reduced={reduced}><ProcScroll scene="cms" /></LazySlot>
    </section>
  );
}
