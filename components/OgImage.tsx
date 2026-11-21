import {ImageResponse} from 'next/og';
export const size={width:1200,height:630};
export const contentType='image/png';
export function createOgImage(title:string){return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',justifyContent:'space-between',padding:72,background:'#F7F4EE',color:'#222C28',fontFamily:'sans-serif'}}><div style={{fontSize:26,color:'#235A4E'}}>SANDEEP KADAM · PORTFOLIO</div><div style={{display:'flex',flexDirection:'column',gap:22}}><div style={{fontSize:70,fontWeight:700,lineHeight:1.1}}>{title}</div><div style={{fontSize:30,color:'#5A655F'}}>IoT · Embedded systems · Applied AI</div></div><div style={{height:8,width:'100%',background:'#235A4E',borderRadius:8}}/></div>,size)}
