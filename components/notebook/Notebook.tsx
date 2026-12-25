import Link from 'next/link';
import { experience, publications, site, writing } from '@/lib/content';
import CopperTraces, { type Route } from './CopperTraces';
import Print, { Note } from './Print';
import AboutText from './AboutText';
import ImageViewer from './ImageViewer';
import type { Lane } from '@/lib/lane';
import './notebook.css';
import './pages.css';

/* The homepage below the hero: one continuous engineering notebook.
   Every claim here comes from FACTS.md or content/*.json. */

const S = 2; // x of the main copper run on wide screens
const stub = (pin: string): Route => ({ pts: [[S, pin], [pin, pin]], ends: ['none', 'pad'], joints: [0] });
const DESKTOP: Route[] = [
  { pts: [['VL', 't'], [S, 't'], [S, 'ct'], ['ct', 'ct']], ends: ['none', 'pad'] },
  { pts: [[S, 't'], ['t', 't']], ends: ['none', 'via'], joints: [0] },
  stub('h1'),
  { pts: [['p1b', 'p1b'], ['p1b', 'k1r'], ['k1r', 'k1r']], ends: ['pad', 'pad'] }, // panel to keypad
  { pts: [[S, 'h2-70'], ['h2-30', 'h2-70'], ['h2-30', 'h2'], ['h2', 'h2']], ends: ['none', 'pad'], joints: [0] },
  { pts: [['p2b', 'p2b'], ['p2b', 'f2l'], ['f2l', 'f2l']], ends: ['pad', 'pad'] }, // stimulator to app
  stub('h3'), stub('h4'),
  { pts: [['g4r', 'g4r'], ['g4r+34', 'g4r'], ['p4l-34', 'p4l'], ['p4l', 'p4l']], ends: ['pad', 'pad'] }, // gateway to dashboard
];

// Small screens: a single run down the left margin with a short branch to each heading.
const M = 8;
const branch = (pin: string): Route => ({ pts: [[M, pin], [pin, pin]], ends: ['none', 'pad'], joints: [0] });
const MOBILE: Route[] = [
  { pts: [['VL', 't'], [M, 't'], [M, 'ct'], ['ct', 'ct']], ends: ['none', 'pad'] },
  ...['t', 'h1', 'h2', 'h3', 'h4'].map(branch),
];

const Pin = ({ id, className = 'pin-head' }: { id: string; className?: string }) => <i className={`pin ${className}`} data-pin={id} />;

const papers = publications.papers;
const inArea = (id: string) => papers.filter((p) => p.area === id).length;

