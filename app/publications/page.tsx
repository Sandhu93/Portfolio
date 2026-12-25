import Link from 'next/link';
import { publications, site } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import CopperTraces, { type Route } from '@/components/notebook/CopperTraces';
import CiteButtons from '@/components/publications/CiteButtons';
import { bibtex, ieee, short, type Paper } from '@/components/publications/cite';
import { LedgerSketch, MalwareSketch, MotorSketch } from '@/components/publications/Sketches';
import '@/components/notebook/notebook.css';
import '@/components/publications/publications.css';
import '@/components/notebook/pages.css';

export const metadata = pageMetadata('Research & publications', 'Seven publications on IoT and blockchain, electric machines for vehicles, and AI for cybersecurity.', '/publications');

const papers = publications.papers as Paper[];
const SKETCH: Record<string, () => React.JSX.Element> = { iot: LedgerSketch, motors: MotorSketch, ai: MalwareSketch };
const STUCK: Record<string, string> = { iot: 'two', motors: 'corner', ai: 'top' };
const areas = publications.areas.map((a, i) => ({ ...a, n: i + 1, list: papers.filter((p) => p.area === a.id) }));

const S = 2;
const stub = (pin: string, x: string | number = S): Route => ({ pts: [[x, pin], [pin, pin]], ends: ['none', 'pad'], joints: [0] });

// wide screens: the main run and one branch per research area
const DESKTOP: Route[] = [
  { pts: [['VL', 't'], [S, 't'], [S, `a${areas.length}`]], ends: ['none', 'none'] },
  { pts: [[S, 't'], ['t', 't']], ends: ['none', 'via'], joints: [0] },
  // headings on the left branch straight off; headings on the right drop from a run above them
  ...areas.map((a): Route => (a.n % 2 ? stub(`a${a.n}`) : { pts: [[S, `a${a.n}-64`], [`a${a.n}`, `a${a.n}-64`], [`a${a.n}`, `a${a.n}`]], ends: ['none', 'pad'], joints: [0] })),
];

// small screens: one run down the margin
const M = 8;
const MOBILE: Route[] = [
  { pts: [['VL', 't'], [M, 't'], [M, `a${areas.length}`]], ends: ['none', 'none'] },
  stub('t', M),
  ...areas.map((a) => stub(`a${a.n}`, M)),
];

const Pin = ({ id }: { id: string }) => <i className="pin pin-head" data-pin={id} />;

function Entry({ p }: { p: Paper }) {
  return (
    <li className="paper">
      <h3><a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer">{p.title}</a></h3>
      <p className="authors">{p.authors.map((a, i) => (<span key={a}>{i > 0 && ', '}{a.endsWith('Kadam') ? <strong>{short(a)}</strong> : short(a)}</span>))}</p>
      <p className="venue">{p.venue} · {p.publisher}, {p.year}</p>
      <p className="meta">{p.kind}{p.citations > 0 && <span className="hand">{p.citations} {p.citations === 1 ? 'citation' : 'citations'}</span>}</p>
      <div className="actions">
        <a className="nb-link" href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer" aria-label={`View publication: ${p.title}`}>View publication</a>
        <CiteButtons title={p.title} bibtex={bibtex(p)} ieee={ieee(p)} />
      </div>
    </li>
  );
}

export default function Publications() {
  return (
    <div className="nb pubs">
      <div className="nb-sheet">
        <CopperTraces desktop={DESKTOP} mobile={MOBILE} />

        <header className="pubs-head">
          <h1 className="hand-title"><Pin id="t" />Research &amp; publications</h1>
          <p className="lead">Papers I have written or co-written on connected devices, motors for electric vehicles, and malware analysis.</p>
          <p className="metrics">
            <span className="hl"><span>{papers.length} publications</span> · <span>{publications.scholar.citations} citations</span> · <span>h-index {publications.scholar.hIndex}</span></span>
            <a className="nb-link" href={site.links.scholar} target="_blank" rel="noreferrer">Google Scholar</a>
          </p>
          <p className="observed">Citation figures from Google Scholar on {publications.scholar.observed}.</p>
        </header>

        {areas.map((a) => {
          const Sketch = SKETCH[a.id];
          return (
            <section key={a.id} className={`area area-${a.id}`} aria-labelledby={`area-${a.id}`}>
              <h2 id={`area-${a.id}`} className="hand-title"><Pin id={`a${a.n}`} />{a.n}. {a.title}</h2>
              <ol className="papers">{a.list.map((p) => <Entry key={p.key} p={p} />)}</ol>
              <div className="area-art">
                <figure className={`print stuck-${STUCK[a.id]}`}>
                  <span className="tape tape-1" aria-hidden="true" />{STUCK[a.id] === 'two' && <span className="tape tape-2" aria-hidden="true" />}
                  <Sketch />
                  <figcaption>Conceptual illustration, not a figure from the papers.</figcaption>
                </figure>
              </div>
            </section>
          );
        })}

        <footer className="pubs-foot">
          <p>{publications.membership}</p>
          <p><Link className="nb-link" href="/writing">Talks, teaching and notes</Link></p>
        </footer>
      </div>
    </div>
  );
}
