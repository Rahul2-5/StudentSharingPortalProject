import { useSyncExternalStore } from 'react';
import { createStoredList } from './createStoredList';

const MAX_ITEMS = 6;

// Entries saved before downloadedAt existed have no download date.
const downloads = createStoredList('dashboard_recent_downloads', (list) => list.filter((item) => item?.id && item.title));

/** Call after a download finishes, from any page. */
export const recordDownload = ({ id, title, subject, category }) => {
  downloads.set([
    { id, title, subject, category, downloadedAt: new Date().toISOString() },
    ...downloads.get().filter((item) => item.id !== id),
  ].slice(0, MAX_ITEMS));
};

export const useRecentDownloads = () => useSyncExternalStore(downloads.subscribe, downloads.get);
