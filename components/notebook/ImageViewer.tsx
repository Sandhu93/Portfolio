'use client';
import { useEffect, useRef, useState } from 'react';

/* Full-screen view for any [data-zoom] button on the page. Click the picture for its actual size. */
export default function ImageViewer() {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<{ src: string; alt: string } | null>(null);
  const [actual, setActual] = useState(false);

  useEffect(() => {
    const open = (e: MouseEvent) => {
      const el = (e.target as Element).closest<HTMLElement>('[data-zoom]');
      if (el) { setActual(false); setShown({ src: el.dataset.zoom as string, alt: el.dataset.alt ?? '' }); }
    };
    document.addEventListener('click', open);
    return () => document.removeEventListener('click', open);
  }, []);

  useEffect(() => { if (shown && !ref.current?.open) ref.current?.showModal(); }, [shown]);

  return (
    <dialog ref={ref} className="viewer" aria-label="Enlarged image" onClose={() => setShown(null)} onClick={(e) => { if (!(e.target instanceof HTMLImageElement)) ref.current?.close(); }}>
      <button type="button" className="viewer-close">Close</button>
      {shown && (
        <div className={`viewer-pan${actual ? ' is-actual' : ''}`}>
          <img src={shown.src} alt={shown.alt} onClick={() => setActual((v) => !v)} />
        </div>
      )}
    </dialog>
  );
}
