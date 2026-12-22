import React from 'react';
import { ExternalLink } from 'lucide-react';
import FilePreview from './FilePreview';
import useMaterialPreview from '../../hooks/useMaterialPreview';
import { DownloadButton } from '@/components/lightswind/download-button';

const PreviewPanel = ({ material, onDownload }) => {
  const preview = useMaterialPreview(material);

  return (
    <section aria-labelledby="preview-heading" className="surface overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <h2 id="preview-heading" className="text-xl font-semibold text-slate-900 dark:text-white">Preview</h2>
        {preview.url && (
          <a href={preview.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">
            Open in a new tab
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        )}
      </div>
      <div className="border-t border-[var(--line)]">
        <FilePreview
          material={material}
          preview={preview}
          download={<DownloadButton onDownload={onDownload} label="Download to view" />}
          pdfClass="h-[75vh] min-h-[420px] lg:h-[calc(100vh-11rem)]"
          imageClass="max-h-[75vh] lg:max-h-[calc(100vh-13rem)]"
        />
      </div>
    </section>
  );
};

export default PreviewPanel;
