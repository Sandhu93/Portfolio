'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';
const Context = createContext<{theme:Theme; setTheme:(t:Theme)=>void; reduced:boolean; setReduced:(v:boolean)=>void}|null>(null);
export function usePreferences(){ const value=useContext(Context); if(!value) throw new Error('ThemeProvider missing'); return value; }
export default function ThemeProvider({children}:{children:ReactNode}){
  // null until the saved choice is read, so the defaults never overwrite what the pre-paint script set
  const [theme,setTheme]=useState<Theme|null>(null); const [reduced,setReduced]=useState<boolean|null>(null);
  useEffect(()=>{ const stored=localStorage.getItem('portfolio-theme') as Theme|null; setTheme(stored??'light');const saved=localStorage.getItem('portfolio-reduced-motion');if(saved!==null)setReduced(saved==='true');else{const media=window.matchMedia('(prefers-reduced-motion: reduce)');setReduced(media.matches);const update=(e:MediaQueryListEvent)=>{if(localStorage.getItem('portfolio-reduced-motion')===null)setReduced(e.matches)};media.addEventListener('change',update);return()=>media.removeEventListener('change',update)} },[]);
  useEffect(()=>{ if(theme===null) return; const root=document.documentElement; const system=window.matchMedia('(prefers-color-scheme: dark)'); const apply=()=>root.dataset.theme=theme==='system'?(system.matches?'dark':'light'):theme; apply(); system.addEventListener('change',apply); return()=>system.removeEventListener('change',apply); },[theme]);
  useEffect(()=>{ if(reduced!==null) document.documentElement.dataset.reducedMotion=reduced?'true':'false'; },[reduced]);
  return <Context.Provider value={{theme:theme??'light',setTheme:t=>{localStorage.setItem('portfolio-theme',t);setTheme(t)},reduced:reduced??false,setReduced:v=>{localStorage.setItem('portfolio-reduced-motion',String(v));setReduced(v)}}}>{children}</Context.Provider>;
}
