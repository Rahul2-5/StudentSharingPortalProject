export const formatDate = (value) => {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const ago = new Intl.RelativeTimeFormat('en', { numeric: 'always' });
const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** Whole calendar days between a time and now. Today is 0. */
export const daysAgo = (value, now) => Math.round((startOfDay(now) - startOfDay(new Date(value))) / 86400000);

/** "5 minutes ago" for today, the time of day for yesterday, and the date before that. */
export const formatWhen = (value, now) => {
  const date = new Date(value);
  const days = daysAgo(date, now);
  if (days <= 0) {
    const minutes = Math.floor((now - date) / 60000);
    if (minutes < 1) return 'Just now';
    return minutes < 60 ? ago.format(-minutes, 'minute') : ago.format(-Math.floor(minutes / 60), 'hour');
  }
  const time = date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  if (days === 1) return `Yesterday, ${time}`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
};
