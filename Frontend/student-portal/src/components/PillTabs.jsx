import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { GLIDE } from '../utils/motion';

const Pill = motion.span;

/** A tab list with a sliding highlight. The panel is `${id}-panel` and each tab is `${id}-tab-${key}`. */
const PillTabs = ({ id, label, tabs, active, onChange }) => {
  const refs = useRef([]);

  const handleKeyDown = (event, index) => {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onChange(tabs[next].key);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className="isolate flex rounded-xl border border-[var(--line)] bg-[var(--surface-muted)] p-1">
      {tabs.map((tab, index) => {
        const selected = tab.key === active;
        return (
          <button
            key={tab.key}
            ref={(node) => { refs.current[index] = node; }}
            type="button"
            role="tab"
            id={`${id}-tab-${tab.key}`}
            aria-selected={selected}
            aria-controls={`${id}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.key)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`relative flex-1 whitespace-nowrap rounded-lg px-1.5 py-2 text-sm font-semibold transition-colors min-[360px]:px-3.5 ${
              selected ? 'text-brand-700 dark:text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {selected && (
              <Pill
                layoutId={`${id}-tab`}
                // Slide on a tab change only, not when content above moves the tabs.
                layoutDependency={active}
                transition={GLIDE}
                className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-brand-700"
              />
            )}
            <span className="relative z-10">{tab.count > 0 ? `${tab.label} (${tab.count})` : tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default PillTabs;
