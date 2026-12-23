import React from 'react';
import { motion } from 'framer-motion';
import useMedia from '../../hooks/useMedia';
import { WispMascot } from '@/components/lightswind/wisp-mascot';
import { ENTER } from '../../utils/motion';

const Rising = motion.span;
const FRONT = 'absolute bg-brand-600/80 backdrop-blur-[7px]';

/**
 * The folder at the end of the shelf, with Wisp in it. It stands up a little when a search finds something.
 * On a narrow screen the files stand in front of it, until the shelf is scrolled to the end.
 */
const ShelfFolder = ({ mood }) => {
  const small = useMedia('(max-width: 639px)');
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-7xl" aria-hidden="true">
      <div className="absolute bottom-0 right-5 h-36 w-44 [clip-path:inset(-100vh_-100vw_0)] sm:right-6 sm:h-40 sm:w-56 lg:right-8">
        <span className="absolute inset-0 rounded-tr-3xl bg-brand-700" />
        <span className="absolute bottom-full left-0 h-5 w-[38%] rounded-t-2xl bg-brand-700" />
        <Rising
          initial={{ y: 240 }}
          animate={{ y: mood === 'happy' ? -20 : 0 }}
          transition={{ ...ENTER, delay: 0.1 }}
          className="absolute bottom-[72px] left-1/2 -ml-[100px] block sm:bottom-[52px] sm:-ml-[130px]"
        >
          <WispMascot size={small ? 200 : 260} tone="paper" mood={mood} />
        </Rising>
        <span className={`${FRONT} inset-x-0 bottom-0 h-32 rounded-tl-3xl`} />
        <span className={`${FRONT} bottom-32 right-0 h-5 w-[56%] rounded-t-2xl`} />
      </div>
    </div>
  );
};

export default ShelfFolder;
