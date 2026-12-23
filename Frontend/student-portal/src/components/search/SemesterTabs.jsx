import React, { useId } from 'react';
import { motion } from 'framer-motion';
import { GLIDE } from '../../utils/motion';

const ActiveTab = motion.span;

/** Index tabs along the top of the results, one per semester. Tabs with nothing behind them are fainter. */
const SemesterTabs = ({ options, value, onChange }) => {
  const id = useId();

  return (
    <div className="sm:flex sm:items-end sm:gap-4 sm:pl-6">
      <span id={`${id}-label`} className="mb-2 block pl-1 text-sm font-semibold text-slate-700 dark:text-slate-300 sm:mb-3 sm:pl-0">Semester</span>
      <div role="radiogroup" aria-labelledby={`${id}-label`} className="isolate flex flex-1 gap-1 px-4 sm:px-0 sm:pr-6">
        {options.map((option) => {
          const selected = option.value === value;
          const tone = option.count > 0
            ? 'text-slate-900 dark:text-white'
            : 'text-slate-600 dark:text-slate-400';
          return (
            <label
              key={option.value || 'all'}
              className={`relative -mb-px flex h-11 min-w-0 flex-1 cursor-pointer select-none items-center justify-center rounded-t-xl text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-brand-500 sm:max-w-[72px] ${
                selected ? 'z-10 text-brand-700 dark:text-white' : `bg-[var(--rail)] hover:bg-slate-200 dark:bg-white/[0.05] dark:hover:bg-white/10 ${tone}`
              }`}
            >
              <input type="radio" name={id} value={option.value} checked={selected} onChange={() => onChange(option.value)} className="sr-only" />
              {selected && (
                <ActiveTab
                  layoutId={`${id}-tab`}
                  // Slide when the choice changes, not when the page moves around it.
                  layoutDependency={value}
                  transition={GLIDE}
                  className="absolute inset-0 rounded-t-xl border-x border-t border-[var(--line)] bg-[var(--surface)]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-20">
                {option.value ? <span className="sr-only">Semester </span> : null}
                {option.label}
                <span className="sr-only">, {option.count} {option.count === 1 ? 'result' : 'results'}</span>
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default SemesterTabs;
