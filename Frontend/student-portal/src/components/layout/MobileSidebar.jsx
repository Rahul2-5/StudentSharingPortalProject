import React, { useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { SidebarContent } from './Sidebar';

/** The sidebar as a slide-in drawer for phones. Focus stays inside, and Escape closes it. */
const MobileSidebar = ({ open, onOpenChange, menuButtonRef }) => {
  // Turning a tablet can bring the fixed sidebar back while the drawer is open.
  useEffect(() => {
    if (!open) return undefined;
    const wide = window.matchMedia('(min-width: 768px)');
    const close = () => onOpenChange(false);
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  }, [open, onOpenChange]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-overlay fixed inset-0 z-40 bg-slate-950/50" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            menuButtonRef.current?.focus();
          }}
          className="drawer fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-[var(--rail)] shadow-2xl outline-none"
        >
          <Dialog.Title className="sr-only">Navigation</Dialog.Title>
          <SidebarContent
            inDrawer
            onNavigate={() => onOpenChange(false)}
            headerAction={(
              <Dialog.Close aria-label="Close navigation" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-white/60 dark:text-slate-300 dark:hover:bg-white/5">
                <X size={18} aria-hidden="true" />
              </Dialog.Close>
            )}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default MobileSidebar;
