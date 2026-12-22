import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** Opens each new page at the top. Back and forward keep the browser's own scroll position. */
const useScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, navigationType]);
};

export default useScrollToTop;
