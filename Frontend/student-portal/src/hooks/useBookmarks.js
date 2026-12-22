import { useSyncExternalStore } from 'react';
import { createStoredList } from './createStoredList';

// Bookmarks are stored as an array of material ids.
const bookmarks = createStoredList('dashboard_bookmarks', (list) => list.map(Number).filter(Number.isFinite));

const toggleBookmark = (materialId) => {
  const id = Number(materialId);
  const current = bookmarks.get();
  bookmarks.set(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
};

export const useBookmarks = () => ({
  bookmarkIds: useSyncExternalStore(bookmarks.subscribe, bookmarks.get),
  toggleBookmark,
});
