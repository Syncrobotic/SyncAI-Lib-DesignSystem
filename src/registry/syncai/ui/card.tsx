import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Card — the general-purpose content container / "Lego brick" of the system.
 * Follows the Figma "Card" spec (node 162:4700): a rounded, physically
 * bounded shell that packages heterogeneous content (charts, feeds, media
 * lists, forms) behind a consistent geometric envelope.
 *
 * `variant` controls the physical weight of the shell:
 *  - flat: fill only, no border/shadow — for content already inside a
 *    bordered ancestor (e.g. a card nested in a page section).
 *  - outlined: hairline border, no shadow — a quieter, "recessed" card.
 *  - elevated (default): hairline border + a soft two-layer shadow — the
 *    floating glass-panel look used throughout the Figma spec.
 *
 * `hoverable` raises the shadow (and, for elevated, lifts the card slightly)
 * on hover/focus — for cards that act as an affordance (clickable feed
 * rows, nav tiles) rather than pure static content.
 *
 * Colors come from the shared --card/--card-foreground/--border tokens
 * (see globals.css), so Card automatically follows the docs' forced
 * `.light`/`.dark` preview-panel scoping without any `dark:` variants.
 * ------------------------------------------------------------------------- */

const cardVariants = cva("flex flex-col gap-6 rounded-[24px] bg-card py-6 text-card-foreground", {
  variants: {
    variant: {
      flat: "",
      outlined: "border border-border",
      elevated: "border border-(--card-hairline) shadow-e2",
    },
    hoverable: {
      true: "transition-[box-shadow,transform,border-color] duration-200 ease-out",
    },
  },
  compoundVariants: [
    { variant: "elevated", hoverable: true, className: "hover:-translate-y-0.5 hover:shadow-e3" },
    { variant: "outlined", hoverable: true, className: "hover:border-primary/30 hover:shadow-e1" },
    { variant: "flat", hoverable: true, className: "hover:bg-muted/40" },
  ],
  defaultVariants: { variant: "elevated", hoverable: false },
});

export interface CardProps extends React.ComponentProps<"div">, VariantProps<typeof cardVariants> {}

function Card({ className, variant = "elevated", hoverable, ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      data-variant={variant}
      className={cn(cardVariants({ variant, hoverable }), className)}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min grid-rows-[auto_auto] items-start gap-1 px-8 has-[[data-slot=card-action]]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className,
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-title"
      className={cn("font-sans text-lg leading-7 font-bold text-foreground", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p data-slot="card-description" className={cn("text-xs leading-4 text-muted-foreground", className)} {...props} />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

const cardMediaStatusClass = {
  online: "bg-[#22c55e]",
  offline: "bg-(--neutral-400)",
  busy: "bg-[#eab308]",
} as const;

export interface CardMediaProps extends React.ComponentProps<"div"> {
  /** Renders a small presence/status dot in the media thumbnail's corner. */
  status?: keyof typeof cardMediaStatusClass;
}

function CardMedia({ className, status, children, ...props }: CardMediaProps) {
  return (
    <div data-slot="card-media" className={cn("relative size-16 shrink-0 overflow-hidden rounded-xl", className)} {...props}>
      {children}
      {status ? (
        <span
          data-slot="card-media-status"
          data-status={status}
          className={cn(
            "absolute -right-1 -bottom-1 size-4 rounded-xl border-2 border-card",
            cardMediaStatusClass[status],
          )}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-8", className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="card-footer" className={cn("flex items-center gap-4 px-8 [.border-t]:pt-6", className)} {...props} />
  );
}

export { Card, CardHeader, CardTitle, CardDescription, CardAction, CardMedia, CardContent, CardFooter, cardVariants };
