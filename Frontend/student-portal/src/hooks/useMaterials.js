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
