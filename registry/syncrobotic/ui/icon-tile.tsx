// @syncrobotic/icon-tile v0.86.0 · update: npx shadcn add @syncrobotic/icon-tile --overwrite
import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const iconTileStyles = cva("relative inline-flex shrink-0 items-center justify-center", {
  variants: {
    variant: {
      outline: "bg-card text-foreground ring-1 ring-border ring-inset",
      muted: "bg-muted text-muted-foreground",
      // A card surface lifted off a muted or busy background by its edge alone: surfaces carry no shadow (Elevation).
      raised: "bg-card text-foreground ring-1 ring-border",
      soft: "",
      solid: "",
    },
    // A tile stays on screen, so it holds a state: a Status, calm (normal) in grey. No info or success: blue is for a
    // process someone is waiting on (a progress bar), green for a confirmation that comes and goes (a toast).
    status: { normal: "", warning: "", danger: "" },
    size: {
      sm: "size-8 rounded-xs [&_svg]:size-4",
      md: "size-10 rounded-sm [&_svg]:size-5",
      lg: "size-12 rounded-sm [&_svg]:size-6",
      xl: "size-16 rounded-md [&_svg]:size-6",
    },
    shape: { square: "", circle: "rounded-full" },
  },
  compoundVariants: [
    { variant: "soft", status: "normal", class: "bg-neutral-subtle text-neutral" },
    { variant: "soft", status: "warning", class: "bg-warning-subtle text-warning" },
    { variant: "soft", status: "danger", class: "bg-danger-subtle text-danger" },
    { variant: "solid", status: "normal", class: "bg-primary text-primary-foreground" },
    // The ink flips with the mode (white on light amber-brown, near-black on dark yellow): 4.5:1 or more in every theme.
    { variant: "solid", status: "warning", class: "bg-warning text-primary-foreground" },
    // Solid red is the emergency stop's alone, so a solid danger tile stays on its tint with a danger edge.
    { variant: "solid", status: "danger", class: "bg-danger-subtle text-danger ring-1 ring-danger ring-inset" },
  ],
  defaultVariants: { variant: "outline", status: "normal", size: "md", shape: "square" },
})

export type IconTileStatus = "normal" | "warning" | "danger"

/** The tile's classes, for another element that must look like one. */
export function iconTileVariants({
  className,
  ...rest
}: VariantProps<typeof iconTileStyles> & { className?: string } = {}) {
  return cn(iconTileStyles(rest), className)
}

/**
 * A square or round surface behind one icon, in five surfaces and four sizes, with an optional status dot. It lines up
 * icons in rows, cards and empty states; calm by default, a status only when the tile states one, never to decorate.
 */
export function IconTile({
  className,
  variant,
  status,
  size,
  shape,
  asChild,
  ...props
}: React.ComponentProps<"span"> &
  Omit<VariantProps<typeof iconTileStyles>, "status"> & {
    /** What the tile states, as a Status: normal (grey, the default), warning or danger. */
    status?: IconTileStatus
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "span"
  return (
    <Comp
      data-slot="icon-tile"
      data-variant={variant ?? "outline"}
      data-status={status ?? "normal"}
      data-size={size ?? "md"}
      data-shape={shape ?? "square"}
      className={cn(
        iconTileVariants({ variant, status, size, shape }),
        asChild && "press transition-colors duration-(--motion-fast) ease-(--ease-standard) hover:bg-accent",
        className,
      )}
      {...props}
    />
  )
}

/** A dot pinned to the tile's top-end corner, cut out by the page colour: online, unread, needs attention. */
export function IconTileDot({
  className,
  status = "normal",
  label,
}: {
  className?: string
  /** A Status: active (ink: busy, on a mission), normal (grey: fine, such as online and idle; the default), warning or danger. */
  status?: "active" | "normal" | "warning" | "danger"
  label: string
}) {
  const fill = {
    active: "bg-foreground",
    warning: "bg-warning-mark",
    danger: "bg-danger",
    normal: "bg-muted-foreground",
  }[status]
  return (
    <span
      role="img"
      aria-label={label}
      data-status={status}
      className={cn("absolute -top-1 -right-1 size-3 rounded-full ring-2 ring-background", fill, className)}
    />
  )
}
