import React from 'react';

export const primaryButton = 'inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-700';

export const MaterialGrid = ({ children, className = 'lg:grid-cols-3' }) => (
  <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${className}`}>{children}</div>
);

export const SkeletonGrid = ({ count, className }) => (
  <div role="status">
    <span className="sr-only">Loading materials…</span>
    <MaterialGrid className={className}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="surface h-64 animate-pulse rounded-3xl p-5" aria-hidden="true">
          <div className="h-14 w-11 rounded-md bg-slate-200 dark:bg-slate-700" />
          <div className="mt-5 h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mt-3 h-4 w-1/2 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
      ))}
    </MaterialGrid>
  </div>
);

export const Notice = ({ title, children, action }) => (
  <div className="surface rounded-3xl px-6 py-14 text-center">
    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-base text-slate-600 [text-wrap:balance] dark:text-slate-400">{children}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);
