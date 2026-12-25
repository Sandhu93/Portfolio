import type { Metadata } from 'next';
import { Suspense } from 'react';
import ResumeChooser from '@/components/ResumeChooser';
import NotebookPage from '@/components/notebook/NotebookPage';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata('Resume', 'Download Sandeep Kadam’s IoT and applied AI resumes.', '/resume');

export default function Resume() {
  return <NotebookPage><Suspense fallback={<p>Loading resume options…</p>}><ResumeChooser /></Suspense></NotebookPage>;
}
