import type { Project } from '@/lib/content';
import ArchFlow, { type ArchColumn, type ArchLink } from './ArchFlow';
import Reveal from './Reveal';

/* Long-form layout for the building operations monitoring project. It is a design-and-simulation
   project, so the page states its stage plainly and never implies built or measured hardware.
   Dates are deliberately absent. Keep each section under 200 words and prefer numbers to prose. */

const columns: ArchColumn[] = [
  { head: 'In the building', nodes: [
    { b: 'RN01 room sensor', s: 'STM32 on a Modbus RS-485 bus', kind: 'core' },
    { b: 'Meters and pump status', s: 'Independent Modbus devices' },
    { b: 'GW01 gateway', s: 'ESP32-S3. Queues every record to flash before sending', kind: 'core' },
  ], note: 'The gateway is the only bus master.' },
  { head: 'On the server', nodes: [
    { b: 'MQTT broker', s: 'TLS, and a separate topic scope per gateway', kind: 'core' },
    { b: 'Ingestion and alarms', s: 'Validates, stores, then acknowledges' },
    { b: 'PostgreSQL', s: 'Observations, alarms and the asset model' },
  ] },
  { head: 'For people', nodes: [
    { b: 'Operator dashboard', s: 'Every value shows its age and quality', kind: 'core' },
    { b: 'Operators and installers', s: 'Role-based access, per site' },
  ] },
];
const links: ArchLink[] = [
  { label: 'Ethernet, MQTT over TLS', sub: 'TLS' },
  { label: 'HTTPS', sub: 'Live data' },
];

export default function OpsStory({ p }: { p: Project }) {
  const s = p.opsStory!;
  const bootMax = Math.max(...s.boots.map((b) => b.v));
  const bootTotal = s.boots.reduce((a, b) => a + b.v, 0);
  const testMax = Math.max(...s.tests.map((t) => t.v));
  const testTotal = s.tests.reduce((a, t) => a + t.v, 0);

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

      <section id="shots">
        <h2>What it looks like</h2>
        <div className="shots">
          {s.shots.map((x) => (
            <figure key={x.src} className={`shot${x.wide ? ' is-wide' : ''}${x.narrow ? ' is-narrow' : ''}${x.src.includes('board') ? ' is-dark' : ''}`}>
              <img src={x.src} width={x.w} height={x.h} alt={x.alt} loading="lazy" decoding="async" />
              <figcaption>{x.cap}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="architecture">
        <h2>How it fits together</h2>
        <ArchFlow label="Architecture: sensor and gateway in the building, services on the server, and the operator dashboard" columns={columns} links={links} foot="The building, the server and the operators are separate trust zones. A gateway can publish only to its own topics." />
      </section>

      <section id="delivery">
        <h2>Nothing is deleted until it is stored</h2>
        <ol className="steps">
          {s.delivery.map((d, n) => (
            <li key={d.h}><span className="steps-n">{n + 1}</span><div><h3>{d.h}</h3><p>{d.t}</p></div></li>
          ))}
        </ol>
        <Reveal className="bars">
          <div className="bars-head"><span>Records per gateway boot</span><b>{bootTotal.toLocaleString('en-US')} in total</b></div>
          <ul role="list">
            {s.boots.map((b, i) => (
              <li key={b.k} style={{ ['--w' as string]: `${Math.max((b.v / bootMax) * 100, 2)}%`, ['--i' as string]: i }}>
                <span className="bars-k">{b.k}</span>
                <span className="bars-track"><i /></span>
                <b>{b.v.toLocaleString('en-US')}</b>
              </li>
            ))}
          </ul>
          <p className="cs-note">{s.bootNote}</p>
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
        <Reveal className="bars">
          <div className="bars-head"><span>Automated tests</span><b>{testTotal} in total</b></div>
          <ul role="list">
            {s.tests.map((t, i) => (
              <li key={t.k} style={{ ['--w' as string]: `${(t.v / testMax) * 100}%`, ['--i' as string]: i }}>
                <span className="bars-k">{t.k}</span>
                <span className="bars-track"><i /></span>
                <b>{t.v}</b>
              </li>
            ))}
          </ul>
          <p className="cs-note">{s.testNote}</p>
        </Reveal>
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
