import { useEffect } from 'react';
import { SITE_NAME } from '../utils/site';

/** Names the browser tab, and the entry in the history, after the page. */
const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  }, [title]);
};

export default usePageTitle;
