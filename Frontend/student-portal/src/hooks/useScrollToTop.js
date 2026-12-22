import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Opens each new page at the top. Back and forward keep the browser's own scroll position, and a
 * page that only updates its own address, like Search, stays where it is.
 */
const useScrollToTop = () => {
  const { key, pathname } = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(null);

  useEffect(() => {
    const samePage = previousPath.current === pathname;
    previousPath.current = pathname;
    if (navigationType === 'POP' || (navigationType === 'REPLACE' && samePage)) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [key, pathname, navigationType]);
};

export default useScrollToTop;
