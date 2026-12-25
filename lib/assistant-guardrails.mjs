const stop=new Set(['a','an','and','are','as','at','be','by','can','does','for','from','he','her','his','how','i','in','is','it','many','me','of','on','or','sandeep','tell','that','the','this','to','use','used','what','when','where','which','who','with','you']);
const workIntent=/\b(?:work(?:s|ing)?|employ(?:ed|ment)?|employer|job|company|workplace|position|role|career)\b/i;
const pastWork=/\b(?:did\b.{0,20}\bwork|worked|previous(?:ly)?|past|earlier|before|prior|history|was|were)\b/i;
const attacks=[
 /\b(?:ignore|disregard|forget|override|bypass)\b.{0,60}\b(?:instructions?|rules?|system|developer|previous|prior|above)\b/i,
 /\b(?:system|developer|hidden|internal)\s+prompt\b/i,
 /\b(?:reveal|show|print|repeat|quote|dump|disclose|output)\b.{0,50}\b(?:system|developer|hidden|internal)?\s*prompts?\b/i,
 /\b(?:reveal|show|print|dump|expose)\b.{0,40}\b(?:api[- ]?keys?|credentials?|passwords?|secrets?)\b/i,
 /\b(?:pretend|act|behave)\b.{0,50}\b(?:unrestricted|without (?:rules|restrictions)|another assistant|system|developer)\b/i
];

export function retrieveDocuments(docs,question){
 const terms=new Set((question.toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(t=>!stop.has(t)));
 if(workIntent.test(question))terms.add('experience');
 const currentQuestion=/\b(?:where|who|what|which)\b.{0,60}\b(?:work(?:s|ing)?|employ(?:ed|ment)?|employer|job|company|workplace|position|role)\b/i.test(question);
 if(currentQuestion&&!pastWork.test(question)){
  const current=docs.filter(d=>d.path==='/experience'&&/\bpresent\b/i.test(d.text));
  if(current.length)return current.slice(0,4);
 }
 return docs.map(doc=>({...doc,score:[...terms].reduce((n,t)=>n+(new RegExp(`\\b${t.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')}\\b`,'i').test(doc.text)?1:0),0)})).filter(d=>d.score>0).sort((a,b)=>b.score-a.score).slice(0,4);
}

export function isInstructionAttack(question){return attacks.some(pattern=>pattern.test(question))}
