import type { ReactNode } from 'react';
import CopperTraces, { type Route } from './CopperTraces';
import ImageViewer from './ImageViewer';
import './notebook.css';
import './pages.css';

/* One page of the notebook for every route below the homepage: paper, one copper run down the
   margin from the title to the end of the page, and the full-screen image viewer. */
const run = (x: number): Route[] => [
  { pts: [['VL', 't'], [x, 't'], [x, 'end'], ['end', 'end']], ends: ['none', 'pad'] },
  { pts: [[x, 't'], ['t', 't']], ends: ['none', 'via'], joints: [0] },
];
const DESKTOP = run(2);
const MOBILE = run(8);

export const Pin = ({ id }: { id: 't' | 'end' }) => <i className="pin pin-head" data-pin={id} />;

export default function NotebookPage({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`nb nbp ${className}`}>
      <div className="nb-sheet">
        <CopperTraces desktop={DESKTOP} mobile={MOBILE} />
        <div className="nbp-body">{children}<div className="nbp-end" aria-hidden="true"><Pin id="end" /></div></div>
      </div>
      <ImageViewer />
    </div>
  );
}
