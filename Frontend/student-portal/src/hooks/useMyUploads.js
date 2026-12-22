import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';

/** The signed-in user's uploads of every status, shared through one cache entry. */
export const useMyUploads = () => useQuery({
  queryKey: ['profile-uploads'],
  queryFn: async () => {
    const { data } = await api.get('/api/materials/my');
    return Array.isArray(data) ? data : [];
  },
});
