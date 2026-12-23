import React from 'react';
import { LETTERS, MARK } from './logoPaths';

const NAME = LETTERS.map(({ path }) => path).join('');

/** The symbol alone, for where the name doesn't fit. */
export const LogoMark = ({ className = 'h-8' }) => (
  <svg viewBox="89 117 411 452" fill="var(--logo)" className={`w-auto shrink-0 ${className}`} aria-hidden="true">
    <path d={MARK} />
  </svg>
);

/**
 * The logo: the symbol and the name. The symbol takes the colour `--logo`, the name the colour of the
 * text around it. Screen readers skip it, so the link or text beside it says "SemShelf".
 */
const Logo = ({ className = 'h-8', nameClassName }) => (
  <svg viewBox="89 117 1821 452" className={`w-auto shrink-0 ${className}`} aria-hidden="true">
    <path d={MARK} fill="var(--logo)" />
    <path d={NAME} fill="currentColor" fillRule="evenodd" className={nameClassName} />
  </svg>
);

export default Logo;
