import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import NoticeList from './NoticeList';
import NoticeText, { MarkedSheet } from './NoticeText';
import useNow from '../../hooks/useNow';
import { useNotificationActions, useNotifications } from '../../hooks/useNotifications';
import { refreshMaterials } from '../../utils/materialQueries';
import { AnimatedNotification } from '@/components/lightswind/animated-notification';
import { NotificationDrawer } from '@/components/lightswind/notification-drawer';
import { Tooltip } from '@/components/lightswind/tooltip';

const IN_DRAWER = 20;
const MAX_CARDS = 3;

/** The bell in the top bar: how many are unread, a drawer with the latest, and a card when one arrives. */
const NotificationBell = () => {
  const { pathname } = useLocation();
  const queryClient = useQueryClient();
  const now = useNow();
  const { data, unread, isLoading, isError, refetch } = useNotifications({ poll: true });
  const { markRead, markAllRead } = useNotificationActions();
  const [open, setOpen] = useState(false);
  const bell = useRef(null);
  const items = data || [];

  // Whatever is there on the first look only counts on the bell. Cards are for what arrives later.
  const [arrivals, setArrivals] = useState({ newest: null, cards: [], round: 0 });
  const newest = data ? data[0]?.id || 0 : null;
  if (newest !== null && (arrivals.newest === null || newest > arrivals.newest)) {
    const fresh = arrivals.newest === null ? [] : items.filter((item) => item.id > arrivals.newest && !item.read);
    const visible = open || pathname === '/notifications';
    setArrivals({
      newest,
      cards: visible ? [] : [...fresh.map((item) => item.id), ...arrivals.cards],
      round: arrivals.round + (fresh.length ? 1 : 0),
    });
  }

  // The news is about uploads, so the pages that list them catch up too.
  useEffect(() => {
    if (arrivals.round > 0) refreshMaterials(queryClient);
  }, [arrivals.round, queryClient]);

  const dropCards = (ids) => setArrivals((current) => ({ ...current, cards: ids ? current.cards.filter((id) => !ids.includes(id)) : [] }));

  const openDrawer = () => {
    dropCards();
    setOpen(true);
    refetch();
  };

  // An entry can be read or taken back while its card is still showing.
  const waiting = arrivals.cards.map((id) => items.find((item) => item.id === id && !item.read)).filter(Boolean);
  const cards = waiting.length > MAX_CARDS
    ? [{
      id: 'several',
      content: (
        <div className="flex items-center gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-200" aria-hidden="true"><Bell size={19} /></span>
          <button type="button" onClick={openDrawer} className="text-left text-base font-semibold text-slate-900 after:absolute after:inset-0 after:rounded-2xl dark:text-white">
            {waiting.length} new notifications
          </button>
        </div>
      ),
    }]
    : waiting.map((item) => ({
      id: item.id,
      content: (
        <div className="flex gap-5">
          <MarkedSheet item={item} />
          <NoticeText item={item} onOpen={markRead} />
        </div>
      ),
    }));

  let body;
  if (isLoading) {
    body = <p role="status" className="px-6 py-12 text-center text-base text-slate-600 dark:text-slate-400">Loading notifications…</p>;
  } else if (isError && !data) {
    body = (
      <div className="px-6 py-12 text-center">
        <p className="text-base text-slate-700 dark:text-slate-300">The notifications couldn’t be loaded.</p>
        <button type="button" onClick={() => refetch()} className="mt-4 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700">Try again</button>
      </div>
    );
  } else if (items.length === 0) {
    body = (
      <div className="px-6 py-12 text-center">
        <p className="text-lg font-semibold text-slate-900 dark:text-white">Nothing here yet</p>
        <p className="mx-auto mt-1.5 max-w-xs text-base text-slate-600 dark:text-slate-400">You’ll hear when an upload is approved, rejected or rated.</p>
      </div>
    );
  } else {
    body = (
      <NoticeList
        label="Latest notifications"
        items={items.slice(0, IN_DRAWER)}
        now={now}
        onOpen={(item) => {
          markRead(item);
          setOpen(false);
        }}
        onEmptied={() => document.querySelector('.drawer-right h2')?.focus()}
      />
    );
  }

  return (
    <>
      <Tooltip content="Notifications">
        <button
          ref={bell}
          type="button"
          onClick={openDrawer}
          aria-haspopup="dialog"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Bell key={arrivals.round} size={18} className={arrivals.round > 0 ? 'bell-ring' : ''} aria-hidden="true" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-semibold tabular-nums text-white" aria-hidden="true">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </button>
      </Tooltip>

      <NotificationDrawer
        open={open}
        onOpenChange={setOpen}
        opener={bell}
        title="Notifications"
        counter={unread > 0 && `${unread} unread`}
        action={unread > 0 && (
          <button type="button" onClick={() => markAllRead(newest)} className="h-10 rounded-xl px-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-[var(--surface-muted)] dark:text-brand-300">
            Mark all as read
          </button>
        )}
        footer={(
          <Link to="/notifications" onClick={() => setOpen(false)} className="flex h-11 items-center justify-center rounded-xl text-sm font-semibold text-brand-700 transition-colors hover:bg-[var(--surface-muted)] dark:text-brand-300">
            See all notifications
          </Link>
        )}
      >
        {body}
      </NotificationDrawer>

      <AnimatedNotification
        items={cards}
        onDismiss={(id) => dropCards(id === 'several' ? undefined : [id])}
        className="fixed inset-x-3 top-[76px] z-30 sm:left-auto sm:right-6 sm:w-96"
      />
    </>
  );
};

export default NotificationBell;
