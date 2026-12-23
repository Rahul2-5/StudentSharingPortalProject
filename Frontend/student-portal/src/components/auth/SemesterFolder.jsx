import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GlassFolder } from '@/components/lightswind/glass-folder';
import { WispMascot } from '@/components/lightswind/wisp-mascot';
import FileSheet from '../FileSheet';
import StudentCard from './StudentCard';
import { EASE } from '../../utils/motion';

const Rising = motion.span;

const SHEETS = [
  { category: 'IMAGE', className: 'left-[65%] bottom-[92px] rotate-6' },
  { category: 'PDF', className: 'left-[4%] bottom-[84px] -rotate-6' },
  { category: 'PPT', className: 'left-[33%] bottom-[116px] -rotate-1' },
];

const rise = (index = 0) => ({
  initial: { y: 190, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 150, damping: 19, delay: 0.1 + index * 0.07 } },
  exit: { y: 190, opacity: 0, transition: { duration: 0.28, ease: EASE } },
});

/**
 * The folder on the sign-in panel. It holds loose sheets, or the student's card once there is one.
 * Given a mood, Wisp lives in it and looks out over whatever is in there. Its place follows the
 * sheets, which grow with the width of the folder.
 */
const SemesterFolder = ({ card, mood }) => (
  <GlassFolder
    size="lg"
    inside={(
      <>
        {mood && (
          <Rising
            initial={{ y: 260 }}
            animate={{ y: card ? -84 : 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 18, delay: card ? 0 : 0.3 }}
            className="pointer-events-auto absolute bottom-[92px] left-[61%] mb-[28.5%] block w-[38.6%]"
          >
            <WispMascot tone="paper" mood={mood} className="h-auto w-full" />
          </Rising>
        )}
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
      </>
    )}
  >
    <span className="font-display text-xl font-semibold lg:text-2xl">
      {card?.semester ? `Semester ${card.semester}` : 'Your semester'}
    </span>
  </GlassFolder>
);

export default SemesterFolder;
