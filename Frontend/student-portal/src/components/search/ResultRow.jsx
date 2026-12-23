import React from 'react';
import { Download } from 'lucide-react';
import FileSheet from '../FileSheet';
import MaterialLink from '../MaterialLink';
import MaterialRating from '../MaterialRating';
import Highlight from './Highlight';
import { formatDate } from '../../utils/dates';
import { formatFileSize } from '../../utils/files';
import { useSheetStyle } from '../../utils/transitions';
import { BookmarkButton } from '@/components/lightswind/bookmark-button';

/** One result. The whole row opens the material; the stars and the bookmark, if there is one, sit above that link. */
const ResultRow = ({ material, term, list, saved, onBookmark }) => {
  // The sheets of a semester land here when its folder on the dashboard, or its binder on the landing page, is opened.
  const sheetStyle = useSheetStyle(material.id, 'results', 'folder', 'shelf');
  const matches = (value) => Boolean(term && value?.toLowerCase().includes(term.toLowerCase()));

  return (
    <li className="group relative flex gap-4 px-4 py-5 transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.03] sm:gap-5 sm:px-6">
      <FileSheet category={material.category} style={sheetStyle} />

      <div className="min-w-0 flex-1 lg:flex lg:items-center lg:gap-8">
        <div className="min-w-0 flex-1">
          <h3 className={`text-lg font-semibold leading-snug ${onBookmark ? 'pr-12 lg:pr-0' : ''}`}>
            <MaterialLink
              id={material.id}
              place="results"
              list={list}
              className="break-words text-slate-900 after:absolute after:inset-0 group-hover:text-brand-700 focus-visible:!outline-none focus-visible:after:rounded-2xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-brand-500 dark:text-white dark:group-hover:text-brand-300"
            >
              <Highlight text={material.title} term={term} />
            </MaterialLink>
          </h3>
          <p className="mt-1 break-words text-sm text-slate-600 dark:text-slate-400">
            {material.subject && <span className="font-semibold text-slate-800 dark:text-slate-200"><Highlight text={material.subject} term={term} />, </span>}
            by {material.uploaderName || 'a student'} on {formatDate(material.uploadedAt)}
          </p>
          {matches(material.department) && (
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400"><Highlight text={material.department} term={term} /> department</p>
          )}
          {material.description && (
            <p className="mt-2 line-clamp-2 max-w-2xl break-words text-sm leading-relaxed text-slate-600 dark:text-slate-400">{material.description}</p>
          )}
          {material.tags?.length > 0 && (
            <p className="mt-1.5 flex flex-wrap gap-x-3 text-sm text-slate-600 dark:text-slate-400">
              <span className="sr-only">Tags: </span>
              {material.tags.map((tag) => <span key={tag} className="max-w-full truncate">#<Highlight text={tag} term={term} /></span>)}
            </p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-400 lg:mt-0 lg:w-[230px] lg:shrink-0 lg:flex-col lg:items-start">
          <MaterialRating material={material} className="relative z-10" />
          <p className="flex flex-wrap items-center gap-x-4">
            {material.semester && <span>Semester {material.semester}</span>}
            <span className="inline-flex items-center gap-1.5">
              <Download size={16} aria-hidden="true" />
              {(material.downloadCount || 0).toLocaleString('en-IN')}
              <span className="sr-only">downloads</span>
            </span>
            <span>{formatFileSize(material.fileSize)}</span>
          </p>
        </div>
      </div>

      {onBookmark && (
        <div className="absolute right-4 top-5 z-10 lg:static lg:self-center">
          <BookmarkButton iconOnly label={`Bookmark ${material.title}`} saved={saved} onChange={() => onBookmark(material.id)} />
        </div>
      )}
    </li>
  );
};

export default ResultRow;
