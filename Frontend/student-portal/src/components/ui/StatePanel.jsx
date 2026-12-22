import React from 'react';
import { Loader2 } from 'lucide-react';
import WispFolder from './WispFolder';

/**
 * What a list or a page shows when it has nothing to show, with Wisp in the empty folder.
 * The mood says why: "idle" when nothing is there, "sleepy" when nothing has happened yet,
 * "happy" when the work is done, "surprised" when something went wrong.
 */
export const EmptyState = ({ title, children, action, mood = 'idle', as = 'h3', className = '' }) => {
  const Heading = as;
  return (
    <div className={`flex flex-col items-center px-6 py-12 text-center ${className}`}>
      <WispFolder mood={mood} />
      <Heading className="mt-6 max-w-full text-xl font-semibold text-slate-900 [overflow-wrap:anywhere] dark:text-white">{title}</Heading>
      {children && <p className="mt-2 max-w-md text-balance text-base text-slate-600 dark:text-slate-400">{children}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
};

export const FullscreenSpinner = () => (
  <div className="flex min-h-screen items-center justify-center bg-[var(--page)]">
    <Loader2 className="h-9 w-9 animate-spin text-brand-600 dark:text-brand-400" aria-hidden="true" />
    <span role="status" className="sr-only">Loading</span>
  </div>
);
