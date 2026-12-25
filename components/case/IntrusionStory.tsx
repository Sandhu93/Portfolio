import type { Project } from '@/lib/content';
import ArchDiagram from './ArchDiagram';
import Link from 'next/link';
import Reveal from './Reveal';
import Zoom from '../notebook/Zoom';

/* Long-form layout for the intrusion platform, written for a skim: numbers, small charts and
   tables first, a few words of prose second. Everything here comes from content/projects.json.
   Deliberately absent: zone logic, timings, thresholds, addresses, topic names, infrastructure
   detail and known weaknesses. Keep them out when editing. */

const OWNER: Record<string, string> = { me: 'Designed by me', took: 'Took over and run', others: 'Done by others' };

export default function IntrusionStory({ p }: { p: Project }) {
  const s = p.story!;
  const maxTests = Math.max(...s.tests.map((t) => t.v));
  const totalTests = s.tests.reduce((a, t) => a + t.v, 0);

  return (
    <>
      <ul className="kpi-strip" aria-label="Key numbers">
        {s.kpis.map((k) => (
          <li key={k.l}><strong>{k.n}</strong><span>{k.l}</span></li>
        ))}
      </ul>

      <section id="problem">
        <h2>The problem</h2>
        <p>{p.problem}</p>
        <div className="cmp" role="table" aria-label="Before and after">
          <div className="cmp-head" role="row"><span role="columnheader"><span className="sr-only">What changed</span></span><span role="columnheader">Before</span><span role="columnheader">After</span></div>
          {s.compare.map((r) => (
            <div key={r.k} className="cmp-row" role="row">
              <b role="rowheader">{r.k}</b>
              <span className="cmp-a" role="cell">{r.a}</span>
              <span className="cmp-b" role="cell">{r.b}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="built">
        <h2>What I built</h2>
        <ul className="own-map" aria-label="Who did what">
          {s.ownership.map((o) => (
            <li key={o.k} className={`own-${o.w}`}><b>{o.k}</b><span>{OWNER[o.w]}</span></li>
          ))}
        </ul>
        <div className="cs-cards">
          {s.build.map((b) => (
            <article key={b.k} className="cs-card"><span className="cs-kicker">{b.k}</span><p>{b.t}</p></article>
          ))}
        </div>
      </section>

      <section id="hardware">
        <h2>The hardware</h2>
        <div className="shots">
          <figure className="shot is-wide">
            <Zoom src="/media/intrusion-panel/exploded.webp" w={2000} h={1046} alt="Exploded 3D view of the alarm panel: enclosure, transformer, power-supply board, main board and door with display window" />
            <figcaption>The panel. <Link className="text-link" href="/work/intrusion-panel">Read the panel case study</Link>. Rendered in Blender from the real board layout; the enclosure, transformer and power-supply board are generic stand-ins.</figcaption>
          </figure>
          <figure className="shot is-wide">
            <Zoom src="/media/intrusion-keypad/exploded.webp" w={2000} h={1115} alt="Exploded 3D view of the keypad: front plate, display, membrane keypad, main board and rear housing" />
            <figcaption>The keypad. <Link className="text-link" href="/work/intrusion-keypad">Read the keypad case study</Link>. Rendered from the real board layout; the housing is a generic stand-in.</figcaption>
          </figure>
        </div>
      </section>

      <section id="architecture">
        <h2>How it fits together</h2>
        <ArchDiagram />
      </section>

      <section id="decisions">
        <h2>Five decisions</h2>
        <div className="dec" role="table" aria-label="Design decisions">
          <div className="dec-head" role="row"><span role="columnheader">Decision</span><span role="columnheader">Why</span><span role="columnheader">Result</span></div>
          {s.decisionsTable.map((d, n) => (
            <div key={d.h} className="dec-row" role="row">
              <b role="rowheader"><i>{String(n + 1).padStart(2, '0')}</i>{d.h}</b>
              <span role="cell" data-label="Why">{d.why}</span>
              <span role="cell" data-label="Result">{d.out}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="firmware">
        <h2>Rebuilding the firmware</h2>
        <div className="fw">
          <div className="fw-from"><strong>{s.firmware.before.n}</strong><span>{s.firmware.before.l}</span></div>
          <i className="fw-arrow" aria-hidden="true" />
          <div className="fw-to"><strong>{s.firmware.after.n}</strong><span>{s.firmware.after.l}</span></div>
        </div>
        <Reveal className="bars">
          <div className="bars-head"><span>Unit tests per firmware project</span><b>{totalTests} in total</b></div>
          <ul role="list">
            {s.tests.map((t, i) => (
              <li key={t.k} className={t.now ? 'is-now' : ''} style={{ ['--w' as string]: `${(t.v / maxTests) * 100}%`, ['--i' as string]: i }}>
                <span className="bars-k">{t.k}</span>
                <span className="bars-track"><i /></span>
                <b>{t.v}</b>
              </li>
            ))}
          </ul>
          <p className="cs-note">Highlighted bars are the current builds.</p>
        </Reveal>
        <p>{s.firmware.t}</p>
      </section>

      <section id="cloud">
        <h2>Taking over the cloud</h2>
        <ol className="steps">
          {s.cloud.map((c, n) => (
            <li key={c.h}><span className="steps-n">{n + 1}</span><div><h3>{c.h}</h3><p>{c.t}</p></div></li>
          ))}
        </ol>
        <p className="cs-note">Nov to Dec 2026.</p>
      </section>

      <section id="results">
        <h2>Results</h2>
        <Reveal className="lat">
          <div className="bars-head"><span>Alert latency</span><b>Halved</b></div>
          <ul role="list">
            <li style={{ ['--w' as string]: '100%', ['--i' as string]: 0 }}><span className="bars-k">Before</span><span className="bars-track"><i /></span><b>about 1 s</b></li>
            <li className="is-now" style={{ ['--w' as string]: '50%', ['--i' as string]: 1 }}><span className="bars-k">Now</span><span className="bars-track"><i /></span><b>0.5 s or less</b></li>
          </ul>
          <p className="cs-note">{s.latency.note}</p>
        </Reveal>
        <ul className="result-list">
          <li>{p.results[0]}</li>
          <li>{p.results[1]}</li>
        </ul>
      </section>
    </>
  );
}
