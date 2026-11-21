import type {Metadata} from 'next';
import Link from 'next/link';
export const metadata:Metadata={title:'Page not found',alternates:{canonical:null},robots:{index:false,follow:false}};
export default function NotFound(){return <section className="container page narrow"><p className="eyebrow">404</p><h1 style={{font:'600 clamp(44px,7vw,76px)/1 var(--display)',letterSpacing:'-.055em',margin:'0 0 20px'}}>Page not found.</h1><p className="page-lead">That address does not lead anywhere on this site. It may have moved, or the link may be mistyped.</p><div className="hero-buttons"><Link className="button button-dark" href="/">Back to home</Link><Link className="button button-outline" href="/work">See the work</Link></div></section>}
