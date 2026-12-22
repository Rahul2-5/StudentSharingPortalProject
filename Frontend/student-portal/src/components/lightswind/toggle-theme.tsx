// Lightswind UI "Toggle Theme": the new theme spreads over the page in a circle from the button.
// Changed for the portal: the theme itself stays in ThemeContext, only the circle is kept from the
// original's thirteen effects, and browsers without view transitions simply switch.
import React, { useRef } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/components/lib/utils";
import { Tooltip } from "./tooltip";

type WithTransition = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

export interface ToggleThemeProps {
  dark: boolean;
  onToggle: () => void;
  className?: string;
}

export const ToggleTheme = ({ dark, onToggle, className }: ToggleThemeProps) => {
  const button = useRef<HTMLButtonElement>(null);
  const label = dark ? "Switch to light theme" : "Switch to dark theme";

  const handleClick = () => {
    const page = document as WithTransition;
    const box = button.current?.getBoundingClientRect();
    if (!page.startViewTransition || !box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onToggle();
      return;
    }
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    page
      .startViewTransition(() => flushSync(onToggle))
      .ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 480, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      })
      // A second click skips the first reveal. The theme has already changed by then.
      .catch(() => undefined);
  };

  return (
    <Tooltip content={label}>
      <button
        ref={button}
        type="button"
        onClick={handleClick}
        aria-label={label}
        className={cn(
          "inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800",
          className
        )}
      >
        {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      </button>
    </Tooltip>
  );
};

export default ToggleTheme;
