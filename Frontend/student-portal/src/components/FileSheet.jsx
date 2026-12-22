import React from 'react';

const SHEETS = {
  PDF: { label: 'PDF', tone: 'bg-rose-100 text-rose-800', fold: 'bg-rose-300', dark: 'dark:bg-rose-900 dark:text-rose-100', darkFold: 'dark:bg-rose-600' },
  PPT: { label: 'PPT', tone: 'bg-amber-100 text-amber-800', fold: 'bg-amber-300', dark: 'dark:bg-amber-900 dark:text-amber-100', darkFold: 'dark:bg-amber-600' },
  IMAGE: { label: 'IMG', tone: 'bg-sky-100 text-sky-800', fold: 'bg-sky-300', dark: 'dark:bg-sky-900 dark:text-sky-100', darkFold: 'dark:bg-sky-600' },
  OTHER: { label: 'FILE', tone: 'bg-brand-100 text-brand-800', fold: 'bg-brand-300', dark: 'dark:bg-brand-800 dark:text-brand-100', darkFold: 'dark:bg-brand-500' },
};

/**
 * A small sheet of paper with a folded corner, coloured by file type.
 * size="lg" fills the width it is given.
 * alwaysLight keeps it paper-coloured in dark mode, for use on a coloured panel.
 */
const FileSheet = ({ category, alwaysLight = false, size = 'sm', className = '' }) => {
  const { label, tone, fold, dark, darkFold } = SHEETS[category] || SHEETS.OTHER;
  const large = size === 'lg';
  return (
    <span
      className={`relative flex shrink-0 font-bold leading-none [clip-path:polygon(0_0,calc(100%-var(--fold))_0,100%_var(--fold),100%_100%,0_100%)] ${
        large ? 'aspect-[3/4] w-full items-start rounded-xl p-3 text-lg [--fold:30px]' : 'h-14 w-11 items-end rounded-md p-1.5 text-[11px] [--fold:12px]'
      } ${tone} ${alwaysLight ? '' : dark} ${className}`}
    >
      <span className={`absolute right-0 top-0 h-[var(--fold)] w-[var(--fold)] ${large ? 'rounded-bl-lg' : 'rounded-bl'} ${fold} ${alwaysLight ? '' : darkFold}`} aria-hidden="true" />
      {label}
    </span>
  );
};

export default FileSheet;
