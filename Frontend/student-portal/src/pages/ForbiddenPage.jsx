import React from 'react';
import { Link } from 'react-router-dom';
import WispFolder from '../components/ui/WispFolder';
import { primaryButton } from '../components/ui/buttons';
import usePageTitle from '../hooks/usePageTitle';

const ForbiddenPage = () => {
  usePageTitle('For admins only');
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--page)] px-6 py-12 text-center">
      <WispFolder mood="shy" />
      <h1 className="mt-8 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">This page is for admins</h1>
      <p className="mt-3 max-w-md text-balance text-base text-slate-600 dark:text-slate-400">
        Your account can’t open it. If you think it should, talk to a portal admin.
      </p>
      <Link to="/dashboard" className={`${primaryButton} mt-8`}>Back to dashboard</Link>
    </main>
  );
};

export default ForbiddenPage;
