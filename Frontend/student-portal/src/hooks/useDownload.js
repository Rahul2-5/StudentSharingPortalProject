import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { recordDownload } from './useRecentDownloads';
import { saveFile } from '../utils/files';

/**
 * Downloads a material's file. `onProgress` gets 0 to 100 once the size is known. It rejects when
 * the download fails, after telling the student about it.
 */
const useDownload = () => {
  const queryClient = useQueryClient();
  return useCallback(async (material, onProgress) => {
    try {
      const { data } = await api.get(`/api/materials/download/${material.id}`, {
        responseType: 'blob',
        onDownloadProgress: ({ loaded, total }) => {
          const size = total || material.fileSize;
          if (size) onProgress?.((loaded / size) * 100);
        },
      });
      saveFile(data, material.fileName);
    } catch (error) {
      toast.error('The file couldn’t be downloaded');
      throw error;
    }
    recordDownload(material);
    // The download has just been counted.
    queryClient.setQueryData(['material-detail', String(material.id)], (current) => current && { ...current, downloadCount: (current.downloadCount || 0) + 1 });
    queryClient.invalidateQueries({ queryKey: ['dashboard-materials'] });
  }, [queryClient]);
};

export default useDownload;
