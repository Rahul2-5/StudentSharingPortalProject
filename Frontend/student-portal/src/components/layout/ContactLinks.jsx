import React from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';
import { button } from '../ui/buttons';

/** The X logo. lucide has none, so this is drawn like its icons. */
const XLogo = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" className="lucide" aria-hidden="true">
    <path d="M4 4l11.7 16H20L8.3 4zM4 20l6.8-6.8M13.2 10.8L20 4" />
  </svg>
);

const LINKS = [
  { name: 'GitHub', href: 'https://github.com/Rahul2-5', icon: Github },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/rahul-temkar/', icon: Linkedin },
  { name: 'X', href: 'https://x.com/RahulT_25', icon: XLogo },
  { name: 'Email', href: 'mailto:rahultemkar61@gmail.com', icon: Mail },
];

/** How to reach the person behind the site. Web pages open in a new tab, so nobody loses their place. */
const ContactLinks = () => (
  <nav aria-labelledby="contact-heading" className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
    <h2 id="contact-heading" className="font-sans text-sm text-slate-600 dark:text-slate-400">Contact</h2>
    <ul className="-mx-3 flex flex-wrap sm:mx-0 sm:-mr-3">
      {LINKS.map(({ name, href, icon }) => {
        const Icon = icon;
        const page = href.startsWith('https:');
        return (
          <li key={name}>
            <a
              href={href}
              {...(page && { target: '_blank', rel: 'noreferrer' })}
              className={`${button} h-10 px-3 text-slate-800 hover:bg-[var(--surface-muted)] dark:text-slate-200`}
            >
              <Icon size={16} aria-hidden="true" />
              {name}
            </a>
          </li>
        );
      })}
    </ul>
  </nav>
);

export default ContactLinks;
