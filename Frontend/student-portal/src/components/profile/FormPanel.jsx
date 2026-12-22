import React from 'react';
import { Loader2 } from 'lucide-react';
import FormAlert from '../auth/FormAlert';

/** The card around the profile forms: heading, fields, what went wrong, and the two buttons. */
const FormPanel = ({ id, title, hint, failure, pending, submitLabel, pendingLabel, onSubmit, onCancel, children }) => (
  <section className="surface rounded-3xl p-5 sm:p-6" aria-labelledby={`${id}-heading`}>
    <h2 id={`${id}-heading`} className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h2>
    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{hint}</p>
    <form onSubmit={onSubmit} noValidate className="mt-5">
      {children}
      {failure && <div className="mt-5"><FormAlert>{failure}</FormAlert></div>}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-400 hover:text-brand-700 dark:border-slate-600 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:text-white">
          Cancel
        </button>
        <button type="submit" disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-progress disabled:bg-brand-700">
          {pending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          {pending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  </section>
);

export default FormPanel;
