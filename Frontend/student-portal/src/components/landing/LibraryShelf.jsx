import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import FileSheet from '../FileSheet';

const Item = motion.li;
const ON_SHELF = 7;
// How far each sheet is pushed down behind the shelf, so the row looks handled rather than lined up.
const REST = ['36%', '20%', '30%', '12%', '26%', '18%', '34%'];
const SPRING = { type: 'spring', stiffness: 210, damping: 25 };

/** Real files from the library standing on a shelf. They stand up straight when they match a search. */
const LibraryShelf = ({ items, matching, ready }) => {
  const shown = items.slice(0, ON_SHELF);

  if (ready && shown.length === 0 && !matching) {
    return (
      <div className="mx-auto flex h-[236px] max-w-7xl items-end gap-4 overflow-hidden px-5 sm:px-6 lg:px-8" aria-hidden="true">
        {['PDF', 'PPT', 'IMAGE', 'OTHER'].map((category, index) => (
          <div key={category} className="w-36 shrink-0" style={{ transform: `translateY(${REST[index]})` }}>
            <FileSheet category={category} alwaysLight size="lg" className="!rounded-b-none" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="h-[236px] overflow-x-auto overflow-y-hidden [scrollbar-width:none]">
      <ul aria-label={matching ? 'Matching files' : 'Most downloaded files'} className="mx-auto flex h-full max-w-7xl items-end gap-4 px-5 after:-ml-3 after:w-1 after:shrink-0 sm:px-6 lg:px-8">
        <AnimatePresence mode="popLayout">
          {shown.map((material, index) => (
            <Item
              key={material.id}
              layout="position"
              initial={{ y: '112%' }}
              animate={{ y: matching ? '8%' : REST[index] }}
              exit={{ y: '112%', transition: { duration: 0.18, ease: [0.23, 1, 0.32, 1] } }}
              transition={{ ...SPRING, delay: matching ? index * 0.02 : 0.1 + index * 0.05 }}
              className="w-36 shrink-0 lg:w-40"
            >
              <Link
                to={`/materials/${material.id}`}
                className="block rounded-t-xl transition-transform duration-200 ease-out hover:-translate-y-3 focus-visible:-translate-y-3 focus-visible:!outline-white motion-reduce:transition-none"
              >
                <FileSheet category={material.category} alwaysLight size="lg" className="!rounded-b-none">
                  <span className="absolute inset-x-3 top-12 block text-[15px] font-semibold leading-snug">
                    <span className="line-clamp-4 [overflow-wrap:anywhere]">{material.title}</span>
                  </span>
                </FileSheet>
              </Link>
            </Item>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
};

export default LibraryShelf;
