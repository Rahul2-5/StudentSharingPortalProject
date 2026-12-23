import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import FileSheet from '../FileSheet';
import Stamp from '../Stamp';
import { panelSecondaryButton } from '../ui/buttons';
import { EASE } from '../../utils/motion';
import { cn } from '@/components/lib/utils';
import { ExclusiveTab } from '@/components/lightswind/exclusive-tab';

const Sheet = motion.div;
const SHEETS = 3;
const TILT = [-11, 7, -5];

/** The latest uploads stand on the shelf, each with the stamp it was given. */
const StampedSheet = ({ item, index }) => (
  <Sheet
    layout="position"
    initial={{ y: 60, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    exit={{ y: 60, opacity: 0, transition: { duration: 0.2, ease: EASE } }}
    transition={{ type: 'spring', stiffness: 190, damping: 23, delay: index * 0.05 }}
    className={`relative w-28 lg:w-32 ${index === SHEETS - 1 ? 'hidden lg:block' : ''}`}
  >
    <FileSheet category={item.materialCategory} alwaysLight size="lg" className="!rounded-b-none" />
    <Stamp type={item.type} score={item.score} tilt={TILT[index]} delay={0.35 + index * 0.12} />
  </Sheet>
);

const NoticesHeader = ({ items, unread, show, onShow, onMarkAll, ready, failed }) => (
  <header className="ledge squared overflow-hidden rounded-3xl pb-3 text-white">
    <div className="flex items-end justify-between gap-10 px-5 sm:px-8">
      <div className="min-w-0 flex-1 pb-5 pt-6 sm:pb-7 sm:pt-8">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Notifications</h1>
        <p role="status" className="mt-2 min-h-6 text-base text-brand-100">
          {ready ? (unread > 0 ? `${unread} unread` : items.length > 0 && 'You’ve read everything') : !failed && 'Loading notifications…'}
        </p>
        {(!ready || items.length > 0) && (
          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <ExclusiveTab
              label="Show"
              options={[{ value: 'all', label: 'All', count: ready ? items.length : undefined }, { value: 'unread', label: 'Unread', count: ready ? unread : undefined }]}
              value={show}
              onChange={onShow}
              className="w-36 sm:w-56"
            />
            {unread > 0 && (
              <button type="button" onClick={onMarkAll} className={cn(panelSecondaryButton, 'h-12 whitespace-nowrap rounded-2xl px-3 py-0 sm:px-4')}>
                Mark all as read
              </button>
            )}
          </div>
        )}
      </div>
      <div className="hidden shrink-0 gap-4 self-end md:flex" aria-hidden="true">
        <AnimatePresence initial>
          {items.slice(0, SHEETS).map((item, index) => <StampedSheet key={item.id} item={item} index={index} />)}
        </AnimatePresence>
      </div>
    </div>
  </header>
);

export default NoticesHeader;
