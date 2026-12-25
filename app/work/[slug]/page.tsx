import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { projects } from '@/lib/content';
import FlowDiagram from '@/components/FlowDiagram';
import IntrusionStory from '@/components/case/IntrusionStory';
import LockStory from '@/components/case/LockStory';
import OpsStory from '@/components/case/OpsStory';
import FesStory from '@/components/case/FesStory';
import HwStory, { hwToc } from '@/components/case/HwStory';
import CaseFigure from '@/components/case/CaseFigure';
import { pageMetadata } from '@/lib/metadata';
import JsonLd from '@/components/JsonLd';
import { caseStudySchema } from '@/lib/schema';

const TOCS: Record<string, [string, string][]> = {
  'branch-intrusion-platform': [['problem', 'The problem'], ['built', 'What I built'], ['hardware', 'The hardware'], ['architecture', 'How it fits'], ['decisions', 'Five decisions'], ['firmware', 'Firmware rebuild'], ['cloud', 'Taking over the cloud'], ['results', 'Results']],
  'dual-authorization-smart-lock': [['problem', 'The problem'], ['flow', 'How an unlock works'], ['trust', 'Where trust lives'], ['architecture', 'How it fits'], ['decisions', 'Six decisions'], ['status', 'Where it stands'], ['timeline', 'How it was built']],
  'muscle-stimulator-therapy-app': [['problem', 'The problem'], ['phases', 'What was delivered'], ['shots', 'What it looks like'], ['architecture', 'How it fits'], ['safety', 'Keeping commands safe'], ['decisions', 'Five decisions'], ['evidence', 'What was tested'], ['status', 'Where it stands']],
  'building-operations-monitoring': [['problem', 'The problem'], ['shots', 'What it looks like'], ['architecture', 'How it fits'], ['delivery', 'Nothing lost'], ['decisions', 'Five decisions'], ['evidence', 'What was tested'], ['status', 'Where it stands']],
};

/* Hand-picked links between case studies that belong together. */
const RELATED: Record<string, [string, string][]> = {
  'branch-intrusion-platform': [['intrusion-panel', 'The alarm panel: hardware and firmware'], ['intrusion-keypad', 'The keypad: hardware and firmware']],
  'intrusion-panel': [['branch-intrusion-platform', 'The whole platform'], ['intrusion-keypad', 'The keypad']],
  'intrusion-keypad': [['branch-intrusion-platform', 'The whole platform'], ['intrusion-panel', 'The alarm panel']],
};

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? pageMetadata(p.title, p.outcome, `/work/${p.slug}`) : { title: 'Case study' };
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const rich = Boolean(p.story || p.lockStory || p.opsStory || p.fesStory || p.hwStory);
  const toc = p.hwStory ? hwToc(p) : TOCS[p.slug] ?? [];

  return (
    <article className="container case-study">
      <JsonLd data={caseStudySchema(p)} />
      <div className="case-progress" />
      <Link href="/work" className="back-link">All case studies</Link>
      <header className="case-header">
        <p className="eyebrow">{p.eyebrow} · {p.lane === 'iot' ? 'IoT & embedded' : 'Applied AI'}</p>
        <h1>{p.title}</h1>
        <p className="case-outcome">{p.outcome}</p>
        <p><strong>My role:</strong> {p.role}</p>
      </header>
      {p.slug === 'dual-authorization-smart-lock' && (
        <CaseFigure f={{ src: '/media/smart-lock/exploded.webp', w: 2000, h: 973, alt: 'Exploded 3D view of the lock: face plate with a BLE window and two approver LEDs, housing, solenoid, bolt, ESP32-S3 board and backplate', cap: 'Exploded view rendered in Blender from the lock\'s CAD model. The housing is lifted to show the solenoid, bolt and board inside.' }} />
      )}
      <div className={`case-layout ${rich ? 'is-rich' : ''}`}>
        <div className="case-body">
          {p.story ? (
            <IntrusionStory p={p} />
          ) : p.lockStory ? (
            <LockStory p={p} />
          ) : p.opsStory ? (
            <OpsStory p={p} />
          ) : p.fesStory ? (
            <FesStory p={p} />
          ) : p.hwStory ? (
            <HwStory p={p} />
          ) : (
            <>
              <section><h2>Problem and constraints</h2><p>{p.problem}</p></section>
              <section><h2>What I built</h2><p>{p.built}</p></section>
              <section><h2>Architecture</h2><FlowDiagram kind={p.diagram} /></section>
              <section><h2>Key design choices</h2><ul className="decision-list">{p.decisions.map((d) => <li key={d}><p>{d}</p></li>)}</ul></section>
              <section><h2>Results</h2><ul className="result-list">{p.results.map((x) => <li key={x}>{x}</li>)}</ul></section>
              <section><h2>What I would change next</h2><p>{p.next}</p></section>
            </>
          )}
          <section>
            <h2>Stack and links</h2>
            <div className="chips">{p.stack.map((x) => <span key={x}>{x}</span>)}</div>
            {(RELATED[p.slug] ?? []).length > 0 && (
              <p className="related">Related: {RELATED[p.slug].map(([s, label], i) => (<span key={s}>{i > 0 && ' · '}<Link className="text-link" href={`/work/${s}`}>{label}</Link></span>))}</p>
            )}
            {p.repo && <a className="text-link" href={p.repo} target="_blank" rel="noreferrer">View public repository</a>}
          </section>
        </div>
        <aside className="case-aside">
          {rich && (
            <>
              <span className="eyebrow">On this page</span>
              <ul className="case-toc">
                {toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
              </ul>
            </>
          )}
          <span className="eyebrow">At a glance</span>
          <p>{p.outcome}</p>
          <span className="eyebrow">Role</span>
          <p>{p.role}</p>
          <span className="eyebrow">Stack</span>
          <div className="chips">{p.stack.slice(0, 4).map((x) => <span key={x}>{x}</span>)}</div>
        </aside>
      </div>
      <Link className="button button-primary" href="/contact">Discuss a project</Link>
    </article>
  );
}
