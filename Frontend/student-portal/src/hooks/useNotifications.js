import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { KINDS } from '../components/notifications/kinds';

const KEY = ['notifications'];
const EVERY = 60 * 1000;
let sending = 0;

/** The signed-in user's notifications, newest first. `poll` looks for new ones while the tab is open. */
export const useNotifications = ({ poll = false } = {}) => {
  const query = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data } = await api.get('/api/notifications');
      // A type this version of the website doesn’t know yet is left out.
      return Array.isArray(data) ? data.filter((item) => KINDS[item.type]) : [];
    },
    refetchInterval: poll ? EVERY : false,
  });
  const unread = useMemo(() => (query.data || []).filter((item) => !item.read).length, [query.data]);
  return { ...query, unread };
};

/** Changes show at once and are taken back if the server refuses. Each returns whether it worked. */
export const useNotificationActions = () => {
  const queryClient = useQueryClient();

  return useMemo(() => {
    const change = async (edit, send, failure) => {
      // An answer that is already on its way would bring the old state back.
      await queryClient.cancelQueries({ queryKey: KEY });
      const before = queryClient.getQueryData(KEY);
      queryClient.setQueryData(KEY, (list) => list && edit(list));
      sending += 1;
      try {
        await send();
        return true;
      } catch (error) {
        const gone = error.response?.status === 404;
        if (!gone) {
          queryClient.setQueryData(KEY, before);
          toast.error(failure);
        }
        return gone;
      } finally {
        sending -= 1;
        // A page that opened meanwhile may have loaded the old state, so the last change checks again.
        if (sending === 0) queryClient.invalidateQueries({ queryKey: KEY });
      }
    };

    return {
      markRead: (item) => item.read || change(
        (list) => list.map((other) => (other.id === item.id ? { ...other, read: true } : other)),
        () => api.put(`/api/notifications/${item.id}/read`),
        'This couldn’t be marked as read. Try again.',
      ),
      markAllRead: (newestId) => change(
        (list) => list.map((other) => (other.id <= newestId ? { ...other, read: true } : other)),
        () => api.put('/api/notifications/read', undefined, { params: { upTo: newestId } }),
        'The notifications couldn’t be marked as read. Try again.',
      ),
      remove: (item) => change(
        (list) => list.filter((other) => other.id !== item.id),
        () => api.delete(`/api/notifications/${item.id}`),
        'The notification couldn’t be deleted. Try again.',
      ),
    };
  }, [queryClient]);
};
