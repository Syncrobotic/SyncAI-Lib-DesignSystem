// @syncrobotic/inline-edit v0.69.0 · update: npx shadcn add @syncrobotic/inline-edit --overwrite
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Input } from "@/registry/syncrobotic/ui/input"

export type InlineEditProps = {
  /** The saved text. The component shows it and never keeps its own copy once editing ends. */
  value: string
  /** Called once on Enter or blur with the trimmed new text; not when it is empty or unchanged. */
  onChange: (value: string) => void
  /** What editing does ("Rename dataset"): the field's name, and the button's description at rest. */
  label: string
  maxLength?: number
  /** Type for both states (`text-base font-bold` for a title): the field takes the text's size so nothing moves. */
  className?: string
}

// The fill and the field reach 8 px past the text on each side: give the container `-mx-2` to keep the text in line.
// Not here: a negative margin inside a container that sizes to its content would cut 16 px off the text.
const root = "inline-grid max-w-full min-w-0 align-middle"

/**
 * Text that reads as plain text until it is edited in place: a click, Enter or F2 turns it into a field of the same
 * size, Enter or leaving the field saves, Esc puts the text back.
 */
export function InlineEdit({ value, onChange, label, maxLength, className }: InlineEditProps) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const input = React.useRef<HTMLInputElement>(null)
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
    if (save && next && next !== value) onChange(next)
  }

  if (editing)
    return (
      // The hidden copy sizes the grid cell, so the field is as wide as its text and grows as it is typed.
      <span data-slot="inline-edit" data-editing="" className={root}>
        <span
          aria-hidden="true"
          data-slot="inline-edit-text"
          className={cn("invisible col-start-1 row-start-1 overflow-hidden px-2 py-1 whitespace-pre", className)}
        >
          {draft || label}
        </span>
        <Input
          ref={input}
          data-slot="inline-edit-input"
          aria-label={label}
          value={draft}
          maxLength={maxLength}
          // One character wide on its own: the hidden copy sets the width, not the browser's default of 20.
          size={1}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => finish(true, false)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === "Enter") {
              e.preventDefault()
              finish(true, true)
            } else if (e.key === "Escape") {
              // Stopped here, so a page's own Esc (back, close) waits for the next press.
              e.preventDefault()
              e.stopPropagation()
              finish(false, true)
            }
          }}
          // The same box as the text at rest: the line's height plus 4 px above and below, so opening it moves nothing.
          className={cn("col-start-1 row-start-1 h-auto px-2 py-1", className)}
        />
      </span>
    )

  return (
    <span data-slot="inline-edit" className={root}>
      <button
        ref={trigger}
        type="button"
        data-slot="inline-edit-trigger"
        aria-label={value ? undefined : label}
        aria-describedby={value ? hintId : undefined}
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
          "before:absolute before:inset-x-0 before:top-1/2 before:h-(--h-md) before:-translate-y-1/2 before:content-['']",
          className,
        )}
      >
        <span data-slot="inline-edit-text" className="min-w-0 truncate">
          {value}
        </span>
      </button>
      <span id={hintId} hidden>
        {label}
      </span>
    </span>
  )
}
