import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{const index=process.env.NEXT_PUBLIC_ALLOW_INDEXING==='true';return {rules:{userAgent:'*',allow:index?'/':undefined,disallow:index?undefined:'/'},sitemap:`${process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000'}/sitemap.xml`}}
