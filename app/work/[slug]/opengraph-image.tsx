import {createOgImage,size,contentType} from '@/components/OgImage';import {projects} from '@/lib/content';export {size,contentType};export async function Image({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const project=projects.find(p=>p.slug===slug);return createOgImage(project?.title||'Case study')};export default Image

export const dynamic='force-static';
export function generateStaticParams(){return projects.map(p=>({slug:p.slug}))}
