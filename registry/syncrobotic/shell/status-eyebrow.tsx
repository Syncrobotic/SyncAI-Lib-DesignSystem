// @syncrobotic/status-eyebrow v0.85.0 · update: npx shadcn add @syncrobotic/status-eyebrow --overwrite
import * as React from "react"
import { cn } from "@/lib/utils"
import { StatusGlyph, glyphText, type GlyphStatus } from "@/registry/syncrobotic/shell/status-glyph"

/**
 * A changing state (a robot's status, a job's state) as a shape and a word with no box: InlineStatus in a row or cell,
 * StatusEyebrow above a headline; warning, danger and a waiting glyph are coloured.
 */
export function StatusEyebrow({
  status = "offline",
  children,
  className,
}: {
  /** active (busy), normal, warning, danger or offline (the default); for work, notStarted, waiting or done. */
  status?: GlyphStatus
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn("inline-flex h-(--h-tag) items-center gap-2 text-sm font-medium", glyphText[status], className)}
    >
      <StatusGlyph status={status} />
      {children}
    </span>
  )
}

/**
 * A state that changes (a robot's status, a job's state) where it is read: in a list row's trailing slot, a table cell, or
 * beside a page title (PageHeader's `status`). Its shape and its word, no box; colour only when it is abnormal.
 * `className` sets the size where the line around it is smaller (`text-xs` in a 12 px meta line).
 */
export function InlineStatus({
  status = "offline",
  children,
  className,
}: {
  /** active (busy), normal, warning, danger or offline (the default); for work, notStarted, waiting or done. */
  status?: GlyphStatus
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      data-slot="inline-status"
      className={cn("inline-flex shrink-0 items-center gap-2 text-sm whitespace-nowrap", glyphText[status], className)}
    >
      <StatusGlyph status={status} />
      {children}
    </span>
  )
}
