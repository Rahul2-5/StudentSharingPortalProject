// The portal's buttons, as class names, so they work on a button, a link and a Radix trigger alike.
// To change one, merge it with cn(), which lets the later class win.
export const button = 'press inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold';

export const primaryButton = `${button} bg-brand-600 px-5 py-3 text-white hover:bg-brand-700`;
export const secondaryButton = `${button} border border-slate-300 px-5 py-3 text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-slate-600 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:text-white`;

// In the bar at the top of a page.
export const barButton = `${button} h-10 whitespace-nowrap bg-brand-600 px-4 text-white hover:bg-brand-700`;
export const barTextButton = `${button} h-10 whitespace-nowrap px-3 text-slate-800 hover:bg-[var(--surface-muted)] dark:text-slate-200`;

// On an indigo panel.
export const panelButton = `${button} bg-white px-5 py-3 text-brand-800 hover:bg-brand-100`;
export const panelSecondaryButton = `${button} border border-white/30 px-5 py-3 text-white hover:bg-white/10`;

// Side by side at the foot of a card.
export const cardButton = `${button} h-10 flex-1 px-2`;

// Text that stands beside a button.
export const linkButton = 'rounded-lg px-2 py-3 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300';
export const textLink = 'text-sm font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300';

// Only an icon: these need an aria-label and a Tooltip.
export const iconButton = 'press flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 hover:bg-[var(--surface-muted)] hover:text-slate-900 dark:text-slate-300 dark:hover:text-white';
// Previous and next. At either end it fades but stays, so the keyboard focus isn't lost.
export const stepButton = 'press flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300 text-slate-700 hover:border-brand-400 hover:text-brand-700 aria-disabled:pointer-events-none aria-disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:text-white';
