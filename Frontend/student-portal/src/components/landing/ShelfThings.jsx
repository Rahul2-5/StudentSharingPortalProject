import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import FileSheet from '../FileSheet';
import MaterialLink from '../MaterialLink';
import { MarkedSheet } from '../notifications/NoticeText';
import { useTheme } from '../../context/ThemeContext';
import { EASE, ENTER } from '../../utils/motion';
import { isMac } from '../../utils/platform';
import { useSheetStyle } from '../../utils/transitions';
import { spreadTheme } from '@/components/lightswind/toggle-theme';

// The things on the shelves under "What else it does". Each one works. They are sized in em, so the
// shelf decides how big they are (`.thing` in index.css).

const Moving = motion.span;
const MovingGroup = motion.g;

/** A window with a file from the library in it. Pointing at it scrolls the page, a click opens it. */
export const PreviewWindow = ({ material }) => {
  const sheetStyle = useSheetStyle(material?.id, 'window');
  const Frame = material ? MaterialLink : 'span';
  return (
    <Frame {...(material && { id: material.id, place: 'window' })} className="group thing-window">
      <span className="thing-window-bar" aria-hidden="true">
        <i /><i /><i />
      </span>
      <span className="thing-window-page">
        <FileSheet category={material?.category || 'PDF'} alwaysLight size="lg" className="!text-[1.1em]" style={sheetStyle}>
          <span className="absolute inset-x-3 top-[2.5em] flex flex-col gap-[0.7em]">
            {material && (
              <span className="text-[max(0.8em,11px)] font-semibold leading-snug">
                <span className="sr-only">: open </span>
                <span className="line-clamp-2 [overflow-wrap:anywhere]">{material.title}</span>
              </span>
            )}
            <svg viewBox="0 0 60 80" fill="currentColor" className="w-full opacity-20" aria-hidden="true">
              {[60, 55, 60, 36, 60, 50, 60, 58, 24].map((width, index) => <rect key={index} y={index * 8} width={width} height="3" rx="1.5" />)}
            </svg>
          </span>
        </FileSheet>
      </span>
    </Frame>
  );
};

const STAR = 'M32.2 1.8L39.9 16.4L56.1 19.2A2.5 2.5 0 0 1 57.5 23.4L46.0 35.2L48.3 51.5A2.5 2.5 0 0 1 44.8 54.1L30.0 46.8L15.2 54.1A2.5 2.5 0 0 1 11.7 51.5L14.0 35.2L2.5 23.4A2.5 2.5 0 0 1 3.9 19.2L20.1 16.4L27.8 1.8A2.5 2.5 0 0 1 32.2 1.8Z';

