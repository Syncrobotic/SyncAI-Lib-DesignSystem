"use client";

import * as React from "react";
import { AlertCircle, ChevronRight, Paperclip, Plus, RotateCcw, Trash2, UploadCloud, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "@/registry/syncai/ui/button";

// SyncAI Component Library › File Upload
// Figma — library 322:2172 (Empty Guidance, Button, State), as consumed by the
// website page 413:14077.
//
// The file library specifies five row states — Done, Uploading, Failed,
// Selected Ready and an AppendTrigger — and they differ by more than a colour:
// Done and Uploading share a tinted 12px card, while Failed and Selected Ready
// are 8px glass cards with their own border. So each gets its own surface here
// rather than one row with swapped tokens.
//
// The dropzone label is 16px: the library draws it at 18 (322:3121) and the
// website page at 16 (413:14171), and the page is what ships. Line height is
// 24 in both, so the zone's height is unaffected.
//
// Every value comes from --fu-*, which keeps the brand-derived parts (the
// dropzone border, the row tints, the progress fill) following the brand tabs
// while the error red and the neutral greys stay fixed, as they are in the file.

/* --------------------------------------- Shared -------------------------------------- */

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${exponent === 0 ? value : value.toFixed(1)} ${units[exponent]}`;
}

/** "4.2 MB • PDF" — the file's own line in the Done and Uploading rows. */
function formatMeta(file: File) {
  const extension = file.name.includes(".") ? file.name.split(".").pop() : "";
  return extension ? `${formatBytes(file.size)} • ${extension.toUpperCase()}` : formatBytes(file.size);
}

type UploadStatus = "pending" | "uploading" | "success" | "error";

interface UploadEntry {
  id: string;
  file: File;
  progress: number;
  status: UploadStatus;
}

function createEntry(file: File, simulate: boolean): UploadEntry {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
    file,
    progress: simulate ? 0 : 100,
    status: simulate ? "pending" : "success",
  };
}

/* --------------------------------------- Pieces -------------------------------------- */

const tileClass = "flex size-[30px] shrink-0 items-center justify-center rounded-xs";
const nameClass = "truncate font-sans text-[14px]/[1.2] font-bold text-[color:var(--fu-name-fg)]";
const metaClass = "truncate font-sans text-[10px]/[15px] tracking-[0.5px]";
const actionClass =
  "flex shrink-0 cursor-pointer items-center justify-center rounded-sm p-2 outline-none transition-opacity " +
  "text-[color:var(--fu-action-fg)] hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 opacity-85";

/** The 30px paperclip tile that leads every row. */
function FileTile({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn(tileClass, className)}>{children}</div>;
}

function ProgressTrack({ value }: { value?: number }) {
  return (
    <div
      role={value === undefined ? undefined : "progressbar"}
      aria-valuenow={value === undefined ? undefined : Math.round(value)}
      aria-valuemin={value === undefined ? undefined : 0}
      aria-valuemax={value === undefined ? undefined : 100}
      className="h-1 w-full min-w-px flex-1 overflow-hidden rounded-md bg-[color:var(--fu-track-bg)]"
    >
      {value === undefined ? null : (
        <div
          className="h-full rounded-md bg-[image:var(--fu-progress)] transition-[width] duration-200 ease-out"
          style={{ width: `${value}%` }}
        />
      )}
    </div>
  );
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
  /** Render a fake progress → success/error transition for demo purposes. */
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
    const tick = (progress: number) => {
      const next = Math.min(progress + 12 + Math.random() * 18, 100);
      const done = next >= 100;
      setEntries((prev) =>
        prev.map((entry) =>
          entry.id === id
            ? { ...entry, progress: next, status: done ? (Math.random() > 0.2 ? "success" : "error") : "uploading" }
            : entry,
        ),
      );
      if (!done) window.setTimeout(() => tick(next), 200 + Math.random() * 150);
    };
    // A beat on "Waiting…" first, which is the file's Selected Ready state.
    window.setTimeout(() => tick(0), 450);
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

  const retryEntry = (id: string) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, progress: 0, status: "pending" } : e)));
    simulateProgress(id);
  };

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const dropHandlers = {
    onDragOver: (event: React.DragEvent) => {
      event.preventDefault();
      if (!disabled) setDragging(true);
    },
    onDragEnter: (event: React.DragEvent) => {
      event.preventDefault();
      if (!disabled) setDragging(true);
    },
    onDragLeave: (event: React.DragEvent) => {
      event.preventDefault();
      setDragging(false);
    },
    onDrop: (event: React.DragEvent) => {
      event.preventDefault();
      setDragging(false);
      addFiles(event.dataTransfer.files);
    },
    onClick: openPicker,
    onKeyDown: (event: React.KeyboardEvent) => {
      if (disabled) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPicker();
      }
    },
  };

  const zoneClass = cn(
    "w-full rounded-sm border-2 border-dashed outline-none transition-colors",
    "border-[color:var(--fu-zone-border)] bg-[color:var(--fu-zone-bg)]",
    "shadow-[var(--fu-zone-shadow)] backdrop-blur-[var(--fu-zone-blur)]",
    "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
    !disabled && "cursor-pointer",
    dragging && "border-[color:var(--brand-active)]",
    disabled && "cursor-not-allowed opacity-50",
  );

  return (
    <div data-slot="file-upload" className={cn("flex w-full flex-col gap-4", className)} {...props}>
      {/* 這個 input 是看不見的（真正被點的是上面那塊拖放區），但它仍然是表單
          控制項 —— 沒有名字的話讀螢幕的人聽到的只有「選擇檔案，按鈕」。名字取
          自呼叫端給的 label，那本來就是在說這一塊要上傳什麼。 */}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-label={typeof label === "string" ? label : "選擇檔案"}
        className="sr-only"
        onChange={(event) => {
          addFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {/* 43.44 rather than the file's 45.44: its 214.88 frame height counts the
          2px dashed stroke, which sits outside padding here. Figma draws the
          dark zone 2px taller than the light one with identical contents — one
          height is used for both. */}
      {entries.length === 0 ? (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled || undefined}
          data-dragging={dragging || undefined}
          data-slot="file-upload-dropzone"
          {...dropHandlers}
          className={cn(zoneClass, "flex flex-col items-center justify-center px-6 py-11 text-center")}
        >
          <div className="mb-4 flex size-16 items-center justify-center rounded-md bg-[color:var(--fu-icon-bg)]">
            <UploadCloud className="size-6 text-[color:var(--fu-icon-fg)]" aria-hidden="true" />
          </div>
          <p className="mb-1 font-sans text-[16px]/[24px] font-medium text-[color:var(--fu-label-fg)]">{label}</p>
          <p className="font-sans text-[12px]/[1.5] text-[color:var(--fu-hint-fg)]">{hint}</p>
        </div>
      ) : (
        <>
          <ul className="flex w-full flex-col gap-4">
            {entries.map((entry) => (
              <li key={entry.id}>
                <FileRow entry={entry} onRemove={() => removeEntry(entry.id)} onRetry={() => retryEntry(entry.id)} />
              </li>
            ))}
          </ul>

          {/* AppendTrigger — the compact dropzone that replaces the empty one. */}
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled || undefined}
            data-dragging={dragging || undefined}
            data-slot="file-upload-append"
            {...dropHandlers}
            className={cn(zoneClass, "flex flex-col items-center justify-center gap-2 p-6")}
          >
            <Plus className="size-5 text-[color:var(--fu-append-fg)]" aria-hidden="true" />
            <span className="font-sans text-[12px]/[1.2] font-bold tracking-[1.2px] text-[color:var(--fu-append-fg)]">
              Add More Files
            </span>
          </div>
        </>
      )}
    </div>
  );
}

/* -------------------------------------- FileRow -------------------------------------- */

function FileRow({
  entry,
  onRemove,
  onRetry,
}: {
  entry: UploadEntry;
  onRemove: () => void;
  onRetry: () => void;
}) {
  const { file, status, progress } = entry;

  // Failed — a 2px red glass card, not the tinted one the other rows use.
  if (status === "error") {
    return (
      <div
        data-slot="file-upload-row"
        data-status="error"
        className={cn(
          "flex w-full items-center gap-4 rounded-sm border-2 p-4",
          "border-[color:var(--fu-error-border)] bg-[color:var(--fu-error-bg)]",
          "shadow-[var(--fu-glass-shadow)] backdrop-blur-[var(--fu-glass-blur)]",
        )}
      >
        <FileTile className="bg-[color:var(--fu-error-tile-bg)]">
          <AlertCircle className="size-4 text-[color:var(--fu-error-fg)]" aria-hidden="true" />
        </FileTile>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className={nameClass}>{file.name}</span>
          <span className={cn(metaClass, "text-[color:var(--fu-error-fg)]")}>Upload Failed</span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className={cn(
              "flex cursor-pointer items-center gap-1 rounded-md px-3 py-1 outline-none",
              "bg-[color:var(--fu-retry-bg)] focus-visible:ring-2 focus-visible:ring-ring/50",
            )}
          >
            <RotateCcw className="size-3 text-[color:var(--fu-retry-fg)]" aria-hidden="true" />
            <span className="font-sans text-[10px]/[15px] font-bold text-[color:var(--fu-retry-fg)]">
              Retry
            </span>
          </button>
          <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`} className={actionClass}>
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  // Selected Ready — the same glass card, dimmed, with an empty track.
  if (status === "pending") {
    return (
      <div
        data-slot="file-upload-row"
        data-status="pending"
        style={{ opacity: "var(--fu-pending-opacity)" }}
        className={cn(
          "flex w-full flex-col gap-2 rounded-sm border p-4",
          "border-[color:var(--fu-pending-border)] bg-[color:var(--fu-pending-bg)]",
          "shadow-[var(--fu-glass-shadow)] backdrop-blur-[var(--fu-glass-blur)]",
        )}
      >
        <div className="flex w-full items-center gap-4">
          <FileTile className="bg-[color:var(--fu-tile-bg)]">
            <Paperclip className="size-4 text-[color:var(--fu-tile-fg)]" aria-hidden="true" />
          </FileTile>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className={nameClass}>{file.name}</span>
            <span className={cn(metaClass, "text-[color:var(--fu-pending-meta-fg)]")}>Waiting...</span>
          </div>
          <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`} className={actionClass}>
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <ProgressTrack />
      </div>
    );
  }

  // Done and Uploading — one tinted 12px card; only the progress line differs.
  const uploading = status === "uploading";
  return (
    <div
      data-slot="file-upload-row"
      data-status={status}
      className={cn(
        "flex w-full flex-col gap-2 rounded-md border p-4",
        "border-[color:var(--fu-row-border)] bg-[color:var(--fu-row-bg)] shadow-[var(--fu-row-shadow)]",
      )}
    >
      <div className="flex w-full items-center gap-4">
        <FileTile className="bg-[color:var(--fu-tile-bg)]">
          <Paperclip className="size-4 text-[color:var(--fu-tile-fg)]" aria-hidden="true" />
        </FileTile>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className={nameClass}>{file.name}</span>
          <span className={cn(metaClass, "text-[color:var(--fu-meta-fg)]")}>{formatMeta(file)}</span>
        </div>
        <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`} className={actionClass}>
          {uploading ? <X className="size-4" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
        </button>
      </div>
      {uploading ? (
        <div className="flex w-full items-center gap-4">
          <ProgressTrack value={progress} />
          <span className="shrink-0 font-sans text-[10px]/[15px] font-bold text-[color:var(--fu-percent-fg)]">
            {Math.round(progress)}%
          </span>
        </div>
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
      {/* 同上：隱藏的 input 仍然需要名字，這裡取按鈕自己的文字。 */}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-label={typeof children === "string" ? children : "選擇檔案"}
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
        <ChevronRight aria-hidden="true" />
      </Button>
    </div>
  );
}

export { FileUpload, FileUploadButton };
