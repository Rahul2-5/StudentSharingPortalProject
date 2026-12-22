import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Lens } from '@/components/lightswind/lens';

/** Shows the result of useMaterialPreview. `download` is the button offered for files browsers can't show. */
const FilePreview = ({ material, preview, download, pdfClass, imageClass }) => {
  const { type, url, isLoading, isError, refetch } = preview;
  // Some images arrive fine but in a format the browser can’t draw, such as HEIC or TIFF.
  const [brokenUrl, setBrokenUrl] = useState(null);

  const message = (text, action) => (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 px-6 py-10 text-center text-base text-slate-600 dark:text-slate-300">
      <p className="max-w-sm">{text}</p>
      {action}
    </div>
  );

  if (!type || (url && brokenUrl === url)) {
    return message('This type of file can’t be shown in the browser.', download);
  }
  if (isLoading) {
    return message(<span role="status" className="flex items-center gap-3"><Loader2 className="h-5 w-5 animate-spin text-brand-600 dark:text-brand-400" aria-hidden="true" />Loading preview…</span>);
  }
  if (isError) {
    return message('The preview couldn’t be loaded. You can try again or download the file.', (
      <button type="button" onClick={() => refetch()} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-brand-400 hover:text-brand-700 dark:border-slate-600 dark:text-slate-100 dark:hover:border-brand-400 dark:hover:text-brand-300">
        Try again
      </button>
    ));
  }
  if (type === 'pdf') {
    return <iframe title={`Preview of ${material.title}`} src={url} className={`block w-full bg-white ${pdfClass}`} />;
  }
  return (
    <div className="flex min-h-[260px] items-center justify-center bg-slate-100 p-4 dark:bg-slate-950">
      <Lens src={url} onError={() => setBrokenUrl(url)} alt={`Preview of ${material.title}`} className={`w-auto max-w-full object-contain ${imageClass}`} />
    </div>
  );
};

export default FilePreview;
