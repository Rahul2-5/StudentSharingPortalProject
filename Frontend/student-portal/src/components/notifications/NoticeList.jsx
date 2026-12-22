import React, { useRef } from 'react';
import { Check, Trash2 } from 'lucide-react';
import NoticeText, { MarkedSheet } from './NoticeText';
import { formatWhen } from '../../utils/dates';
import { useNotificationActions } from '../../hooks/useNotifications';

const iconButton = 'relative z-10 flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-700/70';

/** Rows of notifications. `onEmptied` gets the keyboard focus when a list loses its last row. */
const NoticeList = ({ items, now, onOpen, onEmptied, label }) => {
  const list = useRef(null);
  const { markRead, remove } = useNotificationActions();

  // The button that was pressed disappears with its row or its job, so the focus moves on.
  const keepFocus = (item) => {
    const index = items.findIndex((other) => other.id === item.id);
    const nearby = [item, items[index + 1], items[index - 1]].filter(Boolean);
    window.requestAnimationFrame(() => {
      if (document.activeElement && document.activeElement !== document.body && document.activeElement.isConnected && !document.activeElement.matches('[role=dialog]')) return;
      const target = nearby.map(({ id }) => list.current?.querySelector(`[data-notice="${id}"]`)).find(Boolean);
      if (target) target.focus({ preventScroll: true });
      else onEmptied?.();
    });
  };

  const run = (action, item) => {
    action(item);
    // Both change the list in the next tick, before anything is sent.
    window.setTimeout(() => keepFocus(item), 0);
  };

  return (
    <ul ref={list} aria-label={label} className="divide-y divide-[var(--line)]">
      {items.map((item) => (
        <li
          key={item.id}
          className={`relative flex gap-5 py-4 pl-4 pr-2 transition-colors sm:pl-6 sm:pr-4 ${item.read ? 'hover:bg-slate-50 dark:hover:bg-white/[0.03]' : 'bg-brand-50 hover:bg-brand-100/70 dark:bg-brand-950/60 dark:hover:bg-brand-950'}`}
        >
          <MarkedSheet item={item} />
          <NoticeText item={item} onOpen={onOpen}>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 whitespace-nowrap text-slate-600 dark:text-slate-400">
              {!item.read && <span className="flex items-center gap-1.5 font-semibold text-brand-700 dark:text-brand-300"><span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />Unread</span>}
              <time dateTime={item.createdAt} title={new Date(item.createdAt).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}>{formatWhen(item.createdAt, now)}</time>
            </p>
          </NoticeText>
          <div className="-my-1 flex shrink-0 flex-col sm:flex-row">
            {!item.read && (
              <button type="button" title="Mark as read" aria-label={`Mark as read: ${item.materialTitle}`} onClick={() => run(markRead, item)} className={`${iconButton} hover:text-brand-700 dark:hover:text-brand-300`}>
                <Check size={18} aria-hidden="true" />
              </button>
            )}
            <button type="button" title="Delete" aria-label={`Delete notification: ${item.materialTitle}`} onClick={() => run(remove, item)} className={`${iconButton} hover:text-rose-700 dark:hover:text-rose-300`}>
              <Trash2 size={17} aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default NoticeList;
