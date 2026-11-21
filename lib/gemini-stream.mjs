export function geminiTextFromEvent(data){
 if(data==='[DONE]')return '';
 try{
  const event=JSON.parse(data);
  return event.event_type==='step.delta'&&event.delta?.type==='text'&&typeof event.delta.text==='string'?event.delta.text:'';
 }catch{return ''}
}
