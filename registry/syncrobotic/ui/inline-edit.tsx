// @syncrobotic/inline-edit v0.85.0 · update: npx shadcn add @syncrobotic/inline-edit --overwrite
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Input } from "@/registry/syncrobotic/ui/input"
import { Textarea } from "@/registry/syncrobotic/ui/textarea"
import { useHiddenEdges } from "@/registry/syncrobotic/ui/scroll-fade"

export type InlineEditProps = {
  /** The saved text. The component shows it and never keeps its own copy once editing ends. */
  value: string
  /** What editing does ("Rename dataset"): the field's name, and the button's description at rest. */
  label: string
  maxLength?: number
  /**
   * Several lines of text (a guideline, a note): the text wraps at rest as tall as it is, and a click, Enter or F2 opens a
   * textarea in the same box that grows as it is typed. Enter starts a new line; ⌘/Ctrl+Enter or leaving it saves.
   */
  multiline?: boolean
  /** With `multiline`: the most lines shown, at rest and while editing, before the text scrolls. */
  maxRows?: number
  /** Shown muted when the value is empty, at rest and in the empty field. */
  placeholder?: string
  /** Type for both states (`text-base font-bold` for a title): the field takes the text's size so nothing moves. */
  className?: string
} & (
  | {
      /**
       * Called once on Enter (⌘/Ctrl+Enter when `multiline`) or blur with the trimmed new text; not when it is unchanged,
       * and not when it is empty unless `multiline` (a guideline may be cleared; a name may not).
       */
      onValueChange: (value: string) => void
      onChange?: never
    }
  | {
      /** @deprecated Use `onValueChange`, the kit's name for a callback that gets the new value. Still works until the next minor release. */
      onChange: (value: string) => void
      onValueChange?: never
    }
)

// The fill and the field reach 8 px past the text on each side: give the container `-mx-2` to keep the text in line.
// Not here: a negative margin inside a container that sizes to its content would cut 16 px off the text.
const root = "inline-grid max-w-full min-w-0 align-middle"
// Multi-line text is a block of the container's width: it wraps there, at rest and in the field.
const multiRoot = "grid w-full min-w-0"

/**
 * Text that reads as plain text until it is edited in place: a click, Enter or F2 turns it into a field of the same
 * size, Enter or leaving the field saves, Esc puts the text back.
 */
