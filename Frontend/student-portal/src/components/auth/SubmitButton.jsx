import React from 'react';
import { Loader2 } from 'lucide-react';

const SubmitButton = ({ pending, pendingLabel, children }) => (
  <button
    type="submit"
    disabled={pending}
    className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-progress disabled:bg-brand-700"
  >
    {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
    {pending ? pendingLabel : children}
  </button>
);

export default SubmitButton;
