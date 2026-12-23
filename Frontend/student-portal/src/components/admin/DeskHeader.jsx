import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import FileSheet from '../FileSheet';
import { formatDate } from '../../utils/dates';
import { EASE } from '../../utils/motion';
import { ExclusiveTab } from '@/components/lightswind/exclusive-tab';

const Sheet = motion.div;
const MAX_SHEETS = 7;

const waitingText = (waiting) => {
  if (waiting.length === 0) return 'Nothing is waiting';
  const oldest = formatDate(waiting.find((item) => item.uploadedAt)?.uploadedAt);
  if (waiting.length === 1) return `1 upload is waiting${oldest ? `, since ${oldest}` : ''}`;
  return `${waiting.length.toLocaleString('en-IN')} uploads are waiting${oldest ? `, the oldest since ${oldest}` : ''}`;
};

/** The admin's desk. Every waiting upload is a sheet on the shelf, the oldest in front, and leaves it once decided. */
const DeskHeader = ({ waiting, tabs, status, onStatus, ready, failed }) => (
  <header className="ledge squared overflow-hidden rounded-3xl pb-3 text-white">
    <div className="flex items-end justify-between gap-10 px-5 sm:px-8">
      <div className="min-w-0 flex-1 pb-5 pt-6 sm:pb-7 sm:pt-8">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Review uploads</h1>
        <p role="status" className="mt-2 min-h-6 text-base text-brand-100">
          {ready ? waitingText(waiting) : !failed && 'Loading uploads…'}
        </p>
        <ExclusiveTab label="Status" options={tabs} value={status} onChange={onStatus} className="mt-6 max-w-md" />
      </div>

      <div className="hidden shrink-0 self-end md:flex" aria-hidden="true">
        <AnimatePresence>
          {waiting.slice(0, MAX_SHEETS).map((upload, index) => (
            <Sheet
              key={upload.id}
              layout="position"
              initial={{ y: 70, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0, transition: { duration: 0.24, ease: EASE } }}
              transition={{ type: 'spring', stiffness: 190, damping: 23, delay: index * 0.04 }}
              style={{ zIndex: MAX_SHEETS - index }}
              // The shadow parts sheets of the same colour.
              className="relative -ml-[4.5rem] w-28 drop-shadow-[0_0_5px_rgb(30_27_75/50%)] first:ml-0 lg:w-32"
            >
              <FileSheet category={upload.category} alwaysLight size="lg" className="!rounded-b-none" />
            </Sheet>
          ))}
        </AnimatePresence>
      </div>
    </div>
  </header>
);

export default DeskHeader;
