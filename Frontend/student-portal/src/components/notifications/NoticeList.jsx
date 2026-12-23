import React, { useRef } from 'react';
import { Check, Trash2 } from 'lucide-react';
import NoticeText, { MarkedSheet } from './NoticeText';
import { formatWhen } from '../../utils/dates';
import { focusAfterRemoval } from '../../utils/focus';
import { useNotificationActions } from '../../hooks/useNotifications';
import { iconButton } from '../ui/buttons';
import { cn } from '@/components/lib/utils';
import { Tooltip } from '@/components/lightswind/tooltip';

const rowButton = cn(iconButton, 'relative z-10 hover:bg-slate-200/70 dark:hover:bg-slate-700/70');

/** Rows of notifications. With a `place`, their sheets fly to the page they open. `onEmptied` gets the keyboard focus when a list loses its last row. */
const NoticeList = ({ items, place, now, onOpen, onEmptied, label }) => {
  const list = useRef(null);
  const { markRead, remove } = useNotificationActions();

  // The button that was pressed disappears with its row or its job, so the focus moves on.
  const run = (action, item, { currentTarget }) => {
    const index = items.findIndex((other) => other.id === item.id);
    const nearby = [item, items[index + 1], items[index - 1]].filter(Boolean);
    focusAfterRemoval(() => {
      const target = nearby.map(({ id }) => list.current?.querySelector(`[data-notice="${id}"]`)).find(Boolean);
      if (target) target.focus({ preventScroll: true });
      else onEmptied?.();
    }, currentTarget);
    action(item);
  };

  return (
    <ul ref={list} aria-label={label} className="divide-y divide-[var(--line)]">
      {items.map((item) => (
        <li
          key={item.id}
          className={`relative flex gap-5 py-4 pl-4 pr-2 transition-colors sm:pl-6 sm:pr-4 ${item.read ? 'hover:bg-slate-50 dark:hover:bg-white/[0.03]' : 'bg-brand-50 hover:bg-brand-100/70 dark:bg-brand-950/60 dark:hover:bg-brand-950'}`}
        >
          <MarkedSheet item={item} place={place} />
          <NoticeText item={item} place={place} onOpen={onOpen}>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 whitespace-nowrap text-slate-600 dark:text-slate-400">
              {!item.read && <span className="flex items-center gap-1.5 font-semibold text-brand-700 dark:text-brand-300"><span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />Unread</span>}
              <time dateTime={item.createdAt} title={new Date(item.createdAt).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}>{formatWhen(item.createdAt, now)}</time>
            </p>
          </NoticeText>
          <div className="-my-1 flex shrink-0 flex-col sm:flex-row">
            {!item.read && (
              <Tooltip content="Mark as read">
                <button type="button" aria-label={`Mark as read: ${item.materialTitle}`} onClick={(event) => run(markRead, item, event)} className={rowButton}>
                  <Check size={18} aria-hidden="true" />
                </button>
              </Tooltip>
            )}
            <Tooltip content="Delete">
              <button type="button" aria-label={`Delete notification: ${item.materialTitle}`} onClick={(event) => run(remove, item, event)} className={rowButton}>
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </Tooltip>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default NoticeList;
