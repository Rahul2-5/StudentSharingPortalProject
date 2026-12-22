import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import FileSheet from '../FileSheet';
import { KINDS } from './kinds';

/** The upload's sheet with a small mark for what happened to it. */
export const MarkedSheet = ({ item }) => {
  const { icon: Icon, badge } = KINDS[item.type];
  return (
    <span className="relative h-14 shrink-0 self-start" aria-hidden="true">
      <FileSheet category={item.materialCategory} />
      <span className={`absolute -bottom-2 -right-3 flex h-6 w-6 items-center justify-center rounded-full ring-2 ring-[var(--surface)] ${badge}`}>
        <Icon size={13} strokeWidth={3} className={item.type === 'RATED' ? 'fill-current' : ''} />
      </span>
    </span>
  );
};

/** What happened to which upload, as one link that covers the whole box around it. */
const NoticeText = ({ item, onOpen, children }) => (
  <div className="min-w-0 flex-1 text-sm">
    <Link
      to={`/materials/${item.materialId}`}
      state={{ back: { to: '/notifications', label: 'Back to Notifications' } }}
      onClick={() => onOpen(item)}
      data-notice={item.id}
      className="block text-slate-700 after:absolute after:inset-0 after:rounded-[inherit] focus-visible:!outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand-500 dark:text-slate-300"
    >
      <strong className="line-clamp-2 text-base font-semibold leading-snug text-slate-900 [overflow-wrap:anywhere] dark:text-white">{item.materialTitle}</strong>{' '}
      <span className="mt-0.5 flex flex-wrap items-center gap-x-2">
        {KINDS[item.type].says(item)}
        {item.type === 'RATED' && (
          <span className="flex gap-0.5" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} size={16} className={star <= item.score ? 'fill-amber-400 text-amber-500' : 'text-slate-300 dark:text-slate-600'} />
            ))}
          </span>
        )}
      </span>
    </Link>
    {children}
  </div>
);

export default NoticeText;
