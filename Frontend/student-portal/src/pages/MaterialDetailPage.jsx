import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../api/axios';
import MaterialCard from '../components/MaterialCard';
import MaterialHeader from '../components/material/MaterialHeader';
import PreviewPanel from '../components/material/PreviewPanel';
import RatingPanel from '../components/material/RatingPanel';
import SummaryNote from '../components/material/SummaryNote';
import { EmptyState } from '../components/ui/StatePanel';
import { primaryButton, textLink } from '../components/ui/buttons';
import { useAuth } from '../context/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';
import useDownload from '../hooks/useDownload';
import { isMissing, useMaterial } from '../hooks/useMaterials';
import { describeFile, formatFileSize } from '../utils/files';
import { findRelated } from '../utils/relatedMaterials';
import { copyText } from '@/components/lightswind/copy-button';

const COLUMNS = 'grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]';

const LoadingView = () => (
  <div role="status" className="space-y-6">
    <span className="sr-only">Loading material</span>
    <div className="mt-11 h-72 animate-pulse rounded-3xl bg-brand-900/90" />
    <div className={COLUMNS}>
      <div className="h-96 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-56 animate-pulse rounded-3xl bg-ai-100 dark:bg-ai-950" />
    </div>
  </div>
);

const ProblemView = ({ missing, onRetry }) => (
  <EmptyState
    as="h1"
    className="surface rounded-3xl"
    mood={missing ? 'idle' : 'surprised'}
    title={missing ? 'This material isn’t here' : 'This material couldn’t be loaded'}
    action={missing
      ? <Link to="/search" className={primaryButton}>Search the library</Link>
      : <button type="button" onClick={onRetry} className={primaryButton}>Try again</button>}
  >
    {missing ? 'It may have been deleted, or the link may be wrong' : 'Check your connection and try again'}
  </EmptyState>
);

const MaterialDetailView = ({ id }) => {
  const { user } = useAuth();
  const download = useDownload();
  const { bookmarkIds, toggleBookmark } = useBookmarks();

  const { data: material, error, isLoading, isError, refetch } = useMaterial(id);

  const { data: library = [] } = useQuery({
    queryKey: ['related-materials'],
    queryFn: async () => {
      const response = await api.get('/api/materials');
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  if (isLoading) return <LoadingView />;
  if (isError || !material) return <ProblemView missing={isMissing(error)} onRetry={() => refetch()} />;

  const isOwner = user?.userId != null && user.userId === material.uploaderId;
  const related = findRelated(material, library);
  // Nothing in common with the rest of the library: still offer somewhere to go next.
  const suggestions = related.length ? related : library.filter((item) => item.id !== material.id).slice(0, 4);

  const handleDownload = (setProgress) => download(material, setProgress);

  const handleShare = async () => {
    const link = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: material.title, url: link });
        return;
      } catch (failure) {
        // Closing the share sheet is a choice, not an error.
        if (failure.name === 'AbortError') return;
      }
    }
    if (await copyText(link)) toast.success('Link copied');
    else toast.error('Your browser blocked copying. Copy the link from the address bar.', { duration: 8000 });
  };

  const handleBookmark = (saved) => {
    toggleBookmark(id);
    toast.success(saved ? 'Bookmarked' : 'Removed from bookmarks');
  };

  const details = [
    ['Type', describeFile(material)],
    ['Size', formatFileSize(material.fileSize)],
    ['File name', material.fileName],
    ['Department', material.department],
    ['Downloads', (material.downloadCount || 0).toLocaleString('en-IN')],
  ].filter(([, value]) => value);

  return (
    <>
      <MaterialHeader
        material={material}
        saved={bookmarkIds.includes(Number(id))}
        onBookmark={handleBookmark}
        onDownload={handleDownload}
        onShare={handleShare}
      />

      {/* Phones read the summary first. Wide screens keep it beside the document. */}
      <div className={`${COLUMNS} lg:grid-rows-[auto_1fr]`}>
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <SummaryNote material={material} canRegenerate={isOwner || user?.role === 'ADMIN'} />
        </div>
        <div className="min-w-0 self-start lg:sticky lg:top-[5.5rem] lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <PreviewPanel material={material} onDownload={handleDownload} />
        </div>
        <div className="min-w-0 space-y-6 lg:col-start-2 lg:row-start-2">
          <RatingPanel material={material} isOwner={isOwner} />
          <section aria-labelledby="details-heading" className="surface rounded-3xl p-6">
            <h2 id="details-heading" className="text-xl font-semibold text-slate-900 dark:text-white">File details</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6">
                  <dt className="shrink-0 text-slate-600 dark:text-slate-400">{label}</dt>
                  <dd className="min-w-0 break-words text-right font-semibold text-slate-900 dark:text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      {suggestions.length > 0 && (
        <section aria-labelledby="related-heading">
          <div className="flex items-center justify-between gap-4">
            <h2 id="related-heading" className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {related.length ? 'Related materials' : 'More from the library'}
            </h2>
            <Link to="/search" className={`${textLink} shrink-0`}>View all</Link>
          </div>
          <ul className="-mx-1 mt-4 flex snap-x gap-4 overflow-x-auto px-1 pb-3 [scrollbar-width:thin] xl:grid xl:grid-cols-4 xl:overflow-visible">
            {suggestions.map((item) => (
              <li key={item.id} className="w-[280px] shrink-0 snap-start xl:w-auto">
                <MaterialCard material={item} showActions={false} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};

// Remount per material so one item's rating and summary state never shows on another.
const MaterialDetailPage = () => {
  const { id } = useParams();
  return <MaterialDetailView key={id} id={id} />;
};

export default MaterialDetailPage;
