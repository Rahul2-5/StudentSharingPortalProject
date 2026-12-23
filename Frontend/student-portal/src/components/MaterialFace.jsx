import React from 'react';
import FileSheet from './FileSheet';
import { formatDate } from '../utils/dates';
import { useSheetStyle } from '../utils/transitions';
import { CardLight, CardTilt } from '@/components/lightswind/interactive-card';

const COVERS = {
  PDF: 'cover-lined [--cover:#ffe4e6] [--rule:#fdbac4] dark:[--cover:#3a1620] dark:[--rule:#5a2534]',
  PPT: 'cover-squared [--cover:#fef3c7] [--rule:#fbdf87] dark:[--cover:#36220f] dark:[--rule:#553718]',
  IMAGE: 'cover-dotted [--cover:#e0f2fe] [--rule:#8fd0f7] dark:[--cover:#122d3e] dark:[--rule:#1f4b66]',
  OTHER: 'cover-lined [--cover:#e0e7ff] [--rule:#bcc7fd] dark:[--cover:#24223f] dark:[--rule:#3a3768]',
};

const RISE = 'transition-transform duration-300 motion-safe:-rotate-3 motion-safe:group-hover:-translate-y-2.5 motion-safe:group-hover:rotate-0 motion-safe:group-has-[:focus-visible]:-translate-y-2.5 motion-safe:group-has-[:focus-visible]:rotate-0';

/**
 * The top half of a material card: its sheet standing in front of matching paper, then what it is.
 * The card around it is an InteractiveCard with the class `group`. Without a title it shows
 * placeholders, for the preview on the upload page.
 */
const MaterialFace = ({ material, place, title, corner, status }) => {
  const sheetStyle = useSheetStyle(material.id, place);
  return (
    <>
      <div className={`cover relative h-32 shrink-0 overflow-hidden rounded-t-[calc(1.5rem-1px)] ${COVERS[material.category] || COVERS.OTHER}`}>
        <CardLight className="dark:mix-blend-soft-light" />
        <span className={`absolute left-6 top-6 w-[88px] ${RISE}`} style={sheetStyle}>
          <CardTilt className="block drop-shadow-[0_6px_10px_rgb(22_23_32/18%)]">
            <FileSheet category={material.category} alwaysLight size="lg" className="!bg-white !text-sm ![--fold:22px]" />
          </CardTilt>
        </span>
        {corner && <span className="absolute right-4 top-4 z-10">{corner}</span>}
        {material.semester && (
          <span className="absolute bottom-0 right-5 rounded-t-xl bg-[var(--surface)] px-3.5 pt-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Semester {material.semester}
          </span>
        )}
      </div>

      <div className="min-w-0 px-5 pt-4">
        {status && <p className="mb-2.5">{status}</p>}
        <h3 className="text-lg font-semibold leading-snug">{title}</h3>
        {material.subject && <p className="mt-1 truncate text-sm font-medium text-slate-700 dark:text-slate-300">{material.subject}</p>}
        <p className="mt-1 flex min-w-0 flex-wrap gap-x-1 text-sm text-slate-500 dark:text-slate-400">
          <span className="max-w-full truncate">by {material.uploaderName || 'a student'}</span>
          {material.uploadedAt && <span>on {formatDate(material.uploadedAt)}</span>}
        </p>
        {material.description && (
          <p className="mt-3 line-clamp-2 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-400">{material.description}</p>
        )}
        {material.tags?.length > 0 && (
          <p className="mt-3 truncate text-sm text-slate-600 dark:text-slate-400">
            <span className="sr-only">Tags: </span>
            {material.tags.map((tag) => `#${tag}`).join('  ')}
          </p>
        )}
      </div>
    </>
  );
};

/** As many cards in a row as there is room for. */
export const cardGrid = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-5';

export const cardClass = 'surface group relative flex h-full flex-col rounded-3xl transition-colors';

export const MaterialSkeleton = () => (
  <div className="surface animate-pulse rounded-3xl" aria-hidden="true">
    <div className="relative h-32 overflow-hidden rounded-t-[calc(1.5rem-1px)] bg-slate-200 dark:bg-slate-800">
      <div className="absolute left-6 top-6 h-32 w-[88px] rounded-xl bg-white/70 dark:bg-slate-700" />
    </div>
    <div className="px-5 pb-5 pt-5">
      <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="mt-3 h-4 w-1/2 rounded bg-slate-100 dark:bg-slate-800" />
      <div className="mt-12 h-4 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
    </div>
  </div>
);

export default MaterialFace;
