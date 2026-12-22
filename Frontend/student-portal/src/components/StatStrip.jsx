import React from 'react';
import { CountUp } from '@/components/lightswind/count-up';

/** A row of up to four numbers. A value of null shows a dash. */
const StatStrip = ({ stats, pending = false, unavailable = false }) => (
  <dl className="surface grid grid-cols-2 rounded-3xl md:grid-cols-4 md:divide-x md:divide-[var(--line)]" aria-busy={pending}>
    {stats.map((stat) => (
      <div key={stat.label} className="flex flex-col-reverse justify-end px-4 py-4 sm:px-6 md:py-5">
        <dt className="text-sm text-slate-600 dark:text-slate-400">{stat.label}</dt>
        <dd className="font-display text-2xl font-semibold sm:text-3xl tracking-tight text-slate-900 dark:text-white">
          {pending || unavailable || stat.value === null
            ? <><span aria-hidden="true">–</span><span className="sr-only">Not available yet</span></>
            : <CountUp value={stat.value} decimals={stat.decimals} />}
        </dd>
      </div>
    ))}
  </dl>
);

export default StatStrip;
