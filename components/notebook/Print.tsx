import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';

/* A photograph or technical printout taped to the page. `pin` adds copper attach points
   on its four sides (`<pin>l`, `r`, `t`, `b`). Children are margin notes. */
type Props = { src?: string; w?: number; h?: number; alt?: string; caption?: ReactNode; href?: string; label?: string; tilt?: number; pin?: string; className?: string; sheet?: ReactNode; children?: ReactNode; stuck?: 'two' | 'top' | 'corner' | 'flat' };

export default function Print({ src, w, h, alt = '', caption, href, label, tilt = 0, pin, className = '', sheet, children, stuck = 'two' }: Props) {
  const img = src ? <img src={src} width={w} height={h} alt={alt} loading="lazy" decoding="async" /> : null;
  const figure = (
    <figure className={`print stuck-${stuck}`} style={{ '--tilt': `${tilt}deg` } as CSSProperties}>
      {stuck !== 'flat' && <span className="tape tape-1" aria-hidden="true" />}
      {stuck === 'two' && <span className="tape tape-2" aria-hidden="true" />}
      {!src ? sheet : href ? img : <button type="button" className="zoom" data-zoom={src} data-alt={alt} aria-label={`Enlarge: ${alt}`}>{img}</button>}
      {caption && <figcaption>{caption}{href && <span className="open">open the case study →</span>}</figcaption>}
      {pin && ['l', 'r', 't', 'b'].map((side) => <i key={side} className={`pin pin-${side}`} data-pin={`${pin}${side}`} />)}
    </figure>
  );
  return (
    <div className={`print-wrap ${className}`}>
      {href ? <Link className="print-link" href={href} aria-label={label}>{figure}</Link> : figure}
      {href && src && <button type="button" className="enlarge" data-zoom={src} data-alt={alt} aria-label={`Enlarge: ${alt}`}>enlarge</button>}
      {children}
    </div>
  );
}

/* A short handwritten note with a drawn arrow. `at` places it on wide screens. */
export function Note({ at, arrow, children }: { at: CSSProperties; arrow?: 'se' | 'sw' | 'ne' | 'nw'; children: ReactNode }) {
  return (
    <p className={`note${arrow ? ` note-${arrow}` : ''}`} style={at}>
      {children}
      {arrow && <svg className="arrow" viewBox="0 0 80 56" aria-hidden="true"><path d="M4 7C32 4 58 20 70 46" /><path d="M59 40l11 7 2-14" /></svg>}
    </p>
  );
}
