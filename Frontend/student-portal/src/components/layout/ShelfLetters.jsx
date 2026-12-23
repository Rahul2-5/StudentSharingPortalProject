import React, { useId } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LETTERS } from '../logoPaths';
import { ENTER } from '../../utils/motion';
import { Dock } from '@/components/lightswind/dock';

const Row = motion.nav;
const Rising = motion.span;
const RISE = { down: { y: '110%' }, up: (index) => ({ y: 0, transition: { ...ENTER, delay: index * 0.04 } }) };

// The letters as they stand on the shelf: from the top of the S to the line that all of them stand on.
const TOP = 193;
const FOOT = 448;
const TONES = ['#6366f1', '#4f46e5', '#818cf8', '#6366f1', '#4f46e5', '#818cf8', '#6366f1', '#4f46e5'];

/** One letter, cut from thick board, with the light from the left. */
const Letter = ({ x, width, path, tone }) => {
  const id = useId();
  return (
    <svg viewBox={`${x} ${TOP} ${width} ${FOOT - TOP}`} className="letter-shape" aria-hidden="true">
      <defs>
        <clipPath id={`${id}-cut`}><path d={path} clipRule="evenodd" /></clipPath>
        <linearGradient id={`${id}-light`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.6" stopColor="#06060e" stopOpacity="0" />
          <stop offset="1" stopColor="#06060e" stopOpacity="0.26" />
        </linearGradient>
      </defs>
      <g fillRule="evenodd">
        <path d={path} transform="translate(8 0)" fill="#1e1b4b" />
        <path d={path} fill="#c7d2fe" />
        <g clipPath={`url(#${id}-cut)`}>
          <path d={path} transform="translate(1.5 1.5)" fill={tone} />
          <path d={path} fill={`url(#${id}-light)`} />
        </g>
      </g>
    </svg>
  );
};

/**
 * The name of the site on a shelf. It has eight letters and there are eight semesters, so each letter
 * opens one. On a phone "Sem" and "Shelf" stand on a shelf each.
 */
const ShelfLetters = () => (
  <Row aria-label="Semesters" initial="down" whileInView="up" viewport={{ once: true, amount: 0.4 }} className="[container-type:inline-size]">
    <Dock reach={320} lift={22} className="letters">
      {LETTERS.map(({ x, width, path }, index) => {
        const before = LETTERS[index - 1];
        return (
          <li key={x} className="letter-slot" style={{ '--w': width, '--gap': before ? x - before.x - before.width : 0 }}>
            <Link to={`/search?semester=${index + 1}`} replace={false} className="letter">
              {/* The first time they are on the screen, they come up from behind the board. */}
              <span className="letter-cut">
                <Rising variants={RISE} custom={index} className="block">
                  <Letter x={x} width={width} path={path} tone={TONES[index]} />
                </Rising>
              </span>
              <span className="letter-label">
                <span>Sem</span>{' '}
                <span className="letter-number">{index + 1}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </Dock>
  </Row>
);

export default ShelfLetters;
