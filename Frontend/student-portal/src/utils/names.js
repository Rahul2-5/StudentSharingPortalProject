/** The first letter of a name for an avatar. An emoji counts as one letter, however it is stored. */
export const initialOf = (name) => {
  const text = (name || '').trim();
  if (!text) return '?';
  const [first] = 'Segmenter' in Intl ? [...new Intl.Segmenter().segment(text)].map((part) => part.segment) : [...text];
  return first.toUpperCase();
};

/** The line under someone's name in the menus. */
export const describeUser = (user) => (user?.role === 'ADMIN' ? 'Admin' : user?.program || user?.email);
