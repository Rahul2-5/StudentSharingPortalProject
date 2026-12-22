// Lightswind UI "Exclusive Tab". The stretching highlight, whose front edge moves before its back
// edge, is the original's. It is rebuilt on radio inputs for keyboards and screen readers, uses
// equal columns so nothing has to be measured, and swaps the red gloss for the portal's colours.
// Needs a dark backdrop.
import React, { useId, useState } from "react";
import { cn } from "@/components/lib/utils";

export interface ExclusiveTabOption {
  value: string;
  label: string;
  /** How many items the option holds. */
  count?: number;
}

export interface ExclusiveTabProps {
  options: ExclusiveTabOption[];
  value: string;
  onChange: (value: string) => void;
  /** Accessible name of the group. */
  label: string;
  className?: string;
}

const TRAIL = "110ms";

export const ExclusiveTab = ({ options, value, onChange, label, className }: ExclusiveTabProps) => {
  const name = useId();
  const total = options.length;
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const [move, setMove] = useState({ index, forward: true });
  if (move.index !== index) setMove({ index, forward: index > move.index });

  return (
    <div role="radiogroup" aria-label={label} className={cn("rounded-2xl bg-white/10 p-1", className)}>
      <div className="relative grid" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
        <span
          aria-hidden="true"
          className="absolute inset-y-0 rounded-xl bg-white transition-[left,right] duration-300 ease-[cubic-bezier(0.3,0.8,0.3,1)] motion-reduce:transition-none"
          style={{
            left: `${(index / total) * 100}%`,
            right: `${((total - 1 - index) / total) * 100}%`,
            transitionDelay: move.forward ? `${TRAIL}, 0ms` : `0ms, ${TRAIL}`,
          }}
        />
        {options.map((option) => {
          const selected = option.value === options[index]?.value;
          return (
            <label
              key={option.value}
              className={cn(
                "relative flex h-10 cursor-pointer select-none items-center justify-center gap-1.5 rounded-xl px-1 text-sm font-semibold transition-colors duration-200",
                "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white",
                selected ? "text-brand-900" : "text-brand-100 hover:text-white"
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
              {option.label}
              {option.count !== undefined && (
                <span className={cn("hidden text-xs tabular-nums sm:inline", selected ? "text-brand-700" : "text-brand-200")}>
                  <span className="sr-only">, </span>
                  {option.count.toLocaleString("en-IN")}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default ExclusiveTab;
