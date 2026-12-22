import { useState } from 'react';

const BOOKMARKS_KEY = 'dashboard_bookmarks';

// Bookmarks are stored as an array of material ids.
const readBookmarks = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '[]');
    return Array.isArray(saved) ? saved.map(Number).filter(Number.isFinite) : [];
  } catch {
    return [];
  }
};

export const useBookmarks = () => {
  const [bookmarkIds, setBookmarkIds] = useState(readBookmarks);

  const toggleBookmark = (materialId) => {
    const id = Number(materialId);
    // Re-read so a change made in another tab is not overwritten.
    const current = readBookmarks();
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
    } catch {
      // Keep the in-memory change even if storage is unavailable.
    }
    setBookmarkIds(next);
  };

  return { bookmarkIds, toggleBookmark };
};
