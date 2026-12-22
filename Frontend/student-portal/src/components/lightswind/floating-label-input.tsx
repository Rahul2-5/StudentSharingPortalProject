// Lightswind UI "Floating Label Input", adapted for react-hook-form: the label is tied to the
// field and floats with CSS alone, so uncontrolled and autofilled fields work. Adds an icon,
// an error message, a show/hide button for passwords, and a matching select.
import React, { useId, useState } from "react";
import { ChevronDown, Eye, EyeOff, type LucideIcon } from "lucide-react";
import { cn } from "@/components/lib/utils";
import { iconButton } from "@/components/ui/buttons";
import { Tooltip } from "./tooltip";

interface FieldProps {
  label: string;
  icon?: LucideIcon;
  error?: string;
}

const fieldClass = (icon: boolean, error: boolean) =>
  cn(
    "peer block h-14 w-full appearance-none rounded-2xl border bg-white pb-2 pt-6 text-base text-slate-900 outline-none transition-colors duration-200 dark:bg-slate-800 dark:text-white sm:text-sm",
    icon ? "pl-11 pr-4" : "px-4",
    error ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-primary dark:border-slate-700"
  );

const labelClass = (icon: boolean) =>
  cn(
    "pointer-events-none absolute top-[1.125rem] origin-[0] -translate-y-3 scale-[0.857] text-sm text-muted-foreground transition-transform duration-200 peer-focus:text-primary motion-reduce:transition-none",
    icon ? "left-11" : "left-4"
  );

const FieldIcon = ({ icon: Icon }: { icon: LucideIcon }) => (
  <Icon size={18} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-500 dark:text-slate-400" aria-hidden="true" />
);

const FieldError = ({ id, error }: { id: string; error?: string }) =>
  error ? (
    <p id={id} role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-400">
      {error}
    </p>
  ) : null;

const describedBy = (...ids: (string | false | undefined)[]) => ids.filter(Boolean).join(" ") || undefined;

export interface FloatingLabelInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "placeholder">, FieldProps {}

export const FloatingLabelInput = React.forwardRef<HTMLInputElement, FloatingLabelInputProps>(
  ({ label, icon, error, className, id, type = "text", "aria-describedby": describedby, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const [revealed, setRevealed] = useState(false);
    const isPassword = type === "password";

    return (
      <div className="w-full">
        <div className="relative">
          {icon && <FieldIcon icon={icon} />}
          <input
            {...props}
            ref={ref}
            id={inputId}
            type={isPassword && revealed ? "text" : type}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(describedby, error && errorId)}
            // The label relies on :placeholder-shown, which needs a non-empty placeholder.
            placeholder=" "
            className={cn(fieldClass(Boolean(icon), Boolean(error)), isPassword && "pr-14", className)}
          />
          <label
            htmlFor={inputId}
            className={cn(
              labelClass(Boolean(icon)),
              "peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-autofill:-translate-y-3 peer-autofill:scale-[0.857] peer-focus:-translate-y-3 peer-focus:scale-[0.857]"
            )}
          >
            {label}
          </label>
          {isPassword && (
            <span className="absolute inset-y-0 right-2 flex items-center">
              <Tooltip content={revealed ? "Hide" : "Show"}>
                <button type="button" onClick={() => setRevealed((value) => !value)} aria-label={`${revealed ? "Hide" : "Show"} ${label.toLowerCase()}`} className={iconButton}>
                  {revealed ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </Tooltip>
            </span>
          )}
        </div>
        <FieldError id={errorId} error={error} />
      </div>
    );
  }
);
FloatingLabelInput.displayName = "FloatingLabelInput";

export interface FloatingLabelSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement>, FieldProps {}

export const FloatingLabelSelect = React.forwardRef<HTMLSelectElement, FloatingLabelSelectProps>(
  ({ label, icon, error, className, id, children, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;

    return (
      <div className="w-full">
        <div className="relative">
          {icon && <FieldIcon icon={icon} />}
          <select
            {...props}
            ref={ref}
            id={selectId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(fieldClass(Boolean(icon), Boolean(error)), "cursor-pointer pr-10 [&::picker-icon]:hidden", className)}
          >
            {children}
          </select>
          <label htmlFor={selectId} className={cn(labelClass(Boolean(icon)), "whitespace-nowrap")}>
            {label}
          </label>
          <ChevronDown size={18} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" aria-hidden="true" />
        </div>
        <FieldError id={errorId} error={error} />
      </div>
    );
  }
);
FloatingLabelSelect.displayName = "FloatingLabelSelect";
