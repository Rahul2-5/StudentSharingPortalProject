import React, { useId } from 'react';

const SHEETS = {
  PDF: { label: 'PDF', tone: 'bg-rose-100 text-rose-800', fold: 'bg-rose-300', dark: 'dark:bg-rose-900 dark:text-rose-100', darkFold: 'dark:bg-rose-600' },
  PPT: { label: 'PPT', tone: 'bg-amber-100 text-amber-800', fold: 'bg-amber-300', dark: 'dark:bg-amber-900 dark:text-amber-100', darkFold: 'dark:bg-amber-600' },
  IMAGE: { label: 'IMG', tone: 'bg-sky-100 text-sky-800', fold: 'bg-sky-300', dark: 'dark:bg-sky-900 dark:text-sky-100', darkFold: 'dark:bg-sky-600' },
  OTHER: { label: 'FILE', tone: 'bg-brand-100 text-brand-800', fold: 'bg-brand-300', dark: 'dark:bg-brand-800 dark:text-brand-100', darkFold: 'dark:bg-brand-500' },
};

// What a large sheet has on it: text, a slide, a picture or indented lines. When its card is pointed at,
// the lines are written, the bars grow or the sun rises (`.draw-*` in index.css).
const lines = (rows) => rows.map(([x, width], index) => <rect key={index} x={x} y={index * 8.6} width={width} height="3" rx="1.5" className="draw-line" style={{ '--i': index }} />);
const BOARD = { width: 60, height: 40, rx: 4 };
const DRAWINGS = {
  PDF: () => lines([[0, 60], [0, 55], [0, 60], [0, 36], [0, 60], [0, 50], [0, 24]]),
  PPT: (id) => (
    <>
      <mask id={id}>
        <rect {...BOARD} fill="white" />
        <rect x="10" y="7" width="24" height="3" />
        {[[10, 12], [21, 17], [32, 8], [43, 20]].map(([x, height], index) => <rect key={x} x={x} y={33 - height} width="7" height={height} className="draw-bar" style={{ '--i': index }} />)}
      </mask>
      <rect {...BOARD} mask={`url(#${id})`} />
      <rect y="46" width="60" height="3" rx="1.5" />
      <rect y="54.6" width="38" height="3" rx="1.5" />
    </>
  ),
  IMAGE: (id) => (
    <>
      <mask id={id}>
        <rect {...BOARD} height="46" fill="white" />
        <circle cx="45" cy="13" r="5" className="draw-sun" />
        <path d="M5 40h50L41 24l-8 9-12-16L5 40Z" />
      </mask>
      <rect {...BOARD} height="46" mask={`url(#${id})`} />
    </>
  ),
  OTHER: () => lines([[0, 34], [8, 44], [8, 30], [16, 36], [8, 22], [0, 12], [0, 40]]),
};

/**
 * A small sheet of paper with a folded corner, coloured by file type.
 * size="lg" fills the width it is given.
 * On a large sheet, children take the place of the drawing.
 * alwaysLight keeps it paper-coloured in dark mode, for use on a coloured panel.
 */
const FileSheet = ({ category, alwaysLight = false, size = 'sm', className = '', style, children }) => {
  const { label, tone, fold, dark, darkFold } = SHEETS[category] || SHEETS.OTHER;
  const large = size === 'lg';
  const id = useId();
  return (
    <span
      className={`relative flex shrink-0 font-bold leading-none [clip-path:polygon(0_0,calc(100%-var(--fold))_0,100%_var(--fold),100%_100%,0_100%)] ${
        large ? 'aspect-[3/4] w-full items-start rounded-xl p-3 text-lg [--fold:30px]' : 'h-14 w-11 items-end rounded-md p-1.5 text-[11px] [--fold:12px]'
      } ${tone} ${alwaysLight ? '' : dark} ${className}`}
      style={style}
    >
      <span className={`absolute right-0 top-0 h-[var(--fold)] w-[var(--fold)] ${large ? 'rounded-bl-lg' : 'rounded-bl'} ${fold} ${alwaysLight ? '' : darkFold}`} aria-hidden="true" />
      {label}
      {children}
      {large && !children && (
        <svg viewBox="0 0 60 60" preserveAspectRatio="xMidYMin meet" fill="currentColor" className="absolute inset-x-3 top-[27%] h-[62%] w-[calc(100%-1.5rem)] opacity-20" aria-hidden="true">
          {(DRAWINGS[category] || DRAWINGS.OTHER)(id)}
        </svg>
      )}
    </span>
  );
};

export default FileSheet;
