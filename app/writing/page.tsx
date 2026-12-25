import Link from 'next/link';
import PageIntro from '@/components/PageIntro';
import NotebookPage from '@/components/notebook/NotebookPage';
import { writing, publications, site } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Writing & talks', 'Writing, talks, publications and certification.', '/writing');

export default function Writing() {
  return (
    <NotebookPage>
      <PageIntro name="Writing and talks" title="Notes, teaching and research." />
      {writing.length > 0 && (
        <section className="writing-list">
          <h2 className="hand-sub">Writing</h2>
          {writing.map((x) => <article key={x.title}><h3>{x.title}</h3><p>{x.detail}</p><a className="nb-link" href={x.url} target="_blank" rel="noreferrer">Read on GitHub</a></article>)}
        </section>
      )}
      <section className="writing-list">
        <h2 className="hand-sub">Talks and teaching, 2024 to 2026</h2>
        {publications.talks.map((x) => <article key={x}><h3>{x}</h3></article>)}
      </section>
      <section className="writing-list">
        <h2 className="hand-sub">Publications and credentials</h2>
        <article><h3>{publications.bookChapter}</h3><p>{publications.conferencePapers} {publications.membership} {publications.copyright}</p><Link className="nb-link" href="/publications">All publications</Link> · <a className="nb-link" href={site.links.scholar} target="_blank" rel="noreferrer">Google Scholar profile</a></article>
        <article><h3>{publications.certification}</h3><a className="nb-link" href={site.links.credly} target="_blank" rel="noreferrer">Credly profile</a></article>
      </section>
    </NotebookPage>
  );
}
