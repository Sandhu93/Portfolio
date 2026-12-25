import { site } from '@/lib/content';
import type { Project } from '@/lib/content';
import { SITE_URL } from '@/lib/site-url';

/* schema.org builders. Only facts that are already public on the site go in here. Dates are left out
   because the content does not carry them. Entities share @id values so crawlers and AI search can
   join "Sandeep Brahmadev Kadam", "Sandeep Kadam" and TechEmbers into one picture. */

const PERSON_ID = `${SITE_URL}/#person`;
const ORG_ID = `${SITE_URL}/#techembers`;
const SITE_ID = `${SITE_URL}/#website`;

const KNOWS_ABOUT = ['Embedded systems', 'Firmware engineering', 'Internet of Things', 'ESP32', 'MQTT', 'Hardware design', 'Applied AI', 'Large language model applications', 'Retrieval-augmented generation'];

export function siteGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': SITE_ID,
        url: SITE_URL,
        name: 'Sandeep Kadam',
        description: site.strapline,
        inLanguage: 'en',
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: site.name,
        alternateName: 'Sandeep Kadam',
        url: SITE_URL,
        image: `${SITE_URL}/media/sandeep-kadam.webp`,
        jobTitle: 'IoT, Embedded Systems & Applied AI Consultant',
        description: site.strapline,
        email: `mailto:${site.email}`,
        knowsAbout: KNOWS_ABOUT,
        worksFor: { '@id': ORG_ID },
        address: { '@type': 'PostalAddress', addressRegion: 'Kerala', addressCountry: 'IN' },
        sameAs: Object.values(site.links),
      },
      {
        '@type': 'ProfessionalService',
        '@id': ORG_ID,
        name: 'TechEmbers',
        url: 'https://techembers.com',
        description: 'Embedded, IoT and applied AI consulting.',
        founder: { '@id': PERSON_ID },
        email: site.email,
        areaServed: ['Kochi', 'Bengaluru', 'India', 'Remote'],
        knowsAbout: KNOWS_ABOUT,
      },
    ],
  };
}

export function caseStudySchema(p: Project) {
  const url = `${SITE_URL}/work/${p.slug}`;
  const shot = p.hwStory?.shots?.[0]?.src;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        mainEntityOfPage: url,
        url,
        headline: p.title,
        description: p.outcome,
        articleSection: 'Case study',
        keywords: p.stack.join(', '),
        inLanguage: 'en',
        ...(shot ? { image: `${SITE_URL}${shot}` } : {}),
        author: { '@id': PERSON_ID },
        publisher: { '@id': PERSON_ID },
      },
      breadcrumbs([['Home', SITE_URL], ['Case studies', `${SITE_URL}/work`], [p.title, url]]),
    ],
  };
}

export function servicesSchema(items: { name: string; description: string; slug?: string }[]) {
  const url = `${SITE_URL}/services`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...items.map((s) => ({
        '@type': 'Service',
        name: s.name,
        description: s.description,
        serviceType: s.name,
        provider: { '@id': ORG_ID },
        areaServed: ['Kochi', 'Bengaluru', 'India', 'Remote'],
        url,
        ...(s.slug ? { isRelatedTo: { '@type': 'Article', url: `${SITE_URL}/work/${s.slug}` } } : {}),
      })),
      breadcrumbs([['Home', SITE_URL], ['Services', url]]),
    ],
  };
}

function breadcrumbs(items: [string, string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  };
}
