'use client';
import { useState } from 'react';

/* Copies a citation. Where the clipboard is unavailable, shows the text to select instead. */
export default function CiteButtons({ title, bibtex, ieee }: { title: string; bibtex: string; ieee: string }) {
  const [done, setDone] = useState('');
  const [shown, setShown] = useState('');
  async function copy(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setShown(''); setDone(label);
      window.setTimeout(() => setDone(''), 2000);
    } catch { setDone(''); setShown(text); }
  }
  return (
    <>
      {[['BibTeX', bibtex], ['IEEE', ieee]].map(([label, text]) => (
        <button key={label} type="button" className="cite" onClick={() => copy(label, text)} aria-label={`Copy ${label} citation for ${title}`}>
          {done === label ? 'Copied' : `Copy ${label}`}
        </button>
      ))}
      <span className="sr-only" role="status">{done ? `${done} citation copied` : ''}</span>
      {shown && <pre className="cite-text" tabIndex={0}>{shown}</pre>}
    </>
  );
}
