import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const LIBRARY = ['dashboard-materials'];
// Every other list whose entries say as much about a material as its own page needs.
const LISTS = [LIBRARY, ['search-materials'], ['profile-uploads'], ['admin-uploads'], ['landing-featured-materials'], ['landing-search-results']];

/** All materials visible to students, shared through one cache entry. With a keyword, those that match it. */
export const useMaterials = ({ keyword = '', ...options } = {}) => useQuery({
  queryKey: keyword ? ['search-materials', keyword] : LIBRARY,
  queryFn: async () => {
    const { data } = await api.get('/api/materials', { params: keyword ? { keyword } : {} });
    return Array.isArray(data) ? data : data?.content || [];
  },
  ...options,
});

export const isMissing = (error) => error?.response?.status === 404;

/**
 * One material with everything about it, shared by its page and the quick view. It shows what the
 * list it was opened from already knew until the answer is here.
 */
export const useMaterial = (id, options) => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ['material-detail', String(id)],
    queryFn: async () => {
      const { data } = await api.get(`/api/materials/${id}`);
      return data;
    },
    placeholderData: () => LISTS
      .flatMap((queryKey) => queryClient.getQueriesData({ queryKey }))
      .flatMap(([, list]) => (Array.isArray(list) ? list : []))
      .find((item) => String(item.id) === String(id)),
    // Asking again does not bring back a deleted material.
    retry: (count, failure) => !isMissing(failure) && count < 3,
    ...options,
  });
};
