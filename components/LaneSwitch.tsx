'use client';
import { useEffect, useState } from 'react';
export type Lane='iot'|'ai';
export default function LaneSwitch({onChange}:{onChange:(lane:Lane)=>void}){
 const [lane,setLane]=useState<Lane>('iot');
 useEffect(()=>{const fromUrl=new URLSearchParams(location.search).get('lane');const saved=localStorage.getItem('portfolio-lane');const next=(fromUrl==='ai'||fromUrl==='iot'?fromUrl:saved==='ai'?'ai':'iot') as Lane;setLane(next);onChange(next);},[onChange]);
 const choose=(value:Lane)=>{setLane(value);localStorage.setItem('portfolio-lane',value);const url=new URL(location.href);url.searchParams.set('lane',value);history.replaceState({},'',url);onChange(value);};
 return <div className="lane-switch" role="group" aria-label="Choose portfolio focus"><button aria-pressed={lane==='iot'} onClick={()=>choose('iot')}>IoT & embedded</button><button aria-pressed={lane==='ai'} onClick={()=>choose('ai')}>Applied AI</button></div>;
}
