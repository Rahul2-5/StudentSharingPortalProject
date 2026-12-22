import { useCallback, useSyncExternalStore } from 'react';

/** Whether a media query matches, kept up to date. */
const useMedia = (query) => {
  const subscribe = useCallback((notify) => {
    const list = window.matchMedia(query);
    list.addEventListener('change', notify);
    return () => list.removeEventListener('change', notify);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
};

export default useMedia;
