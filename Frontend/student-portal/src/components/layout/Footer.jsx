import React from 'react';
import { SITE_NAME } from '../../utils/site';
import Logo from '../Logo';
import { button } from '../ui/buttons';
import ContactLinks from './ContactLinks';

/** The foot of the pages with the sidebar. The public pages have ShelfFooter. */
const Footer = () => (
  <footer className="mt-6 border-t border-[var(--line)] px-4 sm:px-6 lg:px-8">
    <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-1 py-4">
      <Logo className="h-6 text-slate-900 dark:text-white" />
      <p className="mr-auto text-sm text-slate-600 dark:text-slate-400">© 2026 {SITE_NAME}. An admin checks every upload before it joins the library.</p>
      <nav aria-label="Contact" className="-mx-3">
        <ContactLinks className="flex flex-wrap" linkClassName={`${button} h-10 px-3 text-slate-700 hover:bg-[var(--surface-muted)] hover:text-slate-900 dark:text-slate-300 dark:hover:text-white`} />
      </nav>
    </div>
  </footer>
);

export default Footer;
