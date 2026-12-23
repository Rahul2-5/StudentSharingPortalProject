// The portal's dialog, built on Radix for focus trapping, Escape and scroll lock.
import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/components/lib/utils";
import { iconButton } from "@/components/ui/buttons";
import { Tooltip } from "./tooltip";

export const Dialog = DialogPrimitive.Root;
export const DialogTitle = DialogPrimitive.Title;

interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  hideCloseButton?: boolean;
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  ({ className, children, hideCloseButton, ...props }, ref) => (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="backdrop fixed inset-0 z-[60] bg-slate-950/50" />
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          "rise-in fixed left-1/2 top-[12vh] z-[70] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl border border-border bg-popover p-6 text-popover-foreground shadow-2xl outline-none",
          className
        )}
        {...props}
      >
        {children}
        {!hideCloseButton && (
          <Tooltip content="Close">
            <DialogPrimitive.Close aria-label="Close" className={cn(iconButton, "absolute right-3 top-3")}>
              <X size={18} aria-hidden="true" />
            </DialogPrimitive.Close>
          </Tooltip>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
);
DialogContent.displayName = "DialogContent";
