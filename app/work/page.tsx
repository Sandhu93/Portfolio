import type { Metadata } from 'next';
import Link from 'next/link';
import PageIntro from '@/components/PageIntro';
import NotebookPage from '@/components/notebook/NotebookPage';
import Print from '@/components/notebook/Print';
import WorkList from '@/components/WorkList';
import { projects } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata('IoT, Embedded Systems & Applied AI Case Studies', 'See consulting project examples in IoT, embedded firmware, operational AI and full-stack software.', '/work');

/* The panel and keypad are parts of the platform, so they sit inside its entry. */
const PARTS: Record<string, string> = { 'intrusion-panel': 'branch-intrusion-platform', 'intrusion-keypad': 'branch-intrusion-platform' };
type Shot = { slug: string; src: string; w: number; h: number; alt: string; caption: string };
const SHOTS: Record<string, Shot[]> = {
  'branch-intrusion-platform': [
    { slug: 'intrusion-panel', src: '/media/intrusion-panel/exploded.webp', w: 2000, h: 1046, alt: 'Exploded render of the alarm panel', caption: 'The alarm panel, render' },
    { slug: 'intrusion-keypad', src: '/media/intrusion-keypad/exploded.webp', w: 2000, h: 1115, alt: 'Exploded render of the wall keypad', caption: 'The keypad, render' },
  ],
  'muscle-stimulator-therapy-app': [{ slug: 'muscle-stimulator-therapy-app', src: '/media/stim-platform/exploded.webp', w: 1600, h: 1280, alt: 'Exploded CAD view of the handheld stimulator', caption: 'Stimulator design, CAD view' }],
  'dual-authorization-smart-lock': [{ slug: 'dual-authorization-smart-lock', src: '/media/smart-lock/exploded.webp', w: 2000, h: 973, alt: 'Exploded render of the lock', caption: 'The lock, rendered from its CAD model' }],
  'building-operations-monitoring': [{ slug: 'building-operations-monitoring', src: '/media/building-ops/enclosures.webp', w: 1400, h: 751, alt: 'Exploded render of the gateway and room sensor enclosures', caption: 'Gateway and sensor cases, CAD renders' }],
  'ipl-cricket-analyst': [{ slug: 'ipl-cricket-analyst', src: '/media/ipl/answer.webp', w: 767, h: 525, alt: 'The cricket analyst answering a question, with the SQL it wrote', caption: 'From the demo recording' }],
};

export default function Work() {
  const main = projects.filter((p) => !PARTS[p.slug]);
  const item = (p: (typeof projects)[number]) => (
    <li key={p.slug} className={SHOTS[p.slug] ? '' : 'no-shot'}>
      <div className="wl-text">
        <p className="status">{p.status}</p>
        <h2><Link href={`/work/${p.slug}`}>{p.title}<span aria-hidden="true">{'\u00a0→'}</span></Link></h2>
        <p>{p.outcome}</p>
        <p className="stack">{p.stack.join(', ')}</p>
        {projects.some((x) => PARTS[x.slug] === p.slug) && (
          <p className="parts">Hardware write-ups: {projects.filter((x) => PARTS[x.slug] === p.slug).map((x, i) => (<span key={x.slug}>{i > 0 && ' · '}<Link className="nb-link" href={`/work/${x.slug}`}>{x.title}</Link></span>))}</p>
        )}
      </div>
      {SHOTS[p.slug] && (
        <div className="wl-art">
          {SHOTS[p.slug].map((s, i) => (
            <Print key={s.src} href={`/work/${s.slug}`} label={s.caption} src={s.src} w={s.w} h={s.h} alt={s.alt} caption={s.caption} tilt={i ? 1.2 : -0.8} stuck={i ? 'top' : 'two'} />
          ))}
        </div>
      )}
    </li>
  );
  return (
    <NotebookPage className="work-index">
      <PageIntro name="Selected work" title="What I built, and what my part was in each." lead="Each entry says whether it is in commercial use, still in development or a personal project." />
      <WorkList items={main.map((p) => ({ slug: p.slug, node: item(p) }))} />
      <section className="wl-more">
        <h2 className="hand-sub">Also tried: an ACL rehab prototype</h2>
        <p>A hackathon prototype for rehab after knee ligament surgery: muscle stimulation, knee angle and heart rate in one system. Simulated only, with the case and board still designs, and separate from the client stimulator. <button type="button" className="nb-link link-button" data-zoom="/media/acl-rehab/exploded.webp" data-alt="Design render of the ACL rehab prototype, exploded view">See the design render</button></p>
        <p className="how-built">How some of this was built: on the muscle stimulator app, the building monitoring system and the rehab prototype, AI coding assistants drafted much of the code. I directed and reviewed it.</p>
        <p>Smaller projects are on the <Link className="nb-link" href="/open-source">open source page</Link>.</p>
      </section>
    </NotebookPage>
  );
}
