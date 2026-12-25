import PageIntro from '@/components/PageIntro';
import NotebookPage from '@/components/notebook/NotebookPage';
import { experience } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Experience', 'Career and education timeline for Sandeep Brahmadev Kadam.', '/experience');

export default function Experience() {
  return (
    <NotebookPage>
      <PageIntro name="Experience and education" title="Software, embedded systems and IoT, over more than eight years." />
      <section className="log log-full">
        <ol>
          {experience.map((x) => (<li key={x.org}><span className="when">{x.dates}</span><div><h2>{x.role}</h2><p className="org">{x.org}</p></div><p className="what">{x.detail}</p></li>))}
          <li><span className="when">2017 to 2019</span><div><h2>M.Tech, VLSI &amp; Embedded Systems</h2><p className="org">Saintgits College of Engineering</p></div><p className="what">CGPA 8.25/10.</p></li>
          <li><span className="when">2011 to 2015</span><div><h2>B.Tech, Electronics &amp; Communication</h2><p className="org">Saintgits College of Engineering</p></div></li>
        </ol>
      </section>
    </NotebookPage>
  );
}
