import type { Project } from '@/lib/content';
import ArchFlow, { type ArchColumn, type ArchLink } from './ArchFlow';
import Reveal from './Reveal';

/* Long-form layout for the muscle stimulator and therapy app, a client project that is still in
   progress. The client is deliberately not named. Status rows say what is delivered, what is designed
   and what comes next, and never imply that the new stimulator has been built or measured.
   Dates are absent. Keep each section under 200 words and prefer numbers to prose. */

const columns: ArchColumn[] = [
  { head: 'Therapy app', nodes: [
    { b: 'Screens', s: 'Connect, set up, run a session, see the result' },
    { b: 'Session logic', s: 'Sends one stimulation each time the joint reaches the goal', kind: 'core' },
  ], note: 'Also runs against the simulator.' },
  { head: 'Device layer', nodes: [
    { b: 'Safety checks', s: 'Every command passes seven rules first', kind: 'core' },
    { b: 'Simulator', s: 'Stands in for the device in the editor and in tests' },
    { b: 'Android Bluetooth code', s: 'Handles one Bluetooth operation at a time' },
  ] },
  { head: 'Stimulator', nodes: [
    { b: 'Existing stimulator', s: 'Joint sensor and output stage' },
    { b: 'New stimulator (design)', s: 'Same Bluetooth messages, plus its own hardware safety latch', kind: 'core' },
  ] },
];
const links: ArchLink[] = [
  { label: 'Start and stop commands', sub: 'Checked' },
  { label: 'Bluetooth Low Energy', sub: 'Angle and battery' },
];

export default function FesStory({ p }: { p: Project }) {
  const s = p.fesStory!;
  const limitMax = Math.max(...s.limits.map((l) => l.v));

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
        <ul className="facts" aria-label="Project facts">
          {s.facts.map((f) => <li key={f.k}><span>{f.k}</span><b>{f.v}</b></li>)}
        </ul>
      </section>

      <section id="phases">
        <h2>What was delivered</h2>
        <ol className="steps">
          {s.phases.map((d, n) => (
            <li key={d.h}><span className="steps-n">{n + 1}</span><div><h3>{d.h}</h3><p>{d.t}</p></div></li>
          ))}
        </ol>
        <p className="cs-note">{s.phaseNote}</p>
      </section>

      <section id="shots">
        <h2>What it looks like</h2>
        <div className="shots">
          {s.shots.map((x) => (
            <figure key={x.src} className={`shot${x.wide ? ' is-wide' : ''}`}>
              <img src={x.src} width={x.w} height={x.h} alt={x.alt} loading="lazy" decoding="async" />
              <figcaption>{x.cap}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="architecture">
        <h2>How it fits together</h2>
        <ArchFlow label="Architecture: therapy app, device layer with safety checks, and the stimulator" columns={columns} links={links} foot="The app depends on the device layer. The device layer knows nothing about the app." />
      </section>

      <section id="safety">
        <h2>How commands are kept safe</h2>
        <ol className="steps">
          {s.safety.map((d, n) => (
            <li key={d.h}><span className="steps-n">{n + 1}</span><div><h3>{d.h}</h3><p>{d.t}</p></div></li>
          ))}
        </ol>
        <Reveal className="bars">
          <div className="bars-head"><span>Output current limits</span><b>mA</b></div>
          <ul role="list">
            {s.limits.map((l, i) => (
              <li key={l.k} style={{ ['--w' as string]: `${(l.v / limitMax) * 100}%`, ['--i' as string]: i }}>
                <span className="bars-k">{l.k}</span>
                <span className="bars-track"><i /></span>
                <b>{l.v}</b>
              </li>
            ))}
          </ul>
          <p className="cs-note">{s.limitsNote}</p>
        </Reveal>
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

      <section id="evidence">
        <h2>What was tested</h2>
        <div className="stt" role="table" aria-label="Checks and results">
          {s.evidence.map((r) => (
            <div key={r.k} className="stt-row" role="row">
              <b role="rowheader">{r.k}</b>
              <span role="cell">{r.v}</span>
              <i role="cell" className={`stt-tag is-${r.s}`}>{r.l}</i>
            </div>
          ))}
        </div>
      </section>

      <section id="status">
        <h2>Where it stands</h2>
        <div className="stt" role="table" aria-label="Project status by area">
          {s.status.map((r) => (
            <div key={r.k} className="stt-row" role="row">
              <b role="rowheader">{r.k}</b>
              <span role="cell">{r.v}</span>
              <i role="cell" className={`stt-tag is-${r.s}`}>{r.l}</i>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
