import React from 'react';

const STATUSES = {
  APPROVED: { label: 'Approved', tone: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
  PENDING: { label: 'Waiting for approval', tone: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' },
  REJECTED: { label: 'Not approved', tone: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200' },
};

/** Where an upload stands with the admins. */
const StatusPill = ({ status }) => {
  const { label, tone } = STATUSES[status] || STATUSES.PENDING;
  return <span className={`inline-block rounded-lg px-2.5 py-1 text-sm font-semibold ${tone}`}>{label}</span>;
};

export default StatusPill;
