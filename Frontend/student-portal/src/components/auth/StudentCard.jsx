import React from 'react';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

/** An index card that shows what the student has typed so far. The raised tab is their semester. */
const StudentCard = ({ name, program, college, semester }) => {
  const line = (value, placeholder) => (
    <span className={`block truncate text-sm ${value ? 'text-slate-700' : 'text-slate-500'}`}>{value || placeholder}</span>
  );

  return (
    <span className="flex h-[332px] flex-col">
      <span className="relative mx-5 flex h-8 shrink-0 text-sm font-semibold">
        {SEMESTERS.map((number) => (
          <span key={number} className="flex flex-1 items-center justify-center rounded-t-lg bg-white/10 text-brand-200">{number}</span>
        ))}
        <span
          className={`absolute inset-y-0 left-0 flex w-[12.5%] items-center justify-center rounded-t-lg bg-white text-brand-700 transition duration-300 ease-out motion-reduce:transition-none ${semester ? '' : 'opacity-0'}`}
          style={{ transform: `translateX(${((semester || 1) - 1) * 100}%)` }}
        >
          {semester}
        </span>
      </span>
      <span className="flex flex-1 items-start gap-3 rounded-2xl bg-white p-5">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold text-white ${name ? 'bg-brand-700' : 'bg-brand-100'}`}>
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1 space-y-0.5">
          <span className={`block truncate font-display text-lg font-semibold leading-snug ${name ? 'text-slate-900' : 'text-slate-500'}`}>
            {name || 'Your name'}
          </span>
          {line(program, 'Program')}
          {line(college, 'College')}
        </span>
      </span>
    </span>
  );
};

export default StudentCard;
