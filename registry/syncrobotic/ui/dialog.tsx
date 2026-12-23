// @syncrobotic/dialog v0.85.0 · update: npx shadcn add @syncrobotic/dialog --overwrite
"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { ScrollFade } from "@/registry/syncrobotic/ui/scroll-fade"

/**
 * A short decision or form that needs an answer before you go on, in a panel over the page. Focus stays inside until it
 * closes (Escape closes it), then returns to what opened it; for a longer task beside the page use a Sheet.
 */
export const Dialog = DialogPrimitive.Root
export function DialogTrigger(props: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}
export function DialogClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

export function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-(--scrim) data-[state=closed]:animate-disappear data-[state=open]:animate-fade-in",
        className,
      )}
      {...props}
    />
  )
}

export type DialogLabels = {
  /** The close button's name for screen readers. */
  close: string
}

export const defaultDialogLabels: DialogLabels = { close: "Close" }

/** How wide a dialog may grow: `md` 448 px, for a short decision; `lg` 672 px, for a form with a table or two columns. */
export type DialogWidth = "md" | "lg"

/** @deprecated Use `width` (`default` is `md`, `wide` is `lg`) and `variant="media"`. Goes in the next minor release. */
export type DialogSize = "default" | "wide" | "media"

const dialogWidths: Record<DialogWidth, string> = { md: "max-w-md", lg: "max-w-2xl" }

// Media fits the screen rather than scrolling: as wide as a 16:9 picture can be with the dialog's own rows (padding,
// title and description, the feed's header: 160 px) and 16 px above and below still on screen, at most 1280 px and the
// screen's width less 32 px. Every length is from the spacing token. Past that (a phone held sideways) it scrolls.
const media = cn(
  "w-[min(calc(100%-var(--spacing)*8),calc((100dvh-var(--spacing)*48)*16/9+var(--spacing)*12))] max-w-7xl",
  "min-w-[min(calc(100%-var(--spacing)*8),var(--spacing)*80)]",
  "max-h-[calc(100dvh-var(--spacing)*8)] overflow-y-auto overscroll-contain",
)

/**
 * Centered, radius 20 (lg). On phones prefer Sheet; a dialog is for a short decision, or `variant="media"` to see one
 * picture large.
 */
export function DialogContent({
  className,
  children,
  closeLabel,
  showClose = true,
  width,
  variant,
  size,
  labels,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  /**
   * How wide it may grow: `md` (the default) 448 px, for a short decision; `lg` 672 px, for a form with a table or two
   * columns. Each keeps 16 px from the screen's edges.
   */
  width?: DialogWidth
  /**
   * `media`: up to 1280 px, for a camera, a picture or a map to see large, narrower on a short screen so a 16:9 picture
   * and its title fit without scrolling. It sets its own width, so `width` does nothing with it.
   */
  variant?: "default" | "media"
  /** @deprecated Use `width` and `variant`: `default` is `width="md"`, `wide` is `width="lg"`, `media` is `variant="media"`. Still works until the next minor release. */
  size?: DialogSize
  /** Same as `labels.close`, and wins over it. */
  closeLabel?: string
  showClose?: boolean
  /** The words it says, to translate them. */
  labels?: Partial<DialogLabels>
}) {
  const l = { ...defaultDialogLabels, ...labels }
  const isMedia = variant === "media" || (variant === undefined && size === "media")
  const w: DialogWidth = width ?? (size === "wide" ? "lg" : "md")
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        data-variant={isMedia ? "media" : "default"}
        data-width={isMedia ? undefined : w}
        // Kept while size is deprecated, so a selector on it still matches.
        data-size={isMedia ? "media" : w === "lg" ? "wide" : undefined}
        className={cn(
          "fixed inset-x-4 top-1/2 z-50 mx-auto flex -translate-y-1/2 flex-col gap-4",
          // With a DialogBody: never taller than the screen less 16 px above and below, so the body is what scrolls.
          "has-[>[data-slot=dialog-body]]:max-h-[calc(100dvh-var(--spacing)*8)]",
          isMedia ? media : dialogWidths[w],
          "rounded-lg bg-popover p-6 text-popover-foreground shadow-overlay ring-1 ring-border",
          "data-[state=closed]:animate-disappear data-[state=open]:animate-appear",
          className,
        )}
        {...props}
      >
        {children}
        {showClose && (
          <DialogPrimitive.Close
            aria-label={closeLabel ?? l.close}
            className="absolute top-2 right-2 flex size-(--h-md) press items-center justify-center rounded-sm text-muted-foreground hover:bg-accent"
          >
            <X aria-hidden="true" className="size-5" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-2 pr-8", className)} {...props} />
}

/**
 * The part of a long dialog that scrolls: between the header and the footer, which stay put, with an edge that fades
 * while content is hidden past it.
 */
export function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return <ScrollFade data-slot="dialog-body" className={cn("-mx-6 flex-1 px-6", className)} {...props} />
}

export function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  )
}

export function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn("text-lg font-bold", className)} {...props} />
}

export function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}
