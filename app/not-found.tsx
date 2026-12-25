import type { Metadata } from 'next';
import Link from 'next/link';
import PageIntro from '@/components/PageIntro';
import NotebookPage from '@/components/notebook/NotebookPage';

export const metadata: Metadata = { title: 'Page not found', alternates: { canonical: null }, robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <NotebookPage>
      <PageIntro name="Page not found" lead="That address does not lead anywhere on this site. It may have moved, or the link may be mistyped." />
      <p className="page-actions"><Link className="button button-dark" href="/">Back to home</Link> <Link className="button button-outline" href="/work">See the work</Link></p>
    </NotebookPage>
  );
}