export default function Notebook({ lane = 'iot' }: { lane?: Lane }) {
  const alarm = (
    <article key="alarm" className="entry e-alarm">
      <div className="entry-text">
        <p className="status">commercial, in the field</p>
        <h3><Pin id="h1" /><Link href="/work/branch-intrusion-platform"><span className="hl">Branch intrusion-detection platform</span></Link></h3>
        <p>The client’s branches ran a third-party alarm system, and the vendor held the data. They wanted one of their own that still sounds when the internet is down.</p>
        <p><b>My part:</b> system design, panel and keypad hardware, firmware, cloud and dashboard. Others did the fabrication.</p>
        <p className="deployed"><strong>850+</strong><span>panels supplied to the client</span></p>
        <p className="fact fact-ink">alerts in 0.5 s or less, down from about 1 s</p>
        <p className="stack">ESP32, FreeRTOS, MQTT, Node.js, AWS. Copyright application filed for the software.</p>
        <p><Link className="button button-outline" href="/work/branch-intrusion-platform">Read the case study →</Link></p>
      </div>
      <div className="entry-art">
        <Print className="main" pin="p1" tilt={-1.1} href="/work/intrusion-panel" label="Branch alarm panel case study" src="/media/intrusion-panel/exploded.webp" w={2000} h={1046} alt="Exploded render of the alarm panel: door, display, main board, power supply, transformer and enclosure" caption="Branch alarm panel, render">
          <Note at={{ right: '-3%', top: 'calc(100% + 30px)', width: 200 }} arrow="nw">the board is my real layout; enclosure and power parts are stand-ins</Note>
        </Print>
      </div>
      <div className="entry-pair">
        <Print className="small" pin="k1" tilt={2.2} href="/work/intrusion-keypad" label="Branch alarm keypad case study" src="/media/intrusion-keypad/exploded.webp" w={2000} h={1115} alt="Exploded render of the wall keypad: display, front plate, membrane keys, main board and rear housing" stuck="top" caption="Its keypad, wired to the panel" />
      </div>
    </article>
  );
  const stim = (
    <article key="stim" className="entry e-stim">
      <div className="entry-text">
        <p className="status">client work, ongoing</p>
        <h3><Pin id="h2" /><Link href="/work/muscle-stimulator-therapy-app">Muscle stimulator and therapy app</Link></h3>
        <p>A rehabilitation company wanted muscle stimulation inside its therapy software: when a patient’s joint reaches its goal angle, the device fires. A wrong command can hurt someone, so every one is checked.</p>
        <p><b>My part:</b> lead engineer: scope, design decisions, review and delivery.</p>
        <p className="fact fact-ink">3 phases delivered on time</p>
        <p className="stack">Unity, Android BLE, nRF52840, KiCad. The client’s own handheld unit is at design stage.</p>
        <p><Link className="button button-outline" href="/work/muscle-stimulator-therapy-app">Read the case study →</Link></p>
      </div>
      <div className="entry-art">
        <Print className="main" pin="p2" stuck="corner" tilt={0.7} href="/work/muscle-stimulator-therapy-app" label="Muscle stimulator case study" src="/media/stim-platform/exploded.webp" w={1600} h={1280} alt="Exploded CAD view of the handheld stimulator: lid, display, circuit board, base, keys and strap" caption="CAD view. The board is the real KiCad design." />
      </div>
      <div className="entry-pair">
        <Print className="small" pin="f2" stuck="top" tilt={-1.8} src="/media/stim-platform/screen-flow.webp" w={1600} h={960} alt="Flow between the six working screens of the therapy app" caption="The app’s six working screens, and when Start is allowed.">
          <Note at={{ right: 'calc(100% + 64px)', top: 'calc(50% + 18px)', width: 210 }}>goal angle reached: the app tells the device to stimulate</Note>
        </Print>
      </div>
    </article>
  );
  const ipl = (
    <article key="ipl" className="entry e-ipl">
      <div className="entry-text">
        <p className="status">personal project</p>
        <h3><Pin id="h3" /><Link href="/work/ipl-cricket-analyst">IPL Cricket Analyst</Link></h3>
        <p>Ask a question about IPL cricket in plain English. The app writes the SQL, checks it, runs it and streams back the answer, with a chart when you want one.</p>
        <p className="stack">FastAPI, LangChain, ChromaDB, PostgreSQL, Next.js</p>
        <p className="entry-links"><Link className="button button-outline" href="/work/ipl-cricket-analyst">Read the case study →</Link><a className="nb-link" href="https://github.com/Sandhu93/nl2sql-agent" target="_blank" rel="noreferrer">Code on GitHub</a></p>
      </div>
      <div className="score">
        <p className="score-big">49 / 50</p>
        <p className="hand">questions correct on my evaluation set</p>
        <p className="hand">278k+ deliveries in 9 tables</p>
      </div>
      <div className="entry-shots">
        <Print className="shot-a" stuck="flat" src="/media/ipl/answer.webp" w={767} h={525} alt="The app answering 'Show me a bar chart of the top 10 wicket takers' with a numbered list and the SQL it wrote" caption="A question, the answer and the SQL behind it. From the demo recording.">
          <Note at={{ left: '8%', top: 'calc(100% + 14px)', width: 270 }}>the SQL is validated before anything runs</Note>
        </Print>
        <Print className="shot-b" stuck="corner" tilt={1.1} src="/media/ipl/chart.webp" w={628} h={428} alt="Bar chart of the top 10 IPL wicket takers, with a one-line insight under it" caption="The chart and short insight for the same question." />
      </div>
    </article>
  );
  const building = (
    <article key="building" className="entry e-building">
      <div className="entry-text">
        <p className="status">designed and simulated</p>
        <h3><Pin id="h4" /><Link href="/work/building-operations-monitoring">Building operations monitoring</Link></h3>
        <p>When a reading stops arriving, is the sensor dead or is the network down? This monitoring system for small buildings is built to tell you which.</p>
        <p className="stack">ESP32-S3, STM32, RS-485, MQTT, PostgreSQL</p>
      </div>
      <div className="entry-more">
        <p><b>My part:</b> scope, design decisions and review.</p>
        <p className="fact fact-ink">37,548 records through a simulated outage, none lost</p>
        <p><Link className="button button-outline" href="/work/building-operations-monitoring">Read the case study →</Link></p>
      </div>
      <div className="entry-path">
        <div>
          <Print className="board" pin="g4" stuck="corner" tilt={-1.4} src="/media/building-ops/gateway-board.webp" w={1200} h={667} alt="Render of the four-layer gateway board" caption="Gateway board, 4 layers: ESP32-S3, Ethernet, isolated RS-485." />
          <Print className="cases" stuck="flat" src="/media/building-ops/enclosures.webp" w={1400} h={751} alt="Exploded render of the gateway and room sensor enclosures with their boards" caption="Gateway and room sensor cases. CAD renders, not bench photos." />
        </div>
        <Print className="screen" pin="p4" tilt={1.2} src="/media/building-ops/dashboard.webp" w={1062} h={1060} alt="Operator dashboard showing simulated readings with live and stale labels" caption="The dashboard on the simulated building.">
          <Note at={{ right: '4%', top: 'calc(100% + 14px)', width: 250 }} arrow="nw">every value says Simulated; a silent sensor shows Stale, not its old reading</Note>
        </Print>
      </div>
    </article>
  );
  const iotRow = <div key="iotRow"><dt>Embedded and IoT</dt><dd>I design the circuit, write the ESP32 or STM32 firmware and connect the device to a backend. <Link className="nb-link" href="/work/branch-intrusion-platform">The alarm platform</Link></dd></div>;
  const aiRow = <div key="aiRow"><dt>Applied AI</dt><dd>I build assistants that answer questions over real records, using retrieval and tool calling. <Link className="nb-link" href="/work/operations-ai-assistants">The operations assistants</Link></dd></div>;
  const fullRow = <div key="fullRow"><dt>Full-stack</dt><dd>Web products, APIs and dashboards, designed with the rest of the system in mind. <Link className="nb-link" href="/work/ipl-cricket-analyst">The cricket analyst</Link></dd></div>;

  const chainRow = <div key="chainRow"><dt>Blockchain apps</dt><dd>Smart contracts in Solidity and Rust, and the applications around them. <Link className="nb-link" href="/publications">The research</Link></dd></div>;

  return (
    <div className="nb">
      <div className="nb-sheet">
        <CopperTraces key={lane} desktop={DESKTOP} mobile={MOBILE} />

        <div className="front">
          <p className="front-lead">For more than eight years I’ve built boards, firmware and the cloud behind them, and lately applied AI. Below is what I’ve built and what my part was. I’ve also co-written <Link href="/publications">{papers.length} research papers</Link>.</p>
          <nav className="front-index" aria-label="On this page">
            <p className="hand">in this notebook</p>
            <ul>
              <li><a href="#work">Selected work</a></li>
              <li><a href="#services">What I do</a></li>
              <li><a href="#experience">Experience</a></li>
              <li><a href="#research">Research</a></li>
              <li><a href="#contact">Contact</a></li>
              <li><Link href="/resume">Resume</Link></li>
            </ul>
          </nav>
        </div>

        <section id="work" aria-labelledby="work-title">
          <header className="nb-head">
            <h2 id="work-title" className="hand-title"><Pin id="t" />Selected work</h2>
            <p className="hand lane-note">{lane === 'ai' ? 'applied AI work first' : 'IoT and embedded work first'}</p>
          </header>

          {lane === 'ai' ? [ipl, alarm, stim, building] : [alarm, stim, building, ipl]}

          <p className="how-built">How some of this was built: on the muscle stimulator app, the building monitoring system and the rehab prototype, AI coding assistants drafted much of the code. I directed and reviewed it.</p>

          {lane === 'ai'
            ? <p className="elsewhere">More applied AI work: <Link className="nb-link" href="/work/operations-ai-assistants">two operations assistants</Link> in regular use by five people. The <Link className="nb-link" href="/work">project archive</Link> also has a smart lock, a rehab prototype and the panel and keypad write-ups.</p>
            : <p className="elsewhere">Also in the <Link className="nb-link" href="/work">project archive</Link>: a dual-authorization smart lock, two operations assistants and a rehab prototype, plus the panel and keypad write-ups.</p>}
        </section>

        <section id="services" className="insert graph" aria-labelledby="services-title">
          <span className="tape tape-1" aria-hidden="true" /><span className="tape tape-2" aria-hidden="true" />
          <h2 id="services-title" className="hand-title">What I do</h2>
          <dl className="do">
            {lane === 'ai' ? [aiRow, iotRow, fullRow, chainRow] : [iotRow, aiRow, fullRow, chainRow]}
          </dl>
          <p><Link className="nb-link" href="/services">What you get with each</Link></p>
        </section>

        <section id="about" className="about" aria-labelledby="about-title">
          <div>
            <h2 id="about-title" className="hand-title">About me</h2>
            <p className="hand margin-note">Based in Kerala. Open to Kochi and Bengaluru.</p>
            <Print className="glove" stuck="corner" tilt={-1.6} src="/media/smart-glove/schematic.webp" w={1045} h={612} alt="Circuit schematic: ATmega32 microcontroller with an ultrasonic sensor, buzzer and 5 volt regulator"
              caption={<>An older circuit of mine: an obstacle-detecting glove for visually impaired people. <a className="nb-link" href="https://github.com/Sandhu93/Smart-gloves-for-visually-impaired" target="_blank" rel="noreferrer">Code on GitHub</a></>} />
          </div>
          <div className="about-text">
            <AboutText />
            <p><Link className="nb-link" href="/about">More about me</Link></p>
          </div>
        </section>

        <section id="experience" className="log" aria-labelledby="experience-title">
          <h2 id="experience-title" className="hand-title">Experience and education</h2>
          <ol>
            {experience.map((x) => (<li key={x.org}><span className="when">{x.dates}</span><div><h3>{x.role}</h3><p className="org">{x.org}</p></div><p className="what">{x.detail}</p></li>))}
            <li><span className="when">2017 to 2019</span><div><h3>M.Tech, VLSI &amp; Embedded Systems</h3><p className="org">Saintgits College of Engineering</p></div><p className="what">CGPA 8.25/10.</p></li>
            <li><span className="when">2011 to 2015</span><div><h3>B.Tech, Electronics &amp; Communication</h3><p className="org">Saintgits College of Engineering</p></div></li>
          </ol>
          <p><Link className="nb-link" href="/experience">Full timeline</Link></p>
        </section>

        <section id="research" className="notes" aria-labelledby="notes-title">
          <h2 id="notes-title" className="hand-title">Research and field notes</h2>
          <div className="research">
            <p>{papers.length} papers, one of them a book chapter: {inArea('iot')} on IoT and wearables, {inArea('motors')} on switched-reluctance motors for electric vehicles and {inArea('ai')} on malware analysis. {publications.scholar.citations} citations on Google Scholar as of {publications.scholar.observed}. {publications.membership}</p>
            <p><Link className="button button-outline" href="/publications">All publications</Link></p>
          </div>
          <div className="notes-cols">
            <div>
              <h3 className="hand-sub">Talks and teaching</h3>
              <ul>{publications.talks.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <div>
              <h3 className="hand-sub">Notes</h3>
              <ul>
                {writing.map((w) => <li key={w.url}><a className="nb-link" href={w.url} target="_blank" rel="noreferrer">{w.title}</a><br />{w.detail}</li>)}
                <li>{publications.certification}</li>
                <li>Smaller experiments are on the <Link className="nb-link" href="/open-source">open source page</Link>.</li>
              </ul>
            </div>
          </div>
          <p><Link className="nb-link" href="/writing">All writing and talks</Link></p>
        </section>

        <section id="contact" className="contact" aria-labelledby="contact-title">
          <h2 id="contact-title" className="hand-title"><Pin id="ct" />Contact</h2>
          <p className="contact-lead">If you have a device, a dataset or a half-built system to work on, write to me.</p>
          <p><a className="contact-mail" href="mailto:sandeep@techembers.com">sandeep@techembers.com</a></p>
          <p className="contact-actions"><Link className="button button-primary" href="/contact">Discuss a project</Link><Link className="button button-outline" href="/resume">Resume</Link></p>
          <p className="hand">{site.availability}</p>
        </section>
      </div>
      <ImageViewer />
    </div>
  );
}
