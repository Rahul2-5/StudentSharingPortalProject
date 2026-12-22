import React from 'react';
import { Link } from 'react-router-dom';
import FileSheet from '../FileSheet';
import FileTypeBars from '../FileTypeBars';
import StatStrip from '../StatStrip';
import { ratingSummary } from '../../utils/uploadStats';

const TOP = 5;

/** The approved uploads in numbers. */
const LibrarySummary = ({ library, accounts, isLoading, isError }) => {
  const top = [...library]
    .filter((item) => item.downloadCount > 0)
    .sort((a, b) => b.downloadCount - a.downloadCount)
    .slice(0, TOP);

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
            {top.length === 0 ? (
              <p className="mt-2 text-base text-slate-600 dark:text-slate-400">Nothing has been downloaded yet.</p>
            ) : (
              <ol className="mt-3 space-y-1">
                {top.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/materials/${item.id}`}
                      state={{ back: { to: '/admin', label: 'Back to Admin' } }}
                      className="-mx-2 flex items-center gap-3.5 rounded-xl p-2 transition-colors hover:bg-[var(--surface-muted)]"
                    >
                      <FileSheet category={item.category} className="!h-10 !w-8 !p-1 !text-[9px]" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{item.title}</span>
                        {item.subject && <span className="block truncate text-sm text-slate-600 dark:text-slate-400">{item.subject}</span>}
                      </span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                        {item.downloadCount.toLocaleString('en-IN')}<span className="sr-only"> downloads</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
    </section>
  );
};

export default LibrarySummary;
