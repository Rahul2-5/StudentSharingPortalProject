import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Download, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';
import { recordDownload } from '../hooks/useRecentDownloads';
import FileSheet from './FileSheet';
import MaterialRating from './MaterialRating';
import StatusPill from './StatusPill';
import MaterialViewerModal from './MaterialViewerModal';
import { formatDate } from '../utils/dates';
import { formatFileSize } from '../utils/files';
import { BookmarkButton } from '@/components/lightswind/bookmark-button';
import { DeleteButton } from '@/components/lightswind/delete-button';

/** showStatus adds where the upload stands with the admins. */
const MaterialCard = ({ material, onDelete, showActions = true, showStatus = false }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { bookmarkIds, toggleBookmark } = useBookmarks();

  const isOwner = user?.userId != null && user.userId === material.uploaderId;
  const isAdmin = user?.role === 'ADMIN';
  const canDelete = isOwner || isAdmin;
  // Bookmarks only ever list approved materials.
  const canBookmark = Boolean(user) && (!material.status || material.status === 'APPROVED');

  const [viewerOpen, setViewerOpen] = useState(false);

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
    try {
      await api.delete(`/api/materials/${material.id}`);
      toast.success('Material deleted');
      onDelete?.(material.id);
    } catch (error) {
      toast.error('This material could not be deleted');
      throw error;
    }
  };

  return (
    <article className="surface relative flex h-full flex-col rounded-3xl p-5 transition-colors hover:border-brand-300 dark:hover:border-brand-700">
      <div className="flex items-start justify-between gap-3">
        <FileSheet category={material.category} />
        {showStatus && <span className="flex-1"><StatusPill status={material.status} /></span>}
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

        <MaterialRating material={material} className="mt-2" />

        {showActions && (
          <div className="relative mt-4 flex items-center gap-2">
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
              <DeleteButton
                label={`Delete ${material.title}`}
                onConfirm={handleDelete}
                // The backend removes the file first, then refuses to remove a rated material.
                // Until that is fixed, asking for it would leave a material without its file.
                blockedReason={material.ratingCount > 0 ? 'Rated files can’t be deleted yet' : undefined}
              />
            )}
          </div>
        )}
      </div>

      {viewerOpen && <MaterialViewerModal material={material} onClose={() => setViewerOpen(false)} />}
    </article>
  );
};

export default MaterialCard;
