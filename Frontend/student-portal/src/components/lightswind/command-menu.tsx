// Lightswind UI "Command Menu", adapted for the portal: the dialog's query can be controlled,
// the first match is always highlighted, and the list is exposed to screen readers as a
// combobox/listbox. Parts the portal does not use (badge, separator) are left out.
import * as React from "react";
import { Search, Loader2 } from "lucide-react";
import { cn } from "@/components/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "./dialog";

interface CommandContextType {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  listId: string;
}

const CommandContext = React.createContext<CommandContextType | undefined>(undefined);

function useCommand() {
  const context = React.useContext(CommandContext);
  if (!context) throw new Error("useCommand must be used within a Command component");
  return context;
}

interface CommandProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string;
  onValueChange?: (value: string) => void;
}

const Command = ({ className, value, onValueChange, children, ...props }: CommandProps) => {
  const [internalQuery, setInternalQuery] = React.useState("");
  const listId = React.useId();
  const searchQuery = value ?? internalQuery;

  const context = React.useMemo(
    () => ({
      searchQuery,
      setSearchQuery: (query: string) => {
        setInternalQuery(query);
        onValueChange?.(query);
      },
      listId,
    }),
    [searchQuery, onValueChange, listId]
  );

  return (
    <CommandContext.Provider value={context}>
      <div
        className={cn("flex w-full flex-col overflow-hidden rounded-2xl bg-popover text-popover-foreground", className)}
        cmdk-root=""
        {...props}
      >
        {children}
      </div>
    </CommandContext.Provider>
  );
};

interface CommandDialogProps extends CommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Whatever had the focus when the menu opened, because a shortcut opens it too. It gets the focus back. */
  opener: React.MutableRefObject<HTMLElement | null>;
  title?: string;
}

const CommandDialog = ({ children, open, onOpenChange, opener, title = "Command menu", className, ...props }: CommandDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent
      hideCloseButton
      aria-describedby={undefined}
      onOpenAutoFocus={() => {
        opener.current = document.activeElement as HTMLElement | null;
      }}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        opener.current?.focus();
      }}
      className={cn("max-w-2xl overflow-hidden p-0", className)}
    >
      <DialogTitle className="sr-only">{title}</DialogTitle>
      <Command {...props}>{children}</Command>
    </DialogContent>
  </Dialog>
);

const ITEM_SELECTOR = '[cmdk-item]:not([aria-disabled="true"])';

const CommandInput = ({
  className,
  isLoading = false,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { isLoading?: boolean }) => {
  const { searchQuery, setSearchQuery, listId } = useCommand();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const getItems = React.useCallback(
    () => Array.from(document.getElementById(listId)?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []),
    [listId]
  );

  const activate = React.useCallback((items: HTMLElement[], index: number) => {
    items.forEach((el, i) => el.setAttribute("aria-selected", String(i === index)));
    const active = items[index];
    if (active) {
      active.scrollIntoView({ block: "nearest" });
      inputRef.current?.setAttribute("aria-activedescendant", active.id);
    } else {
      inputRef.current?.removeAttribute("aria-activedescendant");
    }
  }, []);

  // Items filter themselves, so highlight the first match once they have rendered.
  React.useEffect(() => {
    activate(getItems(), 0);
  }, [searchQuery, isLoading, activate, getItems]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Enter can confirm an IME composition rather than a choice.
    if (e.nativeEvent.isComposing) return;
    const items = getItems();
    if (items.length === 0) return;
    const current = items.findIndex((el) => el.getAttribute("aria-selected") === "true");

    if (e.key === "ArrowDown") {
      e.preventDefault();
      activate(items, (current + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activate(items, current > 0 ? current - 1 : items.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      items[Math.max(current, 0)].click();
    }
  };

  return (
    <div className="flex items-center border-b border-border px-4 py-1">
      {isLoading ? (
        <Loader2 className="mr-3 h-4 w-4 shrink-0 animate-spin text-primary" aria-hidden="true" />
      ) : (
        <Search className="mr-3 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      )}
      <input
        ref={inputRef}
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        className={cn(
          "h-12 w-full border-none bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none sm:text-sm",
          className
        )}
        {...props}
      />
    </div>
  );
};

const CommandList = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  const { listId } = useCommand();
  return (
    <div
      id={listId}
      role="listbox"
      className={cn(
        "max-h-[min(360px,60vh)] space-y-1 overflow-y-auto overflow-x-hidden overscroll-contain p-2 [&_[cmdk-group]:not(:has([cmdk-item]))]:hidden",
        className
      )}
      {...props}
    />
  );
};

const CommandGroup = ({ className, heading, children, ...props }: React.HTMLAttributes<HTMLDivElement> & { heading: string }) => {
  const headingId = React.useId();
  return (
    <div role="group" aria-labelledby={headingId} cmdk-group="" className={cn("py-1", className)} {...props}>
      <div id={headingId} className="px-2.5 pb-1.5 pt-2 text-xs font-semibold text-muted-foreground">
        {heading}
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
};

interface CommandItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Text matched against the query. */
  value: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect: () => void;
}

const CommandItem = ({ className, disabled, onSelect, value, keywords = [], children, ...props }: CommandItemProps) => {
  const { searchQuery } = useCommand();
  const id = React.useId();
  const query = searchQuery.trim().toLowerCase();
  if (query && ![value, ...keywords].join(" ").toLowerCase().includes(query)) return null;

  return (
    <div
      id={id}
      role="option"
      cmdk-item=""
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onSelect}
      className={cn(
        "flex min-h-11 cursor-pointer select-none items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium text-foreground transition-colors duration-100",
        "hover:bg-muted aria-selected:bg-primary/10 aria-selected:text-primary",
        disabled && "pointer-events-none opacity-40",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

const CommandShortcut = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <kbd
    className={cn("rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground", className)}
    {...props}
  />
);

export { Command, CommandDialog, CommandInput, CommandList, CommandGroup, CommandItem, CommandShortcut };
