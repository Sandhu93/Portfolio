import site from '@/content/site.json';
import projects from '@/content/projects.json';
import experience from '@/content/experience.json';
import moreWork from '@/content/more-work.json';
import writing from '@/content/writing.json';
import publications from '@/content/publications.json';

export { site, projects, experience, moreWork, writing, publications };
export type Project = (typeof projects)[number];
