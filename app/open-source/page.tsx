import PageIntro from '@/components/PageIntro';
import NotebookPage from '@/components/notebook/NotebookPage';
import { moreWork } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Open source', 'Selected public and personal software projects.', '/open-source');

export default function OpenSource() {
  return (
    <NotebookPage>
      <PageIntro name="Smaller projects" title="Research tools, applied AI and embedded experiments." lead="Some have public code; the rest are described only." />
      <ul className="small-projects">
        {moreWork.map((x) => (
          <li key={x.title}><h2>{x.title}</h2><p>{x.detail}</p>{x.url && <a className="nb-link" href={x.url} target="_blank" rel="noreferrer">View public repository</a>}</li>
        ))}
      </ul>
    </NotebookPage>
  );
}
