import React from 'react';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

/** The index tabs on top of a student card. The raised one is the student's semester. */
const SemesterStrip = ({ semester, className = '' }) => (
  <span className={`relative mx-5 flex h-8 shrink-0 text-sm font-semibold ${className}`}>
    {SEMESTERS.map((number) => (
      <span key={number} className="flex flex-1 items-center justify-center rounded-t-lg bg-white/10 text-brand-200">{number}</span>
    ))}
    <span
      className={`absolute inset-y-0 left-0 flex w-[12.5%] items-center justify-center rounded-t-lg bg-white text-brand-700 transition-[transform,opacity] duration-300 motion-reduce:transition-none ${semester ? '' : 'opacity-0'}`}
      style={{ transform: `translateX(${((semester || 1) - 1) * 100}%)` }}
    >
      {semester}
    </span>
  </span>
);

export default SemesterStrip;
