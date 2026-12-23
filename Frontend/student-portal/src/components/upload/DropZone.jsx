import React, { useRef } from 'react';
import { ArrowDown, X } from 'lucide-react';
import useFileDrop from '../../hooks/useFileDrop';
import useMedia from '../../hooks/useMedia';
import { formatFileSize } from '../../utils/files';
import { button } from '../ui/buttons';
import MeteorPanel from './MeteorPanel';

/** Click, tap, press Enter, paste, or drop anywhere on the page to choose one file. The parent checks, owns and sends the file. */
const DropZone = ({ file, category, onFile, onRemove, accept, hint, sending, refused, buttonRef, describedBy }) => {
  const inputRef = useRef(null);
  const isTouch = useMedia('(pointer: coarse)');

  const choose = (chosen) => {
    if (!sending && chosen) onFile(chosen);
  };
  const isDragging = useFileDrop(choose) && !sending;

  let mood = file ? 'calm' : 'waiting';
  if (isDragging) mood = 'dragging';

  let name = isTouch ? 'Choose a file' : 'Drop your file here';
  let note = isTouch ? 'A photo of your notes works too' : 'or click to choose one, or paste a screenshot';
  if (isDragging) {
    name = 'Let go to add it';
    note = 'Anywhere on this page is fine';
  } else if (file) {
    name = file.name;
    note = `${formatFileSize(file.size)}. ${isTouch ? 'Tap to replace it.' : 'Click or drop another file to replace it.'}`;
  }

  let face = 'idle';
  if (isDragging || refused) face = 'surprised';
  else if (sending) face = 'thinking';
  else if (file) face = 'happy';

  return (
    <MeteorPanel
      mood={mood}
      face={face}
      category={file ? category : null}
      emptySheet={(
        <span
          key="empty"
          className={`relative flex h-24 w-[74px] items-center justify-center rounded-lg border-2 border-dashed bg-brand-950 text-brand-100 transition-colors ${isDragging ? 'border-white' : 'border-brand-300'}`}
        >
          <ArrowDown size={24} aria-hidden="true" />
        </span>
      )}
    >
      {(contentTop) => (
        <>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            hidden
            onChange={(event) => {
              choose(event.target.files[0]);
              // Allow choosing the same file again after it was removed.
              event.target.value = '';
            }}
          />
          <button
            ref={buttonRef}
            type="button"
            disabled={sending}
            aria-describedby={describedBy}
            onClick={() => inputRef.current?.click()}
            style={{ paddingTop: contentTop }}
            className="relative block w-full rounded-3xl px-6 pb-7 text-center focus-visible:!-outline-offset-4 disabled:cursor-not-allowed"
          >
            <span className="mx-auto block max-w-xl truncate font-display text-xl font-semibold sm:text-2xl">
              {name}
            </span>
            <span className="mt-1.5 block text-sm text-brand-100">
              {note}
            </span>
            {!file && <span className="mt-3 block text-sm text-brand-200">{hint}</span>}
          </button>
          {file && (
            <button
              type="button"
              disabled={sending}
              onClick={onRemove}
              aria-label={`Remove ${file.name}`}
              className={`${button} absolute right-4 top-4 z-20 h-10 border border-white/30 bg-brand-950/60 px-3 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <X size={16} aria-hidden="true" />
              Remove
            </button>
          )}
        </>
      )}
    </MeteorPanel>
  );
};

export default DropZone;
