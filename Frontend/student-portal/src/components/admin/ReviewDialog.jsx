import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, ChevronLeft, ChevronRight, ExternalLink, Loader2, X } from 'lucide-react';
import api from '../../api/axios';
import FilePreview from '../material/FilePreview';
import StatusPill from '../StatusPill';
import { button, primaryButton, stepButton, textLink } from '../ui/buttons';
import { DECISIONS } from './useModeration';
import useMaterialPreview from '../../hooks/useMaterialPreview';
import { formatDate } from '../../utils/dates';
import { describeFile, formatFileSize, saveFile } from '../../utils/files';
import { Dialog, DialogContent, DialogTitle } from '@/components/lightswind/dialog';
import { DownloadButton } from '@/components/lightswind/download-button';
import { Tooltip } from '@/components/lightswind/tooltip';

const rejectButton = `${button} border border-rose-300 px-5 py-3 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/50`;

const Step = ({ label, icon, disabled, onClick }) => {
  const Icon = icon;
  return (
    <Tooltip content={label}>
      <button type="button" aria-label={label} aria-disabled={disabled} onClick={onClick} className={stepButton}><Icon size={18} aria-hidden="true" /></button>
    </Tooltip>
  );
};

const Detail = ({ label, children }) => children ? (
  <div>
    <dt className="text-sm text-slate-600 dark:text-slate-400">{label}</dt>
    <dd className="mt-0.5 whitespace-pre-line font-medium [overflow-wrap:anywhere] text-slate-900 dark:text-white">{children}</dd>
  </div>
) : null;

const Preview = ({ material }) => {
  const preview = useMaterialPreview(material);

  // The preview address sends the same file and does not raise the download count students see.
  const download = async (setProgress) => {
    try {
      const { data } = await api.get(`/api/materials/preview/${material.id}`, {
        responseType: 'blob',
        onDownloadProgress: ({ loaded, total }) => {
          const size = total || material.fileSize;
          if (size) setProgress((loaded / size) * 100);
        },
      });
      saveFile(data, material.fileName);
    } catch (error) {
      toast.error('The file couldn’t be downloaded');
      throw error;
    }
  };

  return (
    <FilePreview
      material={material}
      preview={preview}
      download={<DownloadButton onDownload={download} label="Download to check" />}
      boxClass="lg:min-h-full"
      pdfClass="h-[45vh] lg:h-full"
      imageClass="max-h-[60vh]"
    />
  );
};

/** One upload at a time, with its file, its details and the decision. Goes on to the next one after each decision. */
const ReviewDialog = ({ material, queue, actions, busy, error, last, back, onShow, onDecide, onUndo, onClose, onClosed }) => {
  const title = useRef(null);
  const index = queue.findIndex((item) => item.id === material?.id);
  const id = material?.id;

  // Reads the new title out and keeps the keyboard inside when the next upload arrives.
  useEffect(() => {
    title.current?.focus();
  }, [id]);

  const show = (position) => {
    if (queue[position]) onShow(queue[position].id);
  };

  return (
    <Dialog open={Boolean(material)} onOpenChange={(open) => !open && onClose()}>
      {material && (
        <DialogContent
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            title.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onClosed();
          }}
          className="top-1/2 flex h-[92vh] max-h-[860px] max-w-6xl -translate-y-1/2 flex-col overflow-hidden rounded-3xl p-0"
        >
          <div className="border-b border-[var(--line)] py-4 pl-5 pr-14 sm:pl-6">
            <DialogTitle ref={title} tabIndex={-1} className="line-clamp-2 text-xl [overflow-wrap:anywhere] font-semibold leading-snug outline-none">{material.title}</DialogTitle>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
            <div className="shrink-0 bg-slate-100 dark:bg-slate-950 lg:min-w-0 lg:flex-1 lg:overflow-y-auto">
              <Preview key={material.id} material={material} />
            </div>
            <div className="space-y-5 p-5 text-base sm:p-6 lg:w-80 lg:shrink-0 lg:overflow-y-auto lg:border-l lg:border-[var(--line)]">
              <StatusPill status={material.status} />
              <dl className="space-y-4">
                {/* The heading shows two lines of it. */}
                <Detail label="Full title">{material.title.length > 60 && material.title}</Detail>
                <Detail label="Uploaded by">{[material.uploaderName, material.uploaderCollege].filter(Boolean).join(', ')}</Detail>
                <Detail label="Uploaded on">{formatDate(material.uploadedAt)}</Detail>
                <Detail label="Subject">{material.subject}</Detail>
                <Detail label="Semester">{material.semester}</Detail>
                <Detail label="Department">{material.department}</Detail>
                <Detail label="Description">{material.description}</Detail>
                <Detail label="Tags">{material.tags?.join(', ')}</Detail>
                <Detail label="File">{[material.fileName, describeFile(material), formatFileSize(material.fileSize)].filter(Boolean).join(', ')}</Detail>
              </dl>
              <Link to={`/materials/${material.id}`} state={{ back }} className={`${textLink} inline-flex items-center gap-2`}>
                Open its page
                <ExternalLink size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="border-t border-[var(--line)] px-4 py-3 sm:px-6">
            {error && <p role="alert" className="mb-3 text-sm font-medium text-rose-700 dark:text-rose-300">{error}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <Step label="Previous upload" icon={ChevronLeft} disabled={index <= 0} onClick={() => show(index - 1)} />
              <Step label="Next upload" icon={ChevronRight} disabled={index === -1 || index === queue.length - 1} onClick={() => show(index + 1)} />
              <p className="text-sm tabular-nums text-slate-600 dark:text-slate-400">{index >= 0 && `${index + 1} of ${queue.length}`}</p>
              <p role="status" className="min-w-0 flex-1 basis-40 text-sm text-slate-600 dark:text-slate-400 sm:text-right">
                {last && (
                  <>
                    <span className="break-words">“{last.title}” {DECISIONS[last.status].done}. </span>
                    <button type="button" onClick={onUndo} className={textLink}>Undo</button>
                  </>
                )}
              </p>
              <div className="flex w-full gap-3 sm:w-auto">
                {[...actions].reverse().map((status) => {
                  const approve = status === 'APPROVED';
                  const Icon = busy === status ? Loader2 : approve ? Check : X;
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-disabled={Boolean(busy)}
                      onClick={() => !busy && onDecide(status)}
                      className={`${approve ? primaryButton : rejectButton} flex-1 aria-disabled:cursor-progress aria-disabled:opacity-60 sm:flex-none`}
                    >
                      <Icon size={16} className={busy === status ? 'animate-spin' : ''} aria-hidden="true" />
                      {DECISIONS[status].verb}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default ReviewDialog;
