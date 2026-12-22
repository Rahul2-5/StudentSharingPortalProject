import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Download, Eye, Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';
import { recordDownload } from '../hooks/useRecentDownloads';
import FileSheet from './FileSheet';
import MaterialViewerModal from './MaterialViewerModal';
import { BookmarkButton } from '@/components/lightswind/bookmark-button';

const formatFileSize = (bytes) => {
  if (!bytes) return 'Unknown size';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const MaterialCard = ({ material, onDelete, showActions = true }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { bookmarkIds, toggleBookmark } = useBookmarks();

  const isOwner = user?.userId === material.uploaderId;
  const isAdmin = user?.role === 'ADMIN';
  const canDelete = isOwner || isAdmin;
  // Bookmarks only ever list approved materials.
  const canBookmark = Boolean(user) && (!material.status || material.status === 'APPROVED');

  const [currentRating, setCurrentRating] = useState(material.averageRating || 0);
  const [ratingCount, setRatingCount] = useState(material.ratingCount || 0);
  const [hoverStar, setHoverStar] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);

  const handleRate = async (score) => {
    if (isOwner) return toast.error("You can't rate your own document");
    try {
      const res = await api.post(`/api/materials/${material.id}/rate?score=${score}`);
      setCurrentRating(res.data.averageRating);
      setRatingCount(res.data.ratingCount);
      toast.success('Rating submitted');
    } catch {
      toast.error('Rating could not be submitted');
    }
  };

  const handleDownload = async () => {
    try {
      const response = await api.get(`/api/materials/download/${material.id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', material.fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      recordDownload(material);
      queryClient.invalidateQueries(['dashboard-materials']);
      toast.success(`Downloading "${material.title}"`);
    } catch {
      toast.error('Download failed');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${material.title}"? This cannot be undone.`)) return;
    setIsDeleting(true);
    try {
      await api.delete(`/api/materials/${material.id}`);
      toast.success('Material deleted');
      onDelete?.(material.id);
    } catch {
      toast.error('Delete failed');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article className="surface relative flex h-full flex-col rounded-3xl p-5 transition-colors hover:border-brand-300 dark:hover:border-brand-700">
      <div className="flex items-start justify-between gap-3">
        <FileSheet category={material.category} />
        {canBookmark && (
          <BookmarkButton
            iconOnly
            label={`Bookmark ${material.title}`}
            saved={bookmarkIds.includes(material.id)}
            onChange={() => toggleBookmark(material.id)}
          />
        )}
      </div>

      <h3 className="mt-4 text-base font-semibold leading-snug">
        <Link to={`/materials/${material.id}`} className="line-clamp-2 break-words text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400">
          {material.title}
        </Link>
      </h3>
      {material.subject && <p className="mt-1 truncate text-sm font-medium text-slate-600 dark:text-slate-300">{material.subject}</p>}
      <p className="mt-1 flex min-w-0 flex-wrap gap-x-1 text-sm text-slate-500 dark:text-slate-400">
        <span className="max-w-full truncate">by {material.uploaderName || 'a student'}</span>
        <span>on {formatDate(material.uploadedAt)}</span>
      </p>

      {material.description && (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{material.description}</p>
      )}
      {material.tags?.length > 0 && (
        <p className="mt-3 truncate text-sm text-brand-700 dark:text-brand-300" title={material.tags.join(', ')}>
          <span className="sr-only">Tags: </span>
          {material.tags.map((tag) => `#${tag}`).join('  ')}
        </p>
      )}

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--line)] pt-4 text-sm text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Download size={14} aria-hidden="true" />
            {material.downloadCount || 0}
            <span className="sr-only">downloads</span>
          </span>
          <span>{formatFileSize(material.fileSize)}</span>
          {material.semester && <span>Semester {material.semester}</span>}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-2">
          <div className="-ml-1 flex items-center" onMouseLeave={() => setHoverStar(0)}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                disabled={isOwner}
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                onMouseEnter={() => !isOwner && setHoverStar(star)}
                onClick={() => handleRate(star)}
                className={`rounded p-1 transition ${isOwner ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
              >
                <Star
                  size={16}
                  className={(hoverStar || Math.round(currentRating)) >= star ? 'fill-amber-400 text-amber-500' : 'fill-none text-slate-300 dark:text-slate-600'}
                />
              </button>
            ))}
          </div>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            {ratingCount ? (
              <><span className="font-semibold text-slate-800 dark:text-slate-200">{currentRating.toFixed(1)}</span> ({ratingCount})</>
            ) : 'No ratings yet'}
          </span>
        </div>

        {showActions && (
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-100 px-2 py-2.5 text-sm font-semibold text-brand-800 transition hover:bg-brand-200 dark:bg-brand-900 dark:text-brand-100 dark:hover:bg-brand-800"
            >
              <Eye size={15} aria-hidden="true" />
              View
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-2 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:text-brand-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-700 dark:hover:text-brand-400"
            >
              <Download size={15} aria-hidden="true" />
              Download
            </button>
            {canDelete && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                aria-label={isAdmin && !isOwner ? 'Delete material (admin)' : 'Delete material'}
                title={isAdmin && !isOwner ? 'Delete as admin' : 'Delete'}
                className="inline-flex items-center justify-center rounded-xl border border-rose-200 p-2.5 text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/30"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        )}
      </div>

      {viewerOpen && <MaterialViewerModal material={material} onClose={() => setViewerOpen(false)} />}
    </article>
  );
};

export default MaterialCard;
