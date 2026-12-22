import { useCallback, useState } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom';

/** Filters kept in the address, so Back, a refresh and a shared link all restore them. */
export const useAddressFilters = () => {
  const [params, setParams] = useSearchParams();

  const update = useCallback((changes) => {
    // Start from the live address: `params` is a render behind, so a quick second change would undo the first.
    const next = new URLSearchParams(window.location.search);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  }, [setParams]);

  return [params, update];
};

/**
 * Changes when a link, Back or Forward leads to another address of the same page. Use it as a `key`
 * to start the page over. The page's own changes replace the address and do not count.
 */
export const useVisit = () => {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const [visit, setVisit] = useState(key);
  if (navigationType !== 'REPLACE' && key !== visit) setVisit(key);
  return visit;
};
