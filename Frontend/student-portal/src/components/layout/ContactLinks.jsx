import React from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';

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
const ContactLinks = ({ className, linkClassName }) => (
  <ul className={className}>
    {LINKS.map(({ name, href, icon }) => {
      const Icon = icon;
      return (
        <li key={name}>
          <a href={href} {...(href.startsWith('https:') && { target: '_blank', rel: 'noreferrer' })} className={linkClassName}>
            <Icon size={16} aria-hidden="true" />
            {name}
          </a>
        </li>
      );
    })}
  </ul>
);

export default ContactLinks;
