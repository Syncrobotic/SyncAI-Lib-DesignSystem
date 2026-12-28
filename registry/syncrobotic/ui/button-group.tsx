// @syncrobotic/button-group v0.85.0 · update: npx shadcn add @syncrobotic/button-group --overwrite
import * as React from "react"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

/**
 * Buttons, a field or a menu joined into one strip: split buttons, steppers, prev / next, search with scope. It holds
 * no selection: for one choice among several use SegmentedControl or ToggleGroup.
 */
export function ButtonGroup({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" }) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(
        // A track like SegmentedControl's: one edge, 4 px in, the parts rounded inside it and 4 px apart, never a
        // squared inner corner. The strip is as tall (or, vertical, as wide) as one of its buttons alone.
        "flex w-fit gap-1 rounded-sm p-1 ring-1 ring-border ring-inset",
        // On touch the 4 px padding sits outside the height token, so each part is a full 44 px button, not 36.
        "any-pointer-coarse:box-content",
        "*:relative *:rounded-xs *:focus-visible:z-10",
        // The part draws 8 px smaller; its hit area reaches the track's edge, so a finger still gets the full size.
        "*:after:absolute *:after:-inset-1 *:after:content-['']",
        // One edge per surface: an outline button or a field inside takes the track's.
        "*:data-[variant=outline]:ring-0 [&>[data-slot=input-group]]:ring-0 [&>[data-slot=input]]:flex-1 [&>[data-slot=input]]:bg-transparent [&>[data-slot=input]]:ring-0",
        orientation === "horizontal"
          ? cn(
              "h-(--h-md) items-stretch *:h-full",
              "has-[>[data-size=icon-sm]]:h-(--h-sm) has-[>[data-size=lg]]:h-(--h-lg) has-[>[data-size=sm]]:h-(--h-sm)",
              "*:data-[size=icon]:aspect-square *:data-[size=icon]:w-auto *:data-[size=icon-sm]:aspect-square *:data-[size=icon-sm]:w-auto",
            )
          : cn(
              "flex-col *:w-full has-[>[data-size=icon-sm]]:w-(--h-sm) has-[>[data-size=icon]]:w-(--h-md)",
              "*:data-[size=icon]:aspect-square *:data-[size=icon]:h-auto *:data-[size=icon-sm]:aspect-square *:data-[size=icon-sm]:h-auto",
            ),
        className,
      )}
      {...props}
    />
  )
}

/** A non-interactive cell in the strip: a count, a unit, a label. */
export function ButtonGroupText({
  className,
  asChild,
  ...props
}: React.ComponentProps<"span"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"
  return (
    <Comp
      data-slot="button-group-text"
      className={cn(
        "flex items-center gap-2 rounded-xs bg-muted px-3 text-sm font-medium text-muted-foreground tabular-nums [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  )
}

/**
 * A split's seam for assistive tech. The track's 4 px gap already parts filled buttons, so it draws nothing.
 */
export function ButtonGroupSeparator({
  className,
  orientation = "vertical",
}: {
  className?: string
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <span
      role="separator"
      aria-orientation={orientation}
      data-slot="button-group-separator"
      className={cn("-m-0.5 shrink-0 self-stretch after:hidden", orientation === "vertical" ? "w-0" : "h-0", className)}
    />
  )
}
