import Link from 'next/link';
import PageIntro from '@/components/PageIntro';
import NotebookPage from '@/components/notebook/NotebookPage';
import AboutText from '@/components/notebook/AboutText';
import Print from '@/components/notebook/Print';
import { publications, site } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('About', 'About Sandeep Brahmadev Kadam, IoT and applied AI engineer.', '/about');

export default function About() {
  return (
    <NotebookPage>
      <PageIntro name="About me" title="I work across the whole system." />
      <div className="about">
        <div>
          <p className="hand margin-note">{site.location}.</p>
          <Print className="glove" stuck="corner" tilt={-1.6} src="/media/smart-glove/schematic.webp" w={1045} h={612} alt="Circuit schematic: ATmega32 microcontroller with an ultrasonic sensor, buzzer and 5 volt regulator"
            caption={<>An older circuit of mine: an obstacle-detecting glove for visually impaired people. <a className="nb-link" href="https://github.com/Sandhu93/Smart-gloves-for-visually-impaired" target="_blank" rel="noreferrer">Code on GitHub</a></>} />
        </div>
        <div className="about-text"><AboutText /></div>
      </div>
      <section className="research">
        <h2 className="hand-sub">Talks and teaching</h2>
        <ul>{publications.talks.map((t) => <li key={t}>{t}</li>)}</ul>
        <p><Link className="nb-link" href="/publications">Research papers</Link> · <Link className="nb-link" href="/experience">Full timeline</Link> · <Link className="nb-link" href="/resume">Resume</Link></p>
      </section>
    </NotebookPage>
  );
}
