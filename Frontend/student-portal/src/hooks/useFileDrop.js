import { useEffect, useRef, useState } from 'react';

const holdsFiles = (event) => Array.from(event.dataTransfer?.types || []).includes('Files');

/**
 * Takes a file that is dropped anywhere on the page or pasted into it, so a near miss doesn't make
 * the browser leave the page to open the file. Returns whether a file is being dragged over the page.
 */
const useFileDrop = (onFile) => {
  const [isDragging, setIsDragging] = useState(false);
  const handler = useRef(onFile);
  useEffect(() => {
    handler.current = onFile;
  });

  useEffect(() => {
    const over = (event) => {
      if (!holdsFiles(event)) return;
      event.preventDefault();
      setIsDragging(true);
    };
    const leave = (event) => {
      // Without a next element, the pointer has left the window.
      if (!event.relatedTarget) setIsDragging(false);
    };
    const drop = (event) => {
      setIsDragging(false);
      if (!holdsFiles(event)) return;
      event.preventDefault();
      if (event.dataTransfer.files.length) handler.current(event.dataTransfer.files[0]);
    };
    const paste = (event) => {
      const [file] = event.clipboardData?.files || [];
      if (!file) return;
      event.preventDefault();
      handler.current(file);
    };
    const listeners = { dragover: over, dragleave: leave, drop, paste };
    Object.entries(listeners).forEach(([name, listener]) => window.addEventListener(name, listener));
    return () => Object.entries(listeners).forEach(([name, listener]) => window.removeEventListener(name, listener));
  }, []);

  return isDragging;
};

export default useFileDrop;
