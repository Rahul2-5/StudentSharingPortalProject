import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, Share2, XCircle } from 'lucide-react';
import FileSheet from '../FileSheet';
import FileSteps from './FileSteps';
import { panelSecondaryButton } from '../ui/buttons';
import { formatDate } from '../../utils/dates';
import { ENTER } from '../../utils/motion';
import { useSheetStyle } from '../../utils/transitions';
import { BookmarkButton } from '@/components/lightswind/bookmark-button';
import { DownloadButton } from '@/components/lightswind/download-button';

const StandingSheet = motion.div;

const ON_PANEL = 'border-white/30 bg-transparent text-white hover:border-white/30 hover:bg-white/10 hover:text-white dark:border-white/30 dark:bg-transparent dark:text-white dark:hover:border-white/30 dark:hover:text-white';

const NOTICES = {
  PENDING: { icon: Clock, text: 'Waiting for approval. Other students can’t find it in the library yet.' },
  REJECTED: { icon: XCircle, text: 'This upload wasn’t approved, so it isn’t in the library' },
};

/** The material's folder: its tab names the semester and its sheet stands on the shelf. */
const MaterialHeader = ({ material, saved, onBookmark, onDownload, onShare }) => {
  const { state } = useLocation();
  const navigate = useNavigate();
  // Set when the sheet flies in from the list it was opened from.
  const sheetStyle = useSheetStyle(material.id);
  const back = state?.back;
  const notice = NOTICES[material.status];
  const NoticeIcon = notice?.icon;

  return (
    <header>
      <div className="flex min-h-11 flex-col justify-between gap-x-4 gap-y-3 sm:flex-row-reverse sm:items-end">
        <div className="flex min-h-10 items-center justify-between gap-5 sm:mb-2.5">
          <Link
            to={back?.to || '/search'}
            onClick={(event) => {
              // The page before is still in the history. Going back to it, and not to a new copy, keeps its place.
              if (!back || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              navigate(-1);
            }}
            className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {back?.label || 'Back to search'}
          </Link>
          <FileSteps id={material.id} />
        </div>
        {material.semester ? (
          <Link
            to={`/search?semester=${material.semester}`}
            className="relative flex h-11 items-center self-start rounded-t-2xl sm:self-end bg-brand-900 px-6 font-display text-sm font-semibold text-white hover:underline focus-visible:!-outline-offset-4 focus-visible:!outline-white"
          >
            Semester {material.semester}
            <span className="absolute bottom-0 left-full h-4 w-4 bg-[radial-gradient(circle_at_100%_0,transparent_15.5px,#312e81_16px)]" aria-hidden="true" />
          </Link>
        ) : <span className="hidden sm:block" />}
      </div>

      <div className={`top-panel ledge squared flex gap-8 overflow-hidden rounded-3xl px-6 pb-3 text-white md:px-8 ${material.semester ? 'rounded-tl-none' : ''}`}>
        <StandingSheet
          initial={sheetStyle ? false : { y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={ENTER}
          className="hidden w-36 shrink-0 self-end pt-8 sm:block xl:w-44"
          aria-hidden="true"
        >
          <FileSheet category={material.category} alwaysLight size="lg" className="!rounded-b-none" style={sheetStyle} />
        </StandingSheet>

        <div className="min-w-0 flex-1 pb-7 pt-7 md:pb-8 md:pt-8">
          <FileSheet category={material.category} alwaysLight className="float-right ml-4 !h-16 !w-[50px] sm:!hidden" style={sheetStyle} />
          <h1 className="break-words text-2xl font-semibold leading-tight tracking-tight sm:text-3xl lg:text-4xl">{material.title}</h1>
          <p className="mt-3 break-words text-base text-brand-100">
            {material.subject && <span className="block font-semibold text-white">{material.subject}</span>}
            Shared by {material.uploaderName || 'a student'}
            {material.uploaderCollege ? `, ${material.uploaderCollege},` : ''}
            {material.uploadedAt ? ` on ${formatDate(material.uploadedAt)}` : ''}
          </p>
          {material.description && <p className="mt-4 max-w-3xl whitespace-pre-line break-words text-base leading-relaxed text-brand-50">{material.description}</p>}

          {material.tags?.length > 0 && (
            <ul aria-label="Tags" className="mt-4 flex flex-wrap gap-2 text-sm">
              {material.tags.map((tag) => (
                <li key={tag} className="max-w-full">
                  <Link to={`/search?q=${encodeURIComponent(tag)}`} className="block truncate rounded-lg bg-white/10 px-3 py-1.5 font-medium text-brand-50 transition-colors hover:bg-white/20 focus-visible:!outline-white">
                    #{tag}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {notice && (
            <p className="mt-5 flex items-start gap-2 text-sm font-medium text-amber-200">
              <NoticeIcon size={18} className="mt-px shrink-0" aria-hidden="true" />
              {notice.text}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <DownloadButton onDownload={onDownload} className="w-full bg-white text-brand-800 hover:bg-brand-100 min-[420px]:w-auto" />
            {!notice && onBookmark && <BookmarkButton saved={saved} onChange={onBookmark} className={`flex-1 min-[420px]:flex-none ${saved ? '' : ON_PANEL}`} />}
            <button type="button" onClick={onShare} className={`${panelSecondaryButton} flex-1 min-[420px]:flex-none`}>
              <Share2 size={16} aria-hidden="true" />
              Share
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default MaterialHeader;
