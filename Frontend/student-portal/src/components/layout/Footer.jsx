import React from 'react';
import { SITE_NAME } from '../../utils/site';
import Logo from '../Logo';
import ContactLinks from './ContactLinks';

const Footer = () => (
  <footer className="border-t border-slate-200/80 bg-[var(--surface)]/80 dark:border-slate-800/80">
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <Logo className="h-7 self-start text-slate-900 dark:text-white sm:self-auto" />
        <ContactLinks />
      </div>
      <div className="mt-4 flex flex-col gap-1 text-sm text-slate-600 dark:text-slate-400 sm:flex-row sm:justify-between">
        <p>© 2026 {SITE_NAME}</p>
        <p>An admin checks every upload before it joins the library</p>
      </div>
    </div>
  </footer>
);

export default Footer;
