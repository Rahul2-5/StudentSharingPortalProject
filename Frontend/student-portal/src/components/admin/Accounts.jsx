import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { fieldClass, primaryButton } from './styles';
import { formatDate } from '../../utils/dates';
import { initialOf } from '../../utils/names';
import { EntityGrid, sortRows } from '@/components/lightswind/entity-grid';

const Missing = ({ label }) => <><span className="hidden xl:inline" aria-hidden="true">–</span><span className="xl:sr-only">{label}</span></>;

const columnsFor = (uploadCounts) => [
  {
    key: 'name',
    label: 'Name',
    sortValue: (account) => account.name,
    sortLabels: ['Name, A to Z', 'Name, Z to A'],
    className: 'xl:w-[32%]',
    cell: (account) => (
      <div className="flex items-center gap-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 font-display text-base font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-100" aria-hidden="true">
          {initialOf(account.name)}
        </span>
        <div className="min-w-0">
          <p className="[overflow-wrap:anywhere] text-base font-semibold leading-snug text-slate-900 dark:text-white">{account.name}</p>
          <p className="[overflow-wrap:anywhere] text-slate-600 dark:text-slate-400">{account.email}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'role',
    label: 'Role',
    sortValue: (account) => account.role,
    sortLabels: ['Admins first', 'Students first'],
    className: 'mr-4 mt-1.5 inline-block xl:mr-0 xl:mt-0',
    cell: (account) => account.role === 'ADMIN'
      ? <span className="inline-block rounded-lg bg-brand-100 px-2.5 py-1 font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-100">Admin</span>
      : 'Student',
  },
  {
    key: 'program',
    label: 'Program and college',
    sortValue: (account) => [account.program, account.college].filter(Boolean).join(', '),
    sortLabels: ['Program, A to Z', 'Program, Z to A'],
    className: 'mr-4 mt-1.5 inline-block break-words xl:mr-0 xl:mt-0 xl:max-w-[240px]',
    cell: (account) => [account.program, account.college].filter(Boolean).join(', ') || <Missing label="Program not set" />,
  },
  {
    key: 'semester',
    label: 'Semester',
    sortValue: (account) => account.semester,
    sortLabels: ['Semester, low to high', 'Semester, high to low'],
    className: 'mr-4 mt-1.5 inline-block tabular-nums xl:mr-0 xl:mt-0',
    cell: (account) => account.semester ? <><span className="xl:hidden">Semester </span>{account.semester}</> : <Missing label="No semester" />,
  },
  {
    key: 'uploads',
    label: 'Uploads',
    descFirst: true,
    sortValue: (account) => (uploadCounts ? uploadCounts.get(account.id) || 0 : null),
    sortLabels: ['Fewest uploads', 'Most uploads'],
    className: 'mr-4 mt-1.5 inline-block tabular-nums xl:mr-0 xl:mt-0',
    cell: (account) => {
      if (!uploadCounts) return <Missing label="Uploads not loaded" />;
      const count = uploadCounts.get(account.id) || 0;
      return <>{count}<span className="xl:hidden"> {count === 1 ? 'upload' : 'uploads'}</span></>;
    },
  },
  {
    key: 'createdAt',
    label: 'Joined',
    descFirst: true,
    sortValue: (account) => (account.createdAt ? new Date(account.createdAt).getTime() : null),
    sortLabels: ['Joined first', 'Joined last'],
    className: 'mt-1.5 inline-block whitespace-nowrap tabular-nums xl:mt-0',
    cell: (account) => account.createdAt ? <><span className="xl:hidden">Joined </span>{formatDate(account.createdAt)}</> : <Missing label="Join date unknown" />,
  },
];

/** Everyone with an account. The backend can only list them, so there is nothing to select or suspend. */
const Accounts = ({ query, uploads }) => {
  const accounts = query.data;
  const [text, setText] = useState('');
  const [role, setRole] = useState('');
  const [sort, setSort] = useState({ key: 'createdAt', desc: true });

  const columns = useMemo(() => {
    if (!uploads) return columnsFor(null);
    const counts = new Map();
    uploads.forEach((item) => counts.set(item.uploaderId, (counts.get(item.uploaderId) || 0) + 1));
    return columnsFor(counts);
  }, [uploads]);

  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const found = (accounts || []).filter((account) => {
    const about = [account.name, account.email, account.program, account.college].filter(Boolean).join(' ').toLowerCase();
    return words.every((word) => about.includes(word));
  });
  const rows = sortRows(found.filter((account) => !role || account.role === role), columns, sort);
  const count = (value) => found.filter((account) => account.role === value).length;

  let body;
  if (query.isLoading) {
    body = <div className="h-48 animate-pulse bg-[var(--surface-muted)]" aria-hidden="true" />;
  } else if (query.isError) {
    body = (
      <div className="px-6 py-14 text-center">
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">The accounts couldn’t be loaded</h3>
        <button type="button" onClick={() => query.refetch()} className={`${primaryButton} mt-6`}>Try again</button>
      </div>
    );
  } else if (rows.length === 0) {
    body = (
      <div className="px-6 py-14 text-center">
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">No account matches</h3>
        <button type="button" onClick={() => { setText(''); setRole(''); }} className={`${primaryButton} mt-6`}>Clear filters</button>
      </div>
    );
  } else {
    body = (
      <EntityGrid
        label="Accounts"
        columns={columns}
        rows={rows}
        rowId={(account) => account.id}
        rowName={(account) => account.name}
        sort={sort}
        onSort={setSort}
        resetKey={`${text} ${role} ${sort.key} ${sort.desc}`}
      />
    );
  }

  return (
    <section aria-labelledby="accounts-heading">
      <div className="surface overflow-hidden rounded-3xl">
        <div className="flex flex-col gap-3 border-b border-[var(--line)] px-4 py-4 sm:px-6 lg:flex-row lg:items-center">
          <h2 id="accounts-heading" className="mr-auto text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
            <span role="status">{accounts ? `${rows.length.toLocaleString('en-IN')} ${rows.length === 1 ? 'account' : 'accounts'}` : 'Accounts'}</span>
          </h2>
          <div className="flex flex-wrap gap-2 sm:flex-nowrap">
            <div className="relative w-full sm:min-w-0 sm:flex-1 lg:w-64 lg:flex-none">
              <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <input
                type="search"
                autoComplete="off"
                aria-label="Search accounts by name, email, program or college"
                placeholder="Name, email or college"
                value={text}
                onChange={(event) => setText(event.target.value)}
                className={`${fieldClass} w-full pl-10 pr-3`}
              />
            </div>
            <select aria-label="Role" value={role} onChange={(event) => setRole(event.target.value)} className={`${fieldClass} min-w-0 flex-1 px-2.5 sm:flex-none`}>
              <option value="">All roles</option>
              <option value="STUDENT">Students ({count('STUDENT')})</option>
              <option value="ADMIN">Admins ({count('ADMIN')})</option>
            </select>
          </div>
        </div>
        {body}
      </div>
    </section>
  );
};

export default Accounts;
