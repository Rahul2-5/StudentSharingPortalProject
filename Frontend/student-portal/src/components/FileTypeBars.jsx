import React from 'react';
import { motion } from 'framer-motion';
import { EASE } from '../utils/motion';
import { FILE_TYPES, countByType } from '../utils/uploadStats';

const Bar = motion.span;

/** How many of the uploads are PDFs, images, slides and other files. */
const FileTypeBars = ({ uploads }) => {
  const counts = countByType(uploads);
  return (
    <section className="surface h-full rounded-3xl p-5 sm:p-6" aria-labelledby="types-heading">
      <h3 id="types-heading" className="text-lg font-semibold text-slate-900 dark:text-white">By file type</h3>
      <dl className="mt-5 space-y-5">
        {FILE_TYPES.map(({ key, label, color }) => (
          <div key={key} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-sm">
            <dt className="font-medium text-slate-700 dark:text-slate-300">{label}</dt>
            <dd className="font-semibold tabular-nums text-slate-900 dark:text-white">{counts[key]}</dd>
            <dd className="col-span-2 h-2 overflow-hidden rounded-r-full bg-slate-100 dark:bg-slate-800" aria-hidden="true">
              <Bar
                initial={{ x: '-100%' }}
                animate={{ x: `${uploads.length ? (counts[key] / uploads.length) * 100 - 100 : -100}%` }}
                transition={{ duration: 0.5, ease: EASE }}
                className={`block h-full rounded-r ${color}`}
              />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default FileTypeBars;
