import type {MetadataRoute} from 'next';import {projects} from '@/lib/content';import {SITE_URL} from '@/lib/site-url';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{const base=SITE_URL;const paths=['','services','work','experience','open-source','writing','publications','about','resume','contact',...projects.map(p=>`work/${p.slug}`)];return paths.map(path=>({url:`${base}/${path}`,changeFrequency:path===''?'weekly':'monthly',priority:path===''?1:.7}))}
