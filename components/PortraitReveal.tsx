'use client';
import { useEffect, useRef } from 'react';
import { usePreferences } from './ThemeProvider';
// Survives client-side navigation and resets on a reload.
let swept=false;
export default function PortraitReveal(){
 const ref=useRef<HTMLDivElement>(null); const frame=useRef(0);const {reduced}=usePreferences();
 // Touch screens have no hover, so the colour sweeps across once, after the colour image is ready.
 useEffect(()=>{const el=ref.current;const img=el?.querySelector<HTMLImageElement>('.portrait-color');if(!el||!img||!matchMedia('(hover: none), (pointer: coarse)').matches)return;if(swept){el.classList.add('swept');return}let live=true;const start=()=>{if(live){swept=true;el.classList.add('sweep')}};img.decode().then(start,start);return()=>{live=false}},[]);
 useEffect(()=>{const el=ref.current;if(!el)return;const move=(e:PointerEvent)=>{if(e.pointerType!=='mouse'||reduced||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const rect=el.getBoundingClientRect();cancelAnimationFrame(frame.current);frame.current=requestAnimationFrame(()=>{el.style.setProperty('--mx',`${e.clientX-rect.left}px`);el.style.setProperty('--my',`${e.clientY-rect.top}px`);el.classList.add('revealing')})};const leave=()=>el.classList.remove('revealing');el.addEventListener('pointermove',move,{passive:true});el.addEventListener('pointerleave',leave,{passive:true});return()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);cancelAnimationFrame(frame.current)}},[reduced]);
 return <div ref={ref} className="portrait" aria-label="Portrait of Sandeep Brahmadev Kadam"><img className="portrait-gray" src="/media/sandeep-kadam.webp" srcSet="/media/sandeep-kadam-720.webp 720w, /media/sandeep-kadam.webp 1312w" sizes="(max-width:650px) 86vw, 470px" width="1312" height="1199" alt="Sandeep Brahmadev Kadam" fetchPriority="high" decoding="async"/><img className="portrait-color" src="/media/sandeep-kadam-720.webp" srcSet="/media/sandeep-kadam-720.webp 720w, /media/sandeep-kadam.webp 1312w" sizes="(max-width:650px) 86vw, 470px" width="1312" height="1199" alt="" aria-hidden="true" decoding="async"/></div>;
}
