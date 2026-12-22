import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Download, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';
import { recordDownload } from '../hooks/useRecentDownloads';
import MaterialFace, { cardClass } from './MaterialFace';
import MaterialRating from './MaterialRating';
import StatusPill from './StatusPill';
import MaterialViewerModal from './MaterialViewerModal';
import { formatFileSize } from '../utils/files';
import { BookmarkButton } from '@/components/lightswind/bookmark-button';
import { DeleteButton } from '@/components/lightswind/delete-button';
import { InteractiveCard } from '@/components/lightswind/interactive-card';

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
      // The notifications about it are deleted along with it.
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      onDelete?.(material.id);
    } catch (error) {
      toast.error('This material could not be deleted');
      throw error;
    }
  };

  return (
    <InteractiveCard as="article" className={`${cardClass} hover:border-brand-300 dark:hover:border-brand-600`}>
      <MaterialFace
        material={material}
        status={showStatus && <StatusPill status={material.status} />}
        corner={canBookmark && (
          <BookmarkButton
            iconOnly
            label={`Bookmark ${material.title}`}
            saved={bookmarkIds.includes(material.id)}
            onChange={() => toggleBookmark(material.id)}
          />
        )}
        title={(
          // The link covers the card. The buttons and the stars sit above it.
          <Link
            to={`/materials/${material.id}`}
            className="line-clamp-2 break-words text-slate-900 after:absolute after:inset-0 after:rounded-3xl group-hover:text-brand-700 focus-visible:!outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand-500 dark:text-white dark:group-hover:text-brand-300"
          >
            {material.title}
          </Link>
        )}
      />

      <div className="mt-auto px-5 pb-5 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-sm text-slate-600 dark:text-slate-400">
          <MaterialRating material={material} className="relative z-10" />
          <p className="flex items-center gap-x-4">
            <span className="inline-flex items-center gap-1.5">
              <Download size={14} aria-hidden="true" />
              {(material.downloadCount || 0).toLocaleString('en-IN')}
              <span className="sr-only">downloads</span>
            </span>
            <span>{formatFileSize(material.fileSize)}</span>
          </p>
        </div>

        {showActions && (
          <div className="relative z-10 mt-4 flex items-center gap-2">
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
              <DeleteButton label={`Delete ${material.title}`} onConfirm={handleDelete} />
            )}
          </div>
        )}
      </div>

      {viewerOpen && <MaterialViewerModal material={material} onClose={() => setViewerOpen(false)} />}
    </InteractiveCard>
  );
};

export default MaterialCard;
