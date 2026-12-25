import Link from 'next/link';
import PageIntro from '@/components/PageIntro';
import NotebookPage from '@/components/notebook/NotebookPage';
import JsonLd from '@/components/JsonLd';
import { pageMetadata } from '@/lib/metadata';
import { servicesSchema } from '@/lib/schema';

export const metadata = pageMetadata('IoT, Embedded Systems & AI Consulting Services', 'Consulting for IoT product development, embedded firmware, applied AI, LLM applications, full-stack software and blockchain apps.', '/services');

const items = [
  { name: 'IoT & embedded systems', description: 'Circuit design through firmware for ESP32 and STM32.', slug: 'branch-intrusion-platform', work: 'The alarm platform', topic: 'iot', ask: 'Ask about a device', get: [
    'Schematic and PCB design in KiCad, ready for your fabricator',
    'ESP32 or STM32 firmware, with tests for the logic that can run on a PC',
    'Device-to-server messaging over MQTT, with a backend and dashboard',
  ] },
  { name: 'AI product engineering', description: 'Applied AI and natural-language assistants over operational records.', slug: 'operations-ai-assistants', work: 'The operations assistants', topic: 'ai', ask: 'Ask about an assistant', get: [
    'An assistant that answers from your own documents, sheets or database',
    'Checks on what it may run, such as validating SQL before execution',
    'A set of test questions that shows what it gets right and wrong',
  ] },
  { name: 'Full-stack development', description: 'Web applications and APIs, informed by experience leading delivery.', slug: 'ipl-cricket-analyst', work: 'The cricket analyst', topic: 'fullstack', ask: 'Ask about an application', get: [
    'A web application and its API',
    'Database design and integration with the systems you already use',
    'Deployment to AWS or Cloudflare',
  ] },
  { name: 'Blockchain applications', description: 'Smart contracts in Solidity and Rust, and the applications around them.', work: 'Research on blockchain and IoT', href: '/publications', topic: 'blockchain', ask: 'Ask about a contract', get: [
    'Smart contracts in Solidity or Rust, with tests',
    'A web application that connects to the contracts',
    'Deployment to a test network before anything goes live',
  ] },
];

export default function Services() {
  return (
    <NotebookPage>
      <JsonLd data={servicesSchema(items.map(({ name, description, slug }) => ({ name, description, slug })))} />
      <PageIntro name="What I do" title="Engineering from circuit to cloud." lead="Bring a product or workflow problem. I can design connected hardware, write the firmware, build AI applications grounded in your records, and deliver the software that joins them up. I also write smart contracts and the applications around them." />
      <section className="insert">
        <span className="tape tape-1" aria-hidden="true" /><span className="tape tape-2" aria-hidden="true" />
        <dl className="do">
          {items.map(({ name, description, slug, href, work, topic, ask, get }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                {description} <Link className="nb-link" href={href ?? `/work/${slug}`}>{work}</Link>
                <p className="get-head">What you get</p>
                <ul className="get-list">{get.map((g) => <li key={g}>{g}</li>)}</ul>
                <Link className="button button-outline" href={`/contact?topic=${topic}`}>{ask}</Link>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="page-close">
        <p className="page-statement">Tell me what you’re building.</p>
        <Link className="button button-primary" href="/contact">Discuss a project</Link>
      </div>
    </NotebookPage>
  );
}
