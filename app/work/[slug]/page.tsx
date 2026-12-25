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
import NotebookPage, { Pin } from '@/components/notebook/NotebookPage';
import Zoom from '@/components/notebook/Zoom';
import CaseContents from '@/components/case/CaseContents';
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
  const toc: [string, string][] = p.hwStory ? hwToc(p) : TOCS[p.slug] ?? [
    ['problem', 'The problem'], ['built', 'What I built'], ...(p.slug === 'ipl-cricket-analyst' ? [['shots', 'What it looks like'] as [string, string]] : []),
    ...('steps' in p ? [['flow', 'How it answers'] as [string, string]] : []), ['architecture', 'How it fits'], ['decisions', 'Design choices'], ['results', 'Results'], ...(p.next ? [['next', p.slug === 'ipl-cricket-analyst' ? 'Limits' : 'What comes next'] as [string, string]] : []),
  ];

  return (
    <NotebookPage className="journal">
      <article className="case-study">
        <JsonLd data={caseStudySchema(p)} />
        <div className="case-progress" />
        <Link href="/work" className="back-link">← All work</Link>
        <header className="case-header">
          <p className="status">{p.status}</p>
          <h1><Pin id="t" />{p.title}</h1>
          <p className="case-outcome">{p.outcome}</p>
          <dl className="case-meta">
            <div><dt>My part</dt><dd>{p.role}</dd></div>
            <div><dt>Built with</dt><dd>{p.stack.join(', ')}</dd></div>
          </dl>
        </header>
        {p.slug === 'dual-authorization-smart-lock' && (
          <CaseFigure f={{ src: '/media/smart-lock/exploded.webp', w: 2000, h: 973, alt: 'Exploded 3D view of the lock: face plate with a BLE window and two approver LEDs, housing, solenoid, bolt, ESP32-S3 board and backplate', cap: 'Exploded view rendered in Blender from the lock\'s CAD model. The housing is lifted to show the solenoid, bolt and board inside.' }} />
        )}
        <div className="case-layout is-rich">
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
                <section id="problem"><h2>The problem</h2><p>{p.problem}</p></section>
                <section id="built"><h2>What I built</h2><p>{p.built}</p></section>
                {p.slug === 'ipl-cricket-analyst' && (
                  <section id="shots">
                    <h2>What it looks like</h2>
                    <div className="shots">
                      <figure className="shot is-wide"><Zoom src="/media/ipl/answer.webp" w={767} h={525} alt="The app answering 'Show me a bar chart of the top 10 wicket takers' with a numbered list and the SQL it wrote" /><figcaption>A question, the answer and the SQL behind it. From the demo recording.</figcaption></figure>
                      <figure className="shot is-wide"><Zoom src="/media/ipl/chart.webp" w={628} h={428} alt="Bar chart of the top 10 IPL wicket takers, with a one-line insight under it" /><figcaption>The chart and short insight for the same question.</figcaption></figure>
                    </div>
                  </section>
                )}
                {'steps' in p && p.steps && <section id="flow"><h2>How a question is answered</h2><ol className="flow-list">{p.steps.map((x) => <li key={x}>{x}</li>)}</ol></section>}
                <section id="architecture"><h2>How it fits together</h2><FlowDiagram kind={p.diagram} /></section>
                <section id="decisions"><h2>Design choices</h2><ul className="decision-list">{p.decisions.map((d) => <li key={d}><p>{d}</p></li>)}</ul></section>
                <section id="results"><h2>Results</h2><ul className="result-list">{p.results.map((x) => <li key={x}>{x}</li>)}</ul></section>
                {p.next && <section id="next"><h2>{p.slug === 'ipl-cricket-analyst' ? 'Known limits' : 'What comes next'}</h2><p>{p.next}</p></section>}
              </>
            )}
            {((RELATED[p.slug] ?? []).length > 0 || p.repo) && (
              <section>
                <h2>Related</h2>
                {(RELATED[p.slug] ?? []).length > 0 && (
                  <p className="related">{RELATED[p.slug].map(([s, label], i) => (<span key={s}>{i > 0 && ' · '}<Link className="text-link" href={`/work/${s}`}>{label}</Link></span>))}</p>
                )}
                {p.repo && <a className="text-link" href={p.repo} target="_blank" rel="noreferrer">View public repository</a>}
              </section>
            )}
          </div>
          <CaseContents toc={toc} />
        </div>
        <p className="case-end">Working on something like this? <Link className="button button-primary" href="/contact">Discuss a project</Link></p>
      </article>
    </NotebookPage>
  );
}
