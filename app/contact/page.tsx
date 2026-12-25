import PageIntro from '@/components/PageIntro';
import NotebookPage from '@/components/notebook/NotebookPage';
import ContactForm from '@/components/ContactForm';
import { site } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Contact', 'Contact Sandeep Kadam about a consulting engagement or engineering role.', '/contact');

export default function Contact() {
  return (
    <NotebookPage className="contact-page">
      <PageIntro name="Contact" title="Tell me what you need." lead="A few lines about your product or engineering problem are enough. I’ll reply by email." />
      <div className="contact-layout">
        <div className="sheet"><span className="tape tape-1" aria-hidden="true" /><span className="tape tape-2" aria-hidden="true" /><ContactForm /></div>
        <aside>
          <p className="hand">or write directly</p>
          <a className="email-large" href="mailto:sandeep@techembers.com">sandeep@techembers.com</a>
          <p>{site.location}.</p>
        </aside>
      </div>
    </NotebookPage>
  );
}
