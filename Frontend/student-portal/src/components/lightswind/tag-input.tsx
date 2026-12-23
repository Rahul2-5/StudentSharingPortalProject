// Lightswind UI "Tag Input", adapted for use inside a form: its buttons never submit, commas
// work when typed, pasted or entered on a phone, and unfinished text is kept as a tag on blur.
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Tag as TagIcon } from "lucide-react";
import { cn } from "@/components/lib/utils";
import { Tooltip } from "./tooltip";

export interface TagInputProps {
  tags: string[];
  setTags: (tags: string[]) => void;
  id?: string;
  placeholder?: string;
  className?: string;
  maxTags?: number;
  /** Longer tags are shortened to this length. */
  maxTagLength?: number;
}

export const TagInput = ({ tags, setTags, id, placeholder = "Add tag…", className, maxTags = 10, maxTagLength = 40 }: TagInputProps) => {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isFull = tags.length >= maxTags;

  const addTags = (values: string[]) => {
    const next = [...tags];
    values.forEach((raw) => {
      const tag = raw.trim().slice(0, maxTagLength).trim();
      const isDuplicate = next.some((existing) => existing.toLowerCase() === tag.toLowerCase());
      if (tag && !isDuplicate && next.length < maxTags) next.push(tag);
    });
    if (next.length !== tags.length) setTags(next);
  };

  const commit = () => {
    addTags([inputValue]);
    setInputValue("");
  };

  // Adding a tag can grow the field and move whatever is below it. If that happened between
  // mouse down and mouse up, the button being pressed would slide away and miss its click, so a
  // blur caused by the mouse waits for the click. The capture phase still runs before a submit.
  const latestCommit = useRef(commit);
  const awaitingClick = useRef(false);
  const mouseDown = useRef(false);
  useEffect(() => {
    latestCommit.current = commit;
  });
  useEffect(() => {
    const onMouseDown = () => {
      mouseDown.current = true;
    };
    const onMouseUp = () => {
      mouseDown.current = false;
    };
    const onClick = () => {
      if (awaitingClick.current) latestCommit.current();
      awaitingClick.current = false;
    };
    document.addEventListener("mousedown", onMouseDown, true);
    document.addEventListener("mouseup", onMouseUp, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("mousedown", onMouseDown, true);
      document.removeEventListener("mouseup", onMouseUp, true);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // Focus moving to a tag's remove button is still inside the field.
    if (containerRef.current?.contains(e.relatedTarget)) return;
    if (mouseDown.current) awaitingClick.current = true;
    else commit();
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((existing) => existing !== tag));
    inputRef.current?.focus();
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex cursor-text flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 has-[input:focus]:outline has-[input:focus]:outline-2 has-[input:focus]:-outline-offset-1 has-[input:focus]:outline-[var(--focus)] dark:border-slate-700 dark:bg-slate-800",
        className
      )}
      onClick={() => inputRef.current?.focus()}
    >
      <TagIcon size={18} className="shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
      <AnimatePresence initial={false} mode="popLayout">
        {tags.map((tag) => (
          <motion.span
            key={tag}
            layout
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="flex max-w-full items-center gap-1 rounded-full bg-slate-100 py-0.5 pl-3 pr-0.5 text-sm font-medium text-slate-800 dark:bg-slate-700 dark:text-slate-100"
          >
            <span className="truncate">{tag}</span>
            <Tooltip content="Remove">
              <button
                type="button"
                aria-label={`Remove tag ${tag}`}
                onClick={() => removeTag(tag)}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-slate-200 dark:hover:bg-slate-600"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </Tooltip>
          </motion.span>
        ))}
      </AnimatePresence>
      <input
        ref={inputRef}
        id={id}
        type="text"
        autoComplete="off"
        enterKeyHint="done"
        value={inputValue}
        readOnly={isFull}
        onChange={(e) => {
          const parts = e.target.value.split(",");
          setInputValue(parts.pop() ?? "");
          if (parts.length > 0) addTags(parts);
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
            removeTag(tags[tags.length - 1]);
          }
        }}
        onFocus={() => {
          awaitingClick.current = false;
        }}
        onBlur={handleBlur}
        placeholder={isFull ? `Limit of ${maxTags} reached` : tags.length === 0 ? placeholder : ""}
        className="w-0 min-w-[120px] flex-1 border-0 bg-transparent p-1 text-base text-slate-900 outline-none placeholder:text-slate-500 dark:placeholder:text-slate-400 focus-visible:outline-none dark:text-white sm:text-sm"
      />
    </div>
  );
};

export default TagInput;
