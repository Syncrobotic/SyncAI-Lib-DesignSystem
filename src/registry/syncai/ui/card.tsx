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

const cardVariants = cva("flex flex-col gap-6 rounded-xl py-6 text-card-foreground", {
  variants: {
    variant: {
      flat: "bg-card",
      outlined: "border border-border bg-card",
      // The file's own shell: a translucent fill over a 5px backdrop blur on
      // light, an opaque near-neutral panel on dark, under a two-layer drop.
      elevated:
        "border border-(--cd-border) bg-(--cd-bg) shadow-(--cd-shadow) backdrop-blur-[var(--cd-blur)]",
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
      // 行高寫成 text-lg/[1.2] 的合體寫法，不是分開的 leading-[1.2]：
      // tailwind-merge 把字級與行高視為同一組，呼叫端只要傳一個 text-base
      // 進來就會把分開寫的 leading 整個吃掉，標題的行高悄悄回到 1.5。
      className={cn("font-sans text-lg/[1.2] font-bold text-(--cd-title)", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p data-slot="card-description" className={cn("text-xs leading-[1.5] text-(--cd-meta)", className)} {...props} />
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

/** The row the file nests inside a feed or list card — 509:2565 on light and
 *  509:2604 on dark, identical values in the media-list section. Its own fill
 *  rather than the card's, so it reads as a surface sitting on the card. */
function CardRow({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-row"
      className={cn(
        "flex items-center gap-4 rounded-md border p-4",
        "border-(--cd-row-border) bg-(--cd-row-bg) shadow-(--cd-row-shadow)",
        className,
      )}
      {...props}
    />
  );
}

/* 三顆點原本是 #22c55e 與 #eab308——Tailwind 調色盤的綠和黃，跟系統自己的
   語意色不是同一個。改吃 token：亮色是 #4f805c / #d4a520，暗色會跟著翻面。 */
const cardMediaStatusClass = {
  online: "bg-(--semantic-success)",
  offline: "bg-(--neutral-400)",
  busy: "bg-(--semantic-warning)",
} as const;

export interface CardMediaProps extends React.ComponentProps<"div"> {
  /** Renders a small presence/status dot in the media thumbnail's corner. */
  status?: keyof typeof cardMediaStatusClass;
}

function CardMedia({ className, status, children, ...props }: CardMediaProps) {
  return (
    // The clip lives on an inner layer, not here: 162:4924 hangs the status dot
    // 4px past the thumbnail's right and bottom edges, so an overflow-hidden on
    // the same box that rounds the image cuts the dot down to a quarter circle.
    <div data-slot="card-media" className={cn("relative size-16 shrink-0", className)} {...props}>
      <div className="absolute inset-0 overflow-hidden rounded-md">{children}</div>
      {status ? (
        <span
          data-slot="card-media-status"
          data-status={status}
          className={cn(
            "absolute -right-1 -bottom-1 size-4 rounded-md border-2 border-(--cd-bg)",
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

export { Card, CardHeader, CardTitle, CardDescription, CardAction, CardMedia, CardRow, CardContent, CardFooter, cardVariants };
