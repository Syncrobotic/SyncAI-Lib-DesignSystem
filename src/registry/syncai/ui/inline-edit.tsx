"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Input, Textarea } from "./input";

// Inline Edit — built in code first, then drawn into the Figma library
// (page "Inline Edit", component set 2888:102).
//
// At rest it is the text itself, a button with no edge and no icon, only a
// fill on hover that hugs the line 4 above and below. A click, Enter or F2
// swaps in Input (or Textarea when multiline) in the same box and type, with
// the text selected. Enter saves (⌘/Ctrl+Enter when multiline, where Enter is
// a new line), leaving the field saves, Esc puts the text back. Give the type
// of the text it replaces through className so the field opens at that size.

export interface InlineEditProps {
  /** The saved text. The component shows it and keeps no copy once editing ends. */
  value: string;
  /** Called once per edit with the trimmed text; not when it is unchanged, and
   *  not when it is empty unless multiline (a note may be cleared, a name may not). */
  onChange: (value: string) => void;
  /** What editing does, such as Rename dataset: the field's name, and the button's description at rest. */
  label: string;
  maxLength?: number;
  /** Wrap at rest, and edit in a Textarea that grows as it is typed into. */
  multiline?: boolean;
  /** With multiline, the most lines shown, at rest and while editing, before the text scrolls. */
  maxRows?: number;
  /** Shown muted when the value is empty, at rest and in the empty field. */
  placeholder?: string;
  className?: string;
}

// The fill reaches 4 past the text on every side; -m pulls it back so the
// words line up with what is around them. The field matches it, 1 of the 4
// going to its border.
const box = "-mx-1 -my-1 rounded-sm px-1 py-1";
const field =
  "-mx-1 -my-1 h-auto w-[calc(100%+0.5rem)] min-h-0 rounded-sm px-[3px] py-[3px] font-[inherit] text-[length:inherit] leading-[inherit] tracking-[inherit]";

function InlineEdit({ value, onChange, label, maxLength, multiline = false, maxRows, placeholder, className }: InlineEditProps) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(value);
  const descriptionId = React.useId();
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  // Set when Enter or Esc closes the field: the blur that follows must not save
  // again, and focus goes back to the text so the keyboard is not dropped.
  const closedByKey = React.useRef(false);

  const open = () => {
    setDraft(value);
    setEditing(true);
  };

  const close = (save: boolean) => {
    setEditing(false);
    if (!save) return;
    const next = draft.trim();
    if (next !== value && (next !== "" || multiline)) onChange(next);
  };

  React.useEffect(() => {
    if (editing || !closedByKey.current) return;
    closedByKey.current = false;
    buttonRef.current?.focus();
  }, [editing]);

  // The Textarea grows with what is typed, up to maxRows, then scrolls.
  React.useLayoutEffect(() => {
    const area = textareaRef.current;
    if (!editing || !area) return;
    area.style.height = "auto";
    const style = getComputedStyle(area);
    const chrome = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) * 2;
    const cap = maxRows ? maxRows * parseFloat(style.lineHeight) + chrome : Infinity;
    area.style.height = `${Math.min(area.scrollHeight + parseFloat(style.borderTopWidth) * 2, cap)}px`;
    area.style.overflowY = area.scrollHeight + parseFloat(style.borderTopWidth) * 2 > cap ? "auto" : "hidden";
  }, [editing, draft, maxRows]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    // Enter that confirms a Chinese or Japanese candidate is not a save.
    if (event.nativeEvent.isComposing) return;
    const save = event.key === "Enter" && (!multiline || event.metaKey || event.ctrlKey);
    if (!save && event.key !== "Escape") return;
    event.preventDefault();
    closedByKey.current = true;
    close(save);
  };

  const onBlur = () => {
    if (closedByKey.current) return;
    close(true);
  };

  if (editing) {
    const shared = {
      "aria-label": label,
      value: draft,
      maxLength,
      placeholder,
      autoFocus: true,
      onFocus: (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => event.currentTarget.select(),
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft(event.target.value),
      onKeyDown,
      onBlur,
    };
    return multiline ? (
      <Textarea data-slot="inline-edit-field" ref={textareaRef} rows={1} className={cn(field, className)} {...shared} />
    ) : (
      <Input data-slot="inline-edit-field" className={cn(field, className)} {...shared} />
    );
  }

  const empty = value === "";
  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        data-slot="inline-edit"
        aria-describedby={descriptionId}
        onClick={open}
        onKeyDown={(event) => {
          if (event.key !== "F2") return;
          event.preventDefault();
          open();
        }}
        className={cn(
          box,
          // A 44 tall strip to press, whatever the line height.
          "relative block max-w-full cursor-text text-left text-(--text-primary) transition-colors before:absolute before:inset-x-0 before:-inset-y-2",
          "hover:bg-(--fill-muted) focus-visible:outline-2 focus-visible:outline-(--focus-outline) focus-visible:outline-solid",
          // A line hugs its text; a paragraph takes the width it wraps in.
          multiline ? "w-full whitespace-pre-wrap" : "w-fit",
          empty && "text-(--text-tertiary)",
          className,
        )}
      >
        <span
          className={multiline ? "block" : "block truncate"}
          style={
            multiline && maxRows
              ? { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: maxRows, overflow: "hidden" }
              : undefined
          }
        >
          {empty ? placeholder : value}
        </span>
      </button>
      <span id={descriptionId} hidden>
        {label}
      </span>
    </>
  );
}

export { InlineEdit };
