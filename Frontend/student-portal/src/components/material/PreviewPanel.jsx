import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import useObjectUrl from '../../hooks/useObjectUrl';
import { DownloadButton } from '@/components/lightswind/download-button';

const previewType = (fileType = '') => {
  const type = fileType?.toLowerCase() || '';
  if (type.includes('image')) return 'image';
  return type.includes('pdf') ? 'pdf' : null;
};

const PreviewPanel = ({ material, onDownload }) => {
  const type = previewType(material.fileType);

  const { data: blob, isLoading, isError, refetch } = useQuery({
    queryKey: ['material-preview', material.id],
    queryFn: async () => {
      const response = await api.get(`/api/materials/preview/${material.id}`, { responseType: 'blob' });
      return response.data;
    },
    enabled: Boolean(type),
    staleTime: 5 * 60 * 1000,
  });

  const url = useObjectUrl(blob);

  const message = (text, action) => (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 px-6 py-10 text-center text-base text-slate-600 dark:text-slate-300">
      <p className="max-w-sm">{text}</p>
      {action}
    </div>
  );

  let body;
  if (!type) {
    body = message('This type of file can’t be shown in the browser.', <DownloadButton onDownload={onDownload} label="Download to view" />);
  } else if (isLoading || (blob && !url)) {
    body = message(<span role="status" className="flex items-center gap-3"><Loader2 className="h-5 w-5 animate-spin text-brand-600 dark:text-brand-400" aria-hidden="true" />Loading preview…</span>);
  } else if (isError) {
    body = message('The preview couldn’t be loaded. You can try again or download the file.', (
      <button type="button" onClick={() => refetch()} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-brand-400 hover:text-brand-700 dark:border-slate-600 dark:text-slate-100 dark:hover:border-brand-400 dark:hover:text-brand-300">
        Try again
      </button>
    ));
  } else if (type === 'pdf') {
    body = <iframe title={`Preview of ${material.title}`} src={url} className="block h-[75vh] min-h-[420px] w-full bg-white lg:h-[calc(100vh-11rem)]" />;
  } else {
    body = (
      <div className="flex min-h-[260px] items-center justify-center bg-slate-100 p-4 dark:bg-slate-950">
        <img src={url} alt={`Preview of ${material.title}`} className="max-h-[75vh] w-auto lg:max-h-[calc(100vh-13rem)] max-w-full rounded-lg object-contain" />
      </div>
    );
  }

  return (
    <section aria-labelledby="preview-heading" className="surface overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <h2 id="preview-heading" className="text-xl font-semibold text-slate-900 dark:text-white">Preview</h2>
        {type && url && (
          <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">
            Open in a new tab
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        )}
      </div>
      <div className="border-t border-[var(--line)]">{body}</div>
    </section>
  );
};

export default PreviewPanel;
