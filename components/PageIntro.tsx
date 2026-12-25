import { Pin } from './notebook/NotebookPage';

/* The top of a notebook page: a handwritten page name, then what the page is about. */
export default function PageIntro({ name, title, lead }: { name: string; title?: string; lead?: string }) {
  return (
    <header className="page-head">
      <h1 className="hand-title"><Pin id="t" />{name}</h1>
      {title && <p className="page-statement">{title}</p>}
      {lead && <p className="page-note">{lead}</p>}
    </header>
  );
}
