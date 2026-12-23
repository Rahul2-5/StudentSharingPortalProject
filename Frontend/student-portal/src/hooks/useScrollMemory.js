import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { carriedSheets, settlePanels } from '../utils/transitions';

const STORAGE_KEY = 'scroll_positions';
const TOPBAR = 80;

const readSaved = () => {
  try {
    return new Map(JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || []);
  } catch {
    return new Map();
  }
};
const positions = readSaved();

const jumpTo = (top) => window.scrollTo({ top, behavior: 'instant' });

/** Goes to a saved position. While a list still loads the page is too short, so it tries again as it grows. */
const returnTo = (top) => {
  jumpTo(top);
  if (window.scrollY >= top - 1) return undefined;
  const growth = new ResizeObserver(() => {
    jumpTo(top);
    if (window.scrollY >= top - 1) stop();
  });
  const moves = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  const stop = () => {
    growth.disconnect();
    moves.forEach((name) => window.removeEventListener(name, stop));
  };
  growth.observe(document.body);
  moves.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  return stop;
};

/** Back on a list, the keyboard goes on from the link that was opened. */
const focusLinkTo = ({ pathname, search }) => {
  const links = [...document.querySelectorAll('main a[href]')].filter((link) => link.pathname === pathname);
  const exact = links.filter((link) => link.search === search);
  const [sheet] = carriedSheets();
  const link = exact.find((item) => item.dataset.place === sheet?.place) || exact[0] || links[0];
  if (!link) return;
  link.focus({ preventScroll: true });
  // After stepping through some files, the last one can be further down the list. A tall link may be cut off.
  const { top, bottom, height } = link.getBoundingClientRect();
  const inView = Math.min(bottom, window.innerHeight) - Math.max(top, TOPBAR);
  if (inView < Math.min(height, 48)) link.scrollIntoView({ block: 'center', behavior: 'instant' });
};

/**
 * Opens each new page at the top. Back, Forward and a reload return to where the person was, and to
 * the link they had opened. A page that only updates its own address, like Search, stays where it is.
 */
const useScrollMemory = () => {
  const { key, pathname, search, hash } = useLocation();
  const navigationType = useNavigationType();
  const place = `${key}${pathname}${hash}`;
  const previous = useRef(null);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const save = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...positions].slice(-50)));
      } catch {
        // Without storage, only a reload forgets the position.
      }
    };
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, []);

  useLayoutEffect(() => {
    const from = previous.current;
    const samePage = from?.pathname === pathname;
    // The address it was opened with, because a page can change its own.
    if (!samePage) previous.current = { pathname, search };
    let stop;

    if (navigationType === 'POP') {
      // A link to a part of the page moves the page itself.
      if (positions.has(place)) stop = returnTo(positions.get(place));
      else if (!hash && from) jumpTo(0);
      if (from && !samePage) focusLinkTo(from);
    } else if (navigationType === 'PUSH' || !samePage) {
      jumpTo(0);
      // The link that was clicked is gone with its page. Start from the new page, not from the browser.
      if (from && !samePage && document.activeElement === document.body) {
        document.getElementById('main')?.focus({ preventScroll: true });
      }
    }
    settlePanels(document.documentElement.hasAttribute('data-instant'));

    const remember = () => positions.set(place, window.scrollY);
    window.addEventListener('scroll', remember, { passive: true });
    return () => {
      stop?.();
      window.removeEventListener('scroll', remember);
    };
  }, [place, pathname, search, hash, navigationType]);
};

export default useScrollMemory;
