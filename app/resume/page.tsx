import type {Metadata} from 'next';import {Suspense} from 'react';import ResumeChooser from '@/components/ResumeChooser';import {pageMetadata} from '@/lib/metadata';
export const metadata:Metadata=pageMetadata('Resume','Download Sandeep Kadam’s IoT and applied AI resumes.','/resume');
export default function Resume(){return <Suspense fallback={<div className="container page">Loading resume options…</div>}><ResumeChooser/></Suspense>}
