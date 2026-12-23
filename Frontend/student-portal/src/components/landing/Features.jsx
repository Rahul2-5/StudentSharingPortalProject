import React from 'react';
import { motion } from 'framer-motion';
import { DeskBell, Keys, Lamp, PreviewWindow, RibbonSheet, SearchKey, StarRow } from './ShelfThings';
import useMedia from '../../hooks/useMedia';
import { ENTER } from '../../utils/motion';

const Place = motion.div;

/**
 * What else the site does, as six things on shelves that can be tried right here. `material` is a file
 * to look into, `onSearch` opens the search menu.
 */
const Features = ({ material, onSearch }) => {
  const touch = useMedia('(hover: none) and (pointer: coarse)');
  const things = [
    { id: 'preview', thing: <PreviewWindow material={material} />, title: 'Look before you download', text: 'PDFs and images open right in the browser' },
    { id: 'ratings', thing: <StarRow />, title: 'Rate what helped', text: 'One to five stars, and nobody sees who gave them' },
    { id: 'saved', thing: <RibbonSheet />, title: 'Save it for later', text: 'Bookmark a file and find it on your dashboard' },
    { id: 'news', thing: <DeskBell />, title: 'Hear back on your uploads', text: 'You’re told when one is approved, rejected or rated' },
    touch
      ? { id: 'keys', thing: <SearchKey onOpen={onSearch} />, title: 'Go anywhere', text: 'One menu searches the library and opens any page' }
      : { id: 'keys', thing: <Keys onOpen={onSearch} />, title: 'Skip the mouse', text: 'One shortcut searches the library and opens any page' },
    { id: 'theme', thing: <Lamp />, title: 'Light or dark', text: 'Switch whenever you like and it remembers your choice' },
  ];
  return (
    <ul className="things">
      {things.map(({ id, thing, title, text }, index) => (
        <li key={id} className="thing">
          {/* Each is set down on its shelf, from left to right, the first time the shelf is on the screen. */}
          <Place
            initial={{ opacity: 0, y: -24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ ...ENTER, delay: (index % 3) * 0.07 }}
            className="thing-place"
          >
            {thing}
          </Place>
          <div className="thing-board" aria-hidden="true" />
          <div className="px-2 pt-4 text-center [text-wrap:balance] sm:px-6 sm:pt-5">
            <h3 className="text-base font-semibold leading-snug text-slate-900 dark:text-white sm:text-xl">{title}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400 sm:text-base">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default Features;
