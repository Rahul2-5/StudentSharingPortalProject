import React from 'react';
import { Bookmark, Moon, Star, Sun } from 'lucide-react';
import FileSheet from '../FileSheet';
import SemesterFolder from '../auth/SemesterFolder';
import { MarkedSheet } from '../notifications/NoticeText';
import { isMac } from '../../utils/platform';
import { BentoGrid } from '@/components/lightswind/bento-grid';

const Key = ({ children }) => (
  <span className="flex h-16 min-w-16 items-center justify-center rounded-xl border border-b-4 border-slate-300 bg-white px-4 font-display text-xl font-semibold text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">{children}</span>
);

const News = ({ type, category, children, className }) => (
  <span className={`absolute w-[270px] items-center gap-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 pr-5 text-base font-semibold text-slate-900 shadow-xl shadow-brand-950/10 dark:text-white ${className}`}>
    <MarkedSheet item={{ type, materialCategory: category }} />
    {children}
  </span>
);

const FEATURES = [
  {
    id: 'folders',
    title: 'A folder for every semester',
    description: 'Open yours and see only what belongs to it.',
    className: 'min-h-[440px] bg-brand-900 !text-brand-100 [--tile-title:#fff] sm:col-span-2 sm:row-span-2',
    visual: <div className="absolute inset-x-8 bottom-2 mx-auto max-w-[400px] sm:inset-x-14"><SemesterFolder card={null} /></div>,
  },
  {
    id: 'preview',
    title: 'Look before you download',
    description: 'PDFs and images open right in the browser.',
    className: 'sm:col-span-2',
    visual: (
      <div className="absolute inset-x-6 bottom-0 top-6 overflow-hidden rounded-t-2xl border border-b-0 border-[var(--line)] bg-[var(--surface-muted)]">
        <div className="mt-5 flex justify-center gap-4 [&>*]:w-32">
          <FileSheet category="PDF" alwaysLight size="lg" />
          <FileSheet category="IMAGE" alwaysLight size="lg" />
        </div>
      </div>
    ),
  },
  {
    id: 'ratings',
    title: 'Rate what helped',
    description: 'One to five stars, and nobody sees who gave them.',
    visual: (
      <div className="absolute inset-x-6 bottom-3 flex justify-between text-amber-500">
        {[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`w-[17%] max-w-12 ${star < 5 ? 'fill-amber-400' : 'text-slate-300 dark:text-slate-600'}`} size={48} strokeWidth={1.5} />)}
      </div>
    ),
  },
  {
    id: 'saved',
    title: 'Save it for later',
    description: 'Bookmark a file and find it on your dashboard.',
    visual: (
      <div className="absolute inset-x-0 -bottom-10 flex justify-center">
        <span className="relative w-28">
          <FileSheet category="PPT" size="lg" />
          <Bookmark size={46} strokeWidth={1.5} className="absolute -top-[5px] left-[44px] fill-brand-600 text-brand-600 dark:fill-brand-400 dark:text-brand-400" />
        </span>
      </div>
    ),
  },
  {
    id: 'news',
    title: 'Hear back on your uploads',
    description: 'You’re told when one is approved, rejected or rated.',
    className: 'sm:col-span-2',
    visual: (
      <>
        <News type="RATED" category="PPT" className="bottom-8 left-[42%] hidden rotate-3 min-[480px]:flex">Your slides were rated</News>
        <News type="APPROVED" category="PDF" className="bottom-4 left-6 flex -rotate-2">Your notes are approved</News>
      </>
    ),
  },
  {
    id: 'keys',
    title: 'Skip the mouse',
    description: 'One shortcut searches the library and opens any page.',
    visual: <div className="absolute inset-x-6 bottom-3 flex gap-2.5"><Key>{isMac ? '⌘' : 'Ctrl'}</Key><Key>K</Key></div>,
  },
  {
    id: 'theme',
    title: 'Light or dark',
    description: 'Switch whenever you like. It remembers your choice.',
    visual: (
      <div className="absolute inset-x-6 bottom-3 grid h-16 grid-cols-2 overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-600">
        <span className="flex items-center justify-center bg-white text-amber-600"><Sun size={26} /></span>
        <span className="flex items-center justify-center bg-slate-900 text-brand-300"><Moon size={24} /></span>
      </div>
    ),
  },
];

const Features = () => <BentoGrid items={FEATURES} />;

export default Features;
