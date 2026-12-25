import type { Project } from '@/lib/content';
import ArchFlow, { type ArchColumn, type ArchLink } from './ArchFlow';
import Reveal from './Reveal';
import UnlockMotion from './UnlockMotion';

/* Long-form layout for the dual-authorization lock. It is an in-development project, so the page
   says what is built and what is not. Deliberately absent: key and signing details, token and code
   lifetimes, retry limits, protocol and pairing detail, fallback paths, and the security-debt list.
   Keep them out when editing. */

const columns: ArchColumn[] = [
  { head: 'At the locker', nodes: [
    { b: 'ESP32-S3 lock', s: 'ESP-IDF and NimBLE. Event-driven state machine that verifies a signed grant', kind: 'core' },
    { b: 'Two enrolled phones', s: 'Prove presence over BLE' },
  ], note: 'The lock never decides on its own. It verifies and acts.' },
  { head: 'In the cloud', nodes: [
    { b: 'Django backend', s: 'Modular monolith: policy, admin review, grants, audit trail', kind: 'core' },
    { b: 'PostgreSQL', s: 'Tenant-scoped records' },
    { b: 'Managed key service', s: 'Signs each grant', kind: 'out' },
  ] },
  { head: 'For people', nodes: [
    { b: 'Next.js dashboard', s: 'Admin review and live status', kind: 'core' },
    { b: 'IT admin', s: 'Reviews each request and gives a reason' },
  ] },
];
const links: ArchLink[] = [
  { label: 'MQTT to the lock, HTTPS from phones', sub: 'TLS' },
  { label: 'HTTPS', sub: 'Live data' },
];

export default function LockStory({ p }: { p: Project }) {
  const s = p.lockStory!;
  const max = Math.max(...s.tests.map((t) => t.v));
  const total = s.tests.reduce((a, t) => a + t.v, 0);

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

      <section id="flow">
        <h2>How an unlock works</h2>
        <UnlockMotion />
      </section>

      <section id="trust">
        <h2>Where the trust lives</h2>
        <div className="roles">
          {s.roles.map((r) => (
            <article key={r.k} className="role"><span className="cs-kicker">{r.k}</span><strong>{r.v}</strong><p>{r.t}</p></article>
          ))}
        </div>
      </section>

      <section id="architecture">
        <h2>How it fits together</h2>
        <ArchFlow label="Architecture: lock and phones, cloud services, and admin dashboard" columns={columns} links={links} foot="Phones talk to the lock over BLE and to the backend over HTTPS. The lock talks only to the backend." />
      </section>

      <section id="decisions">
        <h2>Six decisions</h2>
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

      <section id="status">
        <h2>Where it stands</h2>
        <div className="stt" role="table" aria-label="Project status by component">
          {s.status.map((r) => (
            <div key={r.k} className="stt-row" role="row">
              <b role="rowheader">{r.k}</b>
              <span role="cell">{r.v}</span>
              <i role="cell" className={`stt-tag is-${r.s}`}>{r.l}</i>
            </div>
          ))}
        </div>
        <Reveal className="bars">
          <div className="bars-head"><span>Automated tests</span><b>{total} in total</b></div>
          <ul role="list">
            {s.tests.map((t, i) => (
              <li key={t.k} style={{ ['--w' as string]: `${(t.v / max) * 100}%`, ['--i' as string]: i }}>
                <span className="bars-k">{t.k}</span>
                <span className="bars-track"><i /></span>
                <b>{t.v}</b>
              </li>
            ))}
          </ul>
          <p className="cs-note">{s.testNote}</p>
        </Reveal>
      </section>

      <section id="timeline">
        <h2>How it was built</h2>
        <ol className="steps is-3">
          {s.timeline.map((t, n) => (
            <li key={t.h}><span className="steps-n">{n + 1}</span><div><span className="steps-a">{t.m}</span><h3>{t.h}</h3><p>{t.t}</p></div></li>
          ))}
        </ol>
      </section>
    </>
  );
}
