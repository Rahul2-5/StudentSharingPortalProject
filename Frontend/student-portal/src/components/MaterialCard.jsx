import React, { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Download, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';
import useDownload from '../hooks/useDownload';
import MaterialFace, { cardClass } from './MaterialFace';
import MaterialLink from './MaterialLink';
import MaterialRating from './MaterialRating';
import StatusPill from './StatusPill';
import MaterialViewerModal from './MaterialViewerModal';
import { cardButton } from './ui/buttons';
import { formatFileSize } from '../utils/files';
import { BookmarkButton } from '@/components/lightswind/bookmark-button';
import { DeleteButton } from '@/components/lightswind/delete-button';
import { InteractiveCard } from '@/components/lightswind/interactive-card';

/** showStatus adds where the upload stands with the admins. For `place` and `list`, see MaterialLink. */
const MaterialCard = ({ material, place = 'library', list, onDelete, showActions = true, showStatus = false }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { bookmarkIds, toggleBookmark } = useBookmarks();

  const isOwner = user?.userId != null && user.userId === material.uploaderId;
  const isAdmin = user?.role === 'ADMIN';
  const canDelete = isOwner || isAdmin;
  // Bookmarks only ever list approved materials.
  const canBookmark = Boolean(user) && (!material.status || material.status === 'APPROVED');

  const download = useDownload();
  const viewButton = useRef(null);
  const [viewerOpen, setViewerOpen] = useState(false);

  const handleDownload = () => download(material)
    .then(() => toast.success(`Downloaded “${material.title}”`))
    // The student has been told what went wrong.
    .catch(() => undefined);

  const handleDelete = async () => {
    try {
      await api.delete(`/api/materials/${material.id}`);
      toast.success('Upload deleted');
      // The notifications about it are deleted along with it.
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      onDelete?.(material.id);
    } catch (error) {
      toast.error('This upload couldn’t be deleted');
      throw error;
    }
  };

  return (
    <>
    <InteractiveCard as="article" className={`${cardClass} hover:border-brand-300 dark:hover:border-brand-600`}>
      <MaterialFace
        material={material}
        place={place}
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
          <MaterialLink
            id={material.id}
            place={place}
            list={list}
            className="line-clamp-2 break-words text-slate-900 after:absolute after:inset-0 after:rounded-3xl group-hover:text-brand-700 focus-visible:!outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand-500 dark:text-white dark:group-hover:text-brand-300"
          >
            {material.title}
          </MaterialLink>
        )}
      />

      <div className="mt-auto px-5 pb-5 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-sm text-slate-600 dark:text-slate-400">
          <MaterialRating material={material} className="relative z-10" />
          <p className="flex items-center gap-x-4">
            <span className="inline-flex items-center gap-1.5">
              <Download size={16} aria-hidden="true" />
              {(material.downloadCount || 0).toLocaleString('en-IN')}
              <span className="sr-only">downloads</span>
            </span>
            <span>{formatFileSize(material.fileSize)}</span>
          </p>
        </div>

        {showActions && (
          <div className="relative z-10 mt-4 flex items-center gap-2">
            <button
              ref={viewButton}
              type="button"
              aria-haspopup="dialog"
              onClick={() => setViewerOpen(true)}
              className={`${cardButton} border border-transparent bg-slate-100 text-slate-900 hover:bg-brand-100 hover:text-brand-800 dark:bg-white/[0.07] dark:text-white dark:hover:bg-brand-900`}
            >
              <Eye size={16} aria-hidden="true" />
              View
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className={`${cardButton} border border-slate-200 text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:text-white`}
            >
              <Download size={16} aria-hidden="true" />
              Download
            </button>
            {canDelete && (
              <DeleteButton label={`Delete ${material.title}`} onConfirm={handleDelete} />
            )}
          </div>
        )}
      </div>
    </InteractiveCard>
    {/* Outside the card, so the card does not lean while the pointer is over the dialog. */}
    {showActions && <MaterialViewerModal material={material} open={viewerOpen} onOpenChange={setViewerOpen} opener={viewButton} />}
    </>
  );
};

export default MaterialCard;
