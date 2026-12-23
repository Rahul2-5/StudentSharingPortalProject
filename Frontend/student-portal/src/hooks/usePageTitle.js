import { useEffect } from 'react';

const PORTAL = 'Student Sharing Portal';

/** Names the browser tab, and the entry in the history, after the page. */
const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | ${PORTAL}` : PORTAL;
  }, [title]);
};

export default usePageTitle;
