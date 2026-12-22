import React from 'react';
import FileTypeBars from '../FileTypeBars';
import StatStrip from '../StatStrip';
import TopDownloads from '../TopDownloads';
import { ratingSummary } from '../../utils/uploadStats';

/** The approved uploads in numbers. */
const LibrarySummary = ({ library, accounts, isLoading, isError }) => {
  const stats = [
    { label: 'Materials in the library', value: library.length },
    { label: 'Total downloads', value: library.reduce((sum, item) => sum + Number(item.downloadCount || 0), 0) },
    { label: 'Average rating', value: ratingSummary(library).average, decimals: 1 },
    { label: 'Accounts', value: accounts },
  ];

  return (
    <section aria-labelledby="library-heading">
      <h2 id="library-heading" className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">The library</h2>
      <div className="mt-5"><StatStrip stats={stats} pending={isLoading} unavailable={isError} /></div>
      {library.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="min-w-0 lg:col-span-2"><FileTypeBars uploads={library} /></div>
          <section aria-labelledby="top-heading" className="surface min-w-0 rounded-3xl p-5 sm:p-6 lg:col-span-3">
            <h3 id="top-heading" className="text-lg font-semibold text-slate-900 dark:text-white">Most downloaded</h3>
            <TopDownloads materials={library} linkState={{ back: { to: '/admin', label: 'Back to Admin' } }} />
          </section>
        </div>
      )}
    </section>
  );
};

export default LibrarySummary;
