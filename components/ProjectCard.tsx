import Link from 'next/link';
import { projects, type Project } from '@/lib/content';
import CardDiagram from './CardDiagram';
export default function ProjectCard({project}:{project:Project}){
 const n=projects.findIndex(p=>p.slug===project.slug)+1;
 return <Link className="project-card" href={`/work/${project.slug}`}><div className="card-fig"><CardDiagram slug={project.slug}/><span className="fig-no" aria-hidden="true">FIG. {String(n).padStart(2,'0')}</span></div><div className="card-body"><span className="card-eyebrow">{project.eyebrow}</span><h3>{project.title}</h3><p>{project.outcome}</p><span className="card-link">Read case study<span className="arr" aria-hidden="true">→</span></span></div></Link>;
}
