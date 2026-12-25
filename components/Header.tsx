'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePreferences } from './ThemeProvider';

const nav=[['Case studies','/work','[6]'],['Services','/services','[3]'],['Experience','/experience','[8y+']];
export default function Header(){
 const path=usePathname(); const {theme,setTheme}=usePreferences();const next=theme==='system'?'dark':theme==='dark'?'light':'system';
 return <header className="topbar"><Link className="brand" href="/" aria-label="Sandeep Kadam, home">SK<span>.</span></Link><nav aria-label="Main navigation">{nav.map(([label,href,count])=><Link key={href} className={path.startsWith(href)?'active':''} href={href}>{label}<small>{count}</small></Link>)}<Link className={path==='/open-source'?'active':''} href="/open-source">Open source</Link></nav><div className="top-actions"><button className="theme-toggle" onClick={()=>setTheme(next)} aria-label={`Switch to ${next} theme`}>{theme==='dark'?'☼':'◐'}</button><Link className="button button-dark top-cta" href="/contact">Let’s talk</Link></div></header>;
}