/** Five stars to give, each bigger than the one before. Nothing is saved here. */
export const StarRow = () => {
  const [score, setScore] = useState(3);
  const [pointed, setPointed] = useState(0);
  const id = useId();
  const lit = pointed || score;
  return (
    <fieldset className="flex items-end" onPointerLeave={() => setPointed(0)}>
      <legend className="sr-only">Try giving some stars</legend>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <linearGradient id={`${id}-light`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.6" stopColor="#0f0e23" stopOpacity="0" />
          <stop offset="1" stopColor="#0f0e23" stopOpacity="0.18" />
        </linearGradient>
      </svg>
      {[1, 2, 3, 4, 5].map((star) => (
        <label key={star} style={{ '--star': star }} className="thing-star" data-lit={star <= lit || undefined} onPointerEnter={(event) => event.pointerType !== 'touch' && setPointed(star)}>
          <input type="radio" name={id} value={star} checked={score === star} onChange={() => setScore(star)} className="peer sr-only" />
          <span className="sr-only">{star === 1 ? '1 star' : `${star} stars`}</span>
          {/* The ones that were just given hop, one after another. */}
          <Moving
            key={star <= score ? score : 'none'}
            animate={star <= score ? { y: [0, '-0.7em', 0] } : undefined}
            transition={{ duration: 0.36, ease: 'easeInOut', delay: star * 0.045 }}
            className="thing-star-shape peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--focus)]"
          >
            <svg viewBox="0 0 63 54.4" className="block w-full" aria-hidden="true">
              <path d={STAR} transform="translate(3 0)" className="thing-star-side" />
              <path d={STAR} className="thing-star-face" />
              <path d={STAR} fill={`url(#${id}-light)`} />
            </svg>
          </Moving>
        </label>
      ))}
    </fieldset>
  );
};

/** A sheet with a ribbon to pull over it. */
export const RibbonSheet = () => {
  const [saved, setSaved] = useState(false);
  return (
    <button type="button" aria-pressed={saved} onClick={() => setSaved(!saved)} className="thing-sheet">
      <FileSheet category="PPT" alwaysLight size="lg" className="!text-[1.15em]" />
      <span className="sr-only">: try a bookmark</span>
      <span className="thing-ribbon"><span /></span>
    </button>
  );
};

const NEWS = [
  { type: 'APPROVED', materialCategory: 'PDF', text: 'Your notes are approved' },
  { type: 'RATED', materialCategory: 'PPT', text: 'Your slides were rated' },
  { type: 'REJECTED', materialCategory: 'IMAGE', text: 'Your photo was rejected' },
];

/** A desk bell. Every ring brings the next notice. */
export const DeskBell = () => {
  const [rings, setRings] = useState(0);
  const notice = NEWS[rings % NEWS.length];
  const metal = useId();
  return (
    <span className="relative block h-full w-full">
      <span className="absolute inset-x-1 bottom-[6.6em] block" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <Moving
            key={rings}
            initial={{ y: '2.5em', scale: 0.9, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: '-1em', opacity: 0, transition: { duration: 0.16, ease: EASE } }}
            transition={ENTER}
            className="thing-slip"
          >
            <MarkedSheet item={notice} />
            {notice.text}
          </Moving>
        </AnimatePresence>
      </span>
      <button type="button" aria-label="Ring for the next notice" onClick={() => setRings(rings + 1)} className="thing-bell">
        <svg viewBox="0 0 140 92" className="block w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={metal} x1="0" x2="1" y2="0.35">
              <stop offset="0" stopColor="#a5b4fc" />
              <stop offset="0.45" stopColor="#6366f1" />
              <stop offset="1" stopColor="#4338ca" />
            </linearGradient>
          </defs>
          <MovingGroup key={rings} animate={rings ? { rotate: [0, -4, 3, -2, 1, 0] } : undefined} transition={{ duration: 0.5 }} style={{ transformBox: 'view-box', originX: '50%', originY: '90%' }}>
            <g className="thing-plunger">
              <rect x="65" y="14" width="10" height="20" fill="#312e81" />
              <rect x="57" y="6" width="26" height="10" rx="5" fill="#c7d2fe" />
            </g>
            <path d="M20 76a50 50 0 0 1 100 0Z" fill={`url(#${metal})`} />
            <path d="M33 66a38 38 0 0 1 25-28" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" />
          </MovingGroup>
          <rect x="8" y="76" width="124" height="16" rx="6" className="fill-brand-900 dark:fill-brand-800" />
          <rect x="14" y="76" width="112" height="3" rx="1.5" fill="#a5b4fc" opacity="0.7" />
        </svg>
      </button>
    </span>
  );
};

/** The key on a phone's keyboard that starts a search. It opens the search menu. */
export const SearchKey = ({ onOpen }) => (
  <button type="button" aria-label="Open the search menu" onClick={onOpen} className="thing-keys">
    <span className="thing-key thing-key-main !w-[10em]"><span><Search className="mx-auto h-full w-[1.7em]" aria-hidden="true" /></span></span>
  </button>
);

/** The two keys that open the search menu. They go down with the real ones. */
export const Keys = ({ onOpen }) => {
  const [held, setHeld] = useState({});
  useEffect(() => {
    const release = () => setHeld({});
    const follow = (event) => {
      const down = event.type === 'keydown';
      if (event.key === (isMac ? 'Meta' : 'Control')) {
        // Both come up with it, because a Mac doesn't say when K does while ⌘ is held.
        if (down) setHeld((now) => ({ ...now, mod: true }));
        else release();
      } else if (event.key?.toLowerCase() === 'k') {
        setHeld((now) => ({ ...now, k: down }));
      }
    };
    window.addEventListener('keydown', follow);
    window.addEventListener('keyup', follow);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', follow);
      window.removeEventListener('keyup', follow);
      window.removeEventListener('blur', release);
    };
  }, []);

  return (
    <button type="button" onClick={onOpen} className="thing-keys">
      <span className="thing-key" data-down={held.mod || undefined}><span>{isMac ? '⌘' : 'Ctrl'}</span></span>{' '}
      <span className="thing-key thing-key-main" data-down={held.k || undefined}><span>K</span></span>
      <span className="sr-only">: open the search menu</span>
    </button>
  );
};

/** A desk lamp that switches the theme. The new one spreads from its bulb. */
export const Lamp = () => {
  const { theme, toggleTheme } = useTheme();
  const bulb = useRef(null);
  const beam = useId();
  const on = theme !== 'dark';
  return (
    <button type="button" role="switch" aria-checked={on} aria-label="Lamp, light theme" onClick={() => spreadTheme(bulb.current, toggleTheme)} className="thing-lamp">
      <svg viewBox="0 0 176 208" className="block h-full w-auto overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={beam} gradientUnits="userSpaceOnUse" x1="66" y1="94" x2="6" y2="208">
            <stop offset="0" stopColor="#fcd34d" stopOpacity="0.75" />
            <stop offset="1" stopColor="#fde68a" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        {on && <path d="M30 72L-58 208H112L101 117Z" fill={`url(#${beam})`} />}
        <g fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-brand-700 dark:stroke-brand-500">
          <path d="M130 188L152 112L94 54" />
        </g>
        <rect x="90" y="192" width="80" height="16" rx="7" className="fill-brand-900 dark:fill-brand-700" />
        <rect x="97" y="192" width="66" height="3" rx="1.5" fill="#a5b4fc" opacity="0.6" />
        <circle cx="152" cy="112" r="9" className="fill-brand-900 dark:fill-brand-300" />
        <circle cx="152" cy="112" r="3.5" fill="#a5b4fc" />
        <g className="thing-cord">
          <path d="M80 100V142" strokeWidth="2" className="stroke-brand-900 dark:stroke-brand-300" />
          <circle cx="80" cy="147" r="5.5" className="fill-brand-900 dark:fill-brand-300" />
        </g>
        <g transform="translate(92 52) rotate(32)">
          <circle ref={bulb} cx="0" cy="50" r="14" className={on ? 'fill-amber-100' : 'fill-slate-500'} />
          <path d="M-14 -16h28a5 5 0 0 1 5 5v9l26 44q3 8 -5 8h-80q-8 0 -5 -8l26 -44v-9a5 5 0 0 1 5 -5Z" className="fill-brand-600" />
          <path d="M-12 0L-34 42" stroke="#fff" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" />
          <path d="M19 -2l26 44q3 8 -5 8h-18L6 -2Z" fill="#1e1b4b" opacity="0.25" />
        </g>
      </svg>
    </button>
  );
};
