// Lightswind UI "Dynamic Navigation". The highlight that slides to the link under the pointer and
// rests on the active one is the original's. Links are real addresses here, the highlight also
// follows the keyboard, nothing has to be measured, and the glow and click ripple are left out.
import React, { useId, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { cn } from "@/components/lib/utils";
import { GLIDE } from "@/utils/motion";

export interface DynamicNavigationProps {
  links: { id: string; label: string; to: string }[];
  /** Id of the link for the part of the page being read. */
  active?: string | null;
  /** Accessible name. */
  label: string;
  className?: string;
}

export const DynamicNavigation = ({ links, active = null, label, className }: DynamicNavigationProps) => {
  const uid = useId();
  const [pointed, setPointed] = useState<string | null>(null);
  const lit = pointed ?? active;

  return (
    <nav aria-label={label} className={className}>
      <ul className="isolate flex items-center" onMouseLeave={() => setPointed(null)}>
        {links.map((link) => (
          <li key={link.id}>
            <Link
              to={link.to}
              replace={false}
              aria-current={active === link.id ? "location" : undefined}
              onMouseEnter={() => setPointed(link.id)}
              onFocus={() => setPointed(link.id)}
              onBlur={() => setPointed(null)}
              className={cn(
                "relative flex h-10 items-center rounded-xl px-4 text-sm font-semibold transition-colors duration-200",
                lit === link.id ? "text-brand-800 dark:text-white" : "text-slate-700 dark:text-slate-300"
              )}
            >
              {lit === link.id && (
                <motion.span
                  layoutId={uid}
                  aria-hidden="true"
                  className="absolute inset-0 bg-brand-100 dark:bg-brand-900"
                  style={{ borderRadius: 12 }}
                  transition={GLIDE}
                />
              )}
              <span className="relative z-10">{link.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default DynamicNavigation;
