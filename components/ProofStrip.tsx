'use client';
import { useEffect, useRef, useState } from 'react';
import { usePreferences } from './ThemeProvider';
const facts=[{display:'850+',label:'panels supplied'},{display:'99%',label:'uptime'},{display:'0.5 s',label:'alert latency or less'},{display:'550+',label:'firmware unit tests'}];
const DIGITS=[0,1,2,3,4,5,6,7,8,9];
/* Odometer: every digit is a column of 0-9 that rolls to its value; other characters stay put. */
function Odometer({text,go,base}:{text:string;go:boolean;base:number}){
 return <span className="od" aria-hidden="true">{Array.from(text).map((ch,i)=>/\d/.test(ch)
  ?<span className="od-col" key={i}><span className="od-roll" style={{transform:go?`translateY(${-Number(ch)}em)`:'translateY(0)',transitionDelay:`${base+i*90}ms`}}>{DIGITS.map(d=><span key={d}>{d}</span>)}</span></span>
  :<span className="od-ch" key={i}>{ch===' '?' ':ch}</span>)}</span>;
}
export default function ProofStrip(){
 const ref=useRef<HTMLElement>(null);const started=useRef(false);const [phase,setPhase]=useState(0);const {reduced}=usePreferences();
 useEffect(()=>{if(reduced||!ref.current)return;const el=ref.current;const io=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting||started.current)return;started.current=true;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;setPhase(1);requestAnimationFrame(()=>requestAnimationFrame(()=>setPhase(2)));io.disconnect()},{threshold:.3});io.observe(el);return()=>io.disconnect()},[reduced]);
 return <section ref={ref} className="proof-strip" aria-label="Results from one IoT platform"><div className="proof-intro">One IoT platform<br/>in production.</div>{facts.map((f,i)=><div className="proof-item" key={f.label}><strong aria-label={f.display}>{phase===0||reduced?f.display:<Odometer text={f.display} go={phase===2} base={i*140}/>}</strong><span>{f.label}</span></div>)}</section>;
}
