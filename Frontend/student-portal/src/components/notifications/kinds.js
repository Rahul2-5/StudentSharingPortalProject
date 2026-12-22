import { Check, Star, X } from 'lucide-react';

/** How each type of notification from the backend reads and looks. */
export const KINDS = {
  APPROVED: {
    icon: Check,
    says: () => 'Approved. Students can find it in the library now.',
    badge: 'bg-emerald-600 text-white',
    stamp: 'Approved',
    ink: 'border-emerald-700 text-emerald-700',
  },
  REJECTED: {
    icon: X,
    says: () => 'Rejected, so it isn’t in the library. You can upload a better version.',
    badge: 'bg-rose-600 text-white',
    stamp: 'Rejected',
    ink: 'border-rose-700 text-rose-700',
  },
  RATED: {
    icon: Star,
    says: ({ score }) => `Rated ${score} out of 5`,
    badge: 'bg-amber-400 text-amber-950',
    ink: 'border-brand-800 text-brand-800',
  },
};
