import type { Project } from '@/lib/content';
import ArchFlow, { type ArchColumn, type ArchLink } from './ArchFlow';

/* Long-form layout for the hardware-and-firmware case studies (panel, keypad). The content lives in
   content/projects.json under `hwStory`. Keep each section short and prefer numbers to prose. Security
   detail of the client's branches (zone maps, timings, codes, wiring) is deliberately left out. */

export function hwToc(p: Project): [string, string][] {
  const s = p.hwStory;
  if (!s) return [];
  return [
    ['problem', 'The problem'], ['shots', 'What it looks like'], ['architecture', 'How it fits'],
    ...s.blocks.map((b): [string, string] => [b.id, b.toc]),
    ['decisions', 'Five decisions'], ['evidence', 'What was tested'], ['status', 'Where it stands'],
  ];
}

export default function HwStory({ p }: { p: Project }) {
  const s = p.hwStory!;
  return (
    <>
      <ul className="kpi-strip" aria-label="Key numbers">
        {s.kpis.map((k) => <li key={k.l}><strong>{k.n}</strong><span>{k.l}</span></li>)}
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
            <figure key={x.src} className="shot is-wide">
              <img src={x.src} width={x.w} height={x.h} alt={x.alt} loading="lazy" decoding="async" />
              <figcaption>{x.cap}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="architecture">
        <h2>How it fits together</h2>
        <ArchFlow label={s.arch.label} columns={s.arch.columns as ArchColumn[]} links={s.arch.links as ArchLink[]} foot={s.arch.foot} />
      </section>

      {s.blocks.map((b) => (
        <section id={b.id} key={b.id}>
          <h2>{b.h}</h2>
          <ol className="steps">
            {b.steps.map((d, n) => (
              <li key={d.h}><span className="steps-n">{n + 1}</span><div><h3>{d.h}</h3><p>{d.t}</p></div></li>
            ))}
          </ol>
          {b.note && <p className="cs-note">{b.note}</p>}
        </section>
      ))}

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
              <b role="rowheader">{r.k}</b><span role="cell">{r.v}</span><i role="cell" className={`stt-tag is-${r.s}`}>{r.l}</i>
            </div>
          ))}
        </div>
      </section>

      <section id="status">
        <h2>Where it stands</h2>
        <div className="stt" role="table" aria-label="Project status by area">
          {s.status.map((r) => (
            <div key={r.k} className="stt-row" role="row">
              <b role="rowheader">{r.k}</b><span role="cell">{r.v}</span><i role="cell" className={`stt-tag is-${r.s}`}>{r.l}</i>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
