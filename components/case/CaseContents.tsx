'use client';
import { useEffect, useState } from 'react';

/* The case-study contents. Always open beside the text on wide screens; a fold-out on small ones. */
export const OPEN_CONTENTS = 'portfolio-open-contents';

export default function CaseContents({ toc }: { toc: [string, string][] }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => {
      setOpen(true);
      requestAnimationFrame(() => document.getElementById('case-contents')?.scrollIntoView({ block: 'start' }));
    };
    window.addEventListener(OPEN_CONTENTS, show);
    return () => window.removeEventListener(OPEN_CONTENTS, show);
  }, []);
  return (
    <aside className={`case-aside${open ? ' is-open' : ''}`} id="case-contents">
      <span className="tape tape-1" aria-hidden="true" />
      <p className="hand">in this entry</p>
      <button type="button" className="toc-toggle hand" aria-expanded={open} aria-controls="case-toc" onClick={() => setOpen(!open)}>
        in this entry <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <ul className="case-toc" id="case-toc">
        {toc.map(([id, label]) => <li key={id}><a href={`#${id}`} onClick={() => setOpen(false)}>{label}</a></li>)}
      </ul>
    </aside>
  );
}
