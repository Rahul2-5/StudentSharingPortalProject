import React from 'react';
import { AlertCircle } from 'lucide-react';

/** Why the last attempt failed. It stays on the page until the next try. */
const FormAlert = ({ children }) => (
  <p role="alert" className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
    <AlertCircle size={18} className="mt-px shrink-0" aria-hidden="true" />
    {children}
  </p>
);

export default FormAlert;
