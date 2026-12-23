// @syncrobotic/toggle-group v0.85.0 · update: npx shadcn add @syncrobotic/toggle-group --overwrite
"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"
import { cn } from "@/lib/utils"

type Variant = "ghost" | "outline"
type Size = "sm" | "md"
type Orientation = "horizontal" | "vertical"
const Ctx = React.createContext<{ variant: Variant; size: Size; joined: boolean; orientation: Orientation }>({
  variant: "outline",
  size: "md",
  joined: true,
  orientation: "horizontal",
})

/**
 * A set of toggles, one or many on, joined or spaced, outline or ghost, and inverted when on. `type="single"` or
 * `type="multiple"`; `joined={false}` spaces them. Joined outline items sit in one rounded track, 4 px apart. For
 * switching views of the same data use SegmentedControl.
 */
export function ToggleGroup({
  className,
  variant = "outline",
  size = "md",
  joined = true,
  orientation = "horizontal",
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & { variant?: Variant; size?: Size; joined?: boolean }) {
  const track = joined && variant === "outline"
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-joined={joined ? "" : undefined}
      orientation={orientation}
      className={cn(
        "flex w-fit items-stretch",
        orientation === "vertical" && "flex-col",
        // Too wide for its column (a phone, 200 % zoom), the row scrolls in its own box instead of the page; the 4 px of
        // padding keeps the items' focus outline inside the clip (given back by the margin where nothing draws there).
        orientation === "horizontal" && "max-w-full overflow-x-auto p-1",
        orientation === "horizontal" && !track && "-m-1 max-w-[calc(100%+--spacing(2))]",
        !joined && "gap-2",
        // Ghost items have no outline to join: they sit 4 px apart and keep their own corners, so a selected one is a
        // whole rounded fill, never a square block.
        joined && variant === "ghost" && "gap-1",
        // Joined outline items share one track, as SegmentedControl's do: one edge, the items 4 px in and 4 px apart,
        // each rounded, so a selected one is an inset rounded block and two on side by side stay two.
        track && "gap-1 rounded-sm p-1 ring-1 ring-border ring-inset",
        track && orientation === "horizontal" && (size === "sm" ? "h-(--h-sm)" : "h-(--h-md)"),
        track && orientation === "horizontal" && "[scrollbar-width:none]",
        className,
      )}
      {...props}
    >
      <Ctx.Provider
        value={{ variant, size, joined, orientation: orientation === "vertical" ? "vertical" : "horizontal" }}
      >
        {children}
      </Ctx.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

export function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const { variant, size, joined, orientation } = React.useContext(Ctx)
  const track = joined && variant === "outline"
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        "inline-flex shrink-0 press items-center justify-center gap-2 rounded-sm px-3 text-sm font-medium whitespace-nowrap focus-visible:relative focus-visible:z-10",
        "transition-colors duration-(--motion-fast) ease-(--ease-standard) hover:bg-accent",
        variant === "outline" && !track && "ring-1 ring-border ring-inset",
        "data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:ring-primary data-[state=on]:hover:bg-primary",
        "disabled:pointer-events-none disabled:text-disabled [&_svg]:size-4",
        !track && (size === "sm" ? "h-(--h-sm) min-w-(--h-sm)" : "h-(--h-md) min-w-(--h-md)"),
        // Inside the track the item draws 8 px smaller and at least square; its hit area reaches the track's edge.
        track && "relative rounded-xs after:absolute after:-inset-1 after:content-['']",
        track && (orientation === "horizontal" ? "aspect-square h-full" : "h-(--h-sm) w-full"),
        className,
      )}
      {...props}
    />
  )
}
