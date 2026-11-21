import type {Metadata} from 'next';
export function pageMetadata(title:string,description:string,path:string):Metadata{return {title,description,alternates:{canonical:path},openGraph:{type:'website',title:`${title} | Sandeep Kadam`,description},twitter:{card:'summary_large_image',title:`${title} | Sandeep Kadam`,description}}}
