import { useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { holdMaterials, refreshMaterials } from '../../utils/materialQueries';

export const UPLOADS_KEY = ['admin-uploads'];

export const DECISIONS = {
  APPROVED: { verb: 'Approve', doing: 'Approving', done: 'approved' },
  REJECTED: { verb: 'Reject', doing: 'Rejecting', done: 'rejected' },
  PENDING: { verb: 'Move back', doing: 'Moving back', done: 'moved back to Pending' },
};

// The backend changes one upload per request. A few at a time is quick without flooding it.
const AT_ONCE = 4;

const reasonFor = (error, material, current) => {
  if (current && !current.some((item) => item.id === material.id)) return 'It has been deleted in the meantime.';
  if (!error.response) return 'The server couldn’t be reached.';
  if (error.response.status === 403) return 'Your account isn’t allowed to do this.';
  return 'The server couldn’t save the change.';
};

/** Changes the status of one or more uploads and reports each one that could not be changed. */
const useModeration = () => {
  const queryClient = useQueryClient();
  const [busyIds, setBusyIds] = useState(() => new Set());
  const [progress, setProgress] = useState(null);

  const moderate = useCallback(async (materials, status) => {
    const ids = materials.map((material) => material.id);
    setBusyIds((current) => new Set([...current, ...ids]));
    if (materials.length > 1) setProgress({ status, done: 0, total: materials.length });

    const saved = new Map();
    const errors = [];
    const queue = [...materials];
    const work = async () => {
      while (queue.length > 0) {
        const material = queue.shift();
        try {
          const { data } = await api.put(`/api/admin/materials/${material.id}/status`, undefined, { params: { status } });
          saved.set(material.id, { ...material, ...data, status });
        } catch (error) {
          errors.push({ material, error });
        }
        setProgress((current) => current && { ...current, done: saved.size + errors.length });
      }
    };
    await holdMaterials(Promise.all(Array.from({ length: Math.min(AT_ONCE, queue.length) }, work)));

    // All at once, so rows do not slip away one by one while the rest are being saved.
    await queryClient.cancelQueries({ queryKey: UPLOADS_KEY });
    queryClient.setQueryData(UPLOADS_KEY, (list) => list?.map((item) => saved.get(item.id) || item));
    // A failure is explained with fresh data: the upload may be gone.
    if (errors.length > 0) await queryClient.refetchQueries({ queryKey: UPLOADS_KEY });
    refreshMaterials(queryClient);

    const current = queryClient.getQueryData(UPLOADS_KEY);
    setBusyIds((busy) => new Set([...busy].filter((id) => !ids.includes(id))));
    setProgress(null);
    return {
      saved: [...saved.values()],
      failed: errors.map(({ material, error }) => ({ material, reason: reasonFor(error, material, current) })),
    };
  }, [queryClient]);

  return { moderate, busyIds, progress };
};

export default useModeration;
