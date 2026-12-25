'use client';
import { Fragment, type ReactNode } from 'react';
import { useLane } from '@/lib/lane';

/* Case studies, with the ones that match the visitor's focus moved to the top. */
const FIRST = {
  iot: ['branch-intrusion-platform', 'muscle-stimulator-therapy-app', 'dual-authorization-smart-lock', 'building-operations-monitoring'],
  ai: ['ipl-cricket-analyst', 'operations-ai-assistants'],
};

export default function WorkList({ items }: { items: { slug: string; node: ReactNode }[] }) {
  const lane = useLane();
  const rank = (slug: string) => { const i = FIRST[lane].indexOf(slug); return i < 0 ? FIRST[lane].length : i; };
  const sorted = [...items].sort((a, b) => rank(a.slug) - rank(b.slug));
  return <ol className="work-list" data-lane={lane}>{sorted.map((x) => <Fragment key={x.slug}>{x.node}</Fragment>)}</ol>;
}
