import type { Metadata, Viewport } from 'next';
import './globals.css';
import ThemeProvider from '@/components/ThemeProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Assistant from '@/components/Assistant';
import TextReveal from '@/components/TextReveal';
import JsonLd from '@/components/JsonLd';
import {SITE_URL} from '@/lib/site-url';
import {siteGraph} from '@/lib/schema';

const baseUrl=SITE_URL;
export const metadata:Metadata={metadataBase:new URL(baseUrl),alternates:{canonical:'/'},title:{default:'IoT, Embedded Systems & AI Consultant | Sandeep Kadam',template:'%s | Sandeep Kadam'},description:'IoT, embedded systems, firmware, applied AI and full-stack product engineering consulting by Sandeep Kadam. Based in Kerala; available in Kochi and Bengaluru.',openGraph:{type:'website',title:'IoT, Embedded Systems & AI Consultant | Sandeep Kadam',description:'Consulting across connected products, embedded firmware, applied AI and full-stack software.',images:[{url:'/opengraph-image',width:1200,height:630,alt:'Sandeep Kadam — IoT, Embedded Systems & Applied AI Consulting'}]},twitter:{card:'summary_large_image',title:'IoT, Embedded Systems & AI Consultant | Sandeep Kadam',images:['/opengraph-image']},robots:{index:process.env.NEXT_PUBLIC_ALLOW_INDEXING==='true',follow:process.env.NEXT_PUBLIC_ALLOW_INDEXING==='true'}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:[{media:'(prefers-color-scheme: light)',color:'#F7F4EE'},{media:'(prefers-color-scheme: dark)',color:'#18211e'}]};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet"/><link rel="preload" as="image" href="/media/sandeep-kadam-720.webp" imageSrcSet="/media/sandeep-kadam-720.webp 720w, /media/sandeep-kadam.webp 1312w" imageSizes="(max-width:650px) 86vw, 470px" fetchPriority="high"/></head><body><a className="skip-link" href="#main">Skip to content</a><ThemeProvider><Header/><main id="main">{children}</main><Footer/>{process.env.NEXT_PUBLIC_ASSISTANT==='on'&&<Assistant/>}<TextReveal/></ThemeProvider><JsonLd data={siteGraph()}/></body></html>}
