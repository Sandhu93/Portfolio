'use client';
import Link from 'next/link';
import { site } from '@/lib/content';
import LaneSwitch from '@/components/LaneSwitch';
import { useLane } from '@/lib/lane';
import PortraitReveal from '@/components/PortraitReveal';
import SectionRail from '@/components/SectionRail';
import { useEffect } from 'react';
import Notebook from '@/components/notebook/Notebook';

export default function Home(){const lane=useLane();useEffect(()=>{document.documentElement.classList.add('reveal-ready');const nodes=document.querySelectorAll('.reveal');const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');io.unobserve(e.target)}}),{threshold:.08});nodes.forEach(node=>io.observe(node));return()=>{io.disconnect();document.documentElement.classList.remove('reveal-ready')}},[]);return <>
 <SectionRail/>
 <section id="intro" className="hero container"><div className="hero-availability"><span className="signal-dot"/>{site.availability}<span className="location">{site.location}</span></div><h1 className="hero-name" aria-label={site.name}><span>SANDEEP</span><strong>KADAM</strong></h1><PortraitReveal/><div className="hero-copy"><LaneSwitch/><p className="eyebrow">{site.strapline}</p>{(['iot','ai'] as const).map(l=><div key={l} className="lane-copy" data-for={l}><h2>{site.lanes[l].title}</h2><p>{site.lanes[l].proof}</p></div>)}<div className="hero-buttons"><Link className="button button-primary" href="/contact">Discuss a project</Link><Link className="button button-outline" href={`/resume?lane=${lane}`}>Resume</Link></div></div><div className="hero-social"><a href={site.links.github} target="_blank" rel="noreferrer">GitHub</a><a href={site.links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={site.links.scholar} target="_blank" rel="noreferrer">Google Scholar</a><a href={site.links.credly} target="_blank" rel="noreferrer">Credly</a></div><span className="hero-note">Scroll to explore</span></section>
 <Notebook lane={lane}/>
 </>}
