// Lightswind UI "Delete Button": a bin that opens into an inline confirm instead of a dialog.
// Changed for the portal: it opens across its row, so no label is cut off; it waits for the server
// before it calls anything deleted; focus starts on the safe answer; and it does not time out.
// The row around it must be `relative`.
import React, { useEffect, useId, useRef, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { cn } from "@/components/lib/utils";

type Phase = "idle" | "asking" | "deleting";

export interface DeleteButtonProps {
  /** Accessible name of the bin, such as "Delete Linear algebra summary". */
  label: string;
  /** Resolves once it is deleted. If it rejects, the button goes back to the bin. */
  onConfirm: () => Promise<void>;
  question?: string;
  /** Shown in place of the question when this item cannot be deleted. */
  blockedReason?: string;
}

const answer = "h-8 shrink-0 rounded-lg px-3 text-sm font-semibold transition-colors";

export const DeleteButton = ({ label, onConfirm, question = "Delete for good?", blockedReason }: DeleteButtonProps) => {
  const [phase, setPhase] = useState<Phase>("idle");
  const root = useRef<HTMLDivElement>(null);
  const bin = useRef<HTMLButtonElement>(null);
  const safe = useRef<HTMLButtonElement>(null);
  const mounted = useRef(true);
  const textId = useId();
  const open = phase !== "idle";

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (phase !== "asking") return undefined;
    safe.current?.focus();
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setPhase("idle");
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [phase]);

  const close = () => {
    setPhase("idle");
    window.requestAnimationFrame(() => bin.current?.focus());
  };

  const confirm = async () => {
    setPhase("deleting");
    try {
      await onConfirm();
    } catch {
      // The caller has explained what went wrong.
    }
    if (mounted.current) setPhase("idle");
  };

  return (
    <div className="w-[42px] shrink-0 self-stretch">
      <div
        ref={root}
        className={cn(
          "absolute inset-y-0 right-0 flex items-center overflow-hidden rounded-xl border bg-[var(--surface)] transition-[width] duration-200 ease-out motion-reduce:transition-none",
          open ? "z-10 w-full border-rose-300 dark:border-rose-800" : "w-[42px] border-rose-200 dark:border-rose-900"
        )}
        onKeyDown={(event) => {
          if (event.key === "Escape" && phase === "asking") {
            event.stopPropagation();
            close();
          }
        }}
        onBlur={(event) => {
          if (phase === "asking" && event.relatedTarget && !root.current?.contains(event.relatedTarget as Node)) setPhase("idle");
        }}
      >
        {open ? (
          <div role="group" aria-labelledby={textId} className="flex w-full min-w-0 items-center gap-1 pl-3 pr-1">
            <p id={textId} className="min-w-0 flex-1 text-sm font-medium leading-tight text-slate-900 dark:text-white">
              {blockedReason || question}
            </p>
            <button
              ref={safe}
              type="button"
              onClick={close}
              disabled={phase === "deleting"}
              className={cn(answer, "text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-slate-800")}
            >
              {blockedReason ? "OK" : "Keep"}
            </button>
            {!blockedReason && (
              <button
                type="button"
                onClick={confirm}
                disabled={phase === "deleting"}
                className={cn(answer, "inline-flex min-w-[68px] items-center justify-center bg-rose-600 text-white hover:bg-rose-700 disabled:cursor-progress")}
              >
                {phase === "deleting" ? (
                  <>
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    <span className="sr-only">Deleting…</span>
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            )}
          </div>
        ) : (
          <button
            ref={bin}
            type="button"
            onClick={() => setPhase("asking")}
            aria-label={label}
            title="Delete"
            className="flex h-full w-full items-center justify-center rounded-[11px] text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};

export default DeleteButton;
