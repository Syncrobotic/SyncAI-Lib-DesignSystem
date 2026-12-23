// @syncrobotic/button v0.85.0 · update: npx shadcn add @syncrobotic/button --overwrite
import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Spinner } from "@/registry/syncrobotic/ui/spinner"

/**
 * Buttons follow the colour rules: primary is neutral high contrast (white in dark mode),
 * `tone="danger"` is a danger outline and text — solid red belongs to the emergency stop alone.
 */
const buttonStyles = cva(
  "inline-flex shrink-0 press items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap select-none disabled:pointer-events-none disabled:not-aria-busy:bg-muted disabled:not-aria-busy:text-muted-foreground disabled:not-aria-busy:no-underline disabled:not-aria-busy:ring-transparent aria-disabled:not-aria-busy:bg-muted aria-disabled:not-aria-busy:text-muted-foreground aria-disabled:not-aria-busy:no-underline aria-disabled:not-aria-busy:ring-transparent [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        // Disabled keeps the outline and loses the ink: lighter than the enabled outline, never a filled grey that looks heavier.
        outline:
          "bg-transparent ring-1 ring-border ring-inset hover:bg-accent disabled:not-aria-busy:bg-transparent disabled:not-aria-busy:text-disabled disabled:not-aria-busy:ring-border aria-disabled:not-aria-busy:bg-transparent aria-disabled:not-aria-busy:text-disabled aria-disabled:not-aria-busy:ring-border",
        // Without a surface, disabled stays without one: solid disabled ink, no grey block that could read as selected.
        ghost:
          "hover:bg-accent hover:text-accent-foreground disabled:not-aria-busy:bg-transparent disabled:not-aria-busy:text-disabled aria-disabled:not-aria-busy:bg-transparent aria-disabled:not-aria-busy:text-disabled",
        // The look of tone="danger" on an outline (and of the deprecated variant="destructive").
        destructive:
          "bg-transparent text-danger ring-1 ring-danger ring-inset hover:bg-danger-subtle disabled:not-aria-busy:bg-transparent disabled:not-aria-busy:text-disabled disabled:not-aria-busy:ring-border aria-disabled:not-aria-busy:bg-transparent aria-disabled:not-aria-busy:text-disabled aria-disabled:not-aria-busy:ring-border",
        // tone="danger" on a ghost: danger words, the danger tint on hover and focus, no edge (a row's or a rail's delete).
        "danger-ghost":
          "text-danger hover:bg-danger-subtle hover:text-danger focus-visible:bg-danger-subtle disabled:not-aria-busy:bg-transparent disabled:not-aria-busy:text-disabled aria-disabled:not-aria-busy:bg-transparent aria-disabled:not-aria-busy:text-disabled",
        // A link reads as a link by its underline, not by colour: blue is for a process someone is waiting on.
        link: "text-foreground underline decoration-muted-foreground underline-offset-4 hover:decoration-foreground disabled:not-aria-busy:bg-transparent disabled:not-aria-busy:text-disabled aria-disabled:not-aria-busy:bg-transparent aria-disabled:not-aria-busy:text-disabled",
      },
      size: {
        sm: "h-(--h-sm) px-3 text-sm [&_svg:not([class*='size-'])]:size-4",
        md: "h-(--h-md) px-4 text-sm",
        lg: "h-(--h-lg) px-6 text-base",
        icon: "size-(--h-md)",
        "icon-sm": "size-(--h-sm) [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
)

/** What the button looks like (`variant`) and what it means (`tone`). */
export type ButtonTone = {
  /** `neutral` (the default) or `danger`, for an action that deletes or cannot be undone. Danger is the danger outline,
   *  or danger words without an edge on a ghost; never a fill, since solid red belongs to the emergency stop alone, so
   *  on primary, secondary or link it is the outline. */
  tone?: "neutral" | "danger"
  /** `"destructive"` is deprecated: it still draws the danger outline; use `tone="danger"`. */
  variant?: "primary" | "secondary" | "outline" | "ghost" | "link" | "destructive" | null
}

