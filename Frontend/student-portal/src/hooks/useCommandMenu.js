import { useEffect, useState } from 'react';

/** Whether the command menu is open. Ctrl K, or ⌘ K on a Mac, opens it from anywhere on the page. */
const useCommandMenu = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, []);

  return [open, setOpen];
};

export default useCommandMenu;
