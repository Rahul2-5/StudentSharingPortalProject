import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import useObjectUrl from './useObjectUrl';

const previewType = (fileType) => {
  const type = fileType?.toLowerCase() || '';
  if (type.includes('image')) return 'image';
  return type.includes('pdf') ? 'pdf' : null;
};

/** The file behind a material, without counting as a download. `type` is null when browsers can't show it. */
const useMaterialPreview = (material) => {
  const type = previewType(material.fileType);
  const { data: blob, isError, refetch } = useQuery({
    queryKey: ['material-preview', material.id],
    queryFn: async () => {
      const response = await api.get(`/api/materials/preview/${material.id}`, { responseType: 'blob' });
      return response.data;
    },
    enabled: Boolean(type),
    staleTime: 5 * 60 * 1000,
  });
  const url = useObjectUrl(blob);

  return { type, url, isLoading: Boolean(type) && !url && !isError, isError, refetch };
};

export default useMaterialPreview;
