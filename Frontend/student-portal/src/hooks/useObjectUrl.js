import { useEffect, useState } from 'react';

/** A temporary address for a downloaded file. It is released when the file changes or the page closes. */
const useObjectUrl = (blob) => {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!blob) return undefined;
    // Made here, not while rendering, so React's repeated effects in development get a fresh address
    // instead of one that was already released.
    const next = window.URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(next);
    return () => {
      window.URL.revokeObjectURL(next);
      setUrl(null);
    };
  }, [blob]);

  return url;
};

export default useObjectUrl;
