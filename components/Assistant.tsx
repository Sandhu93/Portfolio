'use client';
import { useEffect, useRef, useState } from 'react';

const prompts=['What IoT systems has Sandeep shipped?','What is in development?','Tell me about his AI assistants','What evidence supports his NL-to-SQL work?'];

export default function Assistant(){
 const [open,setOpen]=useState(false),[question,setQuestion]=useState(''),[answer,setAnswer]=useState(''),[sources,setSources]=useState<string[]>([]),[busy,setBusy]=useState(false);
 const panel=useRef<HTMLElement>(null),input=useRef<HTMLInputElement>(null),launcher=useRef<HTMLButtonElement>(null),wasOpen=useRef(false);
 useEffect(()=>{
  if(!open){if(wasOpen.current)launcher.current?.focus();wasOpen.current=false;return}
  wasOpen.current=true;input.current?.focus();
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);if(e.key==='Tab'&&panel.current){const nodes=[...panel.current.querySelectorAll<HTMLElement>('button,input,a[href]')].filter(x=>!x.hasAttribute('disabled'));if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
  document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key);
 },[open]);
 async function ask(value=question){
  if(!value.trim()||busy)return;
  setQuestion(value);setAnswer('');setSources([]);setBusy(true);
  try{
   const response=await fetch('/api/assistant',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({question:value}),signal:AbortSignal.timeout(20000)});
   if(!response.ok){const body=await response.json().catch(()=>({}));throw new Error(body.error||'The assistant is temporarily unavailable. Please try again.')}
   setSources(JSON.parse(response.headers.get('x-assistant-sources')||'[]'));
   const reader=response.body?.getReader();
   if(reader){const decoder=new TextDecoder();while(true){const {done,value}=await reader.read();if(done)break;setAnswer(x=>x+decoder.decode(value,{stream:true}))}setAnswer(x=>x+decoder.decode())}
   setAnswer(current=>current||'I could not generate an answer just now. Please try again.');
  }catch(e){setAnswer(e instanceof TypeError||e instanceof DOMException?'The assistant is temporarily unavailable. Please try again.':e instanceof Error?e.message:'The assistant is temporarily unavailable. Please try again.')}
  finally{setBusy(false)}
 }
 return <><button ref={launcher} className="assistant-launch" onClick={()=>setOpen(true)} aria-haspopup="dialog" aria-expanded={open} aria-controls="site-assistant">Ask about Sandeep <span>+</span></button>{open&&<div className="assistant-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}><section id="site-assistant" className="assistant-panel" role="dialog" aria-modal="true" aria-labelledby="assistant-title" ref={panel}><div className="panel-heading"><div><p className="eyebrow">Site guide</p><h2 id="assistant-title">Ask about Sandeep</h2></div><button className="icon-button" onClick={()=>setOpen(false)} aria-label="Close assistant">×</button></div><p className="assistant-note">Answers come only from this site’s content.</p>{!answer&&!busy&&<div className="suggestions">{prompts.map(p=><button key={p} onClick={()=>ask(p)}>{p}</button>)}</div>}<div className="assistant-answer" aria-live="polite">{answer}{busy&&!answer&&<span className="typing">Thinking…</span>}</div>{sources.length>0&&<div className="source-chips">{sources.map(s=><a key={s} href={s}>Source: {s.replaceAll('/','').replaceAll('-',' ')||'Home'}</a>)}</div>}<form onSubmit={e=>{e.preventDefault();ask()}} className="assistant-form"><input ref={input} value={question} maxLength={500} onChange={e=>setQuestion(e.target.value)} placeholder="Ask a question" aria-label="Ask a question"/><button className="button button-primary" disabled={busy}>Ask</button></form><p className="fine-print">Questions are processed to generate an answer and are not stored by this site.</p></section></div>}</>;
}
