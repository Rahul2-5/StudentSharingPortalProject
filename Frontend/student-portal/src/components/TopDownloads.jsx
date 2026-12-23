import React from 'react';
import FileSheet from './FileSheet';
import MaterialLink from './MaterialLink';
import { useSheetStyle } from '../utils/transitions';

const Sheet = ({ material }) => (
  <FileSheet category={material.category} className="!h-11 !w-9 !p-1" style={useSheetStyle(material.id, 'top')} />
);

/** The most downloaded files, in order. */
const TopDownloads = ({ materials, limit = 5 }) => {
  const top = materials
    .filter((item) => item.downloadCount > 0)
    .sort((a, b) => b.downloadCount - a.downloadCount)
    .slice(0, limit);

  if (top.length === 0) return <p className="mt-2 text-base text-slate-600 dark:text-slate-400">Nothing has been downloaded yet</p>;

  return (
    <ol className="mt-3 space-y-1">
      {top.map((item) => (
        <li key={item.id}>
          <MaterialLink
            id={item.id}
            place="top"
            className="-mx-2 flex items-center gap-3.5 rounded-xl p-2 transition-colors hover:bg-[var(--surface-muted)]"
          >
            <Sheet material={item} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{item.title}</span>
              {item.subject && <span className="block truncate text-sm text-slate-600 dark:text-slate-400">{item.subject}</span>}
            </span>
            <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
              {item.downloadCount.toLocaleString('en-IN')}<span className="sr-only"> downloads</span>
            </span>
          </MaterialLink>
        </li>
      ))}
    </ol>
  );
};

export default TopDownloads;
