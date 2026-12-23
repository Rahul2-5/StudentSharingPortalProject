const LABELS = {
  '/': 'Back to home',
  '/dashboard': 'Back to dashboard',
  '/search': 'Back to results',
  '/upload': 'Back to upload',
  '/profile': 'Back to profile',
  '/notifications': 'Back to notifications',
  '/admin': 'Back to admin',
};

/** What a material's page needs to know to lead back to the page at `location`. */
export const backFrom = ({ pathname, search }) => ({ to: `${pathname}${search}`, label: LABELS[pathname] || 'Back to the last file' });
