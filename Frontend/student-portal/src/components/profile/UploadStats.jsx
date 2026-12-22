import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Upload } from 'lucide-react';
import FileSheet from '../FileSheet';
import UploadsChart from './UploadsChart';
import { FILE_TYPES, countByType, downloadSummary, ratingSummary } from '../../utils/uploadStats';
import { CountUp } from '@/components/lightswind/count-up';

const Bar = motion.span;

const UploadLink = () => (
  <Link to="/upload" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700">
    <Upload size={16} aria-hidden="true" />
    Upload material
  </Link>
);

const Heading = () => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
    <h2 id="activity-heading" className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">What you have shared</h2>
    <UploadLink />
  </div>
);

const FileTypes = ({ uploads }) => {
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
                initial={{ width: 0 }}
                animate={{ width: `${(counts[key] / uploads.length) * 100}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className={`block h-full rounded-r ${color}`}
              />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

/** Five stars filled to the exact average. */
const StarMeter = ({ value }) => {
  const row = (className) => [1, 2, 3, 4, 5].map((star) => <Star key={star} size={18} className={`shrink-0 ${className}`} />);
  return (
    <span className="relative inline-flex" aria-hidden="true">
      <span className="flex gap-0.5">{row('fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700')}</span>
      <span className="absolute inset-y-0 left-0 flex gap-0.5 overflow-hidden" style={{ width: `${(value / 5) * 100}%` }}>{row('fill-amber-500 text-amber-500')}</span>
    </span>
  );
};

const Tile = ({ label, children, note }) => (
  <div className="surface min-w-0 rounded-3xl p-5 sm:p-6 lg:col-span-3">
    <h3 className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</h3>
    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">{children}</div>
    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{note}</p>
  </div>
);

/** The student's own numbers, all worked out from their uploads. */
const UploadStats = ({ uploads, isLoading }) => {
  if (isLoading) {
    return (
      <section aria-labelledby="activity-heading">
        <Heading />
        <div className="mt-5 grid animate-pulse gap-6 lg:grid-cols-3" aria-hidden="true">
          <div className="surface h-80 rounded-3xl lg:col-span-2" />
          <div className="surface h-80 rounded-3xl" />
        </div>
      </section>
    );
  }

  if (uploads.length === 0) {
    return (
      <section aria-labelledby="activity-heading" className="flex flex-col items-start gap-6 rounded-3xl border border-brand-200 bg-brand-50 p-6 dark:border-brand-800 dark:bg-brand-950/60 sm:p-8 md:flex-row md:items-center md:gap-8">
        <span className="flex -space-x-3" aria-hidden="true">
          <FileSheet category="PDF" className="-rotate-6" />
          <FileSheet category="IMAGE" />
          <FileSheet category="PPT" className="rotate-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="activity-heading" className="text-xl font-semibold text-slate-900 dark:text-white">Share your first notes</h2>
          <p className="mt-1.5 max-w-xl text-base text-slate-600 dark:text-slate-300">
            An admin checks each upload before it joins the library. After that, this page shows how often your files are downloaded and how students rate them.
          </p>
        </div>
        <UploadLink />
      </section>
    );
  }

  const downloads = downloadSummary(uploads);
  const rating = ratingSummary(uploads);

  return (
    <section aria-labelledby="activity-heading">
      <Heading />
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-6">
        <div className="min-w-0 lg:col-span-4"><UploadsChart uploads={uploads} /></div>
        <div className="min-w-0 lg:col-span-2"><FileTypes uploads={uploads} /></div>
        <Tile
          label="Downloads"
          note={downloads.top
            ? <>Most downloaded: <Link to={`/materials/${downloads.top.id}`} className="font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">{downloads.top.title}</Link></>
            : 'Nobody has downloaded your files yet.'}
        >
          <CountUp value={downloads.total} className="[font-variant-numeric:normal]" />
        </Tile>
        <Tile
          label="Average rating"
          note={rating.count ? `From ${rating.count} ${rating.count === 1 ? 'rating' : 'ratings'} by other students` : 'Nobody has rated your files yet.'}
        >
          {rating.count ? <><CountUp value={rating.average} decimals={1} className="[font-variant-numeric:normal]" /><StarMeter value={rating.average} /></> : <><span aria-hidden="true">–</span><span className="sr-only">None</span></>}
        </Tile>
      </div>
    </section>
  );
};

export default UploadStats;
