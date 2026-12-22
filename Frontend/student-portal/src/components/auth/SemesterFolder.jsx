import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GlassFolder } from '@/components/lightswind/glass-folder';
import FileSheet from '../FileSheet';
import StudentCard from './StudentCard';

const Rising = motion.span;

const SHEETS = [
  { category: 'IMAGE', className: 'left-[65%] bottom-[92px] rotate-6' },
  { category: 'PDF', className: 'left-[4%] bottom-[84px] -rotate-6' },
  { category: 'PPT', className: 'left-[33%] bottom-[116px] -rotate-1' },
];

const rise = (index = 0) => ({
  initial: { y: 190, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 150, damping: 19, delay: 0.1 + index * 0.07 } },
  exit: { y: 190, opacity: 0, transition: { duration: 0.28, ease: 'easeIn' } },
});

/** The folder on the sign-in panel. It holds loose sheets, or the student's card once there is one. */
const SemesterFolder = ({ card }) => (
  <GlassFolder
    size="lg"
    inside={(
      <AnimatePresence>
        {card ? (
          <Rising key="card" {...rise()} className="absolute inset-x-[5%] bottom-4 block">
            <StudentCard {...card} />
          </Rising>
        ) : (
          SHEETS.map(({ category, className }, index) => (
            <Rising key={category} {...rise(index)} className={`absolute block w-[31%] ${className}`}>
              <FileSheet category={category} alwaysLight size="lg" />
            </Rising>
          ))
        )}
      </AnimatePresence>
    )}
  >
    <span className="font-display text-xl font-semibold lg:text-2xl">
      {card?.semester ? `Semester ${card.semester}` : 'Your semester'}
    </span>
  </GlassFolder>
);

export default SemesterFolder;
