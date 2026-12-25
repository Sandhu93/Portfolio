'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { OPEN_CONTENTS } from './case/CaseContents';

/* Once the first screen has scrolled away, keep the way back within reach. Small screens also get
   the work, the contact page and, on a case study, its contents. */
export default function QuickNav() {
  const path = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const update = () => setShow(window.scrollY > window.innerHeight * 0.9);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [path]);
  if (!show) return null;
  return (
    <nav className="quick-nav" aria-label="Quick navigation">
      <button type="button" onClick={() => window.scrollTo({ top: 0 })}>↑ Top</button>
      {path.startsWith('/work/') && <button type="button" className="quick-only-small" onClick={() => window.dispatchEvent(new Event(OPEN_CONTENTS))}>Contents</button>}
      <Link className="quick-only-small" href={path === '/' ? '/#work' : '/work'}>Work</Link>
      <Link className="quick-only-small" href="/contact">Contact</Link>
    </nav>
  );
}
