"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, File as FileIcon, FileUp, UploadCloud, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "@/registry/syncai/ui/button";

/* --------------------------------------- Shared -------------------------------------- */

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${exponent === 0 ? value : value.toFixed(1)} ${units[exponent]}`;
}

interface UploadEntry {
  id: string;
  file: File;
  progress: number;
  status: "uploading" | "success" | "error";
}

function createEntry(file: File, simulate: boolean): UploadEntry {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
    file,
    progress: simulate ? 0 : 100,
    status: "uploading",
  };
}

/* ------------------------------------- FileUpload ------------------------------------- */

export interface FileUploadProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Comma-separated MIME types / extensions accepted by the native file input. */
  accept?: string;
  /** Allow selecting/dropping more than one file at a time. */
  multiple?: boolean;
  disabled?: boolean;
  /** Primary dropzone label, e.g. "Click to upload or drag and drop". */
  label?: string;
  /** Secondary hint below the label, e.g. accepted formats + max size. */
  hint?: string;
  /** Fires with the raw `File[]` whenever new files are accepted. */
  onFilesSelected?: (files: File[]) => void;
  /** Render a fake upload progress → success/error transition for demo purposes. */
  simulateUpload?: boolean;
}

function FileUpload({
  accept,
  multiple = true,
  disabled,
  label = "Click to upload or drag and drop",
  hint = "SVG, PNG, JPG or GIF (max. 800x400px)",
  onFilesSelected,
  simulateUpload = true,
  className,
  ...props
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [entries, setEntries] = React.useState<UploadEntry[]>([]);

  const simulateProgress = React.useCallback((id: string) => {
    let progress = 0;
    const tick = () => {
      progress = Math.min(progress + 12 + Math.random() * 18, 100);
      const done = progress >= 100;
      setEntries((prev) =>
        prev.map((entry) =>
          entry.id === id
            ? { ...entry, progress, status: done ? (Math.random() > 0.15 ? "success" : "error") : "uploading" }
            : entry,
        ),
      );
      if (!done) window.setTimeout(tick, 200 + Math.random() * 150);
    };
    window.setTimeout(tick, 200);
  }, []);

  const addFiles = React.useCallback(
    (list: FileList | null) => {
      if (!list || !list.length || disabled) return;
      const files = Array.from(list);
      const next = files.map((file) => createEntry(file, simulateUpload));
      setEntries((prev) => (multiple ? [...prev, ...next] : next));
      onFilesSelected?.(files);
      if (simulateUpload) next.forEach((entry) => simulateProgress(entry.id));
    },
    [disabled, multiple, onFilesSelected, simulateProgress, simulateUpload],
  );

  const removeEntry = (id: string) => setEntries((prev) => prev.filter((entry) => entry.id !== id));

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  return (
    <div data-slot="file-upload" className={cn("flex w-full flex-col gap-4", className)} {...props}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        data-dragging={dragging || undefined}
        onClick={openPicker}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openPicker();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-4 rounded-sm border-2 border-dashed border-primary/20 bg-background px-6.5 py-11 text-center transition-colors outline-none",
          "dark:border-white/20 dark:bg-white/5 dark:shadow-[0_0_25px_0_rgba(199,191,255,0.15)] dark:backdrop-blur-md",
          "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
          !disabled && "cursor-pointer hover:border-primary/40",
          dragging && "border-primary/50 bg-primary/5 dark:bg-white/10",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <div className="flex size-16 items-center justify-center rounded-md bg-primary/5 dark:bg-white/5">
          <FileUp className="size-5 text-primary" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-sans text-lg font-medium text-foreground">{label}</p>
          <p className="font-sans text-xs text-muted-foreground">{hint}</p>
        </div>
      </div>

      {entries.length > 0 ? (
        <ul className="flex w-full flex-col gap-2">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center gap-3 rounded-md border border-border bg-background px-3.5 py-2.5"
            >
              <FileIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-sans text-sm text-foreground">{entry.file.name}</span>
                  <span className="shrink-0 font-sans text-xs text-muted-foreground">
                    {formatBytes(entry.file.size)}
                  </span>
                </div>
                {entry.status === "uploading" ? (
                  <div
                    role="progressbar"
                    aria-valuenow={Math.round(entry.progress)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
                      style={{ width: `${entry.progress}%` }}
                    />
                  </div>
                ) : null}
              </div>
              {entry.status === "success" ? (
                <CheckCircle2 className="size-4 shrink-0 text-(--color-success)" aria-hidden="true" />
              ) : entry.status === "error" ? (
                <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
              ) : null}
              <button
                type="button"
                onClick={() => removeEntry(entry.id)}
                aria-label={`Remove ${entry.file.name}`}
                className="flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ----------------------------------- FileUploadButton ---------------------------------- */

export interface FileUploadButtonProps
  extends Omit<ButtonProps, "onChange" | "children">,
    Pick<FileUploadProps, "accept" | "multiple" | "onFilesSelected"> {
  children?: React.ReactNode;
}

function FileUploadButton({
  accept,
  multiple,
  disabled,
  onFilesSelected,
  children = "Choose File",
  className,
  ...props
}: FileUploadButtonProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div data-slot="file-upload-button" className="inline-flex">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          if (event.target.files?.length) onFilesSelected?.(Array.from(event.target.files));
          event.target.value = "";
        }}
      />
      <Button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className={className}
        {...props}
      >
        <UploadCloud aria-hidden="true" />
        {children}
      </Button>
    </div>
  );
}

export { FileUpload, FileUploadButton };
