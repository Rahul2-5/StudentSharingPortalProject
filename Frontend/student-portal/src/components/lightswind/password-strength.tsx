// Lightswind UI "Password Strength": the meter and requirements checklist. The field itself is
// FloatingLabelInput. A password shorter than the portal's 8-character minimum is always weak.
import React from "react";
import { Check, Circle } from "lucide-react";
import { cn } from "@/components/lib/utils";

const requirements = [
  { label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { label: "An uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "A number", test: (value: string) => /[0-9]/.test(value) },
  { label: "A symbol", test: (value: string) => /[^A-Za-z0-9]/.test(value) },
];

const levels = [
  { label: "Weak", bar: "bg-rose-500", text: "text-rose-700 dark:text-rose-400" },
  { label: "Fair", bar: "bg-amber-500", text: "text-amber-700 dark:text-amber-400" },
  { label: "Good", bar: "bg-sky-500", text: "text-sky-700 dark:text-sky-400" },
  { label: "Strong", bar: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-400" },
];

export interface PasswordStrengthProps {
  value: string;
  id?: string;
  className?: string;
}

export function PasswordStrength({ value, id, className }: PasswordStrengthProps) {
  const results = requirements.map(({ label, test }) => ({ label, met: test(value) }));
  const met = results.filter((result) => result.met).length;
  const score = !value ? 0 : results[0].met ? met : 1;
  const level = levels[score - 1];

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-3">
        <div className="flex h-1.5 flex-1 gap-1" aria-hidden="true">
          {levels.map(({ label }, i) => (
            <span
              key={label}
              className={cn("h-full flex-1 rounded-full transition-colors duration-300", i < score ? level.bar : "bg-slate-200 dark:bg-slate-700")}
            />
          ))}
        </div>
        <p role="status" className={cn("min-w-12 text-right text-xs font-semibold", level?.text)}>
          {level && (
            <>
              <span className="sr-only">Password strength: </span>
              {level.label}
            </>
          )}
        </p>
      </div>
      <ul id={id} className="grid grid-cols-1 gap-1 text-xs min-[380px]:grid-cols-2">
        {results.map(({ label, met: done }) => (
          <li key={label} className={cn("flex items-center gap-1.5", done ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground")}>
            {done ? <Check size={14} className="[stroke-width:2.5]" aria-hidden="true" /> : <Circle size={14} aria-hidden="true" />}
            {label}
            {done && <span className="sr-only"> (met)</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PasswordStrength;
