import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import ContactLinks from './ContactLinks';
import ShelfLetters from './ShelfLetters';
import { panelButton } from '../ui/buttons';
import { useAuth } from '../../context/AuthContext';
import { UPLOAD_AS_VISITOR } from '../../utils/nextPage';
import { SITE_NAME } from '../../utils/site';
import { InteractiveGridBackground } from '@/components/lightswind/interactive-grid-background';

const LIBRARY = [
  { label: 'All files', to: '/search' },
  { label: 'PDF files', to: '/search?category=PDF' },
  { label: 'Slides', to: '/search?category=PPT' },
  { label: 'Images', to: '/search?category=IMAGE' },
  { label: 'Text files', to: '/search?category=OTHER' },
];
const ABOUT = [
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Questions', to: '/#questions' },
];
const FOR_VISITORS = [
  { label: 'Log in', to: '/login' },
  { label: 'Create account', to: '/register' },
];
const FOR_STUDENTS = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Profile', to: '/profile' },
];

const footerLink = 'inline-flex min-h-9 items-center gap-2.5 rounded-lg text-base text-brand-100 underline-offset-4 hover:text-white hover:underline';

const Column = ({ id, title, links, children }) => (
  <nav aria-labelledby={id} className="break-inside-avoid pb-8 sm:pb-0">
    <h3 id={id} className="mb-1.5 font-sans text-sm font-semibold text-white">{title}</h3>
    {children || (
      <ul>
        {links.map(({ label, to }) => (
          <li key={to}><Link to={to} replace={false} className={footerLink}>{label}</Link></li>
        ))}
      </ul>
    )}
  </nav>
);

/**
 * The foot of the public pages: where to go next, and the name of the site on the last shelf.
 * `width` is the class that makes its content as wide as the page above it.
 */
const ShelfFooter = ({ width = 'max-w-7xl' }) => {
  const { isAuthenticated } = useAuth();

  // Back up, with the keyboard focus on the first link there.
  const goUp = () => {
    document.querySelector('header a')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  };

  return (
    <footer className="squared relative isolate overflow-clip text-white">
      {/* Only as far as the squares of the paper can be seen. */}
      <InteractiveGridBackground className="-z-10 [mask-image:radial-gradient(ellipse_62%_130%_at_100%_0,#000,transparent)]" />
      <div className="px-5 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <div className={`mx-auto ${width}`}>
          <div className="mb-8 grid gap-x-20 gap-y-12 sm:mb-16 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Put your notes <br />on the shelf</h2>
              <p className="mt-3 text-lg text-brand-100">An admin checks every upload before it joins the library</p>
              <Link {...(isAuthenticated ? { to: '/upload' } : UPLOAD_AS_VISITOR)} className={`${panelButton} mt-7`}>Upload your notes</Link>
            </div>
            <div className="gap-x-8 max-sm:columns-2 sm:grid sm:grid-cols-4 lg:gap-x-12">
              <Column id="footer-library" title="Library" links={LIBRARY} />
              <Column id="footer-about" title="About" links={ABOUT} />
              <Column id="footer-account" title="Account" links={isAuthenticated ? FOR_STUDENTS : FOR_VISITORS} />
              <Column id="footer-contact" title="Contact"><ContactLinks linkClassName={footerLink} /></Column>
            </div>
          </div>
          <ShelfLetters />
        </div>
      </div>
      <div className="letters-foot px-5 sm:px-6 lg:px-8">
        <div className={`mx-auto flex ${width} items-center justify-between gap-4 py-3 text-sm text-brand-200`}>
          <p>© 2026 {SITE_NAME}</p>
          <button type="button" onClick={goUp} className={`${footerLink} !text-sm`}>
            Back to top
            <ArrowUp size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default ShelfFooter;
