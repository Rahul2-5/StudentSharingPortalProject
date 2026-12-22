import React from 'react';
import SemesterStrip from '../SemesterStrip';
import { initialOf } from '../../utils/names';

/** An index card that shows what the student has typed so far. The raised tab is their semester. */
const StudentCard = ({ name, program, college, semester }) => {
  const line = (value, placeholder) => (
    <span className={`block truncate text-sm ${value ? 'text-slate-700' : 'text-slate-500'}`}>{value || placeholder}</span>
  );

  return (
    <span className="flex h-[332px] flex-col">
      <SemesterStrip semester={semester} />
      <span className="flex flex-1 items-start gap-3 rounded-2xl bg-white p-5">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold text-white ${name ? 'bg-brand-700' : 'bg-brand-100'}`}>
          {initialOf(name)}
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
