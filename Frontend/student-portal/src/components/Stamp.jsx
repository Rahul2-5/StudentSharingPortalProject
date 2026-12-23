import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { KINDS } from './notifications/kinds';
import { EASE } from '../utils/motion';

const Ink = motion.span;

/**
 * A rubber stamp that lands on a sheet of paper. `type` is a notification type. It lands when it comes
 * into view, unless `landed` says when.
 */
const Stamp = ({ type, score, tilt = -7, delay = 0, landed, className = '' }) => {
  const { stamp, ink } = KINDS[type];
  const up = { scale: 1.5, opacity: 0, rotate: tilt };
  const down = { scale: 1, opacity: 1, rotate: tilt };
  const landing = landed === undefined ? { whileInView: down, viewport: { once: true, amount: 0.8 } } : { animate: landed ? down : up };
  return (
    <Ink
      initial={up}
      {...landing}
      transition={{ duration: 0.22, ease: EASE, delay }}
      className={`absolute inset-x-0 top-[44%] mx-auto flex w-max items-center gap-1 rounded-lg border-[3px] bg-white/75 px-2 py-0.5 font-display text-lg font-bold ${ink} ${className}`}
    >
      {stamp || <>{score}<Star size={16} className="fill-current" /></>}
    </Ink>
  );
};

export default Stamp;
