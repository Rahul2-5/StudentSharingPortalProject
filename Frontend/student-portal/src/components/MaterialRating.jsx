import React, { useState } from 'react';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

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
    if (isOwner) return toast.error("You can't rate your own document");
    try {
      const res = await api.post(`/api/materials/${material.id}/rate?score=${score}`);
      setCurrentRating(res.data.averageRating);
      setRatingCount(res.data.ratingCount);
      toast.success('Rating submitted');
    } catch {
      toast.error('Rating could not be submitted');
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
            className={`rounded p-1 transition ${readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
          >
            <Star
              size={16}
              className={(hoverStar || Math.round(currentRating)) >= star ? 'fill-amber-400 text-amber-500' : 'fill-none text-slate-300 dark:text-slate-600'}
            />
          </button>
        ))}
      </div>
      <span className="text-sm text-slate-500 dark:text-slate-400">
        {ratingCount ? (
          <><span className="font-semibold text-slate-800 dark:text-slate-200">{currentRating.toFixed(1)}</span> ({ratingCount})</>
        ) : 'No ratings yet'}
      </span>
    </div>
  );
};

export default MaterialRating;
