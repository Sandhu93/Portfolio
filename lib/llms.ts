import { site, projects, experience, moreWork, writing } from '@/lib/content';
import type { Project } from '@/lib/content';
import { SITE_URL } from '@/lib/site-url';

/* Plain-text versions of the site for AI agents and answer engines: /llms.txt is the index and
   /llms-full.txt carries every case study in full. Both are built from the same JSON as the pages,
   so they cannot drift, and they hold nothing the pages do not already say. */

type Row = Record<string, string>;
type Story = { kpis?: Row[]; facts?: Row[]; decisionsTable?: Row[]; evidence?: Row[]; status?: Row[]; blocks?: { h: string; steps: Row[]; note?: string }[] };

const storyOf = (p: Project): Story => ((p as unknown as Record<string, Story>).story ?? (p as unknown as Record<string, Story>).fesStory ?? (p as unknown as Record<string, Story>).lockStory ?? (p as unknown as Record<string, Story>).opsStory ?? (p as unknown as Record<string, Story>).hwStory ?? {});
const url = (slug: string) => `${SITE_URL}/work/${slug}`;
const lane = (p: Project) => (p.lane === 'iot' ? 'IoT and embedded' : 'Applied AI');

export function llmsIndex(): string {
  return [
    `# ${site.name}`,
    '',
    `> ${site.strapline}. ${site.location}. ${site.availability}. Also known as Sandeep Kadam. Consulting practice: TechEmbers.`,
    '',
    `Contact: ${site.email}. Profiles: ${Object.values(site.links).join(', ')}`,
    '',
    '## Case studies',
    ...projects.map((p) => `- [${p.title}](${url(p.slug)}): ${p.outcome}`),
    '',
    '## Pages',
    `- [About](${SITE_URL}/about): who Sandeep is and how he works`,
    `- [Services](${SITE_URL}/services): IoT and embedded systems, AI product engineering, full-stack development, blockchain applications (Solidity, Rust)`,
    `- [Experience](${SITE_URL}/experience): career and education`,
    `- [Writing and talks](${SITE_URL}/writing): articles, talks and publications`,
    `- [Open source](${SITE_URL}/open-source): selected public projects`,
    `- [Resume](${SITE_URL}/resume): downloadable resumes`,
    `- [Contact](${SITE_URL}/contact): consulting enquiries and roles`,
    '',
    '## Optional',
    `- [Full text of every case study](${SITE_URL}/llms-full.txt)`,
    '',
  ].join('\n');
}

function caseStudy(p: Project): string {
  const s = storyOf(p);
  const out: string[] = [`## ${p.title}`, '', `URL: ${url(p.slug)}`, `Area: ${lane(p)}. ${p.eyebrow}`, '', p.outcome, '', `Role: ${p.role}`, '', `Problem: ${p.problem}`, '', `What was built: ${p.built}`, ''];
  if (s.kpis?.length) out.push('Key numbers:', ...s.kpis.map((k) => `- ${k.n}: ${k.l}`), '');
  if (s.facts?.length) out.push('Facts:', ...s.facts.map((f) => `- ${f.k}: ${f.v}`), '');
  out.push('Decisions:', ...(p.decisions as string[]).map((d) => `- ${d}`), '');
  if (s.decisionsTable?.length) out.push('Decisions in detail:', ...s.decisionsTable.map((d) => `- ${d.h}. Why: ${d.why} Result: ${d.out}`), '');
  for (const b of s.blocks ?? []) out.push(`${b.h}:`, ...b.steps.map((x) => `- ${x.h}: ${x.t}`), ...(b.note ? [b.note] : []), '');
  if (s.evidence?.length) out.push('What was tested:', ...s.evidence.map((r) => `- ${r.k}: ${r.v} (${r.l})`), '');
  if (s.status?.length) out.push('Status:', ...s.status.map((r) => `- ${r.k}: ${r.v} (${r.l})`), '');
  out.push('Results:', ...(p.results as string[]).map((r) => `- ${r}`), '', `Next: ${p.next}`, `Stack: ${p.stack.join(', ')}`, '');
  return out.join('\n');
}

export function llmsFull(): string {
  return [
    `# ${site.name}: full text`,
    '',
    `> ${site.strapline}. ${site.location}. ${site.availability}. Contact ${site.email}.`,
    '',
    '# Case studies',
    '',
    ...projects.map(caseStudy),
    '# Experience',
    '',
    ...experience.map((x) => `- ${x.role}, ${x.org} (${x.dates}): ${x.detail}`),
    '',
    '# Open source and other work',
    '',
    ...moreWork.map((x) => `- ${x.title}: ${x.detail}`),
    '',
    '# Writing and talks',
    '',
    ...writing.map((x) => `- ${x.title}: ${x.detail}${x.url ? ` (${x.url})` : ''}`),
    '',
  ].join('\n');
}
