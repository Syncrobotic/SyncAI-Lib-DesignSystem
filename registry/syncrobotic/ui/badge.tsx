// @syncrobotic/badge v0.85.0 · update: npx shadcn add @syncrobotic/badge --overwrite
import * as React from "react"
import { Slot } from "radix-ui"
import { cva } from "class-variance-authority"
import { CircleAlert, CircleCheck, CircleDashed } from "lucide-react"
import { cn } from "@/lib/utils"

const badgeStyles = cva(
  "inline-flex h-(--h-tag) shrink-0 items-center gap-1 rounded-xs px-2 text-xs font-medium whitespace-nowrap [&_svg]:size-4",
  {
    variants: {
      variant: {
        default: "bg-neutral-subtle text-neutral",
        outline: "text-foreground ring-1 ring-border ring-inset",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

type BadgeVariant = {
  /** `default`, a grey tag, or `outline`. */
  variant?: "default" | "outline" | null
  /** @deprecated Use `variant`: a badge has no tones; `tone="outline"` still draws the outline. Still works until the next minor release. */
  tone?: "neutral" | "outline" | null
}

/** The badge's classes, for an element that looks like a badge but is not one. */
export function badgeVariants({ variant, tone, className }: BadgeVariant & { className?: string } = {}) {
  return badgeStyles({ variant: variant === undefined && tone === "outline" ? "outline" : variant, className })
}

/**
 * A small grey or outline tag for a fixed attribute (Beta, a version, Production, a data use), with CountBadge for a count
 * and ResultBadge for a pass, a fail or too few samples. A changing state is an InlineStatus, so a badge has no status
 * tones.
 */
export function Badge({
  className,
  variant,
  tone,
  asChild,
  ...props
}: React.ComponentProps<"span"> & BadgeVariant & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"
  return (
    <Comp
      data-slot="badge"
      // The look drawn: the deprecated tone="outline" is the outline variant.
      data-variant={variant ?? (tone === "outline" ? "outline" : "default")}
      className={cn(badgeVariants({ variant, tone }), className)}
      {...props}
    />
  )
}

const results = {
  passed: { icon: CircleCheck, label: "Passed", className: "bg-neutral-subtle text-neutral" },
  failed: { icon: CircleAlert, label: "Failed", className: "text-danger ring-1 ring-danger ring-inset" },
  insufficient: {
    icon: CircleDashed,
    label: "Not enough samples",
    className: "text-muted-foreground ring-1 ring-border ring-inset",
  },
} as const

/**
 * The verdict of a test or an evaluation: passing is grey with a check (never green), failing a danger outline (never
 * solid red), too few samples grey with a dashed circle. Fill, edge and icon differ, so it reads without colour.
 */
export function ResultBadge({
  result,
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & { result: keyof typeof results }) {
  const r = results[result]
  const Icon = r.icon
  return (
    <span
      data-slot="result-badge"
      data-result={result}
      className={cn(badgeVariants({ variant: null }), r.className, className)}
      {...props}
    >
      <Icon aria-hidden="true" />
      {children ?? r.label}
    </span>
  )
}

/**
 * A count next to a label: unread events, alarms, items. Neutral by default; `tone="danger"` (danger text on its tint)
 * when the count is of problems that need someone (alarms, failures). Never solid red, which belongs to the emergency stop.
 * Over `max` it shows "99+".
 */
export function CountBadge({
  count,
  max = 99,
  tone = "neutral",
  className,
  ...props
}: React.ComponentProps<"span"> & { count: number; max?: number; tone?: "danger" | "neutral" }) {
  if (count <= 0) return null
  return (
    <span
      data-slot="count-badge"
      data-tone={tone}
      className={cn(
        "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1 text-xs font-medium tabular-nums",
        tone === "danger" ? "bg-danger-subtle text-danger" : "bg-muted text-foreground",
        className,
      )}
      {...props}
    >
      {count > max ? `${max}+` : count}
    </span>
  )
}
