import type { Metadata, Viewport } from 'next';
import './globals.css';
import ThemeProvider from '@/components/ThemeProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Assistant from '@/components/Assistant';
import TextReveal from '@/components/TextReveal';
import QuickNav from '@/components/QuickNav';
import JsonLd from '@/components/JsonLd';
import {SITE_URL} from '@/lib/site-url';
import {siteGraph} from '@/lib/schema';

const baseUrl=SITE_URL;
export const metadata:Metadata={metadataBase:new URL(baseUrl),alternates:{canonical:'/'},title:{default:'IoT, Embedded Systems & AI Consultant | Sandeep Kadam',template:'%s | Sandeep Kadam'},description:'IoT, embedded systems, firmware, applied AI and full-stack product engineering consulting by Sandeep Kadam. Based in Kerala; available in Kochi and Bengaluru.',openGraph:{type:'website',title:'IoT, Embedded Systems & AI Consultant | Sandeep Kadam',description:'Consulting across connected products, embedded firmware, applied AI and full-stack software.',images:[{url:'/opengraph-image',width:1200,height:630,alt:'Sandeep Kadam — IoT, Embedded Systems & Applied AI Consulting'}]},twitter:{card:'summary_large_image',title:'IoT, Embedded Systems & AI Consultant | Sandeep Kadam',images:['/opengraph-image']},robots:{index:process.env.NEXT_PUBLIC_ALLOW_INDEXING==='true',follow:process.env.NEXT_PUBLIC_ALLOW_INDEXING==='true'}};
/* Runs before first paint so a saved theme, motion choice or focus does not flash the default. */
const PREPAINT = `(function(){var r=document.documentElement,g=function(k){try{return localStorage.getItem(k)}catch(e){return null}};
var t=g('portfolio-theme');if(t==='system')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';r.dataset.theme=t==='dark'?'dark':'light';
var m=g('portfolio-reduced-motion');r.dataset.reducedMotion=m!==null?m:String(matchMedia('(prefers-reduced-motion: reduce)').matches);
var q=new URLSearchParams(location.search).get('lane'),l=q==='ai'||q==='iot'?q:g('portfolio-lane');r.dataset.lane=l==='ai'?'ai':'iot'})()`;
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#F7F4EE'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:PREPAINT}}/><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=IBM+Plex+Mono:wght@400;500&family=Caveat:wght@500;600;700&display=swap" rel="stylesheet"/><link rel="preload" as="image" href="/media/sandeep-kadam-720.webp" imageSrcSet="/media/sandeep-kadam-720.webp 720w, /media/sandeep-kadam.webp 1312w" imageSizes="(max-width:650px) 86vw, 470px" fetchPriority="high"/></head><body><a className="skip-link" href="#main">Skip to content</a><ThemeProvider><Header/><main id="main">{children}</main><Footer/>{process.env.NEXT_PUBLIC_ASSISTANT==='on'&&<Assistant/>}<QuickNav/><TextReveal/></ThemeProvider><JsonLd data={siteGraph()}/></body></html>}
