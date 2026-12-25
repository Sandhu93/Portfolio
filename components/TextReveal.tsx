'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { usePreferences } from './ThemeProvider';

/* Section headings below the fold wipe in word by word from a mask. Plain-text headings only;
   the full text stays on the element as its accessible name. Skipped when motion is reduced. */
export default function TextReveal() {
  const path = usePathname();
  const { reduced } = usePreferences();
  useEffect(() => {
    if (reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.4 });
    const all = Array.from(document.querySelectorAll<HTMLElement>('main h2')).filter((el) => !el.closest('.hero-copy,.lock-copy,.blur-copy,.nb'));
    all.forEach((el) => {
      if (el.classList.contains('split')) { if (!el.classList.contains('in')) io.observe(el); return; } // already split (dev double-mount)
      if (el.children.length > 0) return;
      if (el.getBoundingClientRect().top <= window.innerHeight * 0.9) return; // already on screen: leave it alone
      const text = el.textContent || '';
      el.setAttribute('aria-label', text);
      el.textContent = '';
      text.split(/\s+/).filter(Boolean).forEach((w, i, arr) => {
        const outer = document.createElement('span');
        outer.className = 'w'; outer.setAttribute('aria-hidden', 'true');
        const inner = document.createElement('span');
        inner.textContent = w; inner.style.setProperty('--i', String(i));
        outer.appendChild(inner); el.appendChild(outer);
        if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
      });
      el.classList.add('split');
      io.observe(el);
    });
    return () => io.disconnect();
  }, [path, reduced]);
  return null;
}
