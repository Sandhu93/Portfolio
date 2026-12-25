'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { usePreferences } from './ThemeProvider';

const nav = [['Work', '/work'], ['Research', '/publications'], ['Services', '/services'], ['Experience', '/experience'], ['Open source', '/open-source']];
const menu = [['Home', '/'], ...nav, ['About', '/about'], ['Writing and talks', '/writing'], ['Resume', '/resume'], ['Contact', '/contact']];

export default function Header() {
  const path = usePathname();
  const { theme, setTheme } = usePreferences();
  const next = theme === 'dark' ? 'light' : 'dark';
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const current = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    const outside = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', outside); };
  }, [open]);

  return (
    <header className="topbar" ref={root}>
      <Link className="brand" href="/" aria-label="Sandeep Kadam, home">SK<span>.</span></Link>
      <nav className="topbar-nav" aria-label="Main navigation">
        {nav.map(([label, href]) => <Link key={href} className={current(href) ? 'active' : ''} aria-current={path === href ? 'page' : undefined} href={href}>{label}</Link>)}
      </nav>
      <div className="top-actions">
        <button type="button" className="theme-toggle" onClick={() => setTheme(next)} aria-label={`Switch to ${next} theme`}>{theme === 'dark' ? '☼' : '◐'}</button>
        <Link className="button button-dark top-cta" href="/contact">Let’s talk</Link>
        <button type="button" ref={button} className="menu-toggle" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      </div>
      {open && (
        <nav id="site-menu" className="site-menu" aria-label="All pages">
          {menu.map(([label, href]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
      )}
    </header>
  );
}
