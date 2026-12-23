import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import FileSheet from '../FileSheet';
import MaterialLink from '../MaterialLink';
import SemesterBinders from './SemesterBinders';
import { EASE, ENTER } from '../../utils/motion';
import { carrySheets, useSheetStyle } from '../../utils/transitions';
import { WispMascot } from '@/components/lightswind/wisp-mascot';

const Item = motion.li;
const Rising = motion.span;
const ON_SHELF = 3;
// How far each sheet is pushed down behind the binders, and how it leans.
const REST = [{ y: '6%', rotate: -3 }, { y: '0%', rotate: 1.5 }, { y: '8%', rotate: -1 }];
const STANDING = 'block rounded-xl transition-transform duration-200 hover:-translate-y-2.5 focus-visible:-translate-y-2.5 data-[out]:-translate-y-2.5 motion-reduce:transition-none';

// Everything rises once per visit. Whoever comes back finds the shelf standing, so a file can fly home to it.
let risen = false;

/** How many files each semester has. A file can be without one. */
const bySemester = (items) => items?.reduce((all, { semester }) => (semester ? { ...all, [semester]: (all[semester] || 0) + 1 } : all), {});

const ShelfSheet = ({ material }) => (
  <FileSheet category={material.category} alwaysLight size="lg" style={useSheetStyle(material.id, 'shelf')}>
    <span className="absolute inset-x-3 top-10 block text-sm font-semibold leading-snug">
      <span className="line-clamp-4 [overflow-wrap:anywhere] [text-wrap:balance]">{material.title}</span>
    </span>
  </FileSheet>
);

/** The place that is still free, while there are only a few files. */
const FreePlace = ({ upload }) => (
  <Link {...upload} className={`${STANDING} aspect-[3/4] border-2 border-dashed border-brand-300 bg-brand-800 p-3 text-sm font-semibold leading-snug text-white`}>
    <Plus size={18} className="-ml-1 mb-2.5" aria-hidden="true" />
    Your notes here<span className="sr-only">, upload a file</span>
  </Link>
);

/**
 * The shelf the site is named after: a binder for each semester, and behind them Wisp and a few files.
 * `library` holds all files, the most downloaded first, and is missing until they are loaded. `found`
 * holds the files that match, and is missing when nothing is searched. `upload` is where that link leads.
 */
const LibraryShelf = ({ library, found, query, mood, upload }) => {
  // The semester that is pointed at, on a file and on a binder.
  const [file, setFile] = useState(null);
  const [binder, setBinder] = useState(null);
  const [rising] = useState(() => !risen);
  useEffect(() => {
    risen = true;
  }, []);
  const held = useMemo(() => bySemester(library), [library]);
  const matches = useMemo(() => bySemester(found), [found]);

  const items = found || library;
  const shown = items?.slice(0, ON_SHELF) || [];
  const standing = shown.map((material) => ({ key: material.id, material }));
  if (items && shown.length < ON_SHELF) standing.push({ key: 'free' });

  return (
    <div className="shelf">
      {/* Cut off at the foot of the shelf, so they can rise from behind it. */}
      <div className="absolute inset-0 [clip-path:inset(-100vh_-100vw_0)]">
        {/* Comes up last, from below the shelf, so it is never seen before the binders stand. */}
        <Rising
          initial={rising && { y: '250%' }}
          animate={{ y: 0 }}
          transition={{ ...ENTER, delay: 0.45 }}
          className="shelf-wisp"
          data-happy={mood === 'happy' || undefined}
          aria-hidden="true"
        >
          <WispMascot tone="paper" mood={mood} className="h-auto w-full" />
        </Rising>

        <ul aria-label={found ? 'Matching files' : 'Most downloaded files'} className="shelf-sheets">
          <AnimatePresence mode="popLayout" initial={rising}>
            {standing.map(({ key, material }, index) => (
              <Item
                key={key}
                layout="position"
                initial={{ y: found ? '130%' : '300%', rotate: 0 }}
                animate={found ? { y: '0%', rotate: REST[index].rotate / 2 } : REST[index]}
                exit={{ y: '130%', transition: { duration: 0.18, ease: EASE } }}
                transition={{ ...ENTER, delay: found ? index * 0.03 : 0.2 + index * 0.05 }}
              >
                {material ? (
                  <MaterialLink
                    id={material.id}
                    place="shelf"
                    className={STANDING}
                    data-out={(binder && binder === material.semester) || undefined}
                    onPointerEnter={() => setFile(material.semester)}
                    onPointerLeave={() => setFile(null)}
                    onFocus={() => setFile(material.semester)}
                    onBlur={() => setFile(null)}
                  >
                    <ShelfSheet material={material} />
                  </MaterialLink>
                ) : <FreePlace upload={upload} />}
              </Item>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      <SemesterBinders
        held={held}
        matches={matches}
        query={query}
        raised={file}
        rising={rising}
        onPoint={setBinder}
        // Its files on the shelf become the first rows of the results.
        onOpen={(semester) => carrySheets(shown.filter((material) => material.semester === semester).map(({ id }) => ({ place: 'shelf', id })))}
      />
    </div>
  );
};

export default LibraryShelf;
