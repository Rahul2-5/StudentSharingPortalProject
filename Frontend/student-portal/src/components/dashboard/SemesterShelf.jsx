import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GlassFolder } from '@/components/lightswind/glass-folder';
import FileSheet from '../FileSheet';

const countLabel = (count) => `${count} material${count === 1 ? '' : 's'}`;

/** One folder per semester that has materials. The student's own semester comes first. */
const buildFolders = (materials, userSemester) => {
  const bySemester = new Map();
  materials.forEach((material) => {
    if (!material.semester) return;
    bySemester.set(material.semester, [...(bySemester.get(material.semester) || []), material]);
  });

  // No semesters filled in on any upload: one folder still leads to everything.
  if (bySemester.size === 0) return [{ key: 'all', name: 'All materials', to: '/search', items: materials }];

  const isMine = (semester) => String(semester) === String(userSemester);
  return [...bySemester]
    .sort(([a], [b]) => Number(isMine(b)) - Number(isMine(a)) || a - b)
    .map(([semester, items]) => ({
      key: semester,
      name: `Semester ${semester}`,
      to: `/search?semester=${semester}`,
      items,
      mine: isMine(semester),
    }));
};

const MotionItem = motion.li;

// Folders share one row and shrink to fit. If they still don't fit, the row scrolls while the
// ledge, drawn as the row's own background, stays put.
const ROW = 'flex snap-x scroll-px-6 gap-4 overflow-x-auto px-6 pb-3 pt-14 [scrollbar-color:rgb(255_255_255/35%)_transparent] [scrollbar-width:thin] md:px-8';
const LEDGE = 'bg-[linear-gradient(to_top,#3730a3_0,#3730a3_10px,#6366f1_10px,#6366f1_12px,transparent_12px)]';
const FOLDER = 'min-w-[126px] max-w-[176px] flex-1 snap-start';

const SemesterShelf = ({ materials, userSemester, isLoading }) => {
  if (!isLoading && materials.length === 0) {
    return <p className="px-6 pb-8 pt-4 text-sm text-brand-100 md:px-8">No folders yet. The first approved upload starts the shelf.</p>;
  }

  return (
    <ul aria-label="Materials by semester" aria-busy={isLoading} className={`${ROW} ${LEDGE}`}>
      {isLoading
        ? [1, 2, 3].map((item) => (
          <li key={item} className={FOLDER}><span className="block h-28 animate-pulse rounded-2xl bg-white/15" /></li>
        ))
        : buildFolders(materials, userSemester).map((folder, index) => (
          <MotionItem
            key={folder.key}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24, delay: index * 0.05 }}
            className={FOLDER}
          >
            <Link to={folder.to} className="group/folder block rounded-2xl focus-visible:!outline-white">
              <GlassFolder
                className="w-full"
                highlighted={folder.mine}
                sheets={folder.items.slice(0, 3).map((item) => (
                  <FileSheet key={item.id} category={item.category} alwaysLight className="!h-16 !w-10 !items-start" />
                ))}
              >
                {folder.mine && <span className="mb-auto text-xs font-medium text-brand-700">Your semester</span>}
                <span className="whitespace-nowrap font-display text-base font-semibold leading-tight">{folder.name}</span>
                <span className={`text-xs ${folder.mine ? 'text-brand-800' : 'text-brand-100'}`}>{countLabel(folder.items.length)}</span>
              </GlassFolder>
            </Link>
          </MotionItem>
        ))}
    </ul>
  );
};

export default SemesterShelf;
