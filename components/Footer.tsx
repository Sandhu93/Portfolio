'use client';
import Link from 'next/link';
import { usePreferences } from './ThemeProvider';
export default function Footer(){ const {reduced,setReduced}=usePreferences(); return <footer className="footer"><Link className="brand" href="/">SK<span>.</span></Link><span>IoT, embedded systems & applied AI consulting</span><div className="footer-controls"><label><input type="checkbox" checked={reduced} onChange={e=>setReduced(e.target.checked)}/> Reduce motion</label><a href="mailto:sandeep@techembers.com">Email Sandeep</a></div></footer>; }
