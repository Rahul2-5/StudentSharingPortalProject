import React from 'react';
import { Loader2 } from 'lucide-react';
import FormAlert from '../auth/FormAlert';
import { primaryButton, secondaryButton } from '../ui/buttons';

/** The card around the profile forms: heading, fields, what went wrong, and the two buttons. */
const FormPanel = ({ id, title, hint, failure, pending, submitLabel, pendingLabel, onSubmit, onCancel, children }) => (
  <section className="surface rounded-3xl p-5 sm:p-6" aria-labelledby={`${id}-heading`}>
    <h2 id={`${id}-heading`} className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h2>
    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{hint}</p>
    <form onSubmit={onSubmit} noValidate className="mt-5">
      {children}
      {failure && <div className="mt-5"><FormAlert>{failure}</FormAlert></div>}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={secondaryButton}>Cancel</button>
        <button type="submit" disabled={pending} className={`${primaryButton} disabled:cursor-progress disabled:bg-brand-700`}>
          {pending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          {pending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  </section>
);

export default FormPanel;
