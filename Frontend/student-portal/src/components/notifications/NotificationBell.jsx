import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import NoticeList from './NoticeList';
import NoticeText, { MarkedSheet } from './NoticeText';
import { whatToExpect } from './kinds';
import { useAuth } from '../../context/AuthContext';
import useNow from '../../hooks/useNow';
import { useNotificationActions, useNotifications } from '../../hooks/useNotifications';
import { refreshMaterials } from '../../utils/materialQueries';
import { EmptyState } from '../ui/StatePanel';
import { iconButton, primaryButton } from '../ui/buttons';
import { AnimatedNotification } from '@/components/lightswind/animated-notification';
import { NotificationDrawer } from '@/components/lightswind/notification-drawer';
import { Tooltip } from '@/components/lightswind/tooltip';

const IN_DRAWER = 20;
const MAX_CARDS = 3;

/** The bell in the top bar: how many are unread, a drawer with the latest, and a card when one arrives. */
const NotificationBell = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const now = useNow();
  const { data, unread, isLoading, isError, refetch } = useNotifications({ live: true });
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

  // The news is about uploads, so the pages that list them catch up too, also when something is taken back.
  const news = data?.map((item) => `${item.id}:${item.score}`).join();
  const lastNews = useRef(news);
  useEffect(() => {
    if (lastNews.current !== undefined && lastNews.current !== news) refreshMaterials(queryClient);
    lastNews.current = news;
  }, [news, queryClient]);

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
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-200" aria-hidden="true"><Bell size={18} /></span>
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
      <EmptyState mood="surprised" title="The notifications couldn’t be loaded" action={<button type="button" onClick={() => refetch()} className={primaryButton}>Try again</button>}>
        Check your connection and try again
      </EmptyState>
    );
  } else if (items.length === 0) {
    body = <EmptyState mood="sleepy" title="Nothing here yet">{whatToExpect(user)}</EmptyState>;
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
          className={`relative ${iconButton}`}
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
