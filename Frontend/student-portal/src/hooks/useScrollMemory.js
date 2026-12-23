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

/** Calls `move`, and again as the page grows, until it says it arrived or the person moves the page. */
const keepMoving = (move) => {
  if (move()) return undefined;
  const growth = new ResizeObserver(() => {
    if (move()) stop();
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

/** Goes to a saved position. While a list still loads, the page is too short for it. */
const returnTo = (top) => keepMoving(() => {
  jumpTo(top);
  return window.scrollY >= top - 1;
});

/** Puts the focus on a part of the page, like the one for /#questions, so the keyboard goes on from there. */
const focusPart = (hash) => {
  const part = document.getElementById(hash.slice(1));
  if (!part) return null;
  part.tabIndex = -1;
  part.focus({ preventScroll: true });
  return part;
};

/** Opens a page at one of its parts, and stays there while the lists above it load. */
const openAt = (hash) => {
  const part = focusPart(hash);
  if (!part) return undefined;
  return keepMoving(() => {
    part.scrollIntoView({ behavior: 'instant' });
    return false;
  });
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
 * A link to the open page or to a part of it needs `replace={false}`, or it looks like such an update.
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
      if (positions.has(place)) stop = returnTo(positions.get(place));
      else if (hash) stop = openAt(hash);
      else if (from) jumpTo(0);
      if (from && !samePage) focusLinkTo(from);
    } else if (hash && samePage) {
      focusPart(hash)?.scrollIntoView();
    } else if (navigationType === 'PUSH' || !samePage) {
      jumpTo(0);
      if (hash) stop = openAt(hash);
      // The link that was clicked is gone with its page, or left behind in the footer. Start from the new
      // page, not from the browser.
      else if (from && (document.activeElement === document.body || (samePage && document.activeElement?.closest('footer')))) {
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
