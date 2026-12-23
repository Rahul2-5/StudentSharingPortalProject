import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Maximize2, Minimize2 } from 'lucide-react';
import FileSheet from './FileSheet';
import MaterialLink from './MaterialLink';
import FilePreview from './material/FilePreview';
import SummaryNote from './material/SummaryNote';
import { iconButton, textLink } from './ui/buttons';
import { useAuth } from '../context/AuthContext';
import useDownload from '../hooks/useDownload';
import useMaterialPreview from '../hooks/useMaterialPreview';
import { useMaterial } from '../hooks/useMaterials';
import { useSheetStyle } from '../utils/transitions';
import { cn } from '@/components/lib/utils';
import { Dialog, DialogContent, DialogTitle } from '@/components/lightswind/dialog';
import { DownloadButton } from '@/components/lightswind/download-button';
import { Tooltip } from '@/components/lightswind/tooltip';

/** Shows the whole dialog on the full screen. Nothing where the browser can't, such as on an iPhone. */
const FullscreenButton = ({ target }) => {
  const [full, setFull] = useState(false);

  useEffect(() => {
    const update = () => setFull(document.fullscreenElement === target.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, [target]);

  if (!document.fullscreenEnabled) return null;

  const toggle = () => {
    const change = document.fullscreenElement ? document.exitFullscreen() : target.current.requestFullscreen();
    // The browser can refuse, and then the dialog simply stays as it is.
    change.catch(() => undefined);
  };
  const label = full ? 'Exit full screen' : 'Full screen';
  return (
    <Tooltip content={label}>
      <button type="button" onClick={toggle} aria-label={label} className={cn(iconButton, 'absolute right-14 top-3')}>
        {full ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
      </button>
    </Tooltip>
  );
};

const Viewer = ({ material, titleRef }) => {
  const { user } = useAuth();
  const download = useDownload();
  const preview = useMaterialPreview(material);
  // A list can be older than the file's saved summary.
  const { data: detail = material } = useMaterial(material.id, { staleTime: 60_000 });
  const mayRewrite = user?.role === 'ADMIN' || (user?.userId != null && user.userId === material.uploaderId);
  const sheetStyle = useSheetStyle(material.id, 'viewer');
  const save = (setProgress) => download(material, setProgress);

  return (
    <>
      <div className="flex items-center gap-4 border-b border-[var(--line)] py-3 pl-5 pr-28 sm:pl-6">
        <FileSheet category={material.category} className="hidden sm:flex" style={sheetStyle} />
        <div className="min-w-0">
          <DialogTitle ref={titleRef} tabIndex={-1} className="line-clamp-2 text-lg font-semibold leading-snug outline-none [overflow-wrap:anywhere] sm:text-xl">{material.title}</DialogTitle>
          <p className="mt-0.5 truncate text-sm text-slate-600 dark:text-slate-400">
            {[material.subject, `shared by ${material.uploaderName || 'a student'}`].filter(Boolean).join(', ')}
          </p>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <div className="shrink-0 bg-slate-100 dark:bg-slate-950 lg:min-w-0 lg:flex-1 lg:overflow-y-auto">
          <FilePreview
            material={material}
            preview={preview}
            download={<DownloadButton onDownload={save} label="Download to view" />}
            boxClass="lg:min-h-full"
            pdfClass="h-[50vh] lg:h-full"
            imageClass="max-h-[60vh] lg:max-h-[72vh]"
          />
        </div>
        <div className="space-y-5 p-5 sm:p-6 lg:w-[380px] lg:shrink-0 lg:overflow-y-auto lg:border-l lg:border-[var(--line)]">
          <DownloadButton onDownload={save} className="w-full" />
          <SummaryNote material={detail} canRegenerate={mayRewrite} />
          <MaterialLink id={material.id} place="viewer" className={`${textLink} inline-flex items-center gap-2`}>
            Ratings and file details
            <ArrowRight size={16} aria-hidden="true" />
          </MaterialLink>
        </div>
      </div>
    </>
  );
};

/** A quick look at a file from its card, with its summary beside it. `opener` gets the focus back. */
const MaterialViewerModal = ({ material, open, onOpenChange, opener }) => {
  const box = useRef(null);
  const title = useRef(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={box}
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          title.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener.current?.focus();
        }}
        className="top-1/2 flex h-[92vh] max-h-[860px] max-w-6xl -translate-y-1/2 flex-col overflow-hidden rounded-3xl p-0 [&:fullscreen]:rounded-none"
      >
        <FullscreenButton target={box} />
        <Viewer material={material} titleRef={title} />
      </DialogContent>
    </Dialog>
  );
};

export default MaterialViewerModal;
