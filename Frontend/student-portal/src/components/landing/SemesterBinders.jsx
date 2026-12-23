import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ENTER } from '../../utils/motion';
import { Dock } from '@/components/lightswind/dock';

const Item = motion.li;

// Each binder's colour and height, so the row looks collected rather than printed.
const BINDERS = [
  { tone: 'bg-brand-500', height: '98%' },
  { tone: 'bg-brand-600', height: '96%' },
  { tone: 'bg-brand-400', height: '100%' },
  { tone: 'bg-brand-700', height: '97%' },
  { tone: 'bg-brand-500', height: '99%' },
  { tone: 'bg-brand-600', height: '96%' },
  { tone: 'bg-brand-400', height: '98%' },
  { tone: 'bg-brand-700', height: '100%' },
];

const number = (count) => count.toLocaleString('en-IN');
const files = (count) => `${number(count)} ${count === 1 ? 'file' : 'files'}`;

/**
 * A ring binder for each semester. The more files the library holds for it, the thicker it is, and the
 * last one leans on the rest. `held` and `matches` are numbers of files by semester; both can be
 * missing, while the library loads and while nothing is searched. In a search, the binders with a match
 * are pulled out and count the matches. `raised` is the semester of the file that is pointed at, and
 * `rising` lets the binders come up one by one.
 */
const SemesterBinders = ({ held, matches, query, raised, rising, onPoint, onOpen }) => {
  const most = Math.max(1, ...Object.values(held || {}));

  return (
    <nav aria-label="Browse by semester" className="absolute inset-x-0 bottom-0 h-[var(--row)] [clip-path:inset(-100vh_-100vw_0)]">
      <Dock reach={150} lift={18} className="flex h-full items-end gap-[3px]">
        {BINDERS.map(({ tone, height }, index) => {
          const semester = index + 1;
          const count = (matches || held)?.[semester] || 0;
          let holds = '';
          if (count) holds = `, ${files(count)}`;
          else if (matches) holds = ', no matches';
          else if (held) holds = ', no files yet';

          return (
            <Item
              key={semester}
              initial={rising && { y: '110%' }}
              animate={{ y: 0 }}
              transition={{ ...ENTER, delay: index * 0.04 }}
              className="binder-slot"
              style={{ height, flexGrow: 1 + (0.4 * (held?.[semester] || 0)) / most }}
            >
              <Link
                to={`/search?${new URLSearchParams({ ...(matches && { q: query }), semester })}`}
                className="binder"
                data-out={(matches ? count > 0 : raised === semester) || undefined}
                data-dim={(matches && !count) || undefined}
                onClick={() => onOpen(semester)}
                onPointerEnter={() => onPoint(semester)}
                onPointerLeave={() => onPoint(null)}
                onFocus={() => onPoint(semester)}
                onBlur={() => onPoint(null)}
              >
                <span className={`binder-back ${tone}`} />
                <span className="binder-label">
                  <span className="binder-sem">Sem</span>{' '}
                  <span className="binder-number">{semester}</span>
                  <span className="binder-lines" />
                  {/* From three digits on, only the number fits. */}
                  {count > 0 && <span className="binder-count" aria-hidden="true">{count < 100 ? files(count) : number(count)}</span>}
                </span>
                <span className="sr-only">{holds}</span>
                <span className="binder-ring" />
              </Link>
            </Item>
          );
        })}
      </Dock>
    </nav>
  );
};

export default SemesterBinders;
