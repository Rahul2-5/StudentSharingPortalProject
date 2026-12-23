import React, { useEffect } from 'react';
import { useRouteError } from 'react-router-dom';
import WispFolder from '../components/ui/WispFolder';
import { primaryButton } from '../components/ui/buttons';
import usePageTitle from '../hooks/usePageTitle';

/** In place of a page that broke, or whose code couldn't be fetched. */
const CrashPage = () => {
  const error = useRouteError();
  usePageTitle('Page not loaded');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--page)] px-6 py-12 text-center">
      <WispFolder mood="surprised" />
      <h1 className="mt-8 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">This page couldn’t be shown</h1>
      <p className="mt-3 max-w-md text-balance text-base text-slate-600 dark:text-slate-400">Check your connection and reload the page</p>
      <button type="button" onClick={() => window.location.reload()} className={`${primaryButton} mt-8`}>Reload page</button>
    </main>
  );
};

export default CrashPage;
