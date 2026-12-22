// Lightswind UI "Slide-Out System Notification Drawer with Actionable Alerts": the panel from the
// right with an unread counter, a scrolling list and actions. The sample server alerts and their
// severity colours are left out. Built on a dialog, so the page behind it is inert, Escape closes
// it and the keyboard focus goes back to the bell.
import React, { useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export interface NotificationDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Gets the keyboard focus back when the drawer closes. */
  opener: React.RefObject<HTMLElement | null>;
  title: string;
  /** Under the title, for example how many are unread. */
  counter?: React.ReactNode;
  /** One action for the whole list. */
  action?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const NotificationDrawer = ({ open, onOpenChange, opener, title, counter, action, footer, children }: NotificationDrawerProps) => {
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-overlay fixed inset-0 z-40 bg-slate-950/50" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            heading.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
          className="drawer drawer-right fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-[var(--surface)] shadow-2xl outline-none sm:max-w-md sm:rounded-l-3xl"
        >
          <div className="flex min-h-[72px] shrink-0 flex-wrap items-center gap-x-2 border-b border-[var(--line)] py-2 pl-4 pr-2 sm:pl-6 sm:pr-4">
            <div>
              <Dialog.Title ref={heading} tabIndex={-1} className="text-lg font-semibold leading-6 text-slate-900 outline-none dark:text-white">{title}</Dialog.Title>
              {counter && <p className="text-sm font-medium tabular-nums text-brand-700 dark:text-brand-300">{counter}</p>}
            </div>
            <div className="ml-auto flex items-center">
              {action}
              <Dialog.Close aria-label="Close notifications" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-[var(--surface-muted)] hover:text-slate-900 dark:text-slate-300 dark:hover:text-white">
                <X size={18} aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
          {footer && <div className="shrink-0 border-t border-[var(--line)] p-3">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default NotificationDrawer;
