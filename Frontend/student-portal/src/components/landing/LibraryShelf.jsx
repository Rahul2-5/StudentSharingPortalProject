import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import FileSheet from '../FileSheet';
import MaterialLink from '../MaterialLink';
import ShelfFolder from './ShelfFolder';
import { EASE, ENTER } from '../../utils/motion';
import { useSheetStyle } from '../../utils/transitions';

const Item = motion.li;
const ON_SHELF = 6;
// How far each sheet is pushed down behind the shelf, so the row looks handled rather than lined up.
const REST = ['36%', '20%', '30%', '12%', '26%', '18%'];

const ShelfSheet = ({ material }) => (
  <FileSheet category={material.category} alwaysLight size="lg" className="!rounded-b-none" style={useSheetStyle(material.id, 'shelf')}>
    <span className="absolute inset-x-3 top-12 block text-[15px] font-semibold leading-snug">
      <span className="line-clamp-4 [overflow-wrap:anywhere]">{material.title}</span>
    </span>
  </FileSheet>
);

/** What stands there before anybody has shared a file. */
const BlankSheets = () => (
  <div className="relative mx-auto flex h-[236px] max-w-7xl items-end gap-4 overflow-hidden px-5 sm:px-6 lg:px-8" aria-hidden="true">
    {['PDF', 'PPT', 'IMAGE', 'OTHER'].map((category, index) => (
      <div key={category} className="w-36 shrink-0" style={{ transform: `translateY(${REST[index]})` }}>
        <FileSheet category={category} alwaysLight size="lg" className="!rounded-b-none" />
      </div>
    ))}
  </div>
);

/** Real files from the library standing on a shelf. They stand up straight when they match a search. */
const LibraryShelf = ({ items, matching, ready, mood }) => {
  const shown = items.slice(0, ON_SHELF);

  return (
    <div className="relative">
      <ShelfFolder mood={mood} />
      {ready && shown.length === 0 && !matching ? <BlankSheets /> : (
        <div className="relative h-[236px] overflow-x-auto overflow-y-hidden [scrollbar-width:none]">
          {/* The room at the end of the list is where the folder stands. */}
          <ul
            aria-label={matching ? 'Matching files' : 'Most downloaded files'}
            className="mx-auto flex h-full max-w-7xl items-end gap-4 px-5 after:h-full after:w-[196px] after:shrink-0 sm:px-6 sm:after:w-[248px] lg:px-8 lg:after:w-64"
          >
            <AnimatePresence mode="popLayout">
              {shown.map((material, index) => (
                <Item
                  key={material.id}
                  layout="position"
                  initial={{ y: '112%' }}
                  animate={{ y: matching ? '8%' : REST[index] }}
                  exit={{ y: '112%', transition: { duration: 0.18, ease: EASE } }}
                  transition={{ ...ENTER, delay: matching ? index * 0.02 : 0.1 + index * 0.05 }}
                  className="w-36 shrink-0"
                >
                  <MaterialLink
                    id={material.id}
                    place="shelf"
                    className="block rounded-t-xl transition-transform duration-200 hover:-translate-y-3 focus-visible:-translate-y-3 motion-reduce:transition-none"
                  >
                    <ShelfSheet material={material} />
                  </MaterialLink>
                </Item>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}
    </div>
  );
};

export default LibraryShelf;