export function InlineEdit({
  value,
  onValueChange,
  onChange,
  label,
  maxLength,
  multiline = false,
  maxRows,
  placeholder,
  className,
}: InlineEditProps) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const input = React.useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  // Enter and Esc hand focus back to the text; leaving the field by Tab or a click lets it go where it was going.
  const returnFocus = React.useRef(false)
  const hintId = React.useId()
  const editing = draft !== null

  React.useEffect(() => {
    if (editing) {
      input.current?.focus()
      input.current?.select()
    } else if (returnFocus.current) {
      returnFocus.current = false
      trigger.current?.focus()
    }
  }, [editing])

  // Set while the field is open: a blur that follows Enter or Esc (the field leaving the page) finds it closed.
  const open = React.useRef(false)
  const start = () => {
    open.current = true
    setDraft(value)
  }
  const finish = (save: boolean, refocus: boolean) => {
    if (draft === null || !open.current) return
    open.current = false
    const next = draft.trim()
    returnFocus.current = refocus
    setDraft(null)
    if (save && (next || multiline) && next !== value) (onValueChange ?? onChange)?.(next)
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return
    // A multi-line field keeps Enter for a new line; ⌘/Ctrl+Enter saves it.
    if (e.key === "Enter" && (!multiline || e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      finish(true, true)
    } else if (e.key === "Escape") {
      // Stopped here, so a page's own Esc (back, close) waits for the next press.
      e.preventDefault()
      e.stopPropagation()
      finish(false, true)
    }
  }
  // The rows a multi-line field may grow to, then it scrolls: the line box times the rows, plus its 4 px above and below.
  const tallest = multiline && maxRows ? { maxHeight: `calc(${maxRows}lh + 0.5rem)` } : undefined
  const edges = useHiddenEdges(trigger, tallest && !editing ? "y" : null)

  if (editing && multiline)
    return (
      // The hidden copy sizes the grid cell, so the field is as tall as its text and grows as it is typed; its trailing
      // space holds a last empty line open.
      <span data-slot="inline-edit" data-editing="" className={multiRoot}>
        <span
          aria-hidden="true"
          data-slot="inline-edit-text"
          style={tallest}
          className={cn(
            "invisible col-start-1 row-start-1 overflow-hidden px-2 py-1 wrap-break-word whitespace-pre-wrap",
            className,
          )}
        >
          {(draft || placeholder || label) + " "}
        </span>
        <Textarea
          ref={input}
          data-slot="inline-edit-input"
          aria-label={label}
          value={draft}
          maxLength={maxLength}
          placeholder={placeholder}
          rows={1}
          style={tallest}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => finish(true, false)}
          onKeyDown={onKeyDown}
          // The same box as the text at rest, so opening it moves nothing.
          className={cn("col-start-1 row-start-1 h-auto min-h-0 resize-none overflow-auto px-2 py-1", className)}
        />
      </span>
    )

  if (editing)
    return (
      // The hidden copy sizes the grid cell, so the field is as wide as its text and grows as it is typed.
      <span data-slot="inline-edit" data-editing="" className={root}>
        <span
          aria-hidden="true"
          data-slot="inline-edit-text"
          className={cn("invisible col-start-1 row-start-1 overflow-hidden px-2 py-1 whitespace-pre", className)}
        >
          {draft || placeholder || label}
        </span>
        <Input
          ref={input}
          data-slot="inline-edit-input"
          aria-label={label}
          value={draft}
          maxLength={maxLength}
          placeholder={placeholder}
          // One character wide on its own: the hidden copy sets the width, not the browser's default of 20.
          size={1}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => finish(true, false)}
          onKeyDown={onKeyDown}
          // The same box as the text at rest: the line's height plus 4 px above and below, so opening it moves nothing.
          className={cn("col-start-1 row-start-1 h-auto px-2 py-1", className)}
        />
      </span>
    )

  return (
    <span data-slot="inline-edit" className={multiline ? multiRoot : root}>
      <button
        ref={trigger}
        type="button"
        data-slot="inline-edit-trigger"
        // Its name is the text it shows (the value, or the placeholder while empty), as voice control reads it; the label
        // describes it. Nothing shown: the label names it.
        aria-label={value || placeholder ? undefined : label}
        data-multiline={multiline || undefined}
        aria-describedby={value || placeholder ? hintId : undefined}
        style={
          tallest && {
            ...tallest,
            ...{ "--fade-start": edges.start ? "1rem" : "0rem", "--fade-end": edges.end ? "1rem" : "0rem" },
          }
        }
        onClick={start}
        onKeyDown={(e) => {
          if (e.key !== "F2") return
          e.preventDefault()
          start()
        }}
        className={cn(
          // The fill hugs the line (4 px above and below), so a 14 px title is not a 44 px slab; the 44 px target is an
          // invisible strip centred on it. The text truncates, not the button, so the strip is not clipped.
          "relative inline-flex max-w-full press cursor-text rounded-sm px-2 py-1 text-left hover:bg-accent",
          multiline && "w-full",
          // Capped at rest too: the text scrolls under the wheel, fading the edge that hides more; F2 opens it whole.
          tallest && "overflow-y-auto overscroll-contain",
          (edges.start || edges.end) &&
            "[mask-image:linear-gradient(to_bottom,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)] focus-visible:[mask-image:none]",
          "before:absolute before:inset-x-0 before:top-1/2 before:h-(--h-md) before:-translate-y-1/2 before:content-['']",
          className,
        )}
      >
        <span
          data-slot="inline-edit-text"
          className={cn(
            "min-w-0",
            multiline ? "wrap-break-word whitespace-pre-wrap" : "truncate",
            !value && "text-muted-foreground",
          )}
        >
          {value || placeholder}
        </span>
      </button>
      <span id={hintId} hidden>
        {label}
      </span>
    </span>
  )
}
