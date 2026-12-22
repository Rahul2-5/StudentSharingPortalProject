import React from 'react';

const SHEETS = {
  PDF: { label: 'PDF', tone: 'bg-rose-100 text-rose-800', fold: 'bg-rose-300', dark: 'dark:bg-rose-900 dark:text-rose-100', darkFold: 'dark:bg-rose-600' },
  PPT: { label: 'PPT', tone: 'bg-amber-100 text-amber-800', fold: 'bg-amber-300', dark: 'dark:bg-amber-900 dark:text-amber-100', darkFold: 'dark:bg-amber-600' },
  IMAGE: { label: 'IMG', tone: 'bg-sky-100 text-sky-800', fold: 'bg-sky-300', dark: 'dark:bg-sky-900 dark:text-sky-100', darkFold: 'dark:bg-sky-600' },
  OTHER: { label: 'FILE', tone: 'bg-brand-100 text-brand-800', fold: 'bg-brand-300', dark: 'dark:bg-brand-800 dark:text-brand-100', darkFold: 'dark:bg-brand-500' },
};

// What a large sheet has on it: text, a slide, a picture or indented lines.
const LINES = [60, 55, 60, 36, 60, 50, 24];
const DRAWINGS = {
  PDF: LINES.map((width, index) => <rect key={index} y={index * 8.6} width={width} height="3" rx="1.5" />),
  PPT: (
    <>
      <path d="M4 0h52a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Zm6 7v3h24V7H10Zm0 26h7V21h-7v12Zm11 0h7V16h-7v17Zm11 0h7v-8h-7v8Zm11 0h7V13h-7v20Z" fillRule="evenodd" />
      <rect y="46" width="60" height="3" rx="1.5" />
      <rect y="54.6" width="38" height="3" rx="1.5" />
    </>
  ),
  IMAGE: <path d="M4 0h52a4 4 0 0 1 4 4v38a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Zm41 8a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM5 40h50L41 24l-8 9-12-16L5 40Z" fillRule="evenodd" />,
  OTHER: [[0, 34], [8, 44], [8, 30], [16, 36], [8, 22], [0, 12], [0, 40]].map(([x, width], index) => <rect key={index} x={x} y={index * 8.6} width={width} height="3" rx="1.5" />),
};

/**
 * A small sheet of paper with a folded corner, coloured by file type.
 * size="lg" fills the width it is given.
 * On a large sheet, children take the place of the drawing.
 * alwaysLight keeps it paper-coloured in dark mode, for use on a coloured panel.
 */
const FileSheet = ({ category, alwaysLight = false, size = 'sm', className = '', children }) => {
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
      {children}
      {large && !children && (
        <svg viewBox="0 0 60 60" preserveAspectRatio="xMidYMin meet" fill="currentColor" className="absolute inset-x-3 top-[27%] h-[62%] w-[calc(100%-1.5rem)] opacity-20" aria-hidden="true">
          {DRAWINGS[category] || DRAWINGS.OTHER}
        </svg>
      )}
    </span>
  );
};

export default FileSheet;
