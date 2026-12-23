import React, { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { StarPart } from './Stars';

/** A material's average rating, on stars that also give a rating. */
const MaterialRating = ({ material, className = '' }) => {
  const { user } = useAuth();
  const isOwner = user?.userId != null && user.userId === material.uploaderId;
  // Visitors see the rating. Giving one needs a login.
  const readOnly = isOwner || !user;
  const [currentRating, setCurrentRating] = useState(material.averageRating || 0);
  const [ratingCount, setRatingCount] = useState(material.ratingCount || 0);
  const [hoverStar, setHoverStar] = useState(0);

  const handleRate = async (score) => {
    try {
      const res = await api.post(`/api/materials/${material.id}/rate?score=${score}`);
      setCurrentRating(res.data.averageRating);
      setRatingCount(res.data.ratingCount);
      toast.success('Rating saved');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Your rating couldn’t be saved');
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-x-2 ${className}`}>
      <div className="-ml-1 flex items-center" onMouseLeave={() => setHoverStar(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            onMouseEnter={() => !readOnly && setHoverStar(star)}
            onClick={() => handleRate(star)}
            className={`flex rounded p-1 ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
          >
            <StarPart star={star} value={hoverStar || currentRating} />
          </button>
        ))}
      </div>
      <span className="text-sm tabular-nums text-slate-600 dark:text-slate-400">
        {ratingCount ? (
          <><span className="font-semibold text-slate-800 dark:text-slate-200">{currentRating.toFixed(1)}</span> ({ratingCount})</>
        ) : 'No ratings'}
      </span>
    </div>
  );
};

export default MaterialRating;
