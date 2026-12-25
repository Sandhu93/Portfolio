export type Paper = { key: string; area: string; kind: string; title: string; authors: string[]; venue: string; publisher: string; year: number; pages: string; doi: string; citations: number };

const split = (name: string) => { const parts = name.split(' '); const last = parts.pop() as string; return { last, given: parts.join(' ') }; };
/** "Sandeep B. Kadam" → "S. B. Kadam" */
export const short = (name: string) => { const { last, given } = split(name); return `${given.split(' ').map((g) => (g.endsWith('.') ? g : `${g[0]}.`)).join(' ')} ${last}`; };

export function bibtex(p: Paper): string {
  const book = p.kind === 'Book chapter';
  const fields: [string, string][] = [
    ['author', p.authors.map((a) => { const n = split(a); return `${n.last}, ${n.given}`; }).join(' and ')],
    ['title', `{${p.title}}`],
    ['booktitle', p.venue],
    ['publisher', p.publisher],
    ['year', String(p.year)],
    ['pages', p.pages.replace('-', '--')],
    ['doi', p.doi],
  ];
  return `@${book ? 'incollection' : 'inproceedings'}{${p.key},\n${fields.map(([k, v]) => `  ${k} = {${v}}`).join(',\n')}\n}`;
}

export function ieee(p: Paper): string {
  const names = p.authors.map(short);
  const who = names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
  const publisher = p.publisher === 'IEEE' ? '' : `, ${p.publisher}`;
  return `${who}, "${p.title}," in ${p.venue}${publisher}, ${p.year}, pp. ${p.pages.replace('-', '–')}, doi: ${p.doi}.`;
}
