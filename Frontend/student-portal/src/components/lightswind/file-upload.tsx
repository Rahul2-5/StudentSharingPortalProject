// Lightswind UI "File Upload", adapted for the portal: controlled files, single-file
// replacement, custom copy, disabled state, and keyboard/screen-reader support.
import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, File as FileIcon, CheckCircle2 } from "lucide-react";
import { cn } from "@/components/lib/utils";

export interface FileUploadProps {
  /** Selected files. The parent owns them, so it can reject or clear a selection. */
  files: File[];
  /** Called with the files the user wants selected. */
  onUpload: (files: File[]) => void;
  maxFiles?: number;
  accept?: string;
  title?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export const FileUpload = ({
  files,
  onUpload,
  maxFiles = 1,
  accept,
  title = "Click or drop files here",
  hint,
  disabled = false,
  className,
}: FileUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = (newFiles: File[]) => {
    if (disabled || newFiles.length === 0) return;
    onUpload(maxFiles === 1 ? newFiles.slice(0, 1) : [...files, ...newFiles].slice(0, maxFiles));
  };

  const openPicker = () => {
    if (!disabled) fileInputRef.current?.click();
  };

  return (
    <div className={cn("w-full space-y-4", className)}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          addFiles(Array.from(e.target.files || []));
          // Allow choosing the same file again after it was removed.
          e.target.value = "";
        }}
        accept={accept}
        multiple={maxFiles > 1}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
      />
      <button
        type="button"
        disabled={disabled}
        onClick={openPicker}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          addFiles(Array.from(e.dataTransfer.files));
        }}
        className={cn(
          "flex min-h-64 w-full flex-col items-center justify-center gap-4 rounded-surface border-2 border-dashed px-6 py-8 text-center transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60",
          isDragging
            ? "scale-[1.02] border-primary bg-primary/5 motion-reduce:scale-100"
            : "border-slate-300 bg-muted/40 enabled:hover:border-primary/50 enabled:hover:bg-muted/80 dark:border-slate-700"
        )}
      >
        <span
          className={cn(
            "rounded-full p-4 transition-transform duration-300",
            isDragging ? "scale-110 bg-brand-600 text-white" : "bg-primary/10 text-primary"
          )}
        >
          <Upload className="h-8 w-8" aria-hidden="true" />
        </span>
        <span className="space-y-1">
          <span className="block font-display text-lg font-semibold text-foreground">{title}</span>
          {hint && <span className="block text-sm text-muted-foreground">{hint}</span>}
        </span>
      </button>

      <AnimatePresence initial={false} mode="popLayout">
        {files.map((file, i) => (
          <motion.div
            key={`${file.name}-${file.size}-${file.lastModified}`}
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-muted/40 p-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2 text-primary">
                <FileIcon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              <button
                type="button"
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                onClick={() => onUpload(files.filter((_, index) => index !== i))}
                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default FileUpload;
