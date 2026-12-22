import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FILE_TYPES, hasOlderUploads, uploadsByMonth, uploadsByYear } from '../../utils/uploadStats';

const MAX_PLOT = 176;
const GAP = 2;
const MAX_BLOCK = 32;
// Shorter blocks have no room for a folded corner.
const FOLD_FROM = 14;
// Past this many in one column a block would be thinner than 4px, so each file type becomes one block.
const MAX_BLOCKS = 28;

const Block = motion.span;

const plural = (count) => `${count} ${count === 1 ? 'upload' : 'uploads'}`;

const Swatch = ({ color }) => <span className={`h-2.5 w-2.5 shrink-0 rounded-[3px] ${color}`} aria-hidden="true" />;

const blockSize = (tallest) => Math.min(MAX_BLOCK, (MAX_PLOT - GAP * (tallest - 1)) / tallest);

/** What a column is made of, from the baseline up. */
const blocksOf = (column, tallest) => {
  const single = tallest <= MAX_BLOCKS;
  const size = blockSize(tallest);
  return FILE_TYPES.flatMap(({ key, color }) => {
    const count = column.counts[key];
    if (!count) return [];
    if (!single) return [{ key, color, height: Math.max(2, (count / tallest) * MAX_PLOT - GAP) }];
    return Array.from({ length: count }, (_, index) => ({ key: `${key}-${index}`, color, height: size }));
  });
};

const Tooltip = ({ column, align }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute bottom-full z-20 mb-1 hidden w-max rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-left text-sm shadow-lg group-hover:block ${align}`}
  >
    <span className="block font-semibold text-slate-900 dark:text-white">{plural(column.total)}</span>
    <span className="block text-slate-600 dark:text-slate-400">{column.name}</span>
    {FILE_TYPES.filter(({ key }) => column.counts[key]).map(({ key, label, color }) => (
      <span key={key} className="mt-1 flex items-center gap-2 text-slate-600 dark:text-slate-400">
        <Swatch color={color} />
        <span className="font-semibold text-slate-900 dark:text-white">{column.counts[key]}</span>
        {label}
      </span>
    ))}
  </span>
);

const ChartTable = ({ columns, types, firstHeading }) => (
  // Focusable, so the keyboard can scroll it sideways on a narrow phone.
  <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="Uploads table">
    <table className="w-full text-sm">
      <caption className="sr-only">Your uploads by {firstHeading.toLowerCase()} and file type</caption>
      <thead>
        <tr className="border-b border-[var(--line)] text-slate-600 dark:text-slate-400">
          <th scope="col" className="py-2 text-left font-medium">{firstHeading}</th>
          {types.map(({ key, label }) => <th key={key} scope="col" className="py-2 pl-3 text-right font-medium">{label}</th>)}
          <th scope="col" className="py-2 pl-3 text-right font-medium">Total</th>
        </tr>
      </thead>
      <tbody className="tabular-nums text-slate-900 dark:text-white">
        {columns.map((column) => (
          <tr key={column.key} className="border-b border-[var(--line)] last:border-0">
            <th scope="row" className="py-2 text-left font-normal">{column.name}</th>
            {types.map(({ key }) => <td key={key} className="py-2 pl-3 text-right">{column.counts[key]}</td>)}
            <td className="py-2 pl-3 text-right font-semibold">{column.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const toggle = 'text-sm font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300';

/** Uploads over time, stacked by file type. Every upload is one block, like a sheet on a pile. */
const UploadsChart = ({ uploads }) => {
  const [allYears, setAllYears] = useState(false);
  const [asTable, setAsTable] = useState(false);
  const older = hasOlderUploads(uploads);
  const byYear = older && allYears;
  const columns = byYear ? uploadsByYear(uploads) : uploadsByMonth(uploads);
  const tallest = Math.max(1, ...columns.map((column) => column.total));
  // A short pile gets a shorter chart, not a gap above it.
  const plotHeight = Math.max(3 * MAX_BLOCK, Math.min(MAX_PLOT, tallest * (blockSize(tallest) + GAP)));
  const types = FILE_TYPES.filter(({ key }) => columns.some((column) => column.counts[key]));
  const shown = columns.reduce((sum, column) => sum + column.total, 0);

  return (
    <section className="surface flex h-full flex-col rounded-3xl p-5 sm:p-6" aria-labelledby="over-time-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
        <h3 id="over-time-heading" className="text-lg font-semibold text-slate-900 dark:text-white">Uploads over time</h3>
        <div className="flex gap-5">
          {older && (
            <button type="button" onClick={() => setAllYears((value) => !value)} className={toggle}>
              {allYears ? 'Show last 12 months' : 'Show all years'}
            </button>
          )}
          <button type="button" onClick={() => setAsTable((value) => !value)} className={toggle}>
            {asTable ? 'Show chart' : 'Show table'}
          </button>
        </div>
      </div>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        {byYear ? `${plural(shown)} in all` : `${plural(shown)} in the last ${columns.length} months`}
      </p>

      {asTable ? <ChartTable columns={columns} types={types} firstHeading={byYear ? 'Year' : 'Month'} /> : (
        <>
          <ol className="mt-auto flex pt-6">
            {columns.map((column, index) => {
              const start = index < columns.length / 3;
              const end = index >= (columns.length * 2) / 3;
              return (
                <li key={column.key} className="group relative flex min-w-0 flex-1 flex-col items-center">
                  <span className="sr-only">
                    {column.name}: {plural(column.total)}
                    {column.total > 0 && ` (${types.filter(({ key }) => column.counts[key]).map(({ key, label }) => `${column.counts[key]} ${label}`).join(', ')})`}
                  </span>
                  {column.total > 0 && <Tooltip column={column} align={start ? 'left-0' : end ? 'right-0' : 'left-1/2 -translate-x-1/2'} />}
                  <span className="flex w-full flex-col items-center justify-end border-b border-slate-300 pb-px dark:border-slate-600" style={{ height: plotHeight + 26 }} aria-hidden="true">
                    {column.total > 0 && <span className="mb-1 text-sm font-semibold text-slate-900 dark:text-white">{column.total}</span>}
                    <span className="flex w-3/4 max-w-[44px] flex-col-reverse" style={{ gap: GAP }}>
                      {blocksOf(column, tallest).map((block, position) => (
                        <Block
                          key={block.key}
                          initial={{ opacity: 0, y: -14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25, delay: index * 0.03 + (position / tallest) * 0.3 }}
                          className={`relative block w-full rounded-[4px] transition-[filter] group-hover:brightness-110 ${block.color} ${
                            block.height >= FOLD_FROM ? '[clip-path:polygon(0_0,calc(100%-9px)_0,100%_9px,100%_100%,0_100%)]' : ''
                          }`}
                          style={{ height: block.height }}
                        >
                          {block.height >= FOLD_FROM && <span className="absolute right-0 top-0 h-[9px] w-[9px] rounded-bl-[3px] bg-white/45" />}
                        </Block>
                      ))}
                    </span>
                  </span>
                  <span className="mt-2 text-center text-xs leading-tight text-slate-600 dark:text-slate-400" aria-hidden="true">
                    {column.label}
                    <span className="block min-h-[1.25em]">{column.year}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-400" aria-label="Colours">
            {types.map(({ key, label, color }) => <li key={key} className="flex items-center gap-2"><Swatch color={color} />{label}</li>)}
          </ul>
        </>
      )}
    </section>
  );
};

export default UploadsChart;
