import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import VoltRating from '@/components/lightswind/volt-rating';

const RatingPanel = ({ material, isOwner }) => {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const count = material.ratingCount || 0;
  const average = material.averageRating || 0;

  const mutation = useMutation({
    onMutate: (score) => {
      setRating(score);
      return { previous: rating };
    },
    mutationFn: async (score) => {
      const response = await api.post(`/api/materials/${material.id}/rate?score=${score}`);
      return response.data;
    },
    onSuccess: ({ averageRating, ratingCount }) => {
      queryClient.setQueryData(['material-detail', String(material.id)], (current) => current && { ...current, averageRating, ratingCount });
      toast.success('Your rating has been saved.');
    },
    onError: (error, _score, context) => {
      setRating(context?.previous ?? 0);
      toast.error(error.response?.data?.error || 'Your rating could not be saved.');
    },
  });

  return (
    <section aria-labelledby="rating-heading" className="surface rounded-3xl p-6">
      <h2 id="rating-heading" className="text-xl font-semibold text-slate-900 dark:text-white">Ratings</h2>
      {count > 0 ? (
        <div className="mt-3 flex items-center gap-4">
          <p className="font-display text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {average.toFixed(1)}<span className="sr-only"> out of 5</span>
          </p>
          <div>
            <div className="flex gap-0.5 text-amber-500 dark:text-amber-400" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={17} className={star <= Math.round(average) ? 'fill-current' : 'text-slate-300 dark:text-slate-600'} />)}
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{count} {count === 1 ? 'rating' : 'ratings'}</p>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400">No ratings yet.</p>
      )}

      {isOwner ? (
        <p className="mt-4 border-t border-[var(--line)] pt-4 text-sm text-slate-600 dark:text-slate-400">This is your upload, so only other students can rate it.</p>
      ) : (
        <div className="mt-4 border-t border-[var(--line)] pt-4">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Your rating</p>
          <VoltRating className="mt-2" label="Your rating" value={rating} onValueChange={(score) => mutation.mutate(score)} disabled={mutation.isPending} sound={false} />
        </div>
      )}
    </section>
  );
};

export default RatingPanel;
