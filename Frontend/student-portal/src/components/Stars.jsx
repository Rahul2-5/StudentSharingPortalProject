import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/components/lib/utils';

const EMPTY = 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700';
const FULL = 'fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400';

/** One star of a row of five, filled as far as the value reaches into it: 4.6 fills the fifth star to 60%. */
export const StarPart = ({ star, value, size = 16 }) => {
  const share = Math.min(1, Math.max(0, value - star + 1));
  return (
    <span className="relative inline-flex shrink-0" aria-hidden="true">
      <Star size={size} className={EMPTY} />
      {share > 0 && (
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${share * 100}%` }}>
          <Star size={size} className={`max-w-none ${FULL}`} />
        </span>
      )}
    </span>
  );
};

/** A rating as five stars, filled to the exact value. The number belongs beside it, for screen readers too. */
const Stars = ({ value, size, className }) => (
  <span className={cn('inline-flex gap-0.5', className)} aria-hidden="true">
    {[1, 2, 3, 4, 5].map((star) => <StarPart key={star} star={star} value={value} size={size} />)}
  </span>
);

export default Stars;
