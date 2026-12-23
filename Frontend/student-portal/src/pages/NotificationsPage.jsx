import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import NoticeList from '../components/notifications/NoticeList';
import NoticesHeader from '../components/notifications/NoticesHeader';
import { whatToExpect } from '../components/notifications/kinds';
import { EmptyState } from '../components/ui/StatePanel';
import { primaryButton } from '../components/ui/buttons';
import { useAuth } from '../context/AuthContext';
import { useAddressFilters } from '../hooks/useAddressFilters';
import { useNotificationActions, useNotifications } from '../hooks/useNotifications';
import useNow from '../hooks/useNow';
import { daysAgo } from '../utils/dates';
import { focusAfterRemoval } from '../utils/focus';
import usePageTitle from '../hooks/usePageTitle';

// The backend sends no more than this.
const LIMIT = 100;

const groupByDay = (items, now) => {
  const groups = [{ name: 'Today', items: [] }, { name: 'Yesterday', items: [] }, { name: 'Earlier', items: [] }];
  items.forEach((item) => groups[Math.min(2, Math.max(0, daysAgo(item.createdAt, now)))].items.push(item));
  return groups.filter((group) => group.items.length > 0);
};

const Message = (props) => <EmptyState as="h2" className="surface rounded-3xl" {...props} />;

const NotificationsPage = () => {
  usePageTitle('Notifications');
  const { user } = useAuth();
  const [params, update] = useAddressFilters();
  const now = useNow();
  const lists = useRef(null);
  const { data, unread, isLoading, isError, refetch } = useNotifications();
  const { markRead, markAllRead } = useNotificationActions();
  const items = data || [];
  const show = params.get('show') === 'unread' ? 'unread' : 'all';
  const shown = show === 'unread' ? items.filter((item) => !item.read) : items;

  let body;
  if (isLoading) {
    body = (
      <div className="surface divide-y divide-[var(--line)] rounded-3xl" aria-hidden="true">
        {[1, 2, 3].map((row) => (
          <div key={row} className="flex animate-pulse gap-4 px-6 py-5">
            <div className="h-14 w-11 shrink-0 rounded-md bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        ))}
      </div>
    );
  } else if (isError && !data) {
    body = (
      <Message mood="surprised" title="The notifications couldn’t be loaded" action={<button type="button" onClick={() => refetch()} className={primaryButton}>Try again</button>}>
        Check your connection and try again
      </Message>
    );
  } else if (items.length === 0) {
    const next = user?.role === 'ADMIN' ? <Link to="/admin" className={primaryButton}>Review uploads</Link> : <Link to="/upload" className={primaryButton}>Upload material</Link>;
    body = <Message mood="sleepy" title="Nothing here yet" action={next}>{whatToExpect(user)}</Message>;
  } else if (shown.length === 0) {
    body = (
      <Message mood="happy" title="You’ve read everything" action={<button type="button" onClick={() => update({ show: '' })} className={primaryButton}>Show all</button>} />
    );
  } else {
    body = (
      <>
        {groupByDay(shown, now).map((group) => (
          <section key={group.name} aria-label={group.name}>
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{group.name}</h2>
            <div className="surface overflow-hidden rounded-3xl">
              <NoticeList items={group.items} place="notice" now={now} onOpen={markRead} onEmptied={() => lists.current?.focus()} label={`Notifications, ${group.name.toLowerCase()}`} />
            </div>
          </section>
        ))}
        {data.length === LIMIT && <p className="text-center text-sm text-slate-600 dark:text-slate-400">These are your latest {LIMIT} notifications.</p>}
      </>
    );
  }

  return (
    <>
      <NoticesHeader
        items={items}
        unread={unread}
        show={show}
        onShow={(value) => update({ show: value === 'all' ? '' : value })}
        onMarkAll={(event) => {
          focusAfterRemoval(() => lists.current?.focus(), event.currentTarget);
          markAllRead(data[0].id);
        }}
        ready={Boolean(data)}
        failed={isError}
      />
      <div ref={lists} tabIndex={-1} role="region" aria-label="Notification list" className="space-y-7 outline-none">{body}</div>
    </>
  );
};

export default NotificationsPage;