type ButtonSize = VariantProps<typeof buttonStyles>["size"]

/** The look a tone and a variant draw: danger is an outline, or words alone on a ghost, never a fill. */
const look = ({ tone, variant }: ButtonTone) =>
  tone !== "danger" ? variant : variant === "ghost" ? ("danger-ghost" as const) : ("destructive" as const)

/** The button's classes, for an element that looks like a button but is not a Button (a link, a dialog's action). */
export function buttonVariants({
  tone,
  variant,
  size,
  className,
}: ButtonTone & { size?: ButtonSize; className?: string } = {}) {
  return buttonStyles({ variant: look({ tone, variant }), size, className })
}

export type ButtonProps = React.ComponentProps<"button"> &
  ButtonTone & {
    /** `sm`, `md` (the default) or `lg`; `icon` and `icon-sm` for an icon-only button. */
    size?: ButtonSize
    /** Render the child element (e.g. a link) with button styles. */
    asChild?: boolean
    /** Disables the button (no double submit) and shows a spinner after 300 ms, so quick actions never flash. It keeps its look:
     *  busy is not unavailable. The spinner takes the leading icon's place, or sits over the words; nothing moves. With
     *  `asChild` there is no spinner, only the busy and disabled attributes. */
    loading?: boolean
  }

/**
 * A control that does one thing now, labelled with a verb: primary, secondary, outline, ghost and link,
 * in a danger tone to delete; 36, 44 and 48 px; loading state with a delayed spinner. An icon-only button (`size="icon"`) needs an
 * `aria-label` and a Tooltip. `aria-disabled="true"` looks disabled but stays focusable, for a reason in a tooltip
 * (permission-gate); its handler must refuse the click.
 */
export function Button({
  className,
  variant,
  tone,
  size,
  asChild,
  loading,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  const iconOnly = size === "icon" || size === "icon-sm"
  // Loading never moves anything: the spinner takes a glyph's place once it shows (after its delay), and what it
  // replaces stays in the layout, hidden, so the button keeps its width and the label its place.
  const hideOnSpin = "has-[>[role=status]]:*:not-[[role=status]]:invisible"
  let content: React.ReactNode = children
  if (loading && !asChild) {
    if (iconOnly) {
      content = (
        <>
          <Spinner className={cn("absolute", size === "icon-sm" && "size-4")} />
          {children}
        </>
      )
    } else {
      const [first, ...rest] = flat(children)
      content = isIcon(first) ? (
        // A leading icon: the spinner takes its box.
        <>
          <span data-slot="button-icon" className={cn("relative inline-flex", hideOnSpin)}>
            <Spinner className="absolute inset-0 size-full" />
            {first}
          </span>
          {rest}
        </>
      ) : (
        // Words only: the spinner sits over their middle, and they keep their width.
        <>
          <Spinner className="absolute inset-0 m-auto size-4" />
          <span data-slot="button-label" className="contents">
            {children}
          </span>
        </>
      )
    }
  }
  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "primary"}
      data-size={size ?? "md"}
      data-tone={tone === "danger" || variant === "destructive" ? "danger" : "neutral"}
      data-loading={loading ? "" : undefined}
      className={cn(
        buttonStyles({ variant: look({ tone, variant }), size }),
        loading && !asChild && (iconOnly ? cn("relative", hideOnSpin) : "relative"),
        loading && !asChild && !iconOnly && "has-[>[role=status]]:[&>[data-slot=button-label]]:invisible",
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {content}
    </Comp>
  )
}

/** The children with fragments opened, so `<>{icon}{label}</>` still starts with its icon. */
function flat(children: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((c) =>
    React.isValidElement<{ children?: React.ReactNode }>(c) && c.type === React.Fragment ? flat(c.props.children) : [c],
  )
}

/** An icon component (lucide's, or an `<svg>`) rather than words or a wrapper of them. */
function isIcon(node: React.ReactNode) {
  return React.isValidElement(node) && (typeof node.type !== "string" || node.type === "svg")
}
