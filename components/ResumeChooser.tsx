'use client';
import { useSearchParams } from 'next/navigation';
import PageIntro from '@/components/PageIntro';
import { useLane } from '@/lib/lane';

export default function ResumeChooser() {
  const params = useSearchParams();
  const saved = useLane();
  const asked = params.get('lane');
  const lane = asked === 'ai' || asked === 'iot' ? asked : saved;
  const files = [{ key: 'iot', label: 'IoT & embedded systems', href: '/resumes/sandeep-kadam-iot.pdf' }, { key: 'ai', label: 'Applied AI', href: '/resumes/sandeep-kadam-ai.pdf' }];
  const selected = files.find((f) => f.key === lane)!;
  return (
    <>
      <PageIntro name="Resume" title="Two versions, one for each kind of role." />
      <div className="resume-options">
        {files.map((f) => <a key={f.key} className={`resume-option ${f.key === lane ? 'selected' : ''}`} href={f.href} target="_blank"><span>{f.label}</span><span>{f.key === lane ? 'Selected · ' : ''}Open PDF</span></a>)}
      </div>
      <p><a className="button button-primary" href={selected.href} download>Download {selected.label} resume</a></p>
      <p className="page-small">These website copies omit the personal phone number and Gmail address.</p>
    </>
  );
}
