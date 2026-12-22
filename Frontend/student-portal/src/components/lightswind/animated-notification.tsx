// Lightswind UI "Animated Notification". The stack that makes room by itself and the soft blur on
// the way in and out are the original's. Left out: the generator that makes up messages and loads
// random people from randomuser.me, and the coloured bar down the side. Added for the portal: the
// list belongs to the parent, new cards are read out, and the timer waits while a card is hovered
// or holds the keyboard focus.
import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/components/lib/utils";

export interface NotificationItem {
  id: string | number;
  content: React.ReactNode;
}

export interface AnimatedNotificationProps {
  items: NotificationItem[];
  /** Called when a card is closed or its time is up. */
  onDismiss: (id: NotificationItem["id"]) => void;
  /** How long a card stays, in milliseconds. */
  duration?: number;
  className?: string;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const Card = React.forwardRef<HTMLDivElement, { item: NotificationItem; duration: number; onDismiss: AnimatedNotificationProps["onDismiss"] }>(
  ({ item, duration, onDismiss }, ref) => {
    const [held, setHeld] = useState(false);
    const dismiss = useRef(onDismiss);
    useEffect(() => {
      dismiss.current = onDismiss;
    });

    useEffect(() => {
      if (held) return undefined;
      const timer = window.setTimeout(() => dismiss.current(item.id), duration);
      return () => window.clearTimeout(timer);
    }, [held, duration, item.id]);

    return (
      <motion.div
        ref={ref}
        layout
        initial={{ opacity: 0, y: -20, scale: 0.95, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: -12, scale: 0.97, filter: "blur(4px)", transition: { duration: 0.18, ease: EASE } }}
        transition={{ duration: 0.35, ease: EASE }}
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setHeld(false)}
        className="pointer-events-auto relative w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 pr-14 shadow-2xl shadow-slate-950/20 dark:shadow-black/50"
      >
        {item.content}
        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label="Close this message"
          className="absolute right-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-[var(--surface-muted)] hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <X size={17} aria-hidden="true" />
        </button>
      </motion.div>
    );
  }
);
Card.displayName = "NotificationCard";

export const AnimatedNotification = ({ items, onDismiss, duration = 8000, className }: AnimatedNotificationProps) => (
  <div role="status" className={cn("pointer-events-none flex flex-col gap-3", className)}>
    <AnimatePresence mode="popLayout">
      {items.map((item) => <Card key={item.id} item={item} duration={duration} onDismiss={onDismiss} />)}
    </AnimatePresence>
  </div>
);

export default AnimatedNotification;
