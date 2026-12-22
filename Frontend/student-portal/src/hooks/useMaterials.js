import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';

/** All materials visible to students, shared through one cache entry. */
export const useMaterials = (options) => useQuery({
  queryKey: ['dashboard-materials'],
  queryFn: async () => {
    const { data } = await api.get('/api/materials');
    return Array.isArray(data) ? data : data?.content || [];
  },
  ...options,
});

export const isMissing = (error) => error?.response?.status === 404;

/** One material with everything about it, shared by its page and the quick view. */
export const useMaterial = (id, options) => useQuery({
  queryKey: ['material-detail', String(id)],
  queryFn: async () => {
    const { data } = await api.get(`/api/materials/${id}`);
    return data;
  },
  // Asking again does not bring back a deleted material.
  retry: (count, failure) => !isMissing(failure) && count < 3,
  ...options,
});
