// Lightswind UI "Tag Input", adapted for use inside a form: its buttons never submit, commas
// work when typed, pasted or entered on a phone, and unfinished text is kept as a tag on blur.
import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Tag as TagIcon } from "lucide-react";
import { cn } from "@/components/lib/utils";

export interface TagInputProps {
  tags: string[];
  setTags: (tags: string[]) => void;
  id?: string;
  placeholder?: string;
  className?: string;
  maxTags?: number;
}

export const TagInput = ({ tags, setTags, id, placeholder = "Add tag…", className, maxTags = 10 }: TagInputProps) => {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const isFull = tags.length >= maxTags;

  const addTags = (values: string[]) => {
    const next = [...tags];
    values.forEach((raw) => {
      const tag = raw.trim();
      const isDuplicate = next.some((existing) => existing.toLowerCase() === tag.toLowerCase());
      if (tag && !isDuplicate && next.length < maxTags) next.push(tag);
    });
    if (next.length !== tags.length) setTags(next);
  };

  const commit = () => {
    addTags([inputValue]);
    setInputValue("");
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((existing) => existing !== tag));
    inputRef.current?.focus();
  };

  return (
    <div
      className={cn(
        "flex cursor-text flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 transition-colors duration-200 focus-within:border-primary dark:border-slate-700 dark:bg-slate-800",
        className
      )}
      onClick={() => inputRef.current?.focus()}
    >
      <TagIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
      <AnimatePresence initial={false} mode="popLayout">
        {tags.map((tag) => (
          <motion.span
            key={tag}
            layout
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="flex max-w-full items-center gap-1 rounded-full bg-brand-100 py-0.5 pl-3 pr-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300"
          >
            <span className="truncate">{tag}</span>
            <button
              type="button"
              aria-label={`Remove tag ${tag}`}
              onClick={() => removeTag(tag)}
              className="rounded-full p-1 transition-colors hover:bg-brand-200 dark:hover:bg-brand-900"
            >
              <X className="h-3 w-3" />
            </button>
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
        onBlur={commit}
        placeholder={isFull ? `Limit of ${maxTags} reached` : tags.length === 0 ? placeholder : ""}
        className="w-0 min-w-[120px] flex-1 border-0 bg-transparent p-1 text-base text-slate-900 outline-none placeholder:text-slate-400 focus-visible:outline-none dark:text-white sm:text-sm"
      />
    </div>
  );
};

export default TagInput;
