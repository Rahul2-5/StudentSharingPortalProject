// Lightswind UI "Smart Radio Group", rebuilt on real radio inputs so arrow keys, forms and screen
// readers work. It is controlled by the parent, and the highlight slides to the chosen option.
import React, { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/components/lib/utils";

export interface RadioOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

export interface SmartRadioGroupProps {
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  /** Id of the visible heading for the group. */
  labelledBy: string;
  className?: string;
}

export const SmartRadioGroup = ({ options, value, onChange, labelledBy, className }: SmartRadioGroupProps) => {
  const name = useId();

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className={cn("grid grid-cols-2 gap-3", className)}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <label
            key={option.value}
            className={cn(
              "relative flex cursor-pointer flex-col rounded-2xl border p-3 transition-colors duration-200",
              "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-500",
              "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60",
              selected
                ? "border-transparent"
                : "border-slate-200 hover:border-brand-300 dark:border-slate-700 dark:hover:border-brand-700"
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {selected && (
              <motion.span
                layoutId={`${name}-active`}
                // Slide when the choice changes, not when the page moves around it.
                layoutDependency={value}
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
                className="absolute -inset-px rounded-2xl border-2 border-brand-600 bg-brand-50 dark:border-brand-400 dark:bg-brand-950/70"
                aria-hidden="true"
              />
            )}
            <span className="relative flex items-start justify-between gap-2" aria-hidden="true">
              {option.icon}
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  selected ? "border-brand-600 dark:border-brand-400" : "border-slate-300 dark:border-slate-600"
                )}
              >
                {selected && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="h-2.5 w-2.5 rounded-full bg-brand-600 dark:bg-brand-400"
                  />
                )}
              </span>
            </span>
            <span className={cn("relative mt-3 text-sm font-semibold", selected ? "text-brand-800 dark:text-brand-100" : "text-slate-700 dark:text-slate-300")}>
              {option.label}
            </span>
          </label>
        );
      })}
    </div>
  );
};

export default SmartRadioGroup;
